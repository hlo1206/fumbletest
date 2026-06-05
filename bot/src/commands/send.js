import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { supabase } from '../lib/supabase.js';
import { buildMessagePayload } from '../lib/templateBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('send')
    .setDescription('Send a message template to a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(opt =>
      opt.setName('template').setDescription('Template name').setRequired(true)
    )
    .addChannelOption(opt =>
      opt.setName('channel').setDescription('Target channel (defaults to current)').setRequired(false)
    ),

  async execute(interaction, client) {
    await interaction.deferReply({ ephemeral: true });

    const templateName = interaction.options.getString('template');
    const channel = interaction.options.getChannel('channel') ?? interaction.channel;

    const { data: template } = await supabase
      .from('message_templates')
      .select('*')
      .eq('guild_id', interaction.guildId)
      .ilike('name', templateName)
      .single();

    if (!template) {
      return interaction.editReply({ content: `Template **${templateName}** not found.` });
    }

    const payload = buildMessagePayload(template, {
      member: interaction.member,
      guild: interaction.guild,
      channel,
    });

    await channel.send(payload);
    await interaction.editReply({ content: `Template **${template.name}** sent to <#${channel.id}>!` });
  },
};
