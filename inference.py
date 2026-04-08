import requests
import json
import time
import os

API_URL = os.getenv("APP_URL", "http://localhost:3000")

def run_episode(difficulty="easy"):
    print(f"[START] Starting episode with difficulty: {difficulty}")
    
    # Reset
    response = requests.post(f"{API_URL}/reset", json={"difficulty": difficulty})
    state = response.json()
    
    done = False
    total_reward = 0
    step_count = 0
    
    while not done:
        step_count += 1
        # Simple heuristic agent
        action = decide_action(state)
        print(f"[STEP] Action: {json.dumps(action)}")
        
        # Step
        response = requests.post(f"{API_URL}/step", json={"action": action})
        result = response.json()
        
        state = result["observation"]
        done = result["done"]
        reward = result["reward"]
        total_reward += reward
        
        print(f"[STEP] Reward: {reward}, Info: {result['info']}")
        
        if step_count >= 25: # Safety break
            break
            
    print(f"[END] Episode finished. Total Reward: {total_reward}")

def decide_action(state):
    tasks = state["tasks"]
    # Find first pending task with all dependencies met
    for task in tasks:
        if task["status"] == "pending":
            deps_met = True
            for dep_id in task["dependencies"]:
                dep = next((t for t in tasks if t["id"] == dep_id), None)
                if not dep or dep["status"] != "completed":
                    deps_met = False
                    break
            if deps_met:
                return {"type": "execute_task", "taskId": task["id"]}
    
    return {"type": "skip"}

if __name__ == "__main__":
    run_episode("easy")
