import logging
import os
import sys
from typing import Optional, Dict, Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from concurrent.futures import ThreadPoolExecutor

# Ensure the root directory is on the system path for local terminal executions
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import our specialized modular agent components
from services.ai.intent_agent import IntentParsingAgent
from services.ai.need_prediction import NeedPredictionAgent
from services.ai.comparison_agent import ComparisonAgent
from services.ai.risk_agent import RiskAgent
from services.ai.explain_agent import ExplainAgent
from schemas.ai_schema import AICopilotResponsePayload

# Configure explicit logging format for orchestration tracking
logger = logging.getLogger("app.routers.ai")
logging.basicConfig(level=logging.INFO)

router = APIRouter(prefix="/api/agent", tags=["ai_copilot"])

class ChatRequest(BaseModel):
    message: str = Field(..., description="The abstract user situational intent string")
    budget: Optional[float] = Field(None, description="Nullable budget cap threshold metric")
    user_profile: Optional[Dict[str, Any]] = Field(None, description="Active user telemetry profile context containing logs and history")


def run_orchestrated_copilot_pipeline(
    message: str, 
    budget: Optional[float] = None,
    user_profile: Optional[Dict[str, Any]] = None
) -> AICopilotResponsePayload:
    """
    Executes an optimized multi-agent pipeline over the input data.
    Safeguards thread pools against runtime exceptions (like Groq 429 errors).
    """
    logger.info("\n" + "="*70)
    logger.info("🚀 [SPEED-OPTIMIZED ORCHESTRATOR] Initiating parallelized sequence...")
    logger.info("="*70)

    # Initialize all modular agent classes
    intent_unit = IntentParsingAgent()
    prediction_unit = NeedPredictionAgent()
    comparison_unit = ComparisonAgent()
    risk_unit = RiskAgent()
    explain_unit = ExplainAgent()

    # --- ADVANCED QUANTITY ARITHMETIC & STRUCTURAL PAYLOAD BLUEPRINT ---
    quantity_instructions = (
        "\n\n[STRICT GENERATION BLUEPRINT & QUANTITY ARITHMETIC RULES]:\n"
        "You are an elite, concise product curation assistant for Amazon Now.\n"
        "1. STRICT MAXIMUM CARTS: Generate EXACTLY 3 alternative choices inside the 'cart_options' array. Never exceed 3 options.\n"
        "2. COMPULSORY OBJECT KEYS: Every object inside the 'cart_options' array MUST contain exactly: 'option_name', 'total_price' (set to 0), 'highlights', and 'items'.\n"
        "3. NESTED ITEMS ARRAY SCHEMA: Each item object inside the 'items' array MUST contain exactly: 'product_id' and 'qty'.\n"
        "4. EXCLUSIVE WHITELIST PRODUCT IDS: You are strictly forbidden from inventing IDs. Only use keys present in the provided database context.\n"
        "5. SCALE BY HEADCOUNT QUANTITY: If a headcount constraint is specified (e.g., '10 engineers', 'pasta for 4 people'), multiply the baseline quantity for essential elements by that number (e.g., set 'qty' to 10 or 4) inside your nested items array blocks. If NO group count is mentioned, default 'qty' to exactly 1.\n"
        "6. NO INTERNAL DOUBLE QUOTES: Never write double quotes inside descriptive strings or matrix fields. Use words like (14 inch) instead of symbols (14\")."
    )

    # Phase 1: Dissect User Intent & Inject Search/Order Profile Traces
    intent_context = intent_unit.analyze_user_intent(message, budget, user_profile=user_profile)

    # Phase 2: Query Live Neon DB for Inventory Rows via LangChain Tools
    harvested_inventory = prediction_unit.predict_required_inventory(intent_context)

    # --- 🛡️ CHECK FOR INTEGRATED NO-MATCH SAFETY OVERRIDES ---
    # Detects explicit zero-state flags passed from the inventory prediction tool layer
    is_zero_state = False
    for entry in harvested_inventory:
        if "NO_MATCH_FOUND" in str(entry.get("retrieved_data", "")):
            is_zero_state = True
            break

    comparison_analysis = "No brand trade-off analysis available for this category scenario query."
    risk_analysis = "No operational dependency omissions or accessory risk logs detected."

    if is_zero_state:
        logger.warning("⚠️ [ORCHESTRATOR BYPASS] Zero matches tracked. Fast-tracking empty layout maps straight to the compiler.")
    else:
        # --- SPEED OPTIMIZATION: CONCURRENT THREADED AGENT RUNS ---
        logger.info("⚡ [CONCURRENCY HUB] Spawning concurrent threads for Comparison and Risk evaluation...")
        with ThreadPoolExecutor(max_workers=2) as executor:
            future_comparison = executor.submit(comparison_unit.generate_comparisons, intent_context, harvested_inventory)
            future_risk = executor.submit(risk_unit.analyze_risks_and_upsells, intent_context, "", harvested_inventory)

            # 🛠️ Programmatic Exception Catching protects pipeline integrity against sudden API drops
            try:
                comparison_analysis = future_comparison.result()
            except Exception as comp_err:
                logger.error(f"⚠️ [CONCURRENCY MITIGATION] Comparison thread rate-limit or crash caught safely: {str(comp_err)}")
                comparison_analysis = "Trade-off matrices are temporarily unavailable due to request rate balancing restrictions."

            try:
                risk_analysis = future_risk.result()
            except Exception as risk_err:
                logger.error(f"⚠️ [CONCURRENCY MITIGATION] Risk thread rate-limit or crash caught safely: {str(risk_err)}")
                risk_analysis = "Accessory dependency evaluation logging suspended safely due to active rate constraints."

    # Phase 5: Marshal text summaries into strict structured Pydantic payload
    enriched_comparison = f"{comparison_analysis}\n\n{quantity_instructions}"

    final_json_payload: AICopilotResponsePayload = explain_unit.compile_final_response(
        intent_context=intent_context, 
        database_inventory=harvested_inventory,
        comparison_analysis=enriched_comparison,
        risk_analysis=risk_analysis
    )

    logger.info("\n" + "="*70)
    logger.info("🎯 [ORCHESTRATOR SUCCESS] Parallel multi-agent optimization executed flawlessly.")
    logger.info("="*70 + "\n")
    
    return final_json_payload


# --- FASTAPI LIVE WEB HANDLE ENDPOINT ---
@router.post("/chat", response_model=AICopilotResponsePayload)
async def execute_ai_shopping_copilot(payload: ChatRequest):
    """
    Exposes the completed multi-agent budget-aware shopping loop to the web.
    """
    try:
        response = run_orchestrated_copilot_pipeline(
            message=payload.message,
            budget=payload.budget,
            user_profile=payload.user_profile # Forward the profile context parameter down cleanly!
        )
        return response
    except Exception as e:
        logger.error(f"❌ [WEB ENDPOINT ERROR] Pipeline execution halted: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI Copilot Pipeline Error: {str(e)}")


# --- 🧪 LOCAL TERMINAL TESTING SANDBOX HOOK ---
if __name__ == "__main__":
    logger.info("🛠️ [TEST SETUP] Starting live terminal test run of your AI Copilot Engine...")
    test_intent = "I need accessories"
    test_budget = 50000.00
    
    mock_dev_profile = {
        "name": "Rahul Sharma",
        "role": "Senior Systems Engineer",
        "recent_searches": ["laptop", "mechanical keyboard", "4k monitor"],
        "recent_orders": ["prod_hp_laptop"]
    }
    
    try:
        test_result: AICopilotResponsePayload = run_orchestrated_copilot_pipeline(
            message=test_intent, 
            budget=test_budget, 
            user_profile=mock_dev_profile
        )
        print("\n" + "🔥" * 20)
        print("📊 TERMINAL SPEED TEST COMPLETED")
        print("🔥" * 20)
        print(f"🔹 Success Flag:      {test_result.success}")
        print(f"🔹 Strategic Review:  {test_result.agent_analysis}\n")
    except Exception as local_err:
        print(f"\n❌ [LOCAL TEST CRASH] Terminal execution aborted: {str(local_err)}")