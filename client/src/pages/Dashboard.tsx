import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { Brain, Loader2, Sparkles, Activity, Plus } from "lucide-react";
import { useTasks, useRunTask } from "@/hooks/use-tasks";
import type { Task } from "@shared/schema";
import { LoadingScreen } from "@/components/LoadingScreen";

export default function Dashboard() {
  const { data: tasks, isLoading } = useTasks();
  const runTaskMutation = useRunTask();
  const [inputTask, setInputTask] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputTask.trim()) return;
    runTaskMutation.mutate({ task: inputTask });
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <div className="pb-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto mb-16"
      >
        <h2 className="text-3xl font-display font-bold text-white mb-6 text-center">
          New Optimization Protocol
        </h2>
        
        <form onSubmit={handleSubmit} className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-[2rem] blur-xl opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex flex-col bg-card border border-white/10 rounded-[2rem] p-3 shadow-2xl">
            <textarea 
              value={inputTask}
              onChange={(e) => setInputTask(e.target.value)}
              placeholder="Describe the system, prompt, or concept to optimize... (e.g. 'Write a Python script for analyzing network packets')"
              className="w-full bg-transparent p-6 text-lg text-white placeholder:text-muted-foreground resize-none min-h-[160px] focus:outline-none font-sans"
            />
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border-t border-white/5 gap-4">
              <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" /> Recursive self-improvement active
              </span>
              <button 
                type="submit" 
                disabled={runTaskMutation.isPending || !inputTask.trim()}
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-white text-black font-display font-bold hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)]"
              >
                {runTaskMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
                {runTaskMutation.isPending ? "Initializing..." : "Evolve Now"}
              </button>
            </div>
          </div>
        </form>
      </motion.div>

      <div className="space-y-6">
        <h3 className="text-2xl font-display font-bold text-white flex items-center gap-3">
          <Activity className="w-6 h-6 text-secondary" /> Console History
        </h3>
        
        {tasks && tasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <TaskCard task={task} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card/20 rounded-3xl border border-white/5 border-dashed">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h4 className="text-lg font-display font-bold text-white mb-2">No tasks yet</h4>
            <p className="text-muted-foreground">Initialize a new optimization protocol above.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TaskCard({ task }: { task: Task }) {
  return (
    <Link href={`/task/${task.id}`} className="block h-full outline-none">
      <div className="bg-card/40 backdrop-blur-md border border-white/5 hover:border-primary/40 p-6 rounded-3xl h-full flex flex-col transition-all cursor-pointer group hover:shadow-[0_10px_40px_-10px_rgba(0,240,255,0.15)] hover:-translate-y-1">
        <div className="flex justify-between items-start mb-6">
          <StatusBadge status={task.status} />
          <span className="text-xs font-medium text-muted-foreground bg-white/5 px-2.5 py-1 rounded-full">
            {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}
          </span>
        </div>
        
        <p className="text-white/90 font-medium line-clamp-3 mb-8 flex-1 leading-relaxed">
          {task.inputTask}
        </p>
        
        <div className="flex items-center justify-between pt-4 border-t border-white/5">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Iterations</span>
            <span className="text-xl font-bold font-display text-white">{task.iterationsCount}</span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Score</span>
            <span className="text-xl font-bold font-display text-primary drop-shadow-[0_0_10px_rgba(0,240,255,0.5)]">
              {task.finalScore || '-'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function StatusBadge({ status }: { status: string }) {
  switch (status.toLowerCase()) {
    case 'running':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20 tracking-wide uppercase shadow-[0_0_15px_rgba(0,240,255,0.2)]"><Loader2 className="w-3 h-3 animate-spin"/> Running</span>;
    case 'completed':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-400 border border-green-500/20 tracking-wide uppercase"><Activity className="w-3 h-3"/> Completed</span>;
    case 'failed':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-destructive/10 text-destructive border border-destructive/20 tracking-wide uppercase">Failed</span>;
    default:
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/5 text-muted-foreground border border-white/10 tracking-wide uppercase">Pending</span>;
  }
}
