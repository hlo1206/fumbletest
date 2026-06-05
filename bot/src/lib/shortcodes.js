/**
 * Replace shortcodes in a message string.
 * Available shortcodes:
 *   {user}        - @mention the user
 *   {username}    - username without discriminator
 *   {usertag}     - full username#discriminator
 *   {userid}      - user's Discord ID
 *   {guild}       - guild/server name
 *   {guildid}     - guild/server ID
 *   {membercount} - total member count of the guild
 *   {channel}     - #channel mention
 *   {channelid}   - channel ID
 */
export function replaceShortcodes(text, { member, guild, channel } = {}) {
  if (!text) return text;

  const user = member?.user ?? member;

  return text
    .replace(/\{user\}/gi, member ? `<@${member.id ?? user?.id}>` : '{user}')
    .replace(/\{username\}/gi, user?.username ?? '{username}')
    .replace(/\{usertag\}/gi, user?.tag ?? '{usertag}')
    .replace(/\{userid\}/gi, user?.id ?? member?.id ?? '{userid}')
    .replace(/\{guild\}/gi, guild?.name ?? '{guild}')
    .replace(/\{guildid\}/gi, guild?.id ?? '{guildid}')
    .replace(/\{membercount\}/gi, guild?.memberCount?.toString() ?? '{membercount}')
    .replace(/\{channel\}/gi, channel ? `<#${channel.id}>` : '{channel}')
    .replace(/\{channelid\}/gi, channel?.id ?? '{channelid}');
}
