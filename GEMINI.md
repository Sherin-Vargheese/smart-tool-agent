# GEMINI.md - Smart Tool Agent Project Overview

This document provides a concise overview of the "Smart Tool Agent" project for the Gemini CLI.

## 🚀 Project Overview

The Smart Tool Agent is a full-stack AI system that understands user queries and executes actions using external tools. It uses a **ReAct agent** with a **Gemini-2.5-Flash** model via LangChain.

- **Backend**: FastAPI (Python) serving the agent logic at `/chat`.
- **Frontend**: React (TypeScript/Vite) providing a web UI with an activity log.
- **CLI**: A command-line interface is available via `main.py`.

## 🛠️ Core Components

- **`agent.py`**: Contains the core agent logic, including the ReAct prompt, session-based memory management, and `AgentExecutor` construction.
- **`tools.py`**: Defines the tools available to the agent:
  - `calculator`: Safe math evaluation.
  - `get_weather`: Fetches weather from OpenWeatherMap.
  - `web_search`: Searches the web with Tavily.
  - `query_database`: Executes read-only SQL queries on a PostgreSQL database.
- **`api.py`**: The FastAPI backend that exposes the agent to the frontend.
- **`main.py`**: A CLI for interacting with the agent.
- **`frontend/src/App.tsx`**: The main component for the React UI.

## ⚙️ Tech Stack & Conventions

- **LLM**: `Gemini-2.5-Flash` (via `langchain-google-genai`).
- **Frameworks**: LangChain, FastAPI, React.
- **Database**: PostgreSQL.
- **Dependencies**:
  - Python: `requirements.txt`
  - Node.js: `frontend/package.json`
- **Configuration**: API keys and database URLs are managed via `.env` and loaded in `config.py`.
- **Security**: The agent uses per-session memory to prevent data leakage between users. The `query_database` tool is restricted to `SELECT` statements to prevent modifications to the database. The `calculator` tool uses `simple_eval` to prevent arbitrary code execution.