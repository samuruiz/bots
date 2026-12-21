import { SlashCommandBuilder } from 'discord.js';

export const data = new SlashCommandBuilder().setName('ping').setDescription('Mostra a latência do bot');

export async function execute(interaction) {
  await interaction.reply(`🏓 Pong! Latência: **${Math.round(interaction.client.ws.ping)} ms**`);
}
