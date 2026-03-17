from langchain.agents import AgentExecutor, create_react_agent
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain.memory import ConversationBufferWindowMemory
from config import Config
from tools import tools


# --- LLM ---
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=Config.GOOGLE_API_KEY,
    temperature=0,
    convert_system_message_to_human=True,
)


# --- Prompt ---
template = """
You are a professional AI assistant.

If a tool returns structured data, format it as a Markdown table.

You can use the following tools:

{tools}

Use the following format:

Thought: reasoning about what to do
Action: tool name from [{tool_names}]
Action Input: input to the tool
Observation: tool result

When ready to respond:

Thought: I now have the final answer
Final Answer: response to the user

Conversation History:
{chat_history}

Question: {input}

Thought: {agent_scratchpad}
"""

prompt = PromptTemplate.from_template(template)


# --- Per-session memory store ---
# Each session_id gets its own ConversationBufferWindowMemory,
# preventing users from sharing or leaking each other's history.
_session_memory: dict[str, ConversationBufferWindowMemory] = {}


def _get_memory(session_id: str) -> ConversationBufferWindowMemory:
    """Return existing memory for a session, or create a new one."""
    if session_id not in _session_memory:
        _session_memory[session_id] = ConversationBufferWindowMemory(
            k=5,
            memory_key="chat_history",
            return_messages=False,
        )
    return _session_memory[session_id]


# --- Agent factory (stateless — memory is injected per call) ---
def _build_executor(memory: ConversationBufferWindowMemory) -> AgentExecutor:
    """Create a fresh AgentExecutor bound to the given memory."""
    agent = create_react_agent(
        llm=llm,
        tools=tools,
        prompt=prompt,
    )
    return AgentExecutor(
        agent=agent,
        tools=tools,
        memory=memory,
        verbose=True,
        max_iterations=10,
        handle_parsing_errors=True,
        return_intermediate_steps=True,
    )


# --- Public runner ---
def run_agent(user_input: str, session_id: str = "default") -> dict:
    """
    Invoke the agent for a given session.
    Each session_id has isolated memory so multi-user API calls
    cannot bleed into one another.
    """
    memory = _get_memory(session_id)
    executor = _build_executor(memory)
    return executor.invoke({"input": user_input})
