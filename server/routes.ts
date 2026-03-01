import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // GET /api/task-history
  app.get(api.tasks.list.path, async (req, res) => {
    const history = await storage.getTasks();
    res.status(200).json(history);
  });

  // GET /api/task/:id
  app.get(api.tasks.get.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const task = await storage.getTaskWithIterations(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json(task);
  });

  // POST /api/run-task
  app.post(api.tasks.run.path, async (req, res) => {
    try {
      const input = api.tasks.run.input.parse(req.body);
      
      // Initial task creation
      const task = await storage.createTask({
        inputTask: input.task,
      });

      // Background processing for the iterative loop
      // We respond immediately with the created task, while it processes in the background
      res.status(201).json(task);
      
      processTask(task.id, input.task).catch(err => {
        console.error("Error processing task:", err);
        storage.updateTask(task.id, { status: "failed" }).catch(console.error);
      });

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}

// LangGraph recursive agent simulation
async function processTask(taskId: number, userTask: string) {
  let currentOutput = "";
  let currentPrompt = `You are an expert AI agent. Execute the following task step-by-step: "\${userTask}"`;
  let score = 0;
  let iterationNumber = 1;
  const MAX_ITERATIONS = 5;

  await storage.updateTask(taskId, { status: "running" });

  while (score < 85 && iterationNumber <= MAX_ITERATIONS) {
    // 1. TaskExecutorAgent
    const executorResponse = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        { role: "system", content: currentPrompt },
        { role: "user", content: "Execute the task." }
      ],
    });
    currentOutput = executorResponse.choices[0]?.message?.content || "";

    // 2. PerformanceEvaluatorAgent
    const evaluatorPrompt = `
Evaluate the following output for the task: "\${userTask}".
Score it from 0 to 100 based on logic, accuracy, and completeness.
Return a JSON object with:
{
  "score": <number>,
  "weaknesses": [<string array>],
  "reasoning_quality": "<string>",
  "improvement_suggestions": [<string array>]
}
Output:\n\${currentOutput}
`;

    const evaluatorResponse = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: evaluatorPrompt }],
      response_format: { type: "json_object" }
    });

    let evalResult;
    try {
      evalResult = JSON.parse(evaluatorResponse.choices[0]?.message?.content || "{}");
      score = evalResult.score || 0;
    } catch (e) {
      console.error("Failed to parse evaluator response:", e);
      evalResult = { score: 50, weaknesses: ["Failed to evaluate output"], reasoning_quality: "Poor", improvement_suggestions: ["Provide better formatting"] };
      score = 50;
    }

    // 3. PromptOptimizerAgent & StrategyModifierAgent
    let newPrompt = currentPrompt;
    if (score < 85 && iterationNumber < MAX_ITERATIONS) {
      const optimizerPrompt = `
The previous execution of task "\${userTask}" scored \${score}/100.
Weaknesses identified: \${evalResult.weaknesses?.join(', ') || 'None'}.
Improvement suggestions: \${evalResult.improvement_suggestions?.join(', ') || 'None'}.
Old System Prompt: "\${currentPrompt}"
Rewrite the System Prompt to address the weaknesses and incorporate the suggestions to guide the next execution to a higher score. Return ONLY the new prompt text.
`;
      const optimizerResponse = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: optimizerPrompt }]
      });
      newPrompt = optimizerResponse.choices[0]?.message?.content || currentPrompt;
    }

    // Save Iteration
    await storage.createIteration({
      taskId,
      iterationNumber,
      output: currentOutput,
      score,
      weaknesses: evalResult.weaknesses || [],
      reasoningQuality: evalResult.reasoning_quality || "",
      improvementSuggestions: evalResult.improvement_suggestions || [],
      improvedPrompt: newPrompt,
    });

    currentPrompt = newPrompt;
    iterationNumber++;
    
    // Update task with latest iteration count
    await storage.updateTask(taskId, { iterationsCount: iterationNumber - 1 });
  }

  // Final update
  await storage.updateTask(taskId, {
    finalOutput: currentOutput,
    finalScore: score,
    status: "completed",
    iterationsCount: iterationNumber - 1
  });
}
