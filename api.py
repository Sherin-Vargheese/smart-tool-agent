import asyncio
import traceback
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from agent import run_agent

from google.api_core.exceptions import ResourceExhausted

app = FastAPI()

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    session_id: str = "default"  # Client passes a session ID for isolated memory


# --- Routes ---
@app.post("/chat")
async def chat(request: ChatRequest):
    print(f"[API] session={request.session_id} message={request.message!r}")
    try:
        loop = asyncio.get_running_loop()
        # Pass session_id so each user gets isolated memory
        response = await loop.run_in_executor(
            None, run_agent, request.message, request.session_id
        )

        steps = []
        for action, observation in response.get("intermediate_steps", []):
            steps.append({
                "thought": action.log,
                "tool": action.tool,
                "input": str(action.tool_input),
                "observation": str(observation),
            })

        return {
            "output": response["output"],
            "steps": steps,
        }
    
    except ResourceExhausted:
        raise HTTPException(
            status_code=429,
            detail="API quota exceeded. Please check your plan and billing details.",
        )

    except Exception as e:
        # Log the full traceback server-side
        traceback.print_exc()
        # Return a proper HTTP 500 — not a 200 with an error message
        raise HTTPException(status_code=500, detail=f"Agent error: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
