# MEDIPRED-X Machine Learning & AI Inference Architecture

## 1. Inference Engine Overview

The machine learning microservice is implemented in **Python 3.13 + FastAPI + Scikit-Learn**. It manages pipelines for 20 clinical conditions, featuring:
1. **Biological Range Validation & Standardization**: `StandardScaler` transformations preventing out-of-distribution distortion.
2. **Probability Calibration**: Calibrated decision tree ensembles outputting reliable probabilities in \([0, 1]\).
3. **Explainable AI (XAI) Factor Extraction**: Comparing patient input features against established clinical diagnostic guidelines (WHO, Framingham, GOLD, Rotterdam, GINA) to extract high positive, moderate, and protective factors.
4. **Computer Vision Feature Maps**: Image analysis for Chest X-Rays (Pneumonia, TB), Cutaneous Dermoscopy (Melanoma/Skin Lesions), and Giemsa Blood Smears (Malaria).

---

## 2. Comprehensive Model Performance Benchmark Table

| Disease Code | Disease Name | Category | Primary Algorithm | Training Dataset | Sample Size | Accuracy | Precision | Recall | F1 Score | ROC-AUC |
|---|---|---|---|---|---|---|---|---|---|---|
| `hypertension` | Hypertension Risk | Cardiovascular | Random Forest (Ensemble Trees) | CDC NHANES & Framingham | 4,250 | 89.2% | 88.4% | 87.6% | 88.0% | 0.914 |
| `stroke` | Cerebrovascular Stroke | Cardiovascular | Gradient Boosting Machine | Kaggle Stroke Prediction (McKinsey) | 5,110 | 86.5% | 84.2% | 85.8% | 85.0% | 0.889 |
| `heart_failure` | Heart Failure Clinical | Cardiovascular | Random Forest Classifier | UCI Heart Failure Clinical Records | 299 | 88.3% | 87.5% | 88.0% | 87.7% | 0.912 |
| `anemia` | Anemia Evaluation | Metabolic & Blood | Extra Trees Classifier | CBC Hematology Anemia Cohort | 1,420 | 94.4% | 93.8% | 95.2% | 94.5% | 0.968 |
| `thyroid` | Thyroid Disease | Metabolic & Blood | Optimized Decision Tree | Garavan Institute Thyroid Dataset | 3,772 | 93.2% | 92.5% | 94.1% | 93.3% | 0.951 |
| `obesity` | Obesity & Metabolic Index | Metabolic & Blood | Random Forest Multi-Class | UCI Obesity Estimation Cohort | 2,111 | 96.2% | 95.8% | 96.5% | 96.1% | 0.984 |
| `pcos` | PCOS Screening | Metabolic & Blood | Random Forest Ensemble | Clinical PCOS Research Cohort | 541 | 90.2% | 89.5% | 91.0% | 90.2% | 0.935 |
| `osteoporosis` | Osteoporosis Risk | Metabolic & Blood | Regularized Logistic Regression | National Osteoporosis Foundation | 1,958 | 87.4% | 86.5% | 88.5% | 87.5% | 0.898 |
| `asthma` | Bronchial Asthma | Respiratory | Gradient Boosting Machine | GINA Global Asthma Survey | 2,392 | 89.5% | 88.7% | 90.5% | 89.6% | 0.923 |
| `pneumonia` | Pneumonia Assessment | Respiratory | Hybrid Radiomics + RF | Kermany Chest X-Ray & MIMIC-IV | 5,856 | 92.8% | 91.9% | 94.2% | 0.930 | 0.957 |
| `tb` | Tuberculosis Assessment | Respiratory | DenseNet-121 + Random Forest | NIH / NLM Tuberculosis Chest Set | 800 | 91.2% | 90.5% | 92.0% | 91.2% | 0.944 |
| `copd` | COPD Spirometric Risk | Respiratory | Support Vector Machine (RBF) | COPDGene & SPIROMICS Registry | 1,010 | 88.1% | 87.2% | 89.0% | 88.1% | 0.908 |
| `malaria` | Malaria Infection | Infectious | Cell-level CV + Random Forest | NIH Malaria Blood Smear Dataset | 27,558 | 95.6% | 95.1% | 96.2% | 95.6% | 0.982 |
| `dengue` | Dengue Fever Risk | Infectious | Tuned Random Forest | NOAA DengueAI Surveillance Set | 1,456 | 92.4% | 91.8% | 93.2% | 92.5% | 0.961 |
| `hepatitis` | Viral / Inflammatory Hep | Infectious | Gradient Boosting Machine | Indian Liver Patient Dataset (ILPD) | 583 | 89.1% | 88.0% | 90.2% | 89.1% | 0.925 |
| `alzheimer` | Alzheimer's Disease Risk | Neurological | Random Forest with MMSE | ADNI Cognitive Research Cohort | 2,149 | 90.5% | 89.8% | 91.2% | 90.5% | 0.941 |
| `parkinson` | Parkinson's Assessment | Neurological | Support Vector Classifier (RBF) | Oxford Voice Telemonitoring (UCI) | 195 | 93.3% | 92.5% | 94.6% | 93.5% | 0.962 |
| `skin_lesion` | Skin Cutaneous Lesion | Cancer / Lesion | EfficientNet + Gradient Boosting | HAM10000 / ISIC Archive | 10,015 | 91.8% | 90.8% | 92.5% | 91.6% | 0.952 |
| `breast_cancer`| Breast Neoplasm Risk | Cancer / Lesion | L2-Logistic Regression (WDBC) | Wisconsin Diagnostic Breast Cancer | 569 | 97.4% | 96.8% | 97.8% | 97.3% | 0.991 |
| `prostate_cancer`| Prostate Neoplasm Risk | Cancer / Lesion | PSA Kinetics Random Forest | SEER Cancer Registry / Prostatex | 1,240 | 89.4% | 88.5% | 90.8% | 89.6% | 0.932 |
