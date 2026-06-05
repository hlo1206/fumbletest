import { useParams } from "wouter";
import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useGetBotProfile, useUpdateBotProfile, getGetBotProfileQueryKey } from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function BotProfile() {
  const params = useParams();
  const guildId = params.guildId as string;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useGetBotProfile(guildId, { query: { enabled: !!guildId, queryKey: getGetBotProfileQueryKey(guildId) } });
  const updateProfile = useUpdateBotProfile();

  const [nickname, setNickname] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    if (profile) {
      setNickname(profile.nickname || "");
      setAvatarUrl(profile.avatarUrl || "");
      setBannerUrl(profile.bannerUrl || "");
      setBio(profile.bio || "");
    }
  }, [profile]);

  const handleSave = () => {
    updateProfile.mutate({
      guildId,
      data: { nickname, avatarUrl, bannerUrl, bio }
    }, {
      onSuccess: () => {
        toast({ title: "Profile updated" });
        queryClient.invalidateQueries({ queryKey: getGetBotProfileQueryKey(guildId) });
      },
      onError: () => toast({ title: "Failed to update", variant: "destructive" })
    });
  };

  return (
    <Layout guildId={guildId}>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Bot Profile</h1>
        <p className="text-muted-foreground mb-8">Customize how the bot appears in this server.</p>

        {isLoading ? (
          <div className="glass h-96 rounded-2xl animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="glass p-6 md:p-8 rounded-2xl border-border/50 space-y-6">
              <div>
                <Label>Nickname</Label>
                <Input value={nickname} onChange={e => setNickname(e.target.value)} placeholder="Custom Bot Name" className="mt-1 bg-background/50" />
              </div>
              
              <div>
                <Label>Avatar URL</Label>
                <Input value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)} placeholder="https://..." className="mt-1 bg-background/50" />
              </div>

              <div>
                <Label>Banner URL</Label>
                <Input value={bannerUrl} onChange={e => setBannerUrl(e.target.value)} placeholder="https://..." className="mt-1 bg-background/50" />
              </div>

              <div>
                <Label>About Me (Bio)</Label>
                <Textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="A little bit about the bot..." className="mt-1 bg-background/50 min-h-[100px]" />
              </div>

              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-sm text-primary">
                Changes save to Supabase. Your bot reads these on startup.
              </div>

              <Button onClick={handleSave} disabled={updateProfile.isPending} className="glow-pink w-full">Save Profile</Button>
            </div>

            <div className="glass rounded-2xl border-border/50 overflow-hidden h-fit">
              <div className="h-32 bg-secondary relative">
                {bannerUrl && <img src={bannerUrl} alt="Banner" className="w-full h-full object-cover" />}
                <div className="absolute -bottom-10 left-6 p-1 bg-card rounded-full">
                  <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                    {avatarUrl ? <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" /> : <div className="text-2xl font-bold text-muted-foreground">F</div>}
                  </div>
                </div>
              </div>
              <div className="pt-14 px-6 pb-6">
                <h3 className="font-bold text-xl text-white">{nickname || "Fumble"}</h3>
                <p className="text-sm text-muted-foreground mb-4">Bot</p>
                {bio && <div className="text-sm border-t border-border/50 pt-4 mt-4 whitespace-pre-wrap">{bio}</div>}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </Layout>
  );
}
