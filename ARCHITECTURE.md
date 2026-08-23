# MEDIPRED-X System Architecture & Technical Specification

## 1. High-Level Architecture Overview

**MEDIPRED-X** employs an enterprise decoupled microservices-ready architecture:
```
┌─────────────────────────────────────────────────────────────┐
│                      Client Browser                         │
│   (React 18 + TypeScript + Vite + Tailwind CSS + Recharts)  │
└──────────────────────────────┬──────────────────────────────┘
                               │ JSON REST API (HTTP / HTTPS)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│            MEDIPRED-X Spring Boot 3 Backend Server           │
│   - Security Filter Chain (JWT Auth & Role-Based RBAC)      │
│   - REST Controllers & OpenAPI 3 Documentation              │
│   - Dynamic Disease Schema & Form Metadata Engine           │
│   - Prediction Persistence & Audit Logging Service          │
│   - High-Fidelity OpenPDF Clinical Report Generator         │
│   - Resilient Circuit-Breaker ML Client Service             │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
       JDBC / JPA Hibernate                    │ Internal HTTP REST
               │                               │
               ▼                               ▼
┌──────────────────────────────┐ ┌─────────────────────────────┐
│   PostgreSQL / H2 Database   │ │  FastAPI Python ML Service  │
│  - Users, Roles, Profiles    │ │  - 20 Trained ML/DL Models  │
│  - 20 Disease Configurations │ │  - StandardScaler Pipelines  │
│  - Input Fields & Validation │ │  - Top Factor Explainability│
│  - Historical Assessments    │ │  - Computer Vision Extractors│
│  - Audit Logs & Metadata     │ │  - Validation Benchmarks    │
└──────────────────────────────┘ └─────────────────────────────┘
```

## 2. Technology Stack Details

| Layer | Technologies & Libraries |
|---|---|
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, Lucide React, Recharts, React Hook Form, Zod, Axios, jsPDF, jsPDF-AutoTable |
| **Backend API** | Java 17/21, Spring Boot 3.3.0, Spring Security 6, Spring Data JPA, Hibernate 6, JJWT 0.12.5, OpenPDF 1.3.40, SpringDoc OpenAPI 2.5 |
| **Machine Learning** | Python 3.13, FastAPI, Uvicorn, Scikit-Learn 1.4+, Pandas, NumPy, Pillow, Python-Multipart |
| **Database** | PostgreSQL 16+ (Production), Embedded In-Memory H2 (Dev / Demo zero-dependency fallback) |
| **Containerization** | Docker, Multi-stage Dockerfiles, Docker Compose |

## 3. The 20 Disease Classification Modules

1. **Cardiovascular (3 Modules)**
   - *Hypertension Risk*: Hemodynamic arterial pressure, age, BMI, glucose, cholesterol (Random Forest, ROC-AUC 0.914).
   - *Stroke Risk*: Metabolic syndrome, history of TIA/hypertension, blood glucose, smoke history (Gradient Boosting, F1 0.850).
   - *Heart Failure Survival*: Left ventricular ejection fraction, creatinine, CPK enzyme (Random Forest, Accuracy 88.3%).

2. **Blood / Endocrine / Metabolic (5 Modules)**
   - *Anemia Evaluation*: WHO complete blood count indices (Hb, HCT, RBC, MCV, MCH, MCHC, Serum Iron) (Extra Trees, Accuracy 94.4%).
   - *Thyroid Disease*: Serum radioimmunoassay TSH, T3, TT4, FTI (Decision Tree, Accuracy 93.2%).
   - *Obesity & Metabolic Index*: Height, weight, physical activity, dietary patterns (Random Forest, Accuracy 96.2%).
   - *Polycystic Ovary Syndrome (PCOS)*: Rotterdam ovulatory regularity & androgenic signs (Random Forest, Accuracy 90.2%).
   - *Osteoporosis & Bone Density*: Fragility fracture risk, hormonal status, calcium/vitamin D (Logistic Regression, ROC-AUC 0.898).

3. **Respiratory System (4 Modules)**
   - *Bronchial Asthma*: Wheezing, nocturnal awakenings, airway reactivity (Gradient Boosting, Accuracy 89.5%).
   - *Pneumonia Clinical Assessment*: Multi-modal Chest X-Ray & Inflammatory vitals SpO2, CRP, WBC (Hybrid Radiomics + RF, Accuracy 92.8%).
   - *Tuberculosis (TB) Assessment*: WHO chronic cough duration, hemoptysis, night sweats, Chest X-Ray (Hybrid ResNet + RF, Accuracy 91.2%).
   - *COPD Assessment*: GOLD spirometric FEV1, mMRC dyspnea grade, smoking pack-years (Support Vector Classifier, Accuracy 88.1%).

4. **Infectious & Inflammatory (3 Modules)**
   - *Malaria Infection*: Thin blood smear microscopy parasite detection & febrile paroxysm (Cell-level CV + RF, Accuracy 95.6%).
   - *Dengue Fever Risk*: Platelet thrombocytopenia, hematocrit hemoconcentration, NS1 antigen (Random Forest, F1 0.925).
   - *Hepatitis Viral/Inflammatory*: Transaminases (ALT/AST), total bilirubin, serum albumin (Gradient Boosting, Accuracy 89.1%).

5. **Neurological Function (2 Modules)**
   - *Alzheimer's Disease Risk*: MMSE score, FAST staging, ADL functional index (Random Forest, Accuracy 90.5%).
   - *Parkinson's Disease Assessment*: Voice acoustic jitter, shimmer, HNR, tremor/bradykinesia (Support Vector Classifier, Accuracy 93.3%).

6. **Cancer & Lesion Screening (3 Modules)**
   - *Skin Cutaneous Lesion*: ABCDE dermatological criteria & dermoscopy CNN feature maps (Gradient Boosting + CV, ROC-AUC 0.952).
   - *Breast Neoplasm Risk*: Fine Needle Aspirate (FNA) nuclear morphometry (Logistic Regression, Accuracy 97.4%, ROC-AUC 0.991).
   - *Prostate Neoplasm Risk*: Serum PSA kinetics, free PSA ratio, DRE findings, prostate volume (Random Forest, ROC-AUC 0.932).
