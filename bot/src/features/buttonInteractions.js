import { supabase } from '../lib/supabase.js';
import { buildMessagePayload } from '../lib/templateBuilder.js';

export async function handleButtonInteraction(interaction, client) {
  const customId = interaction.customId;
  if (!customId.startsWith('fumble_btn_')) return;

  const buttonId = customId.replace('fumble_btn_', '');

  try {
    // Find which template has this button and get its response
    const { data: templates } = await supabase
      .from('message_templates')
      .select('*')
      .eq('guild_id', interaction.guildId);

    if (!templates) return;

    let responseTemplateId = null;

    for (const tmpl of templates) {
      if (!tmpl.buttons) continue;
      const btn = tmpl.buttons.find(b => b.id === buttonId);
      if (btn) {
        responseTemplateId = btn.responseTemplateId;
        break;
      }
    }

    if (!responseTemplateId) {
      await interaction.reply({ content: 'No response configured for this button.', ephemeral: true });
      return;
    }

    const { data: responseTemplate } = await supabase
      .from('message_templates')
      .select('*')
      .eq('id', responseTemplateId)
      .single();

    if (!responseTemplate) {
      await interaction.reply({ content: 'Response template not found.', ephemeral: true });
      return;
    }

    const payload = buildMessagePayload(responseTemplate, {
      member: interaction.member,
      guild: interaction.guild,
      channel: interaction.channel,
    });

    await interaction.reply({ ...payload, ephemeral: true });
  } catch (err) {
    console.error('[ButtonInteraction] Error:', err);
    await interaction.reply({ content: 'Something went wrong.', ephemeral: true }).catch(() => {});
  }
}
