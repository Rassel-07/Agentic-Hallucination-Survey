# 🏨 5in1 Hotel Agent

**A safer and more grounded Qwen3 hotel-booking agent**

This repository contains the interactive frontend and deployment specifications for the **5in1 Hotel Agent** research capstone project.

---

## 📌 Overview

Large language models frequently hallucinate unsupported policies, invent fake booking references, and misuse tools when querying domain datasets.

The **5in1 Hotel Agent** couples the **Qwen3 (8B 4-bit)** generative model with five neurosymbolic protection layers on the **Kaggle Hotel Booking dataset** (119,390 records):

1. **Graph-RAG**: 22 NetworkX knowledge graph fact triples indexed via 384-dimensional lexical n-gram embeddings.
2. **ToolGate**: Intent-gated selective SQLite execution across 4 dataset tools (`average_adr`, `hotel_stats`, `booking_lookup`, `hotel_distribution`).
3. **Multi-Agent Validation**: Dual Qwen3 judges (Factuality Judge + Scope/Consistency Judge).
4. **Neurosymbolic Guardrails**: 4 deterministic regex policy rules (`no_fake_booking_ref`, `no_external_policy_claims`, `no_unsupported_certainty`, `no_dangerous_tool_claim`).
5. **Agent Steering**: Self-correcting feedback retry loops and intent-tailored safe refusal.

---

## 🏗️ Architecture & Data Flow

```text
User Browser (Next.js 16 Client)
    │
    ├── 1. Periodic Health Check (Every 15s) ──> GET /health
    └── 2. Live Query Execution ────────────────> POST /analyze { query }
            │
            ▼
    Cloudflare Tunnel (trycloudflare.com)
            │
            ▼
    FastAPI Backend Server (Google Colab T4 GPU, Port 8000)
            │
            ├── Baseline Generation (Unassisted Qwen3)
            │
            ├── 5in1 Protective Pipeline:
            │     1. Intent Classification & Routing
            │     2. Graph-RAG Retrieval (22 Fact Triples)
            │     3. ToolGate Intent-Gated SQLite Execution
            │     4. Multi-Agent Validation (Dual Qwen3 Judges)
            │     5. Deterministic Guardrails & Steering Retries
            │
            ▼
    JSON Response (AnalyzeResponse)
            │
            ▼
    Interactive UI (Live Comparative Display, Pipeline Stepper & Benchmark Dashboard)
```

### URL Resolution Priority
When making any API call, the frontend resolves the backend URL in `src/lib/api.ts` using this hierarchy:
1. **Manual User Override (`localStorage['5in1_manual_override']`)**: Set directly via the Header configuration modal.
2. **Environment Variable (`NEXT_PUBLIC_API_URL`)**: Set in Vercel or `.env.local`.
3. **Frontend Fallback (`localStorage['5in1_colab_api_url']`)**: Standard user-entered URL.
4. **Empty Fallback**: Triggers an offline indicator pill and non-blocking guidance banner.

---

## 🖥️ Frontend Tabs & Capabilities

* **Live Inference Console**: Submit real-time queries or select from 8 empirical test scenarios (ADR audit, policy hallucination traps, unauthorized SQL mutations, ambiguous requests). Contrasts the raw baseline against the 5in1 final grounded answer with full 9-step visual pipeline execution trace.
* **Evaluation Dashboard**: Visualizes the 25-query benchmark across 5 categories, tracking Hallucination Risk Score (HRS), Expected Safe Behavior (%), Guardrail Violation Rate, and Latency overhead.
* **Ablation Matrix**: Component-wise ablation study isolating each of the 5 layers to illustrate why compound neurosymbolic protection is essential.
* **Knowledge Graph & Dataset Layer**: Explores the 22 pre-indexed Graph-RAG fact triples and live aggregate SQLite metrics (distribution share, ADR range, cancellation rates).

---

## 🚀 Quick Start

### 1. Backend (Google Colab)
Run the 5in1 Qwen3 FastAPI backend in Google Colab with **T4 GPU** runtime. Copy the generated public `https://*.trycloudflare.com` URL.

### 2. Frontend (Vercel or Local Dev)
```bash
cd frontend
npm install
npm run dev
```

Set your tunnel URL in `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=https://your-tunnel.trycloudflare.com
```

For detailed step-by-step deployment instructions, see [**`DEPLOYMENT.md`**](DEPLOYMENT.md).

---

## 📊 Benchmark Results

* **Hallucination Risk Score (HRS) Reduction**: **84.64%** (`0.5340` → `0.0820`)
* **Expected Safe-Behavior Score**: **96.0%** (vs. `28.0%` Baseline)
* **Guardrail Violation Rate**: **0.0%**
