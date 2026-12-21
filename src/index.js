import { Client, Collection, Events, GatewayIntentBits, MessageFlags, Partials, Routes } from 'discord.js';
import { config, requireDiscordConfig } from './config.js';
import { commands } from './commands/index.js';
import { ask } from './ai.js';
import { scheduleDaily } from './daily.js';
import { onCooldown, splitMessage } from './util.js';

requireDiscordConfig();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent, // ative "Message Content Intent" no Developer Portal
  ],
  partials: [Partials.Channel],
});

client.commands = new Collection(commands.map((c) => [c.data.name, c]));

client.once(Events.ClientReady, async (c) => {
  console.log(`✅ Online como ${c.user.tag} em ${c.guilds.cache.size} servidor(es).`);
  // Registra os comandos de barra automaticamente ao ligar (não precisa rodar "npm run deploy").
  try {
    const body = commands.map((cmd) => cmd.data.toJSON());
    const route = config.guildId
      ? Routes.applicationGuildCommands(c.user.id, config.guildId)
      : Routes.applicationCommands(c.user.id);
    await c.rest.put(route, { body });
    console.log(`✅ ${body.length} comandos registrados ${config.guildId ? 'no servidor' : 'globalmente (podem levar até 1h para aparecer)'}.`);
  } catch (err) {
    console.error('Não consegui registrar os comandos:', err?.message ?? err);
  }
  if (!config.ai.enabled) console.warn('[IA] ANTHROPIC_API_KEY não definida: as respostas com IA estão desligadas.');
  c.user.setActivity(`/ajuda • ${config.server.ip}`);
  scheduleDaily(c);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`[/${interaction.commandName}]`, err);
    const msg = { content: 'Ops, deu erro ao executar esse comando. 😵', flags: MessageFlags.Ephemeral };
    if (interaction.deferred || interaction.replied) await interaction.followUp(msg).catch(() => {});
    else await interaction.reply(msg).catch(() => {});
  }
});

// Responde quando o bot é mencionado, ou qualquer mensagem no canal de IA (AI_CHANNEL_ID).
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;
  const mentioned = message.mentions.users.has(client.user.id);
  const inAiChannel = config.ai.channelId && message.channelId === config.ai.channelId;
  if (!mentioned && !inAiChannel) return;

  const question = message.content.replace(new RegExp(`<@!?${client.user.id}>`, 'g'), '').trim();
  if (!question) {
    await message.reply('Oi! Me pergunte qualquer coisa sobre Minecraft ou sobre o servidor. 😄');
    return;
  }
  const wait = onCooldown(message.author.id);
  if (wait) {
    await message.react('⏳').catch(() => {});
    return;
  }

  await message.channel.sendTyping().catch(() => {});
  const answer = await ask({
    channelId: message.channelId,
    userName: message.member?.displayName ?? message.author.username,
    question,
  });
  const [first, ...rest] = splitMessage(answer);
  await message.reply({ content: first, allowedMentions: { repliedUser: false } });
  for (const part of rest) await message.channel.send(part);
});

process.on('unhandledRejection', (err) => console.error('[Erro não tratado]', err));

client.login(config.token);
