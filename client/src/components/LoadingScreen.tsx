import { Brain } from "lucide-react";
import { motion } from "framer-motion";

export function LoadingScreen() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center">
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(0,240,255,0.2)]"
      >
        <Brain className="w-12 h-12 text-primary" />
      </motion.div>
      <h2 className="text-xl font-display font-semibold text-white tracking-[0.2em] uppercase animate-pulse">
        Initializing Neural Pathways
      </h2>
      <p className="text-muted-foreground mt-4 text-sm">Please stand by...</p>
    </div>
  );
}
