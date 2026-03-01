import { useParams } from "wouter";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { Brain, Activity, AlertTriangle, Lightbulb, Sparkles, Terminal, CheckCircle2 } from "lucide-react";
import { useTask } from "@/hooks/use-tasks";
import type { Iteration } from "@shared/schema";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ScoreChart } from "@/components/ScoreChart";
import { StatusBadge } from "./Dashboard";

export default function TaskDetails() {
  const params = useParams();
  const taskId = parseInt(params.id || "0");
  const { data: task, isLoading } = useTask(taskId);

  if (isLoading) return <LoadingScreen />;
  if (!task) return (
    <div className="text-center py-20 text-white font-display text-2xl">Task not found or unavailable.</div>
  );

  const chartData = task.iterations?.map(it => ({
    iteration: `V${it.iterationNumber}`,
    score: it.score || 0
  })) || [];

  return (
    <div className="space-y-10 pb-20 max-w-5xl mx-auto">
      {/* Header Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card/40 backdrop-blur-xl border border-white/10 p-8 sm:p-10 rounded-[2rem] relative overflow-hidden shadow-2xl"
      >
        {task.status === 'running' && (
          <div className="absolute top-0 left-0 w-full h-1.5 bg-white/5">
            <motion.div 
              className="h-full bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_auto]"
              animate={{ backgroundPosition: ["0% 50%", "200% 50%"] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          </div>
        )}
        
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-10">
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white leading-tight flex-1">
            {task.inputTask}
          </h1>
          <div className="shrink-0">
            <StatusBadge status={task.status} />
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatBox label="Iterations" value={task.iterationsCount} />
          <StatBox label="Final Score" value={task.finalScore || '-'} highlight />
          <StatBox label="Status" value={task.status} />
          <StatBox label="Started" value={formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })} />
        </div>
      </motion.div>

      {/* Trajectory Chart */}
      {chartData.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card/40 backdrop-blur-xl border border-white/10 p-6 sm:p-8 rounded-[2rem] shadow-xl"
        >
          <h3 className="text-xl font-display font-bold mb-8 flex items-center gap-3 text-white">
            <Activity className="w-6 h-6 text-primary"/> Optimization Trajectory
          </h3>
          <ScoreChart data={chartData} />
        </motion.div>
      )}

      {/* Iterations Timeline */}
      <div className="relative mt-16 sm:pl-4">
        {/* Vertical Timeline Line */}
        <div className="absolute left-[54px] top-12 bottom-12 w-[2px] bg-gradient-to-b from-primary/40 via-secondary/20 to-transparent hidden sm:block z-0" />
        
        <h3 className="text-2xl font-display font-bold mb-10 flex items-center gap-3 text-white">
          <Brain className="w-7 h-7 text-secondary" /> Evolutionary Path
        </h3>
        
        <div className="space-y-10 relative z-10">
          {task.iterations?.map((it, i) => (
            <IterationCard key={it.id} iteration={it} isLatest={i === task.iterations.length - 1} />
          ))}
          
          {task.iterations?.length === 0 && (
            <div className="text-center py-16 text-muted-foreground bg-card/20 rounded-[2rem] border border-white/5 border-dashed">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <Brain className="w-8 h-8 text-primary/50 animate-pulse" />
              </div>
              <h4 className="text-lg font-display font-bold text-white mb-2">Awaiting Data</h4>
              <p>The system is processing the initial optimization loop.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, highlight }: { label: string, value: any, highlight?: boolean }) {
  return (
    <div className="flex flex-col gap-2 p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.05] transition-colors">
      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.15em]">{label}</span>
      <span className={`text-2xl font-display font-bold capitalize ${highlight ? 'text-primary drop-shadow-[0_0_10px_rgba(0,240,255,0.4)]' : 'text-white'}`}>
        {value}
      </span>
    </div>
  );
}

function IterationCard({ iteration: it, isLatest }: { iteration: Iteration, isLatest: boolean }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`relative rounded-[2rem] bg-card/60 backdrop-blur-xl border ${
        isLatest 
          ? 'border-primary/40 shadow-[0_0_40px_rgba(0,240,255,0.1)]' 
          : 'border-white/10 shadow-xl'
      } overflow-hidden p-6 sm:p-10 ml-0 sm:ml-20`}
    >
      {/* Node Connector (desktop) */}
      <div className="absolute top-14 -left-20 w-20 h-[2px] bg-primary/30 hidden sm:block z-[-1]" />
      <div className="absolute top-11 -left-24 w-8 h-8 rounded-full border-4 border-background bg-primary shadow-[0_0_15px_rgba(0,240,255,0.5)] hidden sm:block" />

      {isLatest && (
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-70" />
      )}
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-white/10 flex items-center justify-center font-display font-bold text-2xl text-white shadow-inner">
            V{it.iterationNumber}
          </div>
          <div>
            <h4 className="font-display font-bold text-xl text-white mb-1">Iteration Phase</h4>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {new Date(it.timestamp).toLocaleString()}
            </span>
          </div>
        </div>
        
        <div className="px-5 py-3 rounded-2xl bg-black/40 border border-white/5 flex items-center gap-4 shadow-inner">
          <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Confidence</span>
          <span className="text-3xl font-display font-bold text-white flex items-baseline gap-1">
            {it.score}
            <span className="text-muted-foreground text-sm font-sans">/100</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="space-y-8">
          {it.weaknesses && it.weaknesses.length > 0 && (
            <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-6">
              <h5 className="flex items-center gap-2 text-xs font-bold text-red-400 mb-4 uppercase tracking-widest">
                <AlertTriangle className="w-4 h-4" /> Identified Flaws
              </h5>
              <div className="flex flex-wrap gap-2">
                {it.weaknesses.map((w, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200/90 text-sm">
                    {w}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {it.improvementSuggestions && it.improvementSuggestions.length > 0 && (
            <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6">
              <h5 className="flex items-center gap-2 text-xs font-bold text-primary mb-4 uppercase tracking-widest">
                <Lightbulb className="w-4 h-4" /> Strategy
              </h5>
              <ul className="space-y-3">
                {it.improvementSuggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-white/80 leading-relaxed">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0 shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-col h-full">
          <h5 className="text-xs font-bold text-secondary mb-4 uppercase tracking-widest flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Synthesized Prompt
          </h5>
          <div className="flex-1 bg-[#050508] border border-white/5 rounded-2xl p-6 text-sm font-mono text-secondary-foreground/90 overflow-auto max-h-[400px] leading-relaxed shadow-inner">
            {it.improvedPrompt || "Generating..."}
          </div>
        </div>
      </div>
      
      {it.output && (
        <div className="pt-8 border-t border-white/5">
           <h5 className="text-xs font-bold text-muted-foreground mb-4 uppercase tracking-widest flex items-center gap-2">
             <Terminal className="w-4 h-4" /> Execution Output
           </h5>
           <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 text-sm text-white/80 whitespace-pre-wrap leading-relaxed">
             {it.output}
           </div>
        </div>
      )}
      
      {it.reasoningQuality && (
         <div className="mt-6 flex items-start gap-3 bg-white/5 p-4 rounded-xl border border-white/10">
           <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
           <p className="text-sm text-white/70 leading-relaxed"><strong className="text-white">Reasoning Analysis:</strong> {it.reasoningQuality}</p>
         </div>
      )}
    </motion.div>
  );
}
