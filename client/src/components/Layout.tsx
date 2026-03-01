import { Link, useLocation } from "wouter";
import { AnimatedBackground } from "./AnimatedBackground";
import { Brain, Terminal } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex flex-col relative text-foreground font-sans">
      <AnimatedBackground />
      
      <header className="sticky top-0 z-50 border-b border-white/5 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 group-hover:scale-105 transition-all">
              <Brain className="w-6 h-6 text-black" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-white group-hover:text-primary transition-colors">
              EvoGraph
            </span>
          </Link>

          <nav className="flex items-center gap-6">
            <Link 
              href="/dashboard" 
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
                location.startsWith('/dashboard') || location.startsWith('/task')
                  ? 'bg-white/10 text-white shadow-[0_0_20px_rgba(255,255,255,0.1)]' 
                  : 'text-muted-foreground hover:text-white hover:bg-white/5'
              }`}
            >
              <Terminal className="w-4 h-4" />
              Console
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {children}
      </main>
    </div>
  );
}
