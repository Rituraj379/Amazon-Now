# Amazon NOW — AI-Powered Quick-Commerce Platform

**Amazon NOW** is an **end-to-end solution** for quick-commerce — a full-stack platform with a React + Redux storefront, a FastAPI backend, secure PayPal payments, and an AI Copilot that helps every **customer** discover, decide, and purchase in seconds.

---

## 1. Problem Statement & Solution

### Problem Statement

Quick-commerce customers are fundamentally different from traditional e-commerce customers. They often arrive with an immediate need and expect to complete their purchase within seconds, yet today's shopping experiences still rely heavily on search, browsing, and manual decision-making.

**How might we help customers discover, decide, and purchase what they need in the fastest and most effortless way possible?**

### Solution

**Amazon NOW** addresses this by embedding an **AI Copilot** directly into the **Amazon**-style shopping experience. Instead of forcing **customers** through search bars and product grids, the platform lets them describe what they need in natural language (text or voice). A **Multi-Agent AI Pipeline** (LangChain + LLM) interprets intent, predicts needs, compares options, flags risks, and explains recommendations — then triggers actions such as **add to cart** or **place order**.

As a true **end-to-end solution**, Amazon NOW covers the full customer journey — catalog, cart, checkout, orders, addresses, and PayPal payments — turning quick-commerce from a browse-and-click workflow into a conversational, decision-light experience built for speed.

**Key capabilities:**

| Area | What it delivers |
| --- | --- |
| AI Copilot UI | Chat panel so **customers** can shop in natural language with smart suggestions and action triggers |
| Multi-Agent Engine | Intent parsing, need prediction, comparison, risk analysis, and explainability for every **customer** request |
| Core Commerce | **Amazon**-grade product browsing, cart/checkout, auth, address book, order tracking, and admin panel |
| Secure Payments | Server-side PayPal Sandbox create/capture flow |
| Data & Security | JSON file storage, JWT auth (HS256), PBKDF2 password hashing, `.env` configuration |

---

## 2. Architecture

```
                          AMAZON NOW — AI-Powered Quick-Commerce Platform

  +--------------------------+    +----------------------+        +-------------------------------------+    +----------------------+
  |   FRONTEND (React+Redux) |    |  AI COPILOT (Front)  |        |          BACKEND (FastAPI)          |    |     DATA STORAGE     |
  |--------------------------|    |----------------------|        |-------------------------------------|    |----------------------|
  | - Browse Products        |    | - Chat & Ask         |        | AUTH & USER     | PRODUCT SERVICE   |    | JSON File Storage    |
  | - Cart & Checkout        |    | - Smart Suggestions  |        |  Register/Login |  Get Products     | -> | data/store.json      |
  | - User Authentication    |<-->| - Action Triggers    |  Text  |  JWT Auth       |  Details / Search |    |  - Users             |
  | - Address Management     |    | - Context Awareness  | <----> | ------------------------------------|    |  - Products          |
  | - Order Tracking         |    |                      |        | CART SERVICE    | ORDER SERVICE     |    |  - Orders            |
  | - User Profile           |    | AI Copilot UI        |        |  Add/Update/Rm  |  Place/History    |    |  - Addresses         |
  | - Admin Panel            |    | (Chat Panel/Widget)  |        |  Get Items      |  Status/Cancel    |    +----------------------+
  |                          |    +----------------------+        | ------------------------------------|
  | Runs on localhost:3000   |          ^                         | ADDRESS SERVICE | PAYMENT SERVICE   |    +----------------------+
  +-----------+--------------+          | AI Response             |  Add/Edit/Del   |  PayPal Create    |    |  AI COPILOT ENGINE   |
              |                         | (structured data)       |  Set Default    |  Capture / Status | <->|  (Backend)           |
              | HTTP/JSON (axios)       +-------------------------| ------------------------------------|    |----------------------|
              |                                                   | UTILITIES: Validation, Errors,      |    | Multi-Agent Pipeline |
              +-------------------------------------------------> |            Logging, CORS            |    | (LangChain + LLM)    |
                                                                  |                                     |    |  1. Intent Parsing   |
                                                                  | Runs on localhost:8000              |    |  2. Need Prediction  |
                                                                  +------------------+------------------+    |  3. Comparison       |
                                                                                     |                       |  4. Risk             |
                                                                                     v                       |  5. Explain          |
                                                              +--------------------------------------+       +----------------------+
                                                              |          PAYMENT GATEWAY             |
                                                              |  PayPal Sandbox (Server-side Capture)|
                                                              |  Secure Payments | Sandbox Environment|
                                                              +--------------------------------------+

  SECURITY: JWT Auth (HS256) | Password Hashing (PBKDF2) | Protected Routes & APIs | Environment Variables (.env) | CORS Enabled
```

### Layer overview

This **end-to-end solution** connects every layer so an **Amazon NOW customer** can move from discovery to payment without leaving the platform.

| Layer | Role | Tech |
| --- | --- | --- |
| **Frontend** | **Customer**-facing product browsing, cart/checkout, auth, addresses, orders, profile, admin | React 18, Redux, React Router, Axios, Tailwind CSS, lucide-react |
| **AI Copilot UI** | **Amazon** storefront chat widget for natural-language shopping, recommendations, and action triggers | Integrated chat panel in the storefront |
| **Backend** | REST APIs for users, products, cart, orders, addresses, payments, and AI | Python, FastAPI, Uvicorn, PayPal SDK |
| **AI Copilot Engine** | Multi-agent pipeline that parses intent and returns structured cart recommendations | LangChain + LLM (`/api/agent/chat`) |
| **Data Storage** | Persists users, products, orders, and addresses | JSON file at `fastapi-backend/data/store.json` |
| **Payment Gateway** | Secure checkout via PayPal Sandbox | Server-side order create and capture |

### Multi-Agent AI Pipeline

The backend AI Copilot Engine runs five specialized agents in sequence:

1. **Intent Parsing Agent** — understands what the **customer** wants from natural language
2. **Need Prediction Agent** — anticipates related or follow-up **customer** needs
3. **Comparison Agent** — compares products and surfaces the best options for the **customer**
4. **Risk Agent** — flags potential issues (budget, compatibility, stock)
5. **Explain Agent** — provides clear reasoning for each recommendation shown to the **customer**

The pipeline returns structured responses and recommended actions to the **Amazon NOW** frontend (e.g. curated cart options, add-to-cart triggers).

### Request flow

This **end-to-end solution** carries each **customer** from first visit to confirmed order:

1. The **customer** opens the **Amazon NOW** storefront at `http://localhost:3000` and browses or chats with the AI Copilot.
2. Frontend calls FastAPI at `http://localhost:8000` over HTTP/JSON (axios).
3. Authenticated requests carry a JWT (`Authorization: Bearer <token>`).
4. At checkout, the backend creates an order and PayPal handles payment capture server-side.
5. All commerce data is read/written to `data/store.json`; the AI layer enriches **customer** discovery and decision-making on top.

### Project layout

```
Amazon-Clone-master - C/
├── amazon-frontend/          React + Redux storefront (port 3000)
├── fastapi-backend/          FastAPI API + JSON store + AI hook (port 8000)
├── Amazon-now/               Next-gen AI copilot module (LangChain + Postgres)
├── ARCHITECTURE.txt          Detailed architecture notes
└── package.json              Root scripts to run all services
```

---

## 3. How to Run

Follow the steps below to run the full **Amazon NOW end-to-end solution** locally and walk through the complete **customer** journey — from sign-in to checkout.

### Prerequisites

- **Node.js** `>= 20.19.0`
- **Python** `3.11+`
- **PayPal Developer** account (Sandbox credentials for payments)

### Step 1 — Clone and configure

```bash
git clone <your-repo-url>
cd "Amazon-Clone-master - C"
```

Create `fastapi-backend/.env` (copy from `.env.example` if present):

```env
APP_NAME=Amazon NOW
JWT_SECRET=replace-with-a-strong-secret
PAYPAL_CLIENT_ID=your-sandbox-client-id
PAYPAL_SECRET=your-sandbox-secret
PAYPAL_API_BASE=https://api-m.sandbox.paypal.com
CORS_ORIGINS=http://localhost:3000
STORE_PATH=./data/store.json
```

Ensure `fastapi-backend/data/store.json` exists (it is auto-created on first backend run if missing).

### Step 2 — Install dependencies

From the project root:

```bash
npm run install:all   # root + frontend + Amazon-now frontend
npm run api:install   # Python venv + backend packages
```

### Step 3 — Start the application

**All services at once:**

```bash
npm run dev
```

| Service | URL |
| --- | --- |
| Frontend (storefront) | http://localhost:3000 |
| Backend API + docs | http://localhost:8000 (Swagger at `/docs`) |
| Amazon-now frontend | Vite dev server (see `Amazon-now/frontend`) |

**Or run individually:**

```bash
# Backend
cd fastapi-backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Frontend
cd amazon-frontend
npm run dev
```

### Demo credentials

Use these accounts to experience the platform as an **Amazon NOW customer**:

| Role | Email | Password |
| --- | --- | --- |
| User | `demo@example.com` | `1234` |

For PayPal checkout, approve payment in the popup with a **Sandbox personal account** from your PayPal Developer dashboard. No real money is charged — this completes the **end-to-end solution** flow for every **customer**.

### AI Copilot (advanced module)

The full multi-agent LangChain pipeline lives under `Amazon-now/backend`. See `ARCHITECTURE.txt` section 9 for Postgres/Groq setup and running that advanced **Amazon** AI module on port `8001`.

---
> Built for **Amazon HackOn** — making quick-commerce truly instant through the power of AI.



