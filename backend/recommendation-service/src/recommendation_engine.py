import os
from datetime import datetime, timedelta
import json
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import StandardScaler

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