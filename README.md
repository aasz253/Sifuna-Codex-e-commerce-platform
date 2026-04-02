# E-Commerce Platform

A full-stack e-commerce platform with AI-powered product recommendations, built with modern technologies.

## 🚀 Features

### Frontend (Next.js)
- **Responsive Design** - Mobile-first design with Tailwind CSS
- **State Management** - Redux Toolkit with RTK Query for API calls
- **AI Recommendations** - Personalized product recommendations
- **Shopping Cart** - Full cart functionality with quantity management
- **User Authentication** - Login, registration, and profile management
- **Product Browsing** - Search, filter by category, price range, and sorting
- **Checkout Flow** - Complete checkout with order confirmation

### Backend Services

#### Auth Service (Node.js/Express)
- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting for security

#### Product Service (Node.js/Express)
- Product CRUD operations
- Redis caching for performance
- Pagination and filtering
- Category management

#### Recommendation Service (Python/FastAPI)
- Collaborative filtering algorithm
- User behavior tracking
- Popular products recommendations
- ML-powered personalization

## 📁 Project Structure

```
e-commerce-platform/
├── backend/
│   ├── auth-service/          # Authentication microservice
│   │   ├── src/
│   │   │   ├── config/        # Database configuration
│   │   │   ├── routes/        # API routes
│   │   │   └── index.js       # Entry point
│   │   ├── sql/               # Database schemas
│   │   └── package.json
│   │
│   ├── product-service/       # Product catalog microservice
│   │   ├── src/
│   │   │   ├── config/        # Database & Redis config
│   │   │   ├── routes/        # API routes
│   │   │   └── index.js       # Entry point
│   │   ├── sql/               # Database schemas
│   │   └── package.json
│   │
│   └── recommendation-service/ # AI recommendation microservice
│       ├── src/
│       │   ├── index.py       # FastAPI entry point
│       │   ├── models.py      # Database models
│       │   └── recommendation_engine.py
│       └── pyproject.toml
│
├── frontend/                  # Next.js frontend application
│   ├── pages/                 # Next.js pages
│   │   ├── index.js           # Home page
│   │   ├── products/          # Product pages
│   │   ├── cart.js            # Shopping cart
│   │   ├── checkout.js        # Checkout page
│   │   ├── profile.js         # User profile
│   │   ├── login.js           # Login page
│   │   └── register.js        # Registration page
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── services/          # API services
│   │   ├── store/             # Redux slices
│   │   └── styles/            # CSS styles
│   └── package.json
│
├── docker-compose.yml         # Docker orchestration
└── README.md
```

## 🛠️ Prerequisites

- **Node.js** 18+ 
- **Python** 3.11+
- **PostgreSQL** 15+
- **Redis** 7+
- **Docker** (optional, for containerized setup)

## 🚀 Quick Start

### Option 1: Docker (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd e-commerce-platform
```

2. Start all services:
```bash
docker-compose up -d
```

3. Access the application:
- Frontend: http://localhost:3000
- Auth API: http://localhost:3001
- Product API: http://localhost:3002
- Recommendation API: http://localhost:3003

### Option 2: Manual Setup

#### 1. Database Setup

Start PostgreSQL and Redis, then create the database:

```sql
CREATE DATABASE ecommerce;
```

Run the schema files:
```bash
psql -U postgres -d ecommerce -f backend/auth-service/sql/schema.sql
psql -U postgres -d ecommerce -f backend/product-service/sql/schema.sql
```

#### 2. Backend Services

**Auth Service:**
```bash
cd backend/auth-service
cp .env.example .env  # Configure your environment
npm install
npm run dev
```

**Product Service:**
```bash
cd backend/product-service
cp .env.example .env  # Configure your environment
npm install
npm run dev
```

**Recommendation Service:**
```bash
cd backend/recommendation-service
cp .env.example .env  # Configure your environment
pip install -r requirements.txt  # or use pyproject.toml
uvicorn src.index:app --reload
```

#### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local  # Configure your environment
npm install
npm run dev
```

## 🔧 Configuration

### Environment Variables

#### Auth Service (.env)
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce
DB_USER=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h
PORT=3001
```

#### Product Service (.env)
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce
DB_USER=postgres
DB_PASSWORD=yourpassword
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3002
```

#### Recommendation Service (.env)
```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/ecommerce
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3003
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_RECOMMENDATION_API_URL=http://localhost:3003
```

## 📡 API Endpoints

### Auth Service (Port 3001)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/profile` | Get user profile |

### Product Service (Port 3002)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all products (with pagination) |
| GET | `/api/products/:id` | Get product by ID |
| POST | `/api/products` | Create product (admin) |
| PUT | `/api/products/:id` | Update product (admin) |
| DELETE | `/api/products/:id` | Delete product (admin) |

### Recommendation Service (Port 3003)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/recommendations/personalized` | Get personalized recommendations |
| GET | `/recommendations/popular` | Get popular products |
| POST | `/recommendations/track` | Track user behavior |

## 🧪 Testing

### Backend Tests
```bash
# Auth Service
cd backend/auth-service
npm test

# Product Service
cd backend/product-service
npm test

# Recommendation Service
cd backend/recommendation-service
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🚢 Deployment

### Production Build

1. Build frontend:
```bash
cd frontend
npm run build
npm start
```

2. Start backend services:
```bash
# Set NODE_ENV=production
npm start
```

### Docker Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Next.js - React framework
- Express.js - Node.js web framework
- FastAPI - Python web framework
- Redux Toolkit - State management
- Tailwind CSS - CSS framework
- PostgreSQL - Database
- Redis - Caching
- Scikit-learn - Machine learning
"# Sifuna-Codex-e-commerce-platform" 
