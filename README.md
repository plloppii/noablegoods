# Noable Goods - 3D Printing Marketplace

A full-stack web application for uploading, sharing, and purchasing custom 3D printed items.

## Features

### Core Features
- **Upload Portal**: Upload custom 3D model files (STL, OBJ, 3MF, STEP)
- **Marketplace**: Browse and purchase 3D printed items from other users
- **User Authentication**: Secure JWT-based authentication
- **Admin Panel**: Admin users can re-upload any model as a print listing
- **Order Management**: Track orders and update order status

### User Roles
- **Regular Users**: Can upload models, create print listings, and purchase prints
- **Admin Users**: Can manage all models, prints, and orders

## Tech Stack

### Backend
- **FastAPI**: Modern, fast Python web framework
- **PostgreSQL**: Relational database
- **SQLAlchemy**: ORM for database operations
- **JWT**: Secure authentication
- **Alembic**: Database migrations

### Frontend
- **Next.js 14**: React framework with App Router
- **shadcn/ui**: Modern component library built on Radix UI
- **Tailwind CSS**: Utility-first CSS framework
- **Zustand**: State management
- **Axios**: HTTP client

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)

### Quick Start with Docker

1. Clone the repository:
```bash
git clone <repository-url>
cd noablegoods
```

2. Create environment files:
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.local.example frontend/.env.local
```

3. Start the application:
```bash
docker-compose up -d
```

4. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

### Manual Setup

#### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. Start PostgreSQL database (or use Docker):
```bash
docker run -d \
  --name postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=noablegoods \
  -p 5432:5432 \
  postgres:15-alpine
```

6. Run the backend:
```bash
uvicorn app.main:app --reload
```

#### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

4. Run the development server:
```bash
npm run dev
```

## Project Structure

```
noablegoods/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── endpoints/
│   │   │   │   ├── auth.py
│   │   │   │   ├── users.py
│   │   │   │   ├── models.py
│   │   │   │   ├── prints.py
│   │   │   │   └── orders.py
│   │   │   └── dependencies.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   └── database.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── model.py
│   │   │   ├── print.py
│   │   │   └── order.py
│   │   ├── schemas/
│   │   │   ├── user.py
│   │   │   ├── model.py
│   │   │   ├── print.py
│   │   │   └── order.py
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── app/
│   │   ├── login/
│   │   ├── register/
│   │   ├── marketplace/
│   │   ├── upload/
│   │   ├── my-models/
│   │   ├── my-prints/
│   │   ├── orders/
│   │   ├── admin/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   └── Navbar.tsx
│   ├── lib/
│   │   ├── api.ts
│   │   ├── store.ts
│   │   └── utils.ts
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user

### Users
- `GET /api/v1/users/me` - Get current user
- `GET /api/v1/users/{id}` - Get user by ID

### Models
- `POST /api/v1/models/upload` - Upload 3D model
- `GET /api/v1/models/` - Get all models
- `GET /api/v1/models/my-models` - Get current user's models
- `GET /api/v1/models/{id}` - Get model by ID
- `DELETE /api/v1/models/{id}` - Delete model

### Prints
- `POST /api/v1/prints/` - Create print listing
- `GET /api/v1/prints/` - Get all prints
- `GET /api/v1/prints/my-prints` - Get current user's prints
- `GET /api/v1/prints/{id}` - Get print by ID
- `PATCH /api/v1/prints/{id}` - Update print
- `DELETE /api/v1/prints/{id}` - Delete print
- `POST /api/v1/prints/admin/reupload` - Admin re-upload print

### Orders
- `POST /api/v1/orders/` - Create order
- `GET /api/v1/orders/my-orders` - Get current user's orders
- `GET /api/v1/orders/{id}` - Get order by ID
- `PATCH /api/v1/orders/{id}` - Update order (admin only)
- `GET /api/v1/orders/` - Get all orders (admin only)

## Creating Admin User

To create an admin user, you'll need to manually update the database:

```sql
UPDATE users SET is_admin = true WHERE username = 'your_username';
```

Or use the PostgreSQL container:
```bash
docker exec -it noablegoods-db psql -U postgres -d noablegoods
UPDATE users SET is_admin = true WHERE username = 'your_username';
\q
```

## Development

### Backend Development
- API documentation available at http://localhost:8000/docs
- Interactive API testing at http://localhost:8000/redoc

### Frontend Development
- Hot reload enabled for development
- Component library documentation: https://ui.shadcn.com

## Security Considerations

1. **Change Secret Key**: Update `SECRET_KEY` in backend `.env` for production
2. **HTTPS**: Use HTTPS in production
3. **CORS**: Configure appropriate CORS origins in `backend/app/main.py`
4. **File Upload**: Validate file types and sizes
5. **Database**: Use strong passwords for PostgreSQL

## File Upload Limits

- Maximum file size: 100MB
- Supported formats: STL, OBJ, 3MF, STEP

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue on GitHub.
