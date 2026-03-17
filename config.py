import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")
    SEARCH_API_KEY = os.getenv("SEARCH_API_KEY")
    DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///test.db")

    @staticmethod
    def validate():
        # --- Required keys: app cannot function without these ---
        required = {
            "GOOGLE_API_KEY": Config.GOOGLE_API_KEY,
        }

        # --- Optional keys: app degrades gracefully without these ---
        optional = {
            "WEATHER_API_KEY": Config.WEATHER_API_KEY,
            "SEARCH_API_KEY": Config.SEARCH_API_KEY,
        }

        placeholder_fragments = ["your_", "_here", "xxx", "placeholder"]

        def is_invalid(value):
            if not value:
                return True
            return any(frag in value.lower() for frag in placeholder_fragments)

        # Check required keys — raise immediately if any are missing
        missing_required = [k for k, v in required.items() if is_invalid(v)]
        if missing_required:
            raise EnvironmentError(
                f"Missing or invalid required environment variable(s): {', '.join(missing_required)}. "
                f"Please update your .env file."
            )

        # Check optional keys — warn but continue
        missing_optional = [k for k, v in optional.items() if is_invalid(v)]
        if missing_optional:
            print(
                f"[Config] Warning: Optional key(s) not set: {', '.join(missing_optional)}. "
                f"Related tools will be disabled."
            )

        print("[Config] Configuration loaded successfully.")

if __name__ == "__main__":
    Config.validate()
