import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api, buildUrl } from "@shared/routes";
import type { Task, RunTaskRequest, RunTaskResponse, TaskWithIterationsResponse } from "@shared/schema";

export function useTasks() {
  return useQuery({
    queryKey: [api.tasks.list.path],
    queryFn: async () => {
      const res = await fetch(api.tasks.list.path);
      if (!res.ok) throw new Error("Failed to fetch tasks");
      return res.json() as Promise<Task[]>;
    },
  });
}

export function useTask(id: number) {
  return useQuery({
    queryKey: [api.tasks.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.tasks.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error("Failed to fetch task details");
      }
      return res.json() as Promise<TaskWithIterationsResponse>;
    },
    refetchInterval: (query) => {
      const data = query.state.data as TaskWithIterationsResponse | undefined;
      // Poll rapidly if task is actively running
      if (data && (data.status === 'pending' || data.status === 'running')) {
        return 1500;
      }
      return false;
    }
  });
}

export function useRunTask() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  return useMutation({
    mutationFn: async (data: RunTaskRequest) => {
      const res = await fetch(api.tasks.run.path, {
        method: api.tasks.run.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to start task");
      return res.json() as Promise<RunTaskResponse>;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.tasks.list.path] });
      // Navigate to the newly created task's detail view automatically
      setLocation(`/task/${data.taskId}`);
    },
  });
}
