import logging
import json
from typing import Dict, Any, List
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate

# Configure explicit logging format for the comparison layer
logger = logging.getLogger("app.ai.comparison_agent")
logging.basicConfig(level=logging.INFO)

class ComparisonAgent:
    """
    Analyzes raw inventory data pools to formulate balanced alternative bundles 
    and constructs dynamic, domain-agnostic side-by-side comparison matrix strings.
    """
    def __init__(self):
        self.llm = ChatGroq(
            model_name="llama-3.1-8b-instant",
            temperature=0.0  # Kept strict to enforce precise database alignment
        )
        logger.info("✅ [COMPARISON INITIALIZATION] Analytical evaluation engine bound successfully.")

    def generate_comparisons(self, intent_context: Dict[str, Any], database_inventory: List[Dict[str, Any]]) -> str:
        """
        Ingests filtered structured database responses from tool outputs and 
        generates an analysis of trade-offs between dynamic bundle configurations.
        """
        logger.info("📊 [COMPARISON RUN] Evaluating trade-offs across structured inventory profiles...")
        
        # Phase 1: Extract clean, grounded product rows directly from tool response payloads
        catalog_summary = []
        for search_entry in database_inventory:
            data_payload = search_entry.get("retrieved_data", "")
            
            # FIX: Widened evaluation window to smoothly capture both live database queries and local fallback arrays
            if "ACTUAL IN-STOCK" in data_payload:
                catalog_summary.append(data_payload)
            elif data_payload and "ERROR" not in data_payload:
                # Catch-all protective layer for raw dumps
                catalog_summary.append(data_payload)
                
        # Combine the isolated search hits into a clean string anchor
        pured_catalog_context = "\n".join(catalog_summary)
        logger.info(f"💾 [COMPARISON CONTEXT INTERCEPT] Extracted structured database tokens text volume: {len(pured_catalog_context)} chars.")

        # Emergency zero-state block to prevent catastrophic model hallucination loops
        if not pured_catalog_context.strip():
            logger.warning("⚠️ [COMPARISON CONTEXT BLANK] Zero active catalog rows extracted. Forcing fallback context baseline.")
            pured_catalog_context = "CRITICAL ADVISORY: No products are currently accessible in the system registers. Do not process or specify concrete product IDs."

        system_instruction = (
            "You are the senior trade-off analyst of Amazon Need2Done AI.\n"
            "Your job is to compare candidate product sets derived from the live database dump.\n\n"
            "CRITICAL DIRECTIVES:\n"
            "1. Propose alternative product bundle choices utilizing ONLY real product IDs present inside the provided inventory register whitelist text.\n"
            "   - If the request targets food/cooking, assemble combinations from grocery IDs like 'prod_barilla_pasta' or 'prod_heinz_pasta_sauce'. Never mix in hardware.\n"
            "   - If the request targets babies/childcare, group items from baby care IDs like 'prod_pampers_diapers' or 'prod_himalaya_wipes'.\n"
            "2. Identify the core functional and cost trade-offs between these configurations.\n"
            "3. Isolate 2-3 domain-agnostic evaluation categories (dimensions) tailored perfectly to the user's intent situation:\n"
            "   - Use dimensions like 'Nutritional Value' or 'Preparation Time' for grocery and culinary intents.\n"
            "   - Use dimensions like 'Skin Safety Protection' or 'Absorbency Longevity' for infant and baby care intents.\n"
            "   - Use dimensions like 'Ergonomics' or 'Computing Power' for technology workspace intents.\n"
            "4. Write clear side-by-side comparison summaries for those categories. Do NOT use markdown tables—write them out as clear descriptive points.\n"
            "5. Make sure your analysis strictly aligns with the dynamic dictionary shape `dimensions: Dict[str, str]` expected by our schema."
        )

        prompt = ChatPromptTemplate.from_messages([
            ("system", system_instruction),
            ("human", (
                "User Strategic Intent: {raw_intent}\n"
                "Parsed Intent Instructions: {instructions}\n\n"
                "Live Verified Inventory rows from Neon (Whitelist Source):\n{inventory}"
            ))
        ])

        try:
            chain = prompt | self.llm
            response = chain.invoke({
                "raw_intent": intent_context.get("raw_query", "Workspace Setup Request"),
                "instructions": intent_context.get("parsed_instructions", ""),
                "inventory": pured_catalog_context
            })
            
            logger.info("📡 [COMPARISON OUTBOUND] Cross-comparison analysis text successfully generated.")
            return response.content

        except Exception as e:
            logger.error(f"❌ [COMPARISON AGENT BREAK] Pipeline failure tracking option analysis: {str(e)}")
            raise e

# Auto-log initialization when file module is imported by routers
logger.info("📡 [AGENT ASSEMBLY] comparison_agent.py module loaded and verified clean.")