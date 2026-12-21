import { MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { clearHistory } from '../ai.js';

export const data = new SlashCommandBuilder()
  .setName('limpar-ia')
  .setDescription('Faz a IA esquecer a conversa deste canal')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction) {
  clearHistory(interaction.channelId);
  await interaction.reply({ content: '🧹 Pronto! A IA esqueceu a conversa deste canal.', flags: MessageFlags.Ephemeral });
}
