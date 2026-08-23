# MEDIPRED-X Deployment & Setup Guide

This guide outlines steps for both local zero-dependency development and containerized multi-tier production deployment.

---

## 1. Quick Start (Local Demo Mode)

MEDIPRED-X includes an embedded in-memory database with pre-seeded data so you can run the entire platform locally in minutes!

### Prerequisites:
- Java JDK 17 or 21
- Python 3.10+
- Node.js 18+ & npm

### Step 1: Start Python ML Microservice
```bash
cd ml-service
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
python app/main.py
# Running on http://localhost:8000
```

### Step 2: Start Spring Boot 3 Backend
```bash
cd backend
# Windows:
.\mvnw.cmd spring-boot:run
# Linux/macOS:
./mvnw spring-boot:run
# Running on http://localhost:8080
# Swagger UI available at: http://localhost:8080/swagger-ui.html
```

### Step 3: Start React Vite Frontend
```bash
cd frontend
npm install
npm run dev
# Running on http://localhost:5173
```

---

## 2. Docker & Containerized Production Deployment

To run all 4 tiers (PostgreSQL + ML Service + Spring Boot Backend + NGINX Frontend) with one command:

```bash
docker-compose up --build -d
```

### Accessing Running Services:
- **Web Application Frontend**: `http://localhost`
- **Backend API & Swagger**: `http://localhost:8080/swagger-ui.html`
- **ML Microservice Health**: `http://localhost:8000/health`
- **PostgreSQL Database**: `localhost:5432`

---

## 3. Default Demo Accounts

| Account Role | Email | Password | Privileges |
|---|---|---|---|
| **Admin Doctor** | `admin@medipredx.com` | `Admin@1234` | Full access, user directory, model registry, audit logs |
| **Demo Patient** | `demo@medipredx.com` | `Demo@1234` | 20 disease assessments, history, analytics, PDF reports |
