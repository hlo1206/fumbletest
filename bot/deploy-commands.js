import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const commands = [];
const commandFiles = readdirSync(path.join(__dirname, 'src', 'commands')).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
  const cmd = await import(`./src/commands/${file}`);
  commands.push(cmd.default.data.toJSON());
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

try {
  console.log(`Registering ${commands.length} slash commands...`);
  await rest.put(
    Routes.applicationCommands(process.env.DISCORD_CLIENT_ID),
    { body: commands }
  );
  console.log('Slash commands registered successfully!');
} catch (err) {
  console.error(err);
}
