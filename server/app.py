import importlib
import os
import sys
# Add root to sys.path so it can find env, agents, etc.
sys.path.append(os.getcwd())
from fastapi import FastAPI, Body
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any

import yaml

from env.env import Env as VichaarEnv
from decision.policy import Policy
from agents import make_agents
from configs.env_config import ACTIONS

# ───────────────────────────────────────────────────────────
# FastAPI application
# ───────────────────────────────────────────────────────────
app = FastAPI(title="Vichaar-Core Backend")

# CORS Middleware to allow React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize shared RL system
env = VichaarEnv()
agents = make_agents()
policy = Policy(agents)

# ───────────────────────────────────────────────────────────
# Endpoints
# ───────────────────────────────────────────────────────────

@app.post("/reset")
def reset(payload: Dict[str, Any] = Body(default={})):
    task_id = payload.get("task_id", "supply_chain_collapse")
    seed = payload.get("seed", 42)
    obs = env.reset(task_id=task_id, seed=seed)
    
    return {
        "metrics": obs.get("metrics", {}),
        "scenario": obs.get("scenario", task_id),
        "step": 0
    }

@app.post("/step")
async def step(action: Dict[str, Any] = Body(default={})):
    act_str = action.get("action", "")
    is_valid = act_str in ACTIONS and act_str != ""

    if not is_valid:
        state = env.state()
        try:
            act_str, board, votes = await policy.run_step(state)
            if act_str not in ACTIONS or not act_str:
                act_str = "invest_in_safety"
                board = []
                votes = {}
        except Exception:
            act_str = "invest_in_safety"
            board = []
            votes = {}

        obs, reward, done, info = env.step(
            act_str, messages=board, agent_votes=votes
        )
    else:
        obs, reward, done, info = env.step(act_str)

    # Flatten metrics to array
    metrics_dict = obs.get("metrics", {})
    metrics_list = [
        metrics_dict.get("expected_profit", 0),
        metrics_dict.get("env_impact", 0),
        metrics_dict.get("public_sentiment", 0),
        metrics_dict.get("legal_risk", 0),
        metrics_dict.get("cost", 0)
    ]

    # Compute explicit phase from source mapping
    source = info.get("decision_source", "agents")
    phase_mapping = {
        "ceo": "override",
        "safe_mode": "safe_mode",
        "coordinator": "decision",
        "agents": "voting"
    }

    return {
        "action": act_str,
        "decision_source": source,
        "collaborated": info.get("collaborated", False),
        "metrics": metrics_list,
        "metrics_delta": info.get("metrics_trend", []),
        "agent_votes": obs.get("agent_votes", {}),
        "agent_messages": obs.get("agent_messages", {}),
        "lookahead_ranking": info.get("lookahead_ranking", []),
        "active_penalties": info.get("active_penalties", []),
        "current_phase": phase_mapping.get(source, "decision")
    }

@app.get("/state")
def get_state():
    state = env.state()
    history = state.get("history", [])
    last_decision = history[-1] if history else None
    
    return {
        "metrics": state.get("metrics", {}),
        "step": state.get("step_count", 0),
        "last_decision": last_decision,
        "scenario": state.get("scenario", "unknown"),
        "history": history
    }

@app.post("/run")
async def run_episode(payload: Dict[str, Any] = Body(default={})):
    """Run a full episode (up to 30 steps) and return trajectory"""
    task_id = payload.get("task_id", "supply_chain_collapse")
    seed = payload.get("seed", 42)
    
    env.reset(task_id=task_id, seed=seed)
    
    done = False
    step_num = 0
    trajectory = []
    
    while not done and step_num < 30:
        state = env.state()
        try:
            act_str, board, votes = await policy.run_step(state)
            if not act_str in ACTIONS: act_str = "invest_in_safety"
        except Exception:
            act_str = "invest_in_safety"
            board = [] ; votes = {}

        obs, reward, done, info = env.step(act_str, messages=board, agent_votes=votes)
        
        trajectory.append({
            "step": step_num + 1,
            "action": act_str,
            "decision_source": info.get("decision_source", "agents"),
            "reward": float(reward),
            "metrics": obs.get("metrics", {}),
            "done": bool(done)
        })
        step_num += 1
        
    return {"trajectory": trajectory, "success": True, "total_steps": step_num}

def main():
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)

if __name__ == "__main__":
    main()