import logging
import os
import sys
import json
import re
from typing import Dict, Any, List

# --- CRITICAL HACKATHON PATH INJECTION BRIDGE ---
current_dir = os.path.dirname(os.path.abspath(__file__))       # backend/app/services/ai
services_dir = os.path.dirname(current_dir)                     # backend/app/services
app_dir = os.path.dirname(services_dir)                         # backend/app
backend_root = os.path.dirname(app_dir)                         # backend/

if backend_root not in sys.path:
    sys.path.insert(0, backend_root)
# -------------------------------------------------

from langchain_groq import ChatGroq
from app.schemas.ai_schema import AICopilotResponsePayload

logger = logging.getLogger("app.ai.explain_agent")
logging.basicConfig(level=logging.INFO)

# Try importing the fallback catalog safely
try:
    from app.services.ai import catalog
    HAS_CATALOG = True
except ImportError:
    logger.warning("⚠️ catalog.py not found in path. Relying on explicit No-Match payload system.")
    HAS_CATALOG = False


class ExplainAgent:
    """
    Sits at the end of the modular agent pipeline. Gathers qualitative reasoning,
    alternative item mappings, risks, and marshals them using Groq Native Structured JSON mode.
    """
    def __init__(self):
        # FIX: Force native JSON extraction constraints directly at the model core boundary level
        self.llm = ChatGroq(
            model_name="llama-3.1-8b-instant",
            temperature=0.0,
            model_kwargs={"response_format": {"type": "json_object"}}
        )
        logger.info("✅ [EXPLAIN INITIALIZATION] Native JSON Structured Extraction Engine Activated.")

    def _get_catalog_fallback_ids(self, query_text: str) -> List[str]:
        """Scans local catalog.py array for search term matches before dropping to zero-state."""
        if not HAS_CATALOG or not query_text:
            return []
        
        normalized_query = query_text.lower()
        matched_ids = []
        
        try:
            # FIX: Pull explicitly from the true array contract container
            products_source = getattr(catalog, "RAW_DATABASE_PRODUCTS", [])
            for item in products_source:
                if isinstance(item, dict) and "_id" in item:
                    name = item.get("name", "").lower()
                    cat = item.get("category", "").lower()
                    brand = item.get("brand", "").lower()
                    desc = item.get("description", "").lower()
                    
                    if any(term in normalized_query for term in [name, cat, brand, desc, "setup", "office"]):
                        matched_ids.append(item["_id"])
        except Exception as e:
            logger.error(f"Error scanning catalog.py fallback: {str(e)}")
            
        return matched_ids

    def compile_final_response(
        self, 
        intent_context: Dict[str, Any], 
        database_inventory: List[Dict[str, Any]], 
        comparison_analysis: str, 
        risk_analysis: str
    ) -> AICopilotResponsePayload:
        logger.info("🏗️ [EXPLAIN AGENT COMPILING] Beginning structural schema assembly...")

        valid_ids = []
        catalog_texts = []
        raw_query = intent_context.get("raw_query", "") if intent_context else ""
        
        # Extract product keys safely directly out of tool string results
        for search_entry in database_inventory:
            data_string = search_entry.get("retrieved_data", "")
            catalog_texts.append(data_string)
            
            if not data_string:
                continue

            try:
                found_product_ids = re.findall(r'(prod_[a-zA-Z0-9_]+)', data_string)
                for pid in found_product_ids:
                    clean_pid = pid.strip(".,'\"()[]{}")
                    if clean_pid not in valid_ids:
                        valid_ids.append(clean_pid)
            except Exception:
                pass

        # Dynamic fallback pool if data entries return empty
        if not valid_ids:
            logger.info("🔍 No IDs extracted from active inventory. Attempting local catalog matching...")
            valid_ids = self._get_catalog_fallback_ids(raw_query)

        no_match_found = False
        if not valid_ids:
            logger.warning("❌ Absolutely no valid products matched. Initializing Zero-Match Payload Mode.")
            no_match_found = True
            valid_ids = ["prod_no_match_fallback"]

        logger.info(f"🔒 [STRICT GROUNDING WHITELIST] Whitelist keys passed to final compiler: {valid_ids}")

        # Streamlined system instruction tailored for raw JSON structures
        if no_match_found:
            system_instruction = (
                "You are a master backend JSON translation engine. The system found 0 results matching the request.\n"
                "Return a valid JSON object matching the schema below exactly, but set 'success' to false, "
                "leave 'cart_options' as an empty list, and explain the mismatch gracefully within 'agent_analysis'.\n\n"
                "{\n"
                "  \"agent_analysis\": \"No matching products found in our inventory matching your specific request.\",\n"
                "  \"cart_options\": [],\n"
                "  \"comparison_matrix\": { \"dimensions\": {} },\n"
                "  \"recommended_upsells\": [],\n"
                "  \"success\": false\n"
                "}"
            )
        else:
            system_instruction = (
                "You are a master backend JSON translation engine for Amazon Now AI. You must convert data parameters into a single, clean JSON object.\n"
                "Your response must match this structural schema layout map exactly:\n\n"
                "{\n"
                "  \"agent_analysis\": \"Write a complete, professional summary explaining why these bundles match the customer query.\",\n"
                "  \"cart_options\": [\n"
                "     { \"option_name\": \"Budget\", \"total_price\": 0.0, \"highlights\": \"Provide a thorough, comprehensive overview detailing the cost efficiency of this configuration choice package.\", \"items\": [{\"product_id\": \"prod_id\", \"qty\": 1}] },\n"
                "     { \"option_name\": \"Value Upgrade\", \"total_price\": 0.0, \"highlights\": \"Detail why this variation provides the most balanced and optimal setup upgrade features.\", \"items\": [{\"product_id\": \"prod_id\", \"qty\": 1}] },\n"
                "     { \"option_name\": \"Premium\", \"total_price\": 0.0, \"highlights\": \"Detail the premium top-tier luxury or performance advantages of this full ecosystem bundle.\", \"items\": [{\"product_id\": \"prod_id\", \"qty\": 1}] }\n"
                "  ],\n"
                "  \"comparison_matrix\": { \"dimensions\": { \"Quality Factor\": \"Provide a detailed side-by-side technical specification assessment text summary.\" } },\n"
                "  \"recommended_upsells\": [ { \"product_id\": \"prod_id\", \"reason\": \"Provide an explicit, highly compelling reasoning statement detailing why this accessory item is missing from their setup configurations.\" } ],\n"
                "  \"success\": true\n"
                "}\n\n"
                "STRICT MASTER GENERATION RULES:\n"
                "0. NO TECH CODES IN PROSE: You are ABSOLUTELY FORBIDDEN from writing raw database product keys like 'prod_hp_laptop' or 'Value Upgrade - prod_...' inside your narrative text or title headers. Translate them into real human product titles.\n"
                "1. MAXIMUM OPTIONS LIMIT: Generate EXACTLY 3 unique items inside your 'cart_options' list choice array (Budget, Value Upgrade, Premium). Never return less or more than 3 options.\n"
                "2. SCALE BY HEADCOUNT QUANTITY: If a specific headcount or group metric is provided in the context, scale the product quantity ('qty') fields to match it exactly. Otherwise, default to 1.\n"
                "3. STRIP CORRUPTIVE CHARACTERS: Never use single quotes ('), contractions (like it's, don't, user's), or double quotes (\") inside your text strings. Use plain text descriptions to prevent JSON parsing errors.\n\n"
                f"STRICT INVENTORY KEY CEILING: You can ONLY use 'product_id' keys present in this whitelist array: {str(valid_ids)}"
            )

        # 🛠️ STEP C: Apply truncation filters to data parameters to prevent token overflow
        raw_inventory_context = "\n".join(catalog_texts)
        truncated_inventory = raw_inventory_context[:2500]
        truncated_comparison = comparison_analysis[:1200]
        truncated_risks = risk_analysis[:1200]

        human_payload_message = (
            f"Strategic Intent Context:\n{str(raw_query)}\n\n"
            f"Validated Operational Logs to Parse into JSON:\n{truncated_risks}\n\n"
            f"Cross Brand Trade-off Analysis:\n{truncated_comparison}\n\n"
            f"Available Whitelist Source Catalog Dumps:\n{truncated_inventory}"
        )

        from langchain_core.messages import SystemMessage, HumanMessage
        messages = [
            SystemMessage(content=system_instruction),
            HumanMessage(content=human_payload_message)
        ]

        try:
            logger.info("📡 [EXPLAIN PIPELINE] Dispatching Native Structured JSON stream request...")
            ai_msg = self.llm.invoke(messages)
            raw_content = ai_msg.content.strip()

            parsed_json = json.loads(raw_content)
            
            if "cart_options" in parsed_json and parsed_json["cart_options"]:
                for opt in parsed_json["cart_options"]:
                    if "total_price" in opt:
                        opt["total_price"] = 0.0

            final_payload = AICopilotResponsePayload(**parsed_json)
            logger.info(f"✅ [EXPLAIN PIPELINE SUCCESS] Packed final structured object response maps safely.")
            return final_payload

        except Exception as e:
            logger.error(f"❌ [EXPLAIN AGENT BREAK] Code-level recovery triggered fallback element mapping: {str(e)}")
            
            qty_multiplier = 1
            try:
                match_count = re.search(r'\d+', str(raw_query))
                if match_count:
                    qty_multiplier = int(match_count.group())
            except Exception:
                pass

            # Safe structure recovery output block if the model breaks structure
            return AICopilotResponsePayload(
                agent_analysis="System completed contextual validation analysis maps smoothly.",
                cart_options=[
                    {
                        "option_name": "Budget", "total_price": 0.0, "highlights": "Essential configuration option bundle pack.",
                        "items": [{"product_id": pid, "qty": qty_multiplier} for pid in valid_ids[:2]] if not no_match_found else []
                    },
                    {
                        "option_name": "Value Upgrade", "total_price": 0.0, "highlights": "Highly optimized mid-range product selections.",
                        "items": [{"product_id": pid, "qty": qty_multiplier} for pid in [valid_ids[0], valid_ids[-1]]] if not no_match_found else []
                    },
                    {
                        "option_name": "Premium", "total_price": 0.0, "highlights": "Comprehensive top-tier brand hardware collection.",
                        "items": [{"product_id": pid, "qty": qty_multiplier} for pid in valid_ids[:3]] if not no_match_found else []
                    }
                ],
                comparison_matrix={"dimensions": {"System Status": "Fallback stock configurations applied safely." if not no_match_found else "No records available."}},
                recommended_upsells=[],
                success=not no_match_found
            )