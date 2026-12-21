import { MessageFlags, SlashCommandBuilder } from 'discord.js';
import { ask } from '../ai.js';
import { onCooldown, splitMessage } from '../util.js';

export const data = new SlashCommandBuilder()
  .setName('perguntar')
  .setDescription('Faça uma pergunta para a IA sobre Minecraft ou sobre o servidor')
  .addStringOption((o) => o.setName('pergunta').setDescription('O que você quer saber?').setRequired(true).setMaxLength(1000));

export async function execute(interaction) {
  const wait = onCooldown(interaction.user.id);
  if (wait) return interaction.reply({ content: `Calma! Espere ${wait}s para perguntar de novo. ⏳`, flags: MessageFlags.Ephemeral });

  const pergunta = interaction.options.getString('pergunta', true);
  await interaction.deferReply();
  const resposta = await ask({
    channelId: interaction.channelId,
    userName: interaction.member?.displayName ?? interaction.user.username,
    question: pergunta,
  });
  const [primeira, ...resto] = splitMessage(`**❓ ${pergunta}**\n\n${resposta}`);
  await interaction.editReply(primeira);
  for (const parte of resto) await interaction.followUp(parte);
}
