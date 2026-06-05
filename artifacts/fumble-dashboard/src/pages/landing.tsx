import { Link } from "wouter";
import { motion } from "framer-motion";
import { Bot, MessageSquare, Zap, Shield, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-animated flex flex-col text-white overflow-hidden relative dark">
      {/* Decorative background elements */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[100px] pointer-events-none" />

      {/* Navbar */}
      <header className="h-20 flex items-center justify-between px-8 max-w-7xl mx-auto w-full relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-bold text-xl shadow-[0_0_16px_rgba(236,72,153,0.6)]">
            F
          </div>
          <span className="font-bold text-2xl tracking-tight">Fumble</span>
        </div>
        <Link href="/servers">
          <Button variant="secondary" className="glass hover:bg-white/10 text-white border-white/10">
            Open Dashboard
          </Button>
        </Link>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 relative z-10 text-center -mt-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border-white/10 text-sm font-medium text-primary mb-8">
            <Zap className="w-4 h-4" />
            <span>Fumble v2.0 is now live</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            The smart bot dashboard <br />
            <span className="text-gradient">for Discord</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Take full control of your community with powerful message templates, advanced welcome screens, and deep customization. No coding required.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/servers">
              <Button size="lg" className="glow-pink bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 h-14 rounded-xl">
                Login with Discord
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="glass border-white/10 hover:bg-white/5 text-lg px-8 h-14 rounded-xl">
              View Documentation
            </Button>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 max-w-5xl w-full"
        >
          <div className="glass p-6 rounded-2xl border border-white/5 text-left">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4 text-primary">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">Message Templates</h3>
            <p className="text-muted-foreground">Create rich embeds and interactive button menus with a visual editor.</p>
          </div>
          <div className="glass p-6 rounded-2xl border border-white/5 text-left">
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-4 text-accent">
              <UserPlus className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">Welcome Flows</h3>
            <p className="text-muted-foreground">Greet new members with personalized cards and role assignments.</p>
          </div>
          <div className="glass p-6 rounded-2xl border border-white/5 text-left">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4 text-blue-400">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">Bot Customization</h3>
            <p className="text-muted-foreground">Give your bot a unique identity per server with custom avatars and bios.</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
