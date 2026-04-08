import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { TaskEnvironment } from "./src/lib/environment.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Server-side environment instance
let env = new TaskEnvironment('easy');

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // OpenEnv API Endpoints
  app.post("/reset", (req, res) => {
    const { difficulty } = req.body;
    const state = env.reset(difficulty || 'easy');
    res.json(state);
  });

  app.post("/step", (req, res) => {
    const { action } = req.body;
    const result = env.step(action);
    res.json(result);
  });

  app.get("/state", (req, res) => {
    res.json(env.getState());
  });

  // API route for Hugging Face Agent Suggestion
  app.post("/api/agent/suggest", async (req, res) => {
    const token = process.env.HUGGINGFACE_TOKEN;
    if (!token) {
      return res.status(500).json({ error: "HUGGINGFACE_TOKEN not configured in environment." });
    }

    const { state } = req.body;
    
    try {
      // We use a simple prompt for the HF model (e.g., Mistral or GPT-2)
      // to suggest the next best action based on the environment state.
      const prompt = `
You are an AI task orchestrator. Given the current state of a task environment, suggest the next best action.
Actions available: execute_task(taskId), skip, reprioritize(taskId, newPriority).

Current Time: ${state.currentTime}
Remaining Time: ${state.remainingTime}
Tasks:
${state.tasks.map((t: any) => `- ID: ${t.id}, Title: ${t.title}, Priority: ${t.priority}, Deadline: ${t.deadline}, Status: ${t.status}, Dependencies: ${t.dependencies.join(', ')}`).join('\n')}

Suggest exactly one action in the format: ACTION: <action_type> <params>
Example: ACTION: execute_task 1
Example: ACTION: skip
Example: ACTION: reprioritize 2 high

Your suggestion:`;

      const response = await fetch(
        "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({
            inputs: prompt,
            parameters: { max_new_tokens: 20, stop: ["\n"] },
          }),
        }
      );

      const result = await response.json();
      const suggestion = Array.isArray(result) ? result[0].generated_text : result.generated_text;
      
      res.json({ suggestion: suggestion.trim() });
    } catch (error) {
      console.error("HF API Error:", error);
      res.status(500).json({ error: "Failed to get suggestion from Hugging Face." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
