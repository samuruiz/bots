// Registra os comandos de barra manualmente (opcional: o bot já faz isso sozinho ao ligar). Uso: npm run deploy
import { REST, Routes } from 'discord.js';
import { config, requireDiscordConfig } from './config.js';
import { commands } from './commands/index.js';

requireDiscordConfig({ needClientId: true });

const rest = new REST().setToken(config.token);
const body = commands.map((c) => c.data.toJSON());

const route = config.guildId
  ? Routes.applicationGuildCommands(config.clientId, config.guildId) // aparece na hora, só nesse servidor
  : Routes.applicationCommands(config.clientId); // global: pode levar até 1h para aparecer

const result = await rest.put(route, { body });
console.log(`✅ ${result.length} comandos registrados ${config.guildId ? 'no servidor' : 'globalmente'}.`);
