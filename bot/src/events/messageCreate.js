import { handleStickyMessage } from '../features/stickyMessages.js';

export default {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot) return;

    // Handle sticky messages
    await handleStickyMessage(message, client);
  },
};
