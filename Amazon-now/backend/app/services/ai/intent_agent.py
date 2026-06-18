import logging
import os
from typing import Dict, Any, Optional
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate

# Configure explicit logging format for this agent layer
logger = logging.getLogger("app.ai.intent_agent")
logging.basicConfig(level=logging.INFO)

load_dotenv()

class IntentParsingAgent:
    """
    The main gateway for the Amazon Need2Done Copilot loop. 
    Parses abstract human situational requests, tracks context data boundaries, 
    and configures structural instruction tokens for downstream execution.
    """
    def __init__(self):
        self.model_name = "llama-3.1-8b-instant"
        self.api_key = os.getenv("GROQ_API_KEY")
        
        logger.info(f"🤖 [INTENT INITIALIZATION] Securing Llama instance pipeline using {self.model_name}...")
        if not self.api_key:
            logger.error("❌ [INTENT CRITICAL] GROQ_API_KEY value is missing from environment configurations.")
            raise ValueError("GROQ_API_KEY missing in .env")
            
        # Initialize cold-start low-latency inference engine
        self.llm = ChatGroq(
            model_name=self.model_name,
            temperature=0.0  # Kept strict to eliminate hallucinated variance
        )
        logger.info("✅ [INTENT INITIALIZATION] Groq LLM cluster binding completed with zero temperature.")

    def analyze_user_intent(
        self, 
        user_message: str, 
        budget: Optional[float] = None, 
        user_profile: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Deconstructs conversational inputs to extract semantic search goals,
        injects historical user profile traces, and applies structural constraints
        before querying the database.
        """
        logger.info(f"📨 [INTENT INBOUND] Processing human query payload: '{user_message}'")
        logger.info(f"💰 [INTENT BUDGET CONSTRAINT] Context pricing barrier set to: {f'₹{budget}' if budget else 'Unlimited'}")

        # Standardize an explicit baseline mapping for prompt injection
        budget_rule = (
            f"STRICTLY optimize choices to remain within a hard upper limit ceiling of ₹{budget} total cost." 
            if budget else "Focus purely on compiling a complete, high-value ecosystem package without upper limit boundaries."
        )

        # Extract telemetry tracking slices cleanly from the contextual user profile
        search_history_context = "No previous session logs found."
        order_history_context = "No purchase data available."
        
        if user_profile:
            recent_searches = user_profile.get("recent_searches", [])[-4:]  # Target last 4 searches
            recent_orders = user_profile.get("recent_orders", [])[-3:]      # Target last 3 orders
            
            if recent_searches:
                search_history_context = f"User last 4 searched items: {', '.join(recent_searches)}"
            if recent_orders:
                order_history_context = f"User historically bought these product IDs: {', '.join(recent_orders)}"
                
            logger.info(f"🧬 [INTENT CONTEXT SYNC] Loaded history context logs for: {user_profile.get('name', 'Anonymous')}")

        # Unified System Prompt: Infuses core rules, currency filters, and historical trace vectors
        system_prompt = (
            "You are the master intent processing brain of Amazon Now India AI.\n"
            "Your objective is to dissect natural language situations, isolate what the customer genuinely requires, "
            "and cleanly process financial thresholds into native Indian Rupees (INR / ₹).\n\n"
            
            "USER SESSION LOGS FOR PERSONALIZATION CONTEXT:\n"
            f"- Historical Search Activity: {search_history_context}\n"
            f"- Purchase Pattern Metrics: {order_history_context}\n\n"
            
            "CORE CRITICAL TASK:\n"
            "Analyze the incoming query. If the current request is ambiguous or short (e.g., 'accessories', 'more items', 'packs'), "
            "use the Historical Search Activity and Purchase Pattern Metrics above to infer what they want.\n"
            "For example, if they bought a 'laptop' recently and ask for 'accessories', prioritize matching keywords like 'mouse', 'keyboard', or 'riser'.\n\n"
            
            "STRICT CURRENCY GROUNDING RULE:\n"
            "- All budget variables and numeric constraints MUST be processed exclusively in native Indian Rupees (INR / ₹).\n"
            "- If a user specifies a limit or numeric boundary like 70000, treat it strictly as 70000.0.\n"
            "- NEVER divide, diminish, scale down, or convert the numbers based on assumptions of US Dollars (USD).\n"
            "- Pass the raw, full extracted Rupee value directly into your output schema constraint fields.\n\n"
            
            "INSTRUCTION RULES:\n"
            "1. KEYWORD EXTRACTION: Formulate 2-4 distinct, strictly SINGLE-WORD product category keywords.\n"
            "   - Use 'monitor' instead of 'large adjustable monitor'.\n"
            "   - Use 'keyboard' instead of 'mechanical ergonomic keyboard'.\n"
            "   - Use clean, highly relevant domain terms like: 'laptop', 'mouse', 'pasta', 'sauce', 'grocery', 'baby', 'diaper', 'wipes'.\n"
            f"2. OBSERVE CONSTRAINTS: {budget_rule}\n"
            "3. BUNDLE SEGMENTATION ANALYSIS:\n"
            "   - Instruct downstream agents to segment choice architectures into exactly 3 creative variations.\n"
            "   - If the intent targets tech/hardware, name the alternatives: 'Budget', 'Value Upgrade', 'Premium'.\n"
            "   - If the intent targets groceries/cooking items, name the alternatives contextually, such as: 'Essential Ingredients', 'Gourmet Package', 'Party / Bulk Pack'.\n"
            "   - If the intent targets childcare/baby needs, name the alternatives: 'Basic Starter Kit', 'Daily Care Combo', 'Full Nursery Bundle'.\n"
            "4. DYNAMIC DIMENSIONING: Determine 2-3 custom evaluation categories (dimensions) that make direct sense for this specific user request context."
        )

        try:
            prompt_template = ChatPromptTemplate.from_messages([
                ("system", system_prompt),
                ("human", "Analyze this request: {input_text}")
            ])
            
            logger.info("🧬 [INTENT PIPELINE] Compiling template nodes into unified LangChain Expression context...")
            chain = prompt_template | self.llm
            
            response = chain.invoke({"input_text": user_message})
            logger.info("📡 [INTENT OUTBOUND] Structural intent parsing compiled successfully from Groq.")
            
            return {
                "parsed_instructions": response.content,
                "applied_budget": budget if budget else 0.0,
                "raw_query": user_message
            }
            
        except Exception as e:
            logger.error(f"❌ [INTENT ROUTING FAILURE] Exception encountered in LangChain loop: {str(e)}")
            raise e

# Auto-log initialization when file module is imported by routers
logger.info("📡 [AGENT ASSEMBLY] intent_agent.py module loaded and verified clean.")