import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { replaceShortcodes } from './shortcodes.js';

/**
 * Build a Discord message payload from a Fumble message template.
 * @param {Object} template - Template row from Supabase
 * @param {Object} context - Shortcode context { member, guild, channel }
 * @returns {{ content?: string, embeds?: EmbedBuilder[], components?: ActionRowBuilder[] }}
 */
export function buildMessagePayload(template, context = {}) {
  const payload = {};

  if (template.type === 'simple') {
    payload.content = replaceShortcodes(template.content, context);
  }

  if (template.type === 'embed' && template.embed) {
    const embed = new EmbedBuilder();
    const e = template.embed;

    if (e.title)       embed.setTitle(replaceShortcodes(e.title, context));
    if (e.description) embed.setDescription(replaceShortcodes(e.description, context));
    if (e.color)       embed.setColor(e.color);
    if (e.footer)      embed.setFooter({ text: replaceShortcodes(e.footer, context) });
    if (e.image)       embed.setImage(e.image);
    if (e.thumbnail)   embed.setThumbnail(e.thumbnail);
    if (e.authorName)  embed.setAuthor({ name: replaceShortcodes(e.authorName, context), iconURL: e.authorIcon ?? undefined });

    payload.embeds = [embed];

    if (template.content) {
      payload.content = replaceShortcodes(template.content, context);
    }
  }

  if (template.buttons && template.buttons.length > 0) {
    const styleMap = {
      primary: ButtonStyle.Primary,
      secondary: ButtonStyle.Secondary,
      success: ButtonStyle.Success,
      danger: ButtonStyle.Danger,
      link: ButtonStyle.Link,
    };

    const buttons = template.buttons.map((btn) => {
      const b = new ButtonBuilder()
        .setCustomId(btn.url ? undefined : `fumble_btn_${btn.id}`)
        .setLabel(btn.label)
        .setStyle(styleMap[btn.style] ?? ButtonStyle.Secondary);

      if (btn.emoji) b.setEmoji(btn.emoji);
      if (btn.style === 'link' && btn.url) {
        b.setURL(btn.url);
        b.setCustomId(undefined);
      }

      return b;
    });

    const row = new ActionRowBuilder().addComponents(buttons);
    payload.components = [row];
  }

  return payload;
}
