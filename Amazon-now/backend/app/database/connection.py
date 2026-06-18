import os
import logging
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

# Initialize database logger
logger = logging.getLogger("app.database.connection")
load_dotenv()

def get_raw_db_connection():
    """
    Establishes an atomic low-level driver connection pooling wire directly to the cloud Neon server.
    Configures cursor engines to automatically output rows as structured dictionary maps.
    """
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        logger.error("❌ [CRITICAL] DATABASE_URL parameter completely missing from active .env context registry.")
        raise ValueError("DATABASE_URL environment configuration variable missing.")

    try:
        logger.info("🔌 [DATABASE TRANSACTION] Spinning up live driver connection to Neon instance...")
        conn = psycopg2.connect(db_url, cursor_factory=RealDictCursor)
        logger.info("✅ [DATABASE TRANSACTION] Active TCP socket bridge verified. Query stream initialized.")
        return conn
    except Exception as e:
        logger.error(f"❌ [DATABASE CONNECTION FAILURE] Connection request rejected by cloud host: {str(e)}")
        raise e