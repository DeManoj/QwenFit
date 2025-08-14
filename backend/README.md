# FitFlex Backend API

This is the backend API for the FitFlex fitness application. It provides RESTful endpoints for user authentication, gym discovery, workout tracking, and challenges.

## Features

- User authentication (register, login, protected routes)
- Gym management
- Workout tracking
- Challenge participation
- Role-based access control
- Data validation and error handling

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JSON Web Tokens (JWT) for authentication
- Bcrypt for password hashing
- Express Validator for input validation

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB database (local or cloud)

### Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example` and configure your environment variables:
   ```bash
   cp .env.example .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

The server will start on port 5000 (or your configured PORT).

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/me` - Get current user (protected)
- `PUT /api/users/me` - Update user details (protected)
- `PUT /api/users/me/tier` - Update user tier (protected)

### Gyms
- `GET /api/gyms` - Get all gyms
- `GET /api/gyms/:id` - Get single gym
- `POST /api/gyms` - Create new gym (admin only)
- `PUT /api/gyms/:id` - Update gym (admin only)
- `DELETE /api/gyms/:id` - Delete gym (admin only)

### Workouts
- `GET /api/workouts` - Get all workouts for current user (protected)
- `GET /api/workouts/:id` - Get single workout (protected)
- `POST /api/workouts` - Create new workout (protected)
- `PUT /api/workouts/:id` - Update workout (protected)
- `DELETE /api/workouts/:id` - Delete workout (protected)
- `PUT /api/workouts/:id/complete` - Toggle workout completion (protected)

### Challenges
- `GET /api/challenges` - Get all challenges
- `GET /api/challenges/:id` - Get single challenge
- `POST /api/challenges` - Create new challenge (admin only)
- `PUT /api/challenges/:id` - Update challenge (admin only)
- `DELETE /api/challenges/:id` - Delete challenge (admin only)
- `PUT /api/challenges/:id/join` - Join challenge (protected)

## Seeding Data

To seed the database with sample data:
```bash
node seeder -i
```

To destroy all data:
```bash
node seeder -d
```

## Environment Variables

Create a `.env` file in the root of the backend directory with the following variables:

```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/fitflex
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=30d
```

## License

MIT