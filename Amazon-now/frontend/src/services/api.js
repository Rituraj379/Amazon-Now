// --- AMAZON NOW SERVICES LAYER ---
// Manages network communications between the React UI views and the FastAPI server ports.

const API_BASE_URL = "http://127.0.0.1:8001/api";

/**
 * Submits the user's natural language situation and optional budget constraints
 * along with their implicit search/order telemetry history data.
 * * @param {string} message - The raw conversational situation typed by the customer.
 * @param {number|null} budget - An optional numeric price ceiling threshold.
 * @returns {Promise<Object>} The structured AICopilotResponsePayload JSON object contract.
 */
export const sendCopilotMessage = async (message, budget = null) => {
  try {
    // 🔍 AUTOMATED TELEMETRY EXTRACTION ENGINE
    // Read the active persona profile object out of localized cache storage
    const savedUser = localStorage.getItem('amazon_now_user');
    const userProfile = savedUser ? JSON.parse(savedUser) : null;

    const payload = {
      message: message,
      // Ensure budget is passed safely as a float or omitted entirely if empty
      budget: budget ? parseFloat(budget) : null,
      // Inject the user history log map into the orchestrated payload schema contract
      user_profile: userProfile
    };

    // FIXED ENDPOINT ROUTE: Changed path sequence map from /agent/chat to /agent/chat
    const response = await fetch(`${API_BASE_URL}/agent/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server responded with status code: ${response.status}`);
    }

    const data = await response.json();
    console.log("📡 [AMAZON NOW COPIOT FETCH SUCCESS] Received payload contract:", data);
    return data;

  } catch (error) {
    console.error("❌ [AMAZON NOW COPIOT FETCH CRITICAL] Service communication error:", error.message);
    throw error;
  }
};