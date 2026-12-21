import { SlashCommandBuilder } from 'discord.js';
import { piadas } from '../data/piadas.js';
import { pickRandom } from '../util.js';

export const data = new SlashCommandBuilder().setName('piadas').setDescription('Conta uma piada de Minecraft');

export async function execute(interaction) {
  const p = pickRandom(piadas);
  // A resposta fica escondida com spoiler: clique para revelar!
  await interaction.reply(`😂 **${p.pergunta}**\n||${p.resposta}||`);
}
