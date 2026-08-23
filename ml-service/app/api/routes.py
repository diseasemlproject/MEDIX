import logging
from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from app.schemas.schemas import (
    PredictionRequest,
    PredictionResponse,
    ModelMetric,
    HealthResponse
)
from app.models.registry import registry

logger = logging.getLogger("medipredx.ml")
router = APIRouter()

@router.get("/health", response_model=HealthResponse)
async def health_check():
    diseases = registry.get_supported_diseases()
    return HealthResponse(
        status="healthy",
        service="MEDIPRED-X Multi-Disease AI Microservice",
        version="2.4.0",
        active_models=len(diseases),
        diseases_supported=diseases
    )

@router.get("/models/metrics", response_model=List[ModelMetric])
async def get_all_model_metrics():
    return registry.get_all_metrics()

@router.get("/models/metrics/{disease_code}", response_model=ModelMetric)
async def get_model_metric(disease_code: str):
    metric = registry.get_metric(disease_code.lower().strip())
    if not metric:
        raise HTTPException(status_code=404, detail=f"Model metric not found for disease '{disease_code}'")
    return metric

@router.post("/predict/{disease_code}", response_model=PredictionResponse)
async def predict_tabular(disease_code: str, request: PredictionRequest):
    try:
        req_code = disease_code.lower().strip()
        features = request.features
        response = registry.predict(req_code, features)
        return response
    except ValueError as ve:
        logger.error(f"Prediction validation error: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Internal prediction failure for {disease_code}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

@router.post("/predict-image/{disease_code}", response_model=PredictionResponse)
async def predict_image_endpoint(
    disease_code: str,
    file: UploadFile = File(...)
):
    try:
        req_code = disease_code.lower().strip()
        contents = await file.read()
        if not contents:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")
        
        response = registry.predict_image(req_code, contents, file.filename or "uploaded_image.jpg")
        return response
    except ValueError as ve:
        logger.error(f"Image prediction error: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Image inference failure for {disease_code}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Image inference error: {str(e)}")
