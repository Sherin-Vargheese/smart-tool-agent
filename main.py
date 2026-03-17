from agent import run_agent
from config import Config


def run_cli():
    """
    CLI entry point for the Smart Tool Agent.
    Validates config at startup and exits cleanly on missing required keys.
    """
    print("\n--- Welcome to the Smart Tool Agent! ---")
    print("Type 'exit' to quit.\n")

    # Validate at startup — raises EnvironmentError if required keys are missing
    try:
        Config.validate()
    except EnvironmentError as e:
        print(f"[Startup Error] {e}")
        return

    # Each CLI session gets a fixed session ID
    session_id = "cli-session"

    while True:
        try:
            user_input = input("You: ").strip()

            if not user_input:
                continue

            if user_input.lower() in ("exit", "quit", "bye"):
                print("Goodbye!")
                break

            print("Thinking...\n")
            response = run_agent(user_input, session_id=session_id)
            print(f"Agent: {response['output']}\n")

        except KeyboardInterrupt:
            print("\nGoodbye!")
            break
        except Exception as e:
            print(f"[Error] {e}\n")


if __name__ == "__main__":
    run_cli()
