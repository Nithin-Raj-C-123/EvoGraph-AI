import { db } from "./db";
import { tasks, iterations, type InsertTask, type Task, type Iteration, type InsertIteration, type TaskWithIterationsResponse } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, updates: Partial<InsertTask> & { finalOutput?: string; finalScore?: number; iterationsCount?: number; status?: string }): Promise<Task>;
  getTasks(): Promise<Task[]>;
  getTaskWithIterations(id: number): Promise<TaskWithIterationsResponse | undefined>;
  createIteration(iteration: InsertIteration): Promise<Iteration>;
}

export class DatabaseStorage implements IStorage {
  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: number, updates: Partial<InsertTask> & { finalOutput?: string; finalScore?: number; iterationsCount?: number; status?: string }): Promise<Task> {
    const [updatedTask] = await db.update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return updatedTask;
  }

  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async getTaskWithIterations(id: number): Promise<TaskWithIterationsResponse | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    if (!task) return undefined;

    const taskIterations = await db.select().from(iterations).where(eq(iterations.taskId, id)).orderBy(iterations.iterationNumber);

    return {
      ...task,
      iterations: taskIterations,
    };
  }

  async createIteration(iteration: InsertIteration): Promise<Iteration> {
    const [newIteration] = await db.insert(iterations).values(iteration).returning();
    return newIteration;
  }
}

export const storage = new DatabaseStorage();
