# MEDIPRED-X — AI-Powered Multi-Disease Risk Assessment Platform

[![Spring Boot 3](https://img.shields.io/badge/Spring%20Boot-3.3.0-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111.0-teal.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue.svg)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-cyan.svg)](https://tailwindcss.com)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.4+-orange.svg)](https://scikit-learn.org)

> **"Intelligent Health Risk Assessment, Powered by AI"**

**MEDIPRED-X** is an enterprise-grade full-stack healthcare AI platform designed for multi-disease risk stratification and preventive clinical decision support. Built with a modern microservices architecture, MEDIPRED-X integrates 20 specialized machine learning pipelines with high-fidelity explainability, medical-grade PDF report exports, personal health analytics, and a comprehensive doctor/admin oversight console.

---

## 🌟 Key Features

- **20 Specialized AI Disease Modules**:
  - *Cardiovascular*: Hypertension, Cerebrovascular Stroke, Heart Failure.
  - *Metabolic & Endocrine*: Anemia, Thyroid Disease, Obesity & Metabolic Index, PCOS, Osteoporosis.
  - *Respiratory*: Bronchial Asthma, Pneumonia, Tuberculosis (TB), COPD.
  - *Infectious & Inflammatory*: Malaria, Dengue Fever, Viral Hepatitis.
  - *Neurological*: Alzheimer's Cognitive Disease, Parkinson's Disease.
  - *Cancer & Lesion Screening*: Cutaneous Skin Lesion (ABCDE criteria), Breast Neoplasm (FNA), Prostate Neoplasm (PSA).
- **Explainable AI (XAI)**:
  - Identifies specific contributing clinical factors, observed values, and medical reference ranges.
- **Dynamic Disease Form Engine**:
  - Automatically renders custom inputs (Sliders, Numbers, Radio, Select, Checkboxes, Image Uploads) per disease schema with built-in validation.
- **1-Click Viva Demo Presets**:
  - Instant autofill of Low/Moderate/High risk patient profiles across all 20 modules for seamless project demonstrations.
- **Medical PDF Report Generator**:
  - Instant downloadable, beautifully structured medical risk assessment summaries with clinical disclaimers.
- **Personal Health Analytics**:
  - Interactive Recharts visualizers (Risk Donut Chart, Category Bar Distribution, Assessment History Timeline).
- **Side-by-Side Assessment Comparison**:
  - Compare up to 3 longitudinal assessments to evaluate risk trajectory over time.
- **Administrator & Doctor Console**:
  - System telemetry KPIs, user directory management, and live Model Registry displaying actual validation benchmarks (Accuracy, Precision, Recall, F1, ROC-AUC, training datasets).
- **Enterprise Security**:
  - Spring Security 6 with JWT token refresh, BCrypt password hashing, role-based authorization (`ROLE_USER`, `ROLE_ADMIN`), and tamper-evident audit logging.
- **Modern Responsive SaaS UI**:
  - Plus Jakarta Sans typography, glassmorphism, animated risk gauge speedometer, and dark/light/system theme modes.

---

## 📐 System Architecture

MEDIPRED-X is structured across three decoupled layers:

1. **Frontend (`/frontend`)**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts.
2. **Backend API (`/backend`)**: Java 17/21, Spring Boot 3, Spring Security 6, Spring Data JPA, Hibernate, OpenAPI 3, OpenPDF.
3. **ML Microservice (`/ml-service`)**: Python 3.13, FastAPI, Scikit-Learn, Pandas, NumPy, Computer Vision feature extractors.
4. **Database**: PostgreSQL 16 (Production) / In-Memory H2 (Dev / Demo).

---

## 🚀 Quick Start Guide

### 1. Launch with Docker Compose (Recommended)
```bash
docker-compose up --build -d
```
- **Web App**: `http://localhost`
- **Swagger API Docs**: `http://localhost:8080/swagger-ui.html`
- **ML Health**: `http://localhost:8000/health`

### 2. Local Manual Startup

#### Step 1: Start ML Microservice
```bash
cd ml-service
pip install -r requirements.txt
python app/main.py
```

#### Step 2: Start Spring Boot Backend
```bash
cd backend
./mvnw spring-boot:run
```

#### Step 3: Start React Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 Default Demo Credentials

| Role | Email | Password | Access |
|---|---|---|---|
| **Admin Doctor** | `admin@medipredx.com` | `Admin@1234` | Full access, user directory, model registry, audit logs |
| **Demo Patient** | `demo@medipredx.com` | `Demo@1234` | 20 disease assessments, history, analytics, PDF reports |

---

## ⚖️ Clinical Safety Disclaimer

**MEDIPRED-X is an educational AI-assisted health risk screening and research tool.** The assessments and classifications provided by this application are probabilistic evaluations based on medical datasets and **do NOT constitute formal medical diagnoses, clinical advice, or prescriptions**. Users must always consult licensed healthcare professionals for formal clinical diagnoses and therapeutic guidance.
