from agent import agent_executor

try:
    print("Testing agent with 'HI'...")
    response = agent_executor.invoke({"input": "HI"})
    print("Response:", response["output"])
except Exception as e:
    import traceback
    print("ERROR OCCURRED:")
    traceback.print_exc()
