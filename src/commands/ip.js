import { EmbedBuilder, SlashCommandBuilder } from 'discord.js';
import { config } from '../config.js';

export const data = new SlashCommandBuilder().setName('ip').setDescription('Mostra o IP do servidor de Minecraft');

export async function execute(interaction) {
  const s = config.server;
  const embed = new EmbedBuilder()
    .setColor(0x5b8731)
    .setTitle(`🌍 ${s.name}`)
    .addFields(
      { name: '☕ Java', value: `\`${s.ip}${s.port !== '25565' ? `:${s.port}` : ''}\``, inline: true },
      { name: '🎮 Versão', value: s.version, inline: true },
    )
    .setFooter({ text: 'Copie o IP e cole em Multijogador > Adicionar servidor' });
  if (s.bedrockIp) embed.addFields({ name: '📱 Bedrock', value: `IP: \`${s.bedrockIp}\`\nPorta: \`${s.bedrockPort}\`` });
  await interaction.reply({ embeds: [embed] });
}
