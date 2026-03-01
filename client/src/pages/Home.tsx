import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Workflow, Zap, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center py-12 relative">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center max-w-4xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-8 shadow-[0_0_20px_rgba(0,240,255,0.1)]">
          <Sparkles className="w-4 h-4" />
          <span className="text-sm font-bold tracking-widest uppercase">Next-Gen AI Optimization</span>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-display font-extrabold text-white mb-8 leading-[1.1] tracking-tight">
          Recursive <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary filter drop-shadow-[0_0_30px_rgba(0,240,255,0.4)]">
            Intelligence
          </span>
        </h1>
        
        <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
          EvoGraph autonomously iterates, critiques, and refines complex cognitive tasks until maximum precision is achieved. Give it a spark, watch it evolve.
        </p>

        <Link 
          href="/dashboard" 
          className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white text-black font-display font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] group"
        >
          Initialize System
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 w-full max-w-5xl"
      >
        <FeatureCard 
          icon={<Workflow className="w-6 h-6 text-primary" />}
          title="Autonomous Iteration"
          description="Self-correcting feedback loops continually refine outputs without human intervention."
        />
        <FeatureCard 
          icon={<Zap className="w-6 h-6 text-secondary" />}
          title="Self-Critique Engine"
          description="Identifies logical flaws and weaknesses, mapping a clear path to optimization."
        />
        <FeatureCard 
          icon={<Activity className="w-6 h-6 text-primary" />}
          title="Real-time Trajectory"
          description="Visualize confidence metrics and watch the intelligence score improve live."
        />
      </motion.div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-card/40 backdrop-blur-xl border border-white/5 p-8 rounded-3xl hover:border-white/10 transition-colors group">
      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-display font-bold text-white mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}
