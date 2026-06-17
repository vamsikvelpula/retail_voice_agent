# ResearchOS

ResearchOS is a production-grade AI-powered research assistant that automates research planning, query generation, web search, page scraping, evidence verification, and visual dashboard generation. 

It is designed with an Apple-quality dark glassmorphic design and runs a high-performance FastAPI backend coordinating an agentic pipeline, streaming data packages in real time using Server-Sent Events (SSE).

## Features

1. **Natural Language Research**: Users enter any question (e.g., "How many AirPods were sold this year?").
2. **7-Step Workflow**:
   - **Step 1: Plan** - Generates structured research targets.
   - **Step 2: Queries** - Generates targeted search queries.
   - **Step 3: Search** - Aggregates web results (Tavily/Serper with DuckDuckGo fallback).
   - **Step 4: Scrape (Context.dev)** - Deep scrapes pages to clean markdown.
   - **Step 5: Verify** - Cross-references claims and contradictions.
   - **Step 6: Synthesize** - Formulates summaries, figures, trends, and charts.
   - **Step 7: Dashboard** - Deploys dynamic visualizations and charts.
3. **Real-time SSE Streaming**: Direct live progress stepper and database log loading.
4. **Interactive Dashboard**:
   - Audit Meter (SVG Gauge)
   - Fact Audit Table (Supporting vs Conflicting references)
   - Verified Citations & Timeline
   - Interactive Recharts (Bar, Line, Area charts)
   - Unsplash Intelligence Gallery
   - suggested Follow-up Questions

---

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, TailwindCSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: FastAPI, Python 3.11, SQLite/PostgreSQL (SQLAlchemy).
- **Integrations**: Context.dev (Scraper API), Tavily/Serper (Search), OpenAI/Gemini/Claude (LLM routing).

---

## Quickstart

### Option A: Run via Docker Compose (Recommended)

1. Clone the repository and navigate to the project directory:
   ```bash
   cd research-os
   ```

2. Create a `.env` file in the root directory (use `backend/.env.example` as a template):
   ```bash
   cp backend/.env.example .env
   ```
   Add your API keys (`OPENAI_API_KEY`, `GEMINI_API_KEY`, or `ANTHROPIC_API_KEY`).

3. Spin up the entire stack:
   ```bash
   docker-compose up --build
   ```
   - Frontend dashboard will be active at `http://localhost:3000`
   - Backend API documentation is at `http://localhost:8000/docs`

---

### Option B: Local Manual Development

#### 1. Backend Setup (FastAPI)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy the environment variables example and configure keys:
   ```bash
   cp .env.example .env
   ```
5. Start the server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

#### 2. Frontend Setup (Next.js)

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The application will run at `http://localhost:3000`.

---

## API References

- `POST /api/research` - Streams the SSE event research progress.
- `GET /api/history` - Fetches all archived research runs.
- `GET /api/research/{task_id}` - Retreives a specific run's results.
- `DELETE /api/research/{task_id}` - Deletes a run.
- `POST /api/research/clear` - Clears database.
