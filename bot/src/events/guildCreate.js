import { supabase } from '../lib/supabase.js';

export default {
  name: 'guildCreate',
  async execute(guild, client) {
    console.log(`[Fumble] Joined guild: ${guild.name} (${guild.id})`);
    await supabase.from('guilds').upsert({
      id: guild.id,
      name: guild.name,
      icon: guild.icon,
    }, { onConflict: 'id' });
  },
};
