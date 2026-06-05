import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, UserPlus, UserMinus, Bot, ArrowRight } from "lucide-react";
import { useGetGuild } from "@workspace/api-client-react";

export default function ServerDashboard() {
  const params = useParams();
  const guildId = params.guildId as string;
  const { data: guild, isLoading } = useGetGuild(guildId, { query: { enabled: !!guildId, queryKey: ["/api/guilds", guildId] } });

  const features = [
    {
      title: "Message Templates",
      description: "Create rich embeds and interactive button menus.",
      icon: MessageSquare,
      href: `/servers/${guildId}/templates`,
      color: "text-blue-400",
      bg: "bg-blue-400/10"
    },
    {
      title: "Welcome Message",
      description: "Greet new members when they join.",
      icon: UserPlus,
      href: `/servers/${guildId}/welcome`,
      color: "text-primary",
      bg: "bg-primary/10"
    },
    {
      title: "Leave Message",
      description: "Send a message when members depart.",
      icon: UserMinus,
      href: `/servers/${guildId}/leave`,
      color: "text-orange-400",
      bg: "bg-orange-400/10"
    },
    {
      title: "Bot Profile",
      description: "Customize bot avatar, banner, and bio.",
      icon: Bot,
      href: `/servers/${guildId}/bot-profile`,
      color: "text-accent",
      bg: "bg-accent/10"
    }
  ];

  return (
    <Layout guildId={guildId}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center text-2xl font-bold">
            {guild?.icon ? (
              <img src={guild.icon} alt={guild.name} className="w-full h-full rounded-2xl object-cover" />
            ) : (
              guild?.name?.charAt(0) || "S"
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold">{guild?.name || "Server Dashboard"}</h1>
            <p className="text-muted-foreground">Select a feature to configure</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <Link key={i} href={feature.href}>
                <Card className="glass hover-elevate transition-all cursor-pointer border-border/50 hover:border-primary/30 group h-full">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${feature.bg} ${feature.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">{feature.title}</h3>
                    <p className="text-muted-foreground mb-6 flex-1">{feature.description}</p>
                    <div className="flex items-center text-sm font-medium text-primary mt-auto">
                      Configure <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </motion.div>
    </Layout>
  );
}
