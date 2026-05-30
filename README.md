# JalRakshak

JalRakshak (जलरक्षक) is a production-style full-stack rural health monitoring platform for water-borne disease surveillance. It combines IoT-style sensor ingestion, AI-assisted Water Quality Index prediction, syndromic reporting, alert escalation, and village heatmaps for public-health response teams.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, shadcn-style UI primitives, TanStack Query, React Hook Form, Recharts, Leaflet
- Backend: FastAPI, Pydantic, SQLAlchemy, JWT auth, PostgreSQL-ready configuration
- AI/ML: joblib-based Random Forest loading, XGBoost and TensorFlow LSTM hooks, anomaly detection with moving average, standard deviation, and CUSUM

## Structure

```text
backend/
  app/
    api/
    core/
    db/
    ml/
    models/
    schemas/
    services/
    main.py
frontend/
  src/
    app/
    components/
    hooks/
    lib/
    pages/
```

## Key features

- JWT login and registration with role-based personas
- Dashboard summary with live polling and active alerts
- AI prediction endpoint for WQI and contamination probability
- ESP32 / Arduino simulation endpoint at `/api/sensors/upload`
- ASHA worker syndromic report submission with offline queueing
- Village map and contamination heatmap view
- Historical analytics with Recharts
- CSV export and PDF-print workflow
- Docker and `docker-compose` support

## Local setup

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Demo users are seeded automatically on startup:

- `admin@jalrakshak.in` / `Admin@123`
- `asha@jalrakshak.in` / `Asha@123`
- `officer@jalrakshak.in` / `Officer@123`

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Deployment notes

- Frontend can be deployed to Vercel with `VITE_API_URL` pointing at the backend.
- Backend can be deployed to Render or Railway using `backend/Dockerfile`.
- Set `DATABASE_URL` to PostgreSQL in production.
- Place trained model files inside `backend/app/static/models/`:
  - `random_forest_model.pkl`
  - `xgboost_model.pkl`
  - `lstm_model.keras`

## API summary

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/predict`
- `POST /api/syndromic-report`
- `POST /api/sensor-upload`
- `POST /api/sensors/upload`
- `GET /api/alerts`
- `GET /api/villages`
- `GET /api/analytics`
- `GET /api/dashboard-summary`
