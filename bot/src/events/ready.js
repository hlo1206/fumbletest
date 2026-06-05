import { ActivityType } from 'discord.js';
import { supabase } from '../lib/supabase.js';
import { startStickyMessageWatcher } from '../features/stickyMessages.js';

export default {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`[Fumble] Logged in as ${client.user.tag}`);

    client.user.setActivity('your server', { type: ActivityType.Watching });

    // Register guilds in Supabase
    for (const guild of client.guilds.cache.values()) {
      await supabase.from('guilds').upsert({
        id: guild.id,
        name: guild.name,
        icon: guild.icon,
      }, { onConflict: 'id' });
    }

    // Start sticky message watcher
    startStickyMessageWatcher(client);

    console.log(`[Fumble] Ready! Serving ${client.guilds.cache.size} guilds.`);
  },
};
