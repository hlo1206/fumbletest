import { supabase } from '../lib/supabase.js';
import { buildMessagePayload } from '../lib/templateBuilder.js';

export default {
  name: 'guildMemberRemove',
  async execute(member, client) {
    try {
      const guildId = member.guild.id;

      const { data: settings } = await supabase
        .from('leave_settings')
        .select('*, template:message_templates(*)')
        .eq('guild_id', guildId)
        .single();

      if (!settings?.enabled || !settings?.channel_id) return;

      const channel = member.guild.channels.cache.get(settings.channel_id);
      if (!channel) return;

      const context = { member, guild: member.guild, channel };

      if (settings.template) {
        const payload = buildMessagePayload(settings.template, context);
        await channel.send(payload);
      } else if (settings.custom_content) {
        const { replaceShortcodes } = await import('../lib/shortcodes.js');
        await channel.send(replaceShortcodes(settings.custom_content, context));
      }
    } catch (err) {
      console.error('[guildMemberRemove] Error:', err);
    }
  },
};
