import { EmbedBuilder, SlashCommandBuilder } from 'discord.js';
import { config } from '../config.js';

export const data = new SlashCommandBuilder().setName('status').setDescription('Mostra se o servidor está online e quantos jogadores tem');

export async function execute(interaction) {
  await interaction.deferReply();
  const s = config.server;
  const endereco = s.port !== '25565' ? `${s.ip}:${s.port}` : s.ip;
  try {
    const res = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(endereco)}`, {
      headers: { 'User-Agent': 'discord-minecraft-bot/1.0' },
      signal: AbortSignal.timeout(10_000),
    });
    const info = await res.json();
    const embed = new EmbedBuilder().setTitle(`📡 Status de ${s.name}`).setTimestamp();
    if (info.online) {
      embed
        .setColor(0x2ecc71)
        .setDescription('🟢 **Online**')
        .addFields(
          { name: 'Jogadores', value: `${info.players?.online ?? 0}/${info.players?.max ?? '?'}`, inline: true },
          { name: 'Versão', value: String(info.version ?? s.version), inline: true },
        );
      const motd = info.motd?.clean?.join('\n');
      if (motd) embed.addFields({ name: 'MOTD', value: motd.slice(0, 1000) });
    } else {
      embed.setColor(0xe74c3c).setDescription('🔴 **Offline** no momento.');
    }
    await interaction.editReply({ embeds: [embed] });
  } catch (err) {
    console.error('[status]', err?.message ?? err);
    await interaction.editReply('Não consegui consultar o status agora. Tente de novo em instantes.');
  }
}
