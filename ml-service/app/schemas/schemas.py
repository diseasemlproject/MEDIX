from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

class FactorExplanation(BaseModel):
    feature: str
    feature_name: str
    patient_value: Any
    reference_range: str
    impact: str  # "High Positive Impact", "Moderate Positive Impact", "Low Impact", "Protective Factor"
    description: str

class PredictionRequest(BaseModel):
    disease_code: Optional[str] = None
    features: Dict[str, Any]

class PredictionResponse(BaseModel):
    disease_code: str
    disease_name: str
    prediction_result: str  # "LOW_RISK", "MODERATE_RISK", "HIGH_RISK", "POSITIVE", "NEGATIVE"
    risk_level: str  # "LOW", "MODERATE", "HIGH"
    risk_score: float = Field(..., ge=0.0, le=100.0)  # 0 to 100
    probability: Optional[float] = Field(None, ge=0.0, le=1.0)
    model_name: str
    model_version: str
    top_factors: List[FactorExplanation]
    clinical_notes: str
    disclaimer: str

class ModelMetric(BaseModel):
    disease_code: str
    disease_name: str
    category: str
    model_name: str
    model_version: str
    algorithm: str
    training_dataset: str
    dataset_source: str
    sample_size: int
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: Optional[float]
    status: str = "ACTIVE"
    training_date: str
    input_type: str  # "TABULAR", "IMAGE", "HYBRID"

class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    active_models: int
    diseases_supported: List[str]
