import { useParams } from "wouter";
import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useGetWelcomeSettings, useUpdateWelcomeSettings, useListTemplates, getGetWelcomeSettingsQueryKey } from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function WelcomeSettings() {
  const params = useParams();
  const guildId = params.guildId as string;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading: loadingSettings } = useGetWelcomeSettings(guildId, { query: { enabled: !!guildId, queryKey: getGetWelcomeSettingsQueryKey(guildId) } });
  const { data: templates } = useListTemplates(guildId, { query: { enabled: !!guildId, queryKey: ["templates", guildId] } });
  const updateSettings = useUpdateWelcomeSettings();

  const [enabled, setEnabled] = useState(false);
  const [channelId, setChannelId] = useState("");
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [customContent, setCustomContent] = useState("");
  const [useCustom, setUseCustom] = useState(false);

  useEffect(() => {
    if (settings) {
      setEnabled(settings.enabled);
      setChannelId(settings.channelId || "");
      setTemplateId(settings.templateId || null);
      setCustomContent(settings.customContent || "");
      if (settings.customContent && !settings.templateId) setUseCustom(true);
    }
  }, [settings]);

  const handleSave = () => {
    updateSettings.mutate({ 
      guildId, 
      data: { enabled, channelId, templateId: useCustom ? null : templateId, customContent: useCustom ? customContent : null } 
    }, {
      onSuccess: () => {
        toast({ title: "Welcome settings saved" });
        queryClient.invalidateQueries({ queryKey: getGetWelcomeSettingsQueryKey(guildId) });
      },
      onError: () => toast({ title: "Failed to save", variant: "destructive" })
    });
  };

  return (
    <Layout guildId={guildId}>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Welcome Messages</h1>
        <p className="text-muted-foreground mb-8">Configure what happens when a new member joins.</p>

        {loadingSettings ? (
          <div className="glass h-64 rounded-2xl animate-pulse" />
        ) : (
          <div className="glass p-6 md:p-8 rounded-2xl border-border/50 max-w-2xl">
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-border/50">
              <div>
                <h3 className="font-semibold text-lg">Enable Welcome Module</h3>
                <p className="text-sm text-muted-foreground">Turn welcome messages on or off.</p>
              </div>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </div>

            <div className={`space-y-6 ${!enabled && 'opacity-50 pointer-events-none'}`}>
              <div>
                <Label>Channel ID</Label>
                <Input value={channelId} onChange={e => setChannelId(e.target.value)} placeholder="e.g. 1234567890" className="mt-1 bg-background/50" />
                <p className="text-xs text-muted-foreground mt-1">Right-click a channel in Discord and copy its ID.</p>
              </div>

              <div>
                <Label>Message Source</Label>
                <div className="flex gap-4 mt-1 mb-4">
                  <Button variant={!useCustom ? "default" : "outline"} onClick={() => setUseCustom(false)}>Use Template</Button>
                  <Button variant={useCustom ? "default" : "outline"} onClick={() => setUseCustom(true)}>Custom Message</Button>
                </div>

                {!useCustom ? (
                  <Select value={templateId || undefined} onValueChange={setTemplateId}>
                    <SelectTrigger className="bg-background/50">
                      <SelectValue placeholder="Select a template" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates?.map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Textarea 
                    value={customContent} 
                    onChange={e => setCustomContent(e.target.value)} 
                    placeholder="Welcome {user} to {guild}!" 
                    className="min-h-[100px] bg-background/50"
                  />
                )}
              </div>

              <Button onClick={handleSave} disabled={updateSettings.isPending} className="glow-pink">Save Settings</Button>
            </div>
          </div>
        )}
      </motion.div>
    </Layout>
  );
}
