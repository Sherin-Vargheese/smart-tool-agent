import requests
import math
from langchain.tools import tool
from config import Config
from tavily import TavilyClient
from sqlalchemy import create_engine, text
from simpleeval import simple_eval, EvalWithCompoundTypes

# --- Safe DB engine initialization ---
try:
    engine = create_engine(Config.DATABASE_URL)
except Exception as e:
    engine = None
    print(f"[Tools] Warning: Database connection failed: {e}. query_database tool will be disabled.")


@tool
def calculator(expression: str) -> str:
    """
    Perform mathematical calculations.
    Use this tool ONLY for math, square roots, and arithmetic.
    Input should be a Python-style math expression like '2 + 3' or 'sqrt(144)'.
    """
    try:
        expression = expression.strip("'").strip('"')

        # Whitelist of safe math functions
        safe_functions = {
            "sqrt": math.sqrt,
            "pow": math.pow,
            "log": math.log,
            "log10": math.log10,
            "sin": math.sin,
            "cos": math.cos,
            "tan": math.tan,
            "ceil": math.ceil,
            "floor": math.floor,
            "abs": abs,
            "round": round,
            "pi": math.pi,
            "e": math.e,
        }

        evaluator = EvalWithCompoundTypes(functions=safe_functions)
        result = evaluator.eval(expression)
        return str(result)
    except Exception as e:
        return f"Error evaluating '{expression}': {str(e)}"


@tool
def get_weather(location: str) -> str:
    """
    Get the current weather for a specific city.
    Input should be a city name string.
    """
    api_key = Config.WEATHER_API_KEY
    if not api_key:
        return "Weather tool is disabled: WEATHER_API_KEY is not configured."

    url = (
        f"http://api.openweathermap.org/data/2.5/weather"
        f"?q={location}&appid={api_key}&units=metric"
    )
    try:
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            data = response.json()
            temp = data["main"]["temp"]
            desc = data["weather"][0]["description"]
            return f"The current temperature in {location} is {temp}°C with {desc}."
        else:
            return f"Weather API error {response.status_code}: {response.text}"
    except requests.exceptions.Timeout:
        return "Error: Weather API request timed out."
    except Exception as e:
        return f"Error: {str(e)}"


@tool
def web_search(query: str) -> str:
    """
    Search the internet for real-time news, current events, or general knowledge.
    """
    api_key = Config.SEARCH_API_KEY
    if not api_key:
        return "Web search tool is disabled: SEARCH_API_KEY is not configured."

    try:
        tavily = TavilyClient(api_key=api_key)
        response = tavily.search(query=query, search_depth="basic", max_results=3)
        results = [
            f"Title: {r['title']}\nContent: {r['content']}\nURL: {r['url']}"
            for r in response["results"]
        ]
        return "\n\n".join(results)
    except Exception as e:
        return f"Web search error: {str(e)}"


@tool
def query_database(query: str) -> str:
    """
    Run a SELECT SQL query against the internal database.
    Use this tool for reading data related to users, products, or company records.
    Input MUST be a valid SQL SELECT statement. Write operations are not permitted.
    """
    if engine is None:
        return "Database tool is disabled: connection could not be established at startup."

    # Restrict to SELECT only — prevent write operations via this tool
    normalized = query.strip().upper()
    if not normalized.startswith("SELECT"):
        return (
            "Only SELECT queries are permitted through this tool. "
            "Write operations (INSERT, UPDATE, DELETE, DROP, etc.) are not allowed."
        )

    # Block common SQL injection patterns
    forbidden_keywords = ["--", ";", "/*", "*/", "xp_", "exec(", "execute("]
    if any(kw in query.lower() for kw in forbidden_keywords):
        return "Query rejected: potentially unsafe SQL detected."

    try:
        with engine.connect() as connection:
            result = connection.execute(text(query))
            rows = result.fetchall()
            if not rows:
                return "Query executed successfully. No results found."
            # Return column names + rows for readability
            columns = list(result.keys())
            output = [str(dict(zip(columns, row))) for row in rows]
            return "\n".join(output)
    except Exception as e:
        return f"Database error: {str(e)}"


tools = [calculator, get_weather, web_search, query_database]
