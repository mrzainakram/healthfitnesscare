# AI-Based Health & Fitness Tracker

Yeh repository aik full-stack platform provide karta hai jo meals, workouts aur sleep ko track karke AI-based recommendations deta hai. Stack ke core components:

- **Frontend:** Next.js 14 (App Router, Tailwind)
- **Backend:** ASP.NET 8 Web API + SignalR
- **AI Service:** Python FastAPI microservice
- **Database:** PostgreSQL (EF Core migrations se manage)
- **Auth:** JWT tokens
- **Deployment:** Docker Compose ready images

## Quick Start (Docker)

```
docker compose up --build
```

Services expose honge:

- Frontend: http://localhost:3000
- Backend API + SignalR: http://localhost:5000
- AI Service: http://localhost:8000
- PostgreSQL: localhost:5432 (user `appuser`, password `appsecret`)

Admin seed user automatically create hota hai:

- Email: `admin@healthfitnesscare.local`
- Password: `Admin@123`

## Local Development

1. PostgreSQL run karein (docker compose ya local).
2. Backend ke liye:
   ```
   cd backend
   dotnet restore
   dotnet ef database update
   dotnet run
   ```
3. AI service:
   ```
   cd ai_service
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```
4. Frontend:
   ```
   cd frontend
   npm install
   npm run dev
   ```

`.env.local` mein ye values set karein:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_SIGNALR_URL=http://localhost:5000
```

## Features Recap

- User signup/login + profile management
- Meal, workout aur sleep logging with live SignalR updates
- AI recommendations (workout + nutrition) via FastAPI microservice
- Weekly progress summary cards + history lists
- Admin dashboard for analytics
- Docker-based deployment pipeline foundation

Agar koi step unclear ho to poochein, mai guide karunga.

