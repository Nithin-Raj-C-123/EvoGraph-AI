import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  inputTask: text("input_task").notNull(),
  finalOutput: text("final_output"),
  finalScore: integer("final_score"),
  iterationsCount: integer("iterations_count").default(0).notNull(),
  status: text("status").default("pending").notNull(), // pending, running, completed, failed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const iterations = pgTable("iterations", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull(), // no references due to sqlite origins in req, but we use pg, keeping simple
  iterationNumber: integer("iteration_number").notNull(),
  output: text("output"),
  score: integer("score"),
  weaknesses: text("weaknesses").array(),
  reasoningQuality: text("reasoning_quality"),
  improvementSuggestions: text("improvement_suggestions").array(),
  improvedPrompt: text("improved_prompt"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true });
export const insertIterationSchema = createInsertSchema(iterations).omit({ id: true, timestamp: true });

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type Iteration = typeof iterations.$inferSelect;
export type InsertIteration = z.infer<typeof insertIterationSchema>;

// Request types
export type RunTaskRequest = { task: string };

// Response types
export interface RunTaskResponse {
  taskId: number;
  finalOutput?: string;
  finalScore?: number;
  iterationsCount: number;
  status: string;
}

export type TaskWithIterationsResponse = Task & {
  iterations: Iteration[];
};

