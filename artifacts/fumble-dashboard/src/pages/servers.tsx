import { useListGuilds } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Settings, AlertCircle } from "lucide-react";

// Fallback mock data when API 401s
const MOCK_GUILDS = [
  { id: "1", name: "Fumble Support", icon: null, hasBot: true, isAdmin: true, memberCount: 1240 },
  { id: "2", name: "Gaming Hub", icon: null, hasBot: true, isAdmin: true, memberCount: 8500 },
  { id: "3", name: "My Personal Server", icon: null, hasBot: false, isAdmin: true, memberCount: 12 },
];

export default function Servers() {
  const { data: guilds, error, isLoading } = useListGuilds();
  
  const displayGuilds = error ? MOCK_GUILDS : (guilds || []);
  const botServers = displayGuilds.filter(g => g.hasBot);
  const otherServers = displayGuilds.filter(g => !g.hasBot);

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold mb-2">Select a Server</h1>
        <p className="text-muted-foreground mb-8">Manage settings for servers where you have admin permissions.</p>

        {error && (
          <div className="mb-8 p-4 rounded-xl glass border-primary/30 bg-primary/5 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold text-primary">Preview Mode</h3>
              <p className="text-sm text-primary/80">
                Discord OAuth is not configured. Showing mock data. Connect your Supabase to see real data.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-8">
          {botServers.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Active Servers
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {botServers.map((guild) => (
                  <Link key={guild.id} href={`/servers/${guild.id}`}>
                    <Card className="glass hover-elevate transition-all cursor-pointer border-border/50 hover:border-primary/50 group">
                      <CardContent className="p-6 flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-lg font-bold group-hover:scale-105 transition-transform overflow-hidden">
                          {guild.icon ? (
                            <img src={guild.icon} alt={guild.name} className="w-full h-full object-cover" />
                          ) : (
                            guild.name.charAt(0)
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg truncate group-hover:text-primary transition-colors">{guild.name}</h3>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {guild.memberCount || 0}</span>
                            <span className="flex items-center gap-1 text-primary/80"><Settings className="w-3 h-3" /> Manage</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {otherServers.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4 text-muted-foreground">Setup Required</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {otherServers.map((guild) => (
                  <Card key={guild.id} className="glass opacity-60 border-border/30">
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-secondary/50 flex items-center justify-center text-muted-foreground">
                        {guild.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{guild.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1">Invite Bot to configure</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </Layout>
  );
}
