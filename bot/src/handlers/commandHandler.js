import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function loadCommands(client) {
  const commandsPath = path.join(__dirname, '..', 'commands');
  const commandFiles = readdirSync(commandsPath).filter(f => f.endsWith('.js'));

  for (const file of commandFiles) {
    const command = await import(`../commands/${file}`);
    if (command.default?.data) {
      client.commands.set(command.default.data.name, command.default);
      console.log(`[Commands] Loaded: ${command.default.data.name}`);
    }
  }
}
