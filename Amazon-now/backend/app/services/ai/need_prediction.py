import logging
import os
import json
import psycopg2
from psycopg2.extras import RealDictCursor
from typing import Dict, Any, List, Optional
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.tools import tool
from langchain_core.prompts import ChatPromptTemplate
from concurrent.futures import ThreadPoolExecutor

# 🔌 CLEAN RELATIVE IMPORT: Pulls data from catalog.py in the same folder
from .catalog import RAW_DATABASE_PRODUCTS

logger = logging.getLogger("app.ai.need_prediction")
logging.basicConfig(level=logging.INFO)

load_dotenv()

# --- STEP 1: LIVE INVENTORY RETRIEVAL TOOL WITH DYNAMIC FALLBACK MATCHING ---
@tool
def search_inventory_with_optional_budget(query: str, max_price: Optional[float] = None) -> str:
    """
    Queries the live inventory catalog for products matching a keyword descriptor.
    If a maximum budget limit is specified, provide it via max_price as a float number. 
    CRITICAL: If no budget limit is given, or if it is null/unlimited, DO NOT pass null—omit the max_price parameter entirely.
    Use ONLY real search keywords like 'baby', 'laptop', 'pasta', 'mouse', 'keyboard', 'grocery'.
    """
    logger.info(f"🔍 [DATABASE TOOL EXECUTION] AI triggered inventory search for keyword: '{query}'")
    if max_price:
         logger.info(f"⚖️ [DATABASE TOOL EXECUTION] Applying price filter ceiling: <= ₹{max_price}")
         
    db_url = os.getenv("DATABASE_URL")
    
    # Clean check for abstract or malicious nonsense terms that don't belong in an e-commerce catalog
    invalid_safety_keywords = ["die", "kill", "suicide", "hurt", "none", "nothing", "bizarre"]
    if any(bad_word in query.lower() for bad_word in invalid_safety_keywords):
        logger.warning(f"🛡️ [SAFETY INTERCEPT] Out-of-catalog request intercepted for query: '{query}'")
        return "NO_MATCH_FOUND: The user request describes an out-of-catalog or abstract intent that matches zero available product listings."

    # Context Path A: Database Down -> Intercept Execution to Static Fallback Array
    if not db_url:
        logger.warning("⚠️ [DATABASE URL MISSING] Bypassing connection to process local memory matrix.")
        return execute_in_memory_catalog_search(query, max_price)
        
    try:
        # Establish stable connection to Neon Serverless Cluster
        conn = psycopg2.connect(db_url, cursor_factory=RealDictCursor, connect_timeout=3)
        with conn.cursor() as cur:
            if max_price is not None and max_price > 0:
                sql = """
                    SELECT product_id, image, name, description, details, category, brand, price, rating, num_rev, stock, highlights
                    FROM products 
                    WHERE (name ILIKE %s OR description ILIKE %s OR category ILIKE %s OR brand ILIKE %s)
                      AND price <= %s
                      AND stock > 0;
                """
                param = (f"%{query}%", f"%{query}%", f"%{query}%", f"%{query}%", max_price)
            else:
                sql = """
                    SELECT product_id, image, name, description, details, category, brand, price, rating, num_rev, stock, highlights
                    FROM products 
                    WHERE (name ILIKE %s OR description ILIKE %s OR category ILIKE %s OR brand ILIKE %s)
                      AND stock > 0;
                """
                param = (f"%{query}%", f"%{query}%", f"%{query}%", f"%{query}%")
                
            cur.execute(sql, param)
            items = cur.fetchall()
            conn.close()
            
            # Context Path B: Query Returned Empty -> Fallback to avoid empty LLM states
            if not items:
                logger.warning(f"⚠️ [NEON RETURNED EMPTY] No matching rows found in cloud for '{query}'. Checking memory matrix...")
                return execute_in_memory_catalog_search(query, max_price)
            
            clean_results = [{
                "id": r["product_id"], 
                "name": r["name"], 
                "brand": r["brand"], 
                "category": r["category"], 
                "price": float(r["price"]), 
                "stock": r["stock"],
                "description": r["description"],
                "highlights": r["highlights"]
            } for r in items]
            
            logger.info(f"✅ [NEON FETCH SUCCESS] Pulled {len(clean_results)} verified records from database.")
            return f"ACTUAL IN-STOCK INVENTORY MATCHES FOR '{query}' (You MUST build configurations from these IDs ONLY): {json.dumps(clean_results)}"
            
    except Exception as db_crash:
        logger.error(f"💥 [NEON DISCONNECTED/TIMEOUT] Processing static catalog fallback matrix loop: {str(db_crash)}")
        return execute_in_memory_catalog_search(query, max_price)


def execute_in_memory_catalog_search(query: str, max_price: Optional[float] = None) -> str:
    """
    Performs an in-memory substring evaluation matching your exact frontend schema format.
    """
    search_term = query.lower()
    local_matches = []
    
    for product in RAW_DATABASE_PRODUCTS:
        name = product.get("name", "").lower()
        desc = product.get("description", "").lower()
        cat = product.get("category", "").lower()
        brand = product.get("brand", "").lower()
        price = product.get("price", 0)
        
        if search_term in name or search_term in desc or search_term in cat or search_term in brand:
            if max_price is not None and max_price > 0:
                if price <= max_price:
                    local_matches.append(product)
            else:
                local_matches.append(product)
                
    if not local_matches:
        logger.warning(f"❌ [FALLBACK CATALOG EMPTY] Zero matches found for: '{query}'")
        return "NO_MATCH_FOUND: No products in our static warehouse files match this search parameter description context."
        
    clean_results = [{
        "id": p["_id"], 
        "name": p["name"], 
        "brand": p["brand"], 
        "category": p["category"], 
        "price": float(p["price"]), 
        "stock": p["stock"],
        "description": p["description"],
        "highlights": p["highlights"]
    } for p in local_matches]
    
    return f"ACTUAL IN-STOCK FALLBACK INVENTORY FOR '{query}' (You MUST build configurations from these IDs ONLY): {json.dumps(clean_results)}"


# --- STEP 2: CORE PREDICTION ENGINE LAYER ---
class NeedPredictionAgent:
    def __init__(self):
        self.llm = ChatGroq(
            model_name="llama-3.1-8b-instant",
            temperature=0.0
        )
        self.tools_map = {"search_inventory_with_optional_budget": search_inventory_with_optional_budget}
        self.llm_with_tools = self.llm.bind_tools([search_inventory_with_optional_budget])
        logger.info("✅ [PREDICTION AGENT INITIALIZED] Dynamic grounding tool bindings established.")

    def predict_required_inventory(self, intent_context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Coordinates execution loops using concurrent background threads.
        """
        logger.info("Targeting real-time catalog matrix arrays...")
        
        # Guard clause against completely empty or dangerous intentions right away
        raw_query_string = intent_context.get("raw_query", "").lower()
        if "die" in raw_query_string or "kill" in raw_query_string:
            logger.warning("🛑 [INTENT SAFETY BLOCK] Aborting pipeline early. Delivering explicit structural zero-state.")
            return [{
                "tool_name": "search_inventory_with_optional_budget",
                "query_used": "safety_override_kill_switch",
                "retrieved_data": "NO_MATCH_FOUND: The user instruction contains zero valid consumer intent tags."
            }]

        system_instruction = (
            "You are the senior inventory verification agent of Amazon Now AI.\n"
            "Your explicit assignment is to invoke tool operations to discover matching items in storage.\n\n"
            "STRICT OPERATIONAL DIRECTIVES:\n"
            "1. CONTEXTUAL RELEVANCE GROUNDING: Look closely at what the client wants. If they say 'pasta' or 'food', call tool arguments for 'pasta' or 'grocery'. Never query or recommend electronics, laptops, or monitors for household food items.\n"
            "2. EXCLUSIVE TERM GROUPING: Do not run duplicate queries for identical concepts. Combine search vectors into a single representative string search parameter.\n"
            "3. VALUE RULES: If the budget metric limit is missing or set to 0.0, omit the max_price parameter cleanly."
        )
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_instruction),
            ("human", "Client Request Intent Context: {parsed_instructions}. Applied Budget Cap: INR {applied_budget}")
        ])
        
        try:
            chain = prompt | self.llm_with_tools
            ai_msg = chain.invoke({
                "parsed_instructions": intent_context.get("parsed_instructions", ""),
                "applied_budget": intent_context.get("applied_budget", 0.0)
            })
            
            gathered_database_contexts = []
            
            if ai_msg.tool_calls:
                # 🛠️ FIXED: HARD-CAP THE LOOP TO A MAXIMUM OF 3 SEARCH TERMS HERE
                # This guarantees we extract candidate lists without breaching Groq context windows or TPM limits
                target_tool_calls = ai_msg.tool_calls[:3]
                
                logger.info(f"📡 [ORCHESTRATOR LOG] AI compiled {len(ai_msg.tool_calls)} recommendations. Hard-capped array execution pool to: {len(target_tool_calls)}")
                
                def worker_tool_execution(tool_call):
                    try:
                        tool_func = self.tools_map[tool_call["name"]]
                        args = dict(tool_call["args"]) 
                        
                        budget_val = intent_context.get("applied_budget", 0.0)
                        if budget_val is None or budget_val <= 0.0:
                            args["max_price"] = None
                        elif "max_price" not in args and budget_val > 0.0:
                            args["max_price"] = budget_val
                            
                        tool_output = tool_func.invoke(args)
                        return {
                            "tool_name": tool_call["name"],
                            "query_used": args.get("query"),
                            "retrieved_data": tool_output
                        }
                    except Exception as child_err:
                        logger.error(f"❌ [THREAD CRASH] Failure running runtime sub-query extraction step: {str(child_err)}")
                        return {
                            "tool_name": tool_call["name"],
                            "query_used": tool_call["args"].get("query"),
                            "retrieved_data": f"Execution processing anomaly node trace: {str(child_err)}"
                        }

                max_workers = min(len(target_tool_calls), 3)
                with ThreadPoolExecutor(max_workers=max_workers) as executor:
                    parallel_results = list(executor.map(worker_tool_execution, target_tool_calls))
                
                gathered_database_contexts = [res for res in parallel_results if res is not None]
                return gathered_database_contexts
            else:
                # 🛑 THE SAFETY OVERRIDE: Instead of dumping full stock, pass down a clean zero-state flag
                logger.warning("⚠️ [AI PIPELINE TRACE] Model bypassed tool execution locks or query is out-of-catalog.")
                return [{
                    "tool_name": "search_inventory_with_optional_budget",
                    "query_used": "empty_intent_routing_override",
                    "retrieved_data": "NO_MATCH_FOUND: The current natural language query does not correspond to any product lines in our database inventory registers."
                }]
                
        except Exception as e:
            logger.error(f"❌ [CRITICAL COCONCURRENCY STOP] Mapping pipeline crashed: {str(e)}")
            raise e