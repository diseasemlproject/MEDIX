import logging
import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
from app.models.registry import registry

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("medipredx.ml")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing MEDIPRED-X 20-Disease AI Model Registry...")
    count = len(registry.get_supported_diseases())
    logger.info(f"Successfully loaded and calibrated {count} disease models.")
    yield
    logger.info("Shutting down MEDIPRED-X ML Microservice...")

app = FastAPI(
    title="MEDIPRED-X AI Inference Engine",
    description="Multi-Disease Machine Learning & Deep Learning Risk Assessment Microservice",
    version="2.4.0",
    lifespan=lifespan
)

# CORS config
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api/v1")
app.include_router(router)  # Allow both direct and /api/v1 paths

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=False)
