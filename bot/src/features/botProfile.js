import { supabase } from '../lib/supabase.js';

/**
 * Apply bot profile settings (nickname, avatar, etc.) for a guild.
 * Called when the bot joins a guild or when profile is updated via dashboard.
 */
export async function applyBotProfile(client, guildId) {
  const { data: profile } = await supabase
    .from('bot_profiles')
    .select('*')
    .eq('guild_id', guildId)
    .single();

  if (!profile) return;

  const guild = await client.guilds.fetch(guildId).catch(() => null);
  if (!guild) return;

  const me = await guild.members.fetchMe();

  if (profile.nickname !== undefined) {
    await me.setNickname(profile.nickname).catch(console.error);
  }

  console.log(`[BotProfile] Applied profile for guild ${guildId}`);
}
