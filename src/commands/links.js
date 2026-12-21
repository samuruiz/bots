import { SlashCommandBuilder } from 'discord.js';
import { config } from '../config.js';

export const data = new SlashCommandBuilder().setName('links').setDescription('Links úteis do servidor (site, loja, convite)');

export async function execute(interaction) {
  const s = config.server;
  const linhas = [
    s.site && `🌐 **Site:** ${s.site}`,
    s.loja && `🛒 **Loja:** ${s.loja}`,
    s.invite && `📨 **Convite do Discord:** ${s.invite}`,
  ].filter(Boolean);
  await interaction.reply(linhas.length ? linhas.join('\n') : 'Nenhum link foi configurado ainda.');
}
