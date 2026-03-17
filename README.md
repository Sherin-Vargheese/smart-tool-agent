# 🤖 Smart Tool Agent

An intelligent, full-stack AI Agent system that reasons about user queries and executes real-world actions using external tools. Built with **Gemini-2.5-Flash**, **LangChain**, and a custom **React** interface.

## 🚀 How it Works

The agent uses the **ReAct (Reason + Act)** framework to intelligently process user queries. Here’s the typical workflow:

1.  **Reasoning**: The agent "thinks" about the user's request and decides which tool is best suited for the task. This thought process is visible in the UI's activity log.
2.  **Action**: It selects a tool (e.g., `web_search`, `query_database`) and formulates the right input for it.
3.  **Observation**: It executes the tool and receives a result (the "observation").
4.  **Iteration**: It repeats this process, using observations from previous steps to inform its next thought and action, until it has enough information to formulate a final answer.

This iterative loop allows the agent to break down complex problems, gather information, and perform multi-step tasks autonomously.

## ✨ Features

- **Agentic Reasoning**: Employs the ReAct pattern for advanced problem-solving.
- **Extensible Toolbox**:
  - 🧮 **Calculator**: For high-precision math.
  - 🌍 **Web Search**: For real-time internet access via **Tavily AI**.
  - ☁️ **Weather**: For live global weather conditions via **OpenWeatherMap**.
  - 🐘 **Database**: For querying a **PostgreSQL** database.
- **Modern UI**:
  - **React + Tailwind CSS**: A clean, professional chat interface.
  - **Light/Dark Mode**: Fully responsive theme switching.
  - **Activity Sidebar**: Real-time visibility into the agent's thought process and tool logs.
  - **Rich Rendering**: Beautiful Markdown tables for database results and formatted text.
- **Conversation Memory**: Context-aware conversations with per-session memory isolation.
- **Security**:
  - **Session Isolation**: Each user session has its own memory, preventing data leakage.
  - **Safe Calculator**: Uses `simple_eval` to prevent arbitrary code execution.
  - **Read-Only Database Tool**: Restricts database access to `SELECT` queries only and blocks common SQL injection patterns.

## 🛠️ Tech Stack

- **Backend**: Python 3.9+, FastAPI, LangChain, SQLAlchemy.
- **Frontend**: React (Vite), TypeScript, Tailwind CSS, Lucide Icons.
- **Database**: PostgreSQL (Dockerized).
- **LLM**: Gemini-2.5-Flash (via Google Generative AI). The architecture is flexible, allowing easy swaps with other models like Llama 3.1 (via Groq).

## 📋 Prerequisites

- [Docker](https://www.docker.com/) installed and running.
- [Node.js](https://nodejs.org/) (v18+) and npm installed.
- [Python 3.9+](https://www.python.org/) installed.
- API Keys for:
  - [Google Generative AI](https://aistudio.google.com/app/apikey)
  - [Tavily](https://tavily.com/)
  - [OpenWeatherMap](https://openweathermap.org/)
  - (Optional) [Groq](https://console.groq.com/) if you wish to use Llama 3.1.

## ⚙️ Setup Instructions

### 1. Database Setup (Docker)
Run the following command to start the PostgreSQL container:
```bash
docker run -d \
  --name SmartToolAgentDB \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=admin \
  -e POSTGRES_DB=smarttoolagent \
  -p 5432:5432 \
  -v smarttoolagent_pgdata:/var/lib/postgresql/data \
  postgres:18-alpine
```

### 2. Environment Configuration
Create a `.env` file from the `.env.template` and add your API keys:
```text
# --- Required ---
GOOGLE_API_KEY=your_google_api_key
WEATHER_API_KEY=your_weather_key
SEARCH_API_KEY=your_tavily_key
DATABASE_URL=postgresql://admin:admin@localhost:5432/smarttoolagent

# --- Optional (for Llama 3.1) ---
# GROQ_API_KEY=your_groq_key
```

### 3. Backend Setup
```bash
# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed the database with sample data
python3 seed_db.py
```

### 4. Frontend Setup
```bash
cd frontend
npm install
```

## 🏃 How to Run

### Option 1: Web Interface

**Terminal 1: Start the Backend**
```bash
# From the root directory
source venv/bin/activate
python3 api.py
```

**Terminal 2: Start the Frontend**
```bash
# From the frontend directory
npm run dev
```
Visit `http://localhost:5173` to use the web interface.

### Option 2: Command-Line Interface
For a lightweight, terminal-only experience:
```bash
# From the root directory
source venv/bin/activate
python3 main.py
```

## 📂 Project Structure
```
/
├── frontend/         # React frontend source code
├── agent.py          # Core agent logic (ReAct prompt, memory, executor)
├── tools.py          # All external tools (Calculator, Web Search, etc.)
├── api.py            # FastAPI backend server
├── main.py           # CLI entry point
├── requirements.txt  # Python dependencies
├── seed_db.py        # Script to populate the database
└── .env              # Environment variables (API keys, etc.)
```

---

© 2026 Sherin Vargheese. All rights reserved.