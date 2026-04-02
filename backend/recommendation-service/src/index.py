from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from sqlalchemy.sql import func
import redis
import os
from datetime import datetime, timedelta
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import StandardScaler
import json

# Database setup
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:yourpassword@localhost:5432/ecommerce")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Redis setup
redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "localhost"),
    port=int(os.getenv("REDIS_PORT", 6379)),
    password=os.getenv("REDIS_PASSWORD", ""),
    decode_responses=True
)

# FastAPI app
app = FastAPI(title="Recommendation Service", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class UserBehavior(Base):
    __tablename__ = "user_behavior"

    behavior_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    product_id = Column(Integer, index=True)
    action_type = Column(String(50))
    timestamp = Column(DateTime, default=func.now())
    metadata = Column(String)

class Product(Base):
    __tablename__ = "products"

    product_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255))
    description = Column(String)
    price = Column(Float)
    stock = Column(Integer)
    category = Column(Integer)
    image_url = Column(String(255))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

# Dependency to get DB session
async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Initialize database
Base.metadata.create_all(bind=engine)

# Helper functions
async def track_user_behavior(user_id: int, product_id: int, action_type: str, metadata: dict = None):
    """Track user behavior for recommendations"""
    try:
        db = SessionLocal()
        behavior = UserBehavior(
            user_id=user_id,
            product_id=product_id,
            action_type=action_type,
            metadata=json.dumps(metadata) if metadata else None
        )
        db.add(behavior)
        db.commit()
        db.refresh(behavior)

        # Invalidate recommendation cache
        await redis_client.delete(f"recommendations:user:{user_id}")

        return behavior
    except Exception as e:
        print(f"Error tracking behavior: {e}")
        return None
    finally:
        db.close()

async def get_collaborative_recommendations(user_id: int, n_recommendations: int = 10):
    """Generate collaborative filtering recommendations"""
    try:
        # Check cache first
        cached = await redis_client.get(f"recommendations:user:{user_id}")
        if cached:
            return json.loads(cached)

        # Get user behavior data
        db = SessionLocal()
        behaviors = db.query(UserBehavior).all()

        if not behaviors:
            return []

        # Create user-item matrix
        data = []
        user_ids = []
        product_ids = []

        for behavior in behaviors:
            if behavior.user_id not in user_ids:
                user_ids.append(behavior.user_id)
            if behavior.product_id not in product_ids:
                product_ids.append(behavior.product_id)

        # Create matrix
        user_item_matrix = np.zeros((len(user_ids), len(product_ids)))

        for behavior in behaviors:
            user_idx = user_ids.index(behavior.user_id)
            product_idx = product_ids.index(behavior.product_id)
            # Weight actions (view=1, click=2, purchase=3)
            weight = 1
            if behavior.action_type == "click":
                weight = 2
            elif behavior.action_type == "purchase":
                weight = 3

            user_item_matrix[user_idx, product_idx] += weight

        # Normalize
        scaler = StandardScaler()
        user_item_matrix = scaler.fit_transform(user_item_matrix)

        # Calculate user similarities
        user_similarity = cosine_similarity(user_item_matrix)

        # Get target user index
        if user_id not in user_ids:
            return await get_popular_products(n_recommendations)

        user_idx = user_ids.index(user_id)

        # Find similar users
        similar_users = np.argsort(-user_similarity[user_idx])[:5]

        # Aggregate recommendations
        recommendations = {}
        for similar_user in similar_users:
            if similar_user == user_idx:
                continue

            for product_idx, score in enumerate(user_item_matrix[similar_user]):
                if score > 0 and user_item_matrix[user_idx, product_idx] == 0:
                    product_id = product_ids[product_idx]
                    if product_id not in recommendations:
                        recommendations[product_id] = 0
                    recommendations[product_id] += score

        # Sort by score
        sorted_recommendations = sorted(recommendations.items(), key=lambda x: x[1], reverse=True)

        # Get product details
        product_ids_to_fetch = [pid for pid, _ in sorted_recommendations[:n_recommendations]]
        products = db.query(Product).filter(
            Product.product_id.in_(product_ids_to_fetch),
            Product.is_active == True
        ).all()

        # Format response
        recommendations_list = []
        for product in products:
            recommendations_list.append({
                "product_id": product.product_id,
                "name": product.name,
                "price": product.price,
                "image_url": product.image_url,
                "score": recommendations.get(product.product_id, 0)
            })

        # Cache for 1 hour
        await redis_client.setex(f"recommendations:user:{user_id}", 3600, json.dumps(recommendations_list))

        return recommendations_list

    except Exception as e:
        print(f"Error generating collaborative recommendations: {e}")
        return []
    finally:
        db.close()

async def get_popular_products(n_recommendations: int = 10):
    """Get popular products based on purchases"""
    try:
        db = SessionLocal()

        # Get most purchased products
        popular_products = db.query(
            Product.product_id,
            Product.name,
            Product.price,
            Product.image_url,
            func.count(UserBehavior.behavior_id).label('purchase_count')
        ).join(
            UserBehavior, Product.product_id == UserBehavior.product_id
        ).filter(
            UserBehavior.action_type == "purchase",
            Product.is_active == True
        ).group_by(
            Product.product_id,
            Product.name,
            Product.price,
            Product.image_url
        ).order_by(
            func.count(UserBehavior.behavior_id).desc()
        ).limit(n_recommendations).all()

        # Format response
        recommendations = []
        for product in popular_products:
            recommendations.append({
                "product_id": product.product_id,
                "name": product.name,
                "price": product.price,
                "image_url": product.image_url,
                "score": product.purchase_count
            })

        return recommendations

    except Exception as e:
        print(f"Error getting popular products: {e}")
        return []
    finally:
        db.close()

@app.get("/recommendations/personalized")
async def get_personalized_recommendations(user_id: int, n_recommendations: int = 10):
    """Get personalized recommendations for a user"""
    try:
        if user_id <= 0:
            # Return popular products for guest users
            return await get_popular_products(n_recommendations)

        recommendations = await get_collaborative_recommendations(user_id, n_recommendations)

        if not recommendations:
            # Fallback to popular products
            recommendations = await get_popular_products(n_recommendations)

        return {"recommendations": recommendations}

    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"Error getting recommendations: {e}")
        raise HTTPException(status_code=500, detail="Failed to get recommendations")

@app.get("/recommendations/popular")
async def get_popular_recommendations(n_recommendations: int = 10):
    """Get popular product recommendations"""
    try:
        recommendations = await get_popular_products(n_recommendations)
        return {"recommendations": recommendations}

    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"Error getting popular recommendations: {e}")
        raise HTTPException(status_code=500, detail="Failed to get popular recommendations")

@app.post("/recommendations/track")
async def track_behavior(user_id: int, product_id: int, action_type: str, metadata: dict = None):
    """Track user behavior for recommendations"""
    try:
        if action_type not in ["view", "click", "purchase"]:
            raise HTTPException(status_code=400, detail="Invalid action type")

        behavior = await track_user_behavior(user_id, product_id, action_type, metadata)

        if not behavior:
            raise HTTPException(status_code=500, detail="Failed to track behavior")

        return {"message": "Behavior tracked successfully", "behavior_id": behavior.behavior_id}

    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"Error tracking behavior: {e}")
        raise HTTPException(status_code=500, detail="Failed to track behavior")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        # Test database connection
        db = SessionLocal()
        db.execute("SELECT 1")
        db.close()

        # Test Redis connection
        await redis_client.ping()

        return {"status": "Recommendation service is healthy"}
    except Exception as e:
        return {"status": "Recommendation service is unhealthy", "error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 3003)))