import { MessageFlags, EmbedBuilder, SlashCommandBuilder } from 'discord.js';
import { config } from '../config.js';

export const data = new SlashCommandBuilder().setName('ajuda').setDescription('Lista os comandos do bot');

export async function execute(interaction) {
  const embed = new EmbedBuilder()
    .setColor(0x5b8731)
    .setTitle('📖 Comandos do bot')
    .setDescription(
      [
        '`/perguntar` Faça uma pergunta para a IA',
        '`/ip` Mostra o IP do servidor',
        '`/status` Mostra se o servidor está online',
        '`/piadas` Conta uma piada de Minecraft',
        '`/curiosidade` Mostra uma curiosidade de Minecraft',
        '`/links` Site, loja e convite',
        '`/ping` Latência do bot',
        '`/limpar-ia` Faz a IA esquecer a conversa (staff)',
        '',
        `💬 Você também pode me **mencionar** em qualquer canal${config.ai.channelId ? ` ou falar comigo em <#${config.ai.channelId}>` : ''} para perguntar algo!`,
      ].join('\n'),
    );
  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}
