import fs from 'node:fs';
import path from 'node:path';
import cron from 'node-cron';
import { EmbedBuilder } from 'discord.js';
import { config } from './config.js';
import { curiosidades } from './data/curiosidades.js';
import { generateCuriosity } from './ai.js';

const STATE_FILE = path.resolve('data', 'estado.json');

function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return { usadas: [], geradas: [] };
  }
}

function saveState(state) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

// Escolhe uma curiosidade da lista sem repetir até todas terem sido usadas.
export function nextCuriosityFromList(state = loadState()) {
  let restantes = curiosidades.map((_, i) => i).filter((i) => !state.usadas.includes(i));
  if (!restantes.length) {
    state.usadas = [];
    restantes = curiosidades.map((_, i) => i);
  }
  const idx = restantes[Math.floor(Math.random() * restantes.length)];
  state.usadas.push(idx);
  saveState(state);
  return curiosidades[idx];
}

export async function buildCuriosityEmbed({ diaria = false } = {}) {
  let texto = null;
  if (config.daily.useAi && config.ai.enabled) {
    const state = loadState();
    texto = await generateCuriosity(state.geradas ?? []);
    if (texto) {
      state.geradas = [...(state.geradas ?? []), texto].slice(-30);
      saveState(state);
    }
  }
  texto ??= nextCuriosityFromList();

  return new EmbedBuilder()
    .setColor(0x5b8731)
    .setTitle(diaria ? '⛏️ Curiosidade do dia sobre Minecraft' : '⛏️ Curiosidade sobre Minecraft')
    .setDescription(texto)
    .setFooter({ text: `${config.server.name} • IP: ${config.server.ip}` })
    .setTimestamp();
}

export function scheduleDaily(client) {
  const { channelId, cron: expr, timezone } = config.daily;
  if (!channelId) {
    console.warn('[Diária] DAILY_CHANNEL_ID não definido: a curiosidade diária está desligada.');
    return;
  }
  if (!cron.validate(expr)) {
    console.error(`[Diária] DAILY_CRON inválido: "${expr}". Exemplo válido: "0 12 * * *".`);
    return;
  }
  cron.schedule(
    expr,
    async () => {
      try {
        const channel = await client.channels.fetch(channelId);
        if (!channel?.isTextBased()) throw new Error('o canal não é de texto');
        await channel.send({ embeds: [await buildCuriosityEmbed({ diaria: true })] });
        console.log('[Diária] Curiosidade enviada.');
      } catch (err) {
        console.error('[Diária] Não consegui enviar a curiosidade:', err?.message ?? err);
      }
    },
    { timezone },
  );
  console.log(`[Diária] Agendada: "${expr}" (${timezone}) no canal ${channelId}.`);
}
