import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import the orchestrator router we built and tested
from app.routers.ai import router as ai_copilot_router

# Configure clean application logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("app.main")

# Initialize the primary FastAPI engine instance
app = FastAPI(
    title="Amazon Need2Done Copilot API",
    description="Multi-Agent Predictive Inventory & Cart Orchestrator System",
    version="1.0.0"
)

# --- CONFIGURING FRONTEND COMMUNICATIONS (CORS) ---
# This ensures your React frontend (port 5173/3000) can securely fetch data from port 8001
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows smooth cross-communication during your hackathon build
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- REGISTER THE SUB-ROUTER LINKS ---
app.include_router(ai_copilot_router)

@app.get("/")
def read_root_health_check():
    """
    Basic health check node to verify the host status.
    """
    logger.info("🛰️ [HEALTH CHECK] Root portal pinged.")
    return {
        "status": "healthy",
        "service": "Amazon Need2Done Copilot Engine",
        "active_ports": 8001
    }

logger.info("🚀 [SYSTEM INIT] backend/app/main.py configuration successfully compiled.")