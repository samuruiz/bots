import { SlashCommandBuilder } from 'discord.js';
import { buildCuriosityEmbed } from '../daily.js';

export const data = new SlashCommandBuilder().setName('curiosidade').setDescription('Mostra uma curiosidade sobre Minecraft');

export async function execute(interaction) {
  await interaction.deferReply();
  await interaction.editReply({ embeds: [await buildCuriosityEmbed()] });
}
