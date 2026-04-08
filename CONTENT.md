# CONTENT.md

## 1. Project Structure

This project implements an OpenEnv-compliant environment for task orchestration using a TypeScript/React/Express stack.

```
/
├── server.ts           # Express server exposing environment APIs (/reset, /step, /state)
├── openenv.yaml        # OpenEnv configuration and metadata
│
├── src/
│   ├── App.tsx         # Main React frontend (client for the environment)
│   ├── types.ts        # Shared TypeScript interfaces (Observation, Action, Reward)
│   ├── lib/
│   │   ├── environment.ts  # Core environment logic (step/reset/state)
│   │   ├── tasks.ts        # Task definitions (easy, medium, hard)
│   │   ├── reward.ts       # Reward computation logic
│   │   └── inference.ts    # Baseline agent script (LLM-driven interaction)
│   └── components/     # UI components (Dashboard, TaskCard, ActionHistory)
│
├── package.json        # Node.js dependencies and scripts
├── tsconfig.json       # TypeScript configuration
└── metadata.json       # App metadata and permissions
```

---

## 2. Core Components

### 2.1 Environment Engine (`src/lib/environment.ts`)

This file contains the `TaskEnvironment` class that implements:

* `reset()` → Initializes a new episode
* `step(action)` → Applies an action and updates the environment
* `getState()` → Returns the current state

### 2.2 Data Models (`src/types.ts`)

Defines structured interfaces:

* **Task**: id, priority, deadline, duration, dependencies, status
* **EnvironmentState**: current time, remaining time, task list, rewards
* **Action**: execute_task, skip, reprioritize

### 2.3 Task Definitions (`src/lib/tasks.ts`)

Contains predefined task configurations for Easy, Medium, and Hard levels.

### 2.4 Reward System (`src/lib/reward.ts`)

Defines reward computation logic:
* Positive: Task completion (weighted by priority), On-time bonus.
* Negative: Dependency violations, Missed deadlines, Invalid actions.

### 2.5 API Layer (`server.ts`)

Implements an Express server exposing:
* `POST /api/reset` → Initialize environment
* `POST /api/step` → Execute action
* `GET /api/state` → Fetch current state
* `POST /api/agent/suggest` → Hugging Face powered suggestion

---

## 3. OpenEnv Configuration

### 3.1 `openenv.yaml`

Standardized metadata defining the observation space, action space, and reward specification for OpenEnv compliance.

---

## 4. Baseline Agent

### 4.1 `src/lib/inference.ts`

Implements a `BaselineAgent` class that demonstrates how to interact with the environment API and log steps in the required format (`[START]`, `[STEP]`, `[END]`).

---

## 5. Deployment

The app is configured for deployment on Cloud Run via AI Studio. The `dev` script runs the full-stack app using `tsx`.
