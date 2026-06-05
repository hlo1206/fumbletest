import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  MessageSquare, 
  UserPlus, 
  UserMinus, 
  Bot,
  Settings,
  ChevronLeft
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
  guildId?: string;
}

export function Layout({ children, guildId }: LayoutProps) {
  const [location] = useLocation();

  const navItems = guildId ? [
    { href: `/servers/${guildId}`, label: "Overview", icon: LayoutDashboard },
    { href: `/servers/${guildId}/templates`, label: "Templates", icon: MessageSquare },
    { href: `/servers/${guildId}/welcome`, label: "Welcome", icon: UserPlus },
    { href: `/servers/${guildId}/leave`, label: "Leave", icon: UserMinus },
    { href: `/servers/${guildId}/bot-profile`, label: "Bot Profile", icon: Bot },
  ] : [];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col dark">
      {/* Top Navbar */}
      <header className="h-16 border-b border-border/50 glass fixed top-0 w-full z-40 flex items-center justify-between px-6">
        <Link href={guildId ? "/servers" : "/"} className="flex items-center gap-3 transition-opacity hover:opacity-80">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-bold text-white shadow-[0_0_12px_rgba(236,72,153,0.5)]">
            F
          </div>
          <span className="font-bold text-xl tracking-tight">Fumble</span>
        </Link>
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center">
            <Settings className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>
      </header>

      <div className="flex flex-1 pt-16">
        {/* Sidebar */}
        {guildId && (
          <aside className="w-64 border-r border-border/50 glass fixed h-[calc(100vh-4rem)] overflow-y-auto hidden md:block">
            <div className="p-4">
              <Link href="/servers" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
                <ChevronLeft className="w-4 h-4" />
                Back to Servers
              </Link>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.href || (item.href !== `/servers/${guildId}` && location.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                        isActive 
                          ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_10px_rgba(236,72,153,0.1)]" 
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className={cn("flex-1 p-6 lg:p-8", guildId && "md:ml-64")}>
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
