import { supabase } from '../lib/supabase.js';
import { buildMessagePayload } from '../lib/templateBuilder.js';

// Map: channelId -> { messageId, templateId }
const stickyCache = new Map();

export function startStickyMessageWatcher(client) {
  // Reload sticky config every 5 minutes
  setInterval(() => loadStickyConfig(client), 5 * 60 * 1000);
  loadStickyConfig(client);
}

async function loadStickyConfig(client) {
  const { data } = await supabase
    .from('message_templates')
    .select('*')
    .not('sticky_channel_id', 'is', null);

  if (!data) return;

  for (const template of data) {
    if (!stickyCache.has(template.sticky_channel_id)) {
      stickyCache.set(template.sticky_channel_id, { templateId: template.id, messageId: null });
    }
  }
}

export async function handleStickyMessage(message, client) {
  const channelId = message.channelId;
  const sticky = stickyCache.get(channelId);
  if (!sticky) return;

  try {
    // Delete previous sticky message
    if (sticky.messageId) {
      const ch = await client.channels.fetch(channelId).catch(() => null);
      if (ch) {
        const prev = await ch.messages.fetch(sticky.messageId).catch(() => null);
        if (prev) await prev.delete().catch(() => {});
      }
    }

    // Fetch the template
    const { data: template } = await supabase
      .from('message_templates')
      .select('*')
      .eq('id', sticky.templateId)
      .single();

    if (!template) return;

    const payload = buildMessagePayload(template);
    const ch = message.channel;
    const newMsg = await ch.send(payload);
    sticky.messageId = newMsg.id;
    stickyCache.set(channelId, sticky);
  } catch (err) {
    console.error('[Sticky] Error:', err);
  }
}
