import Anthropic from '@anthropic-ai/sdk';
import { config } from './config.js';

const client = config.ai.enabled ? new Anthropic() : null;

// Modelos que aceitam o "fallback" automático do servidor quando um pedido é recusado.
const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5', 'claude-fable-5-1', 'claude-fable-5-2']);

const MAX_HISTORY = 10; // mensagens guardadas por canal (pergunta + resposta contam como 2)
const histories = new Map(); // channelId -> [{ role, content }]

function systemPrompt() {
  const s = config.server;
  const linhas = [
    `Você é o assistente oficial do Discord do servidor de Minecraft "${s.name}".`,
    'Responda sempre em português do Brasil, de forma simpática, direta e curta (no máximo uns 3 parágrafos), porque a resposta aparece num chat do Discord.',
    'Você ajuda os jogadores com dúvidas de Minecraft (crafting, redstone, mobs, biomas, encantamentos, farms, comandos, versões, mods e plugins) e com dúvidas sobre o servidor.',
    'Use formatação do Discord com moderação (negrito, listas curtas). Não use tabelas nem títulos grandes.',
    'Se não souber algo específico do servidor (regras, eventos, staff, preços), diga que não tem essa informação e sugira falar com a staff. Não invente.',
    'Se a pergunta não tiver nada a ver com Minecraft ou com o servidor, responda brevemente e com educação.',
    '',
    'Informações do servidor:',
    `- IP Java: ${s.ip}${s.port && s.port !== '25565' ? `:${s.port}` : ''}`,
    `- Versão: ${s.version}`,
  ];
  if (s.bedrockIp) linhas.push(`- IP Bedrock: ${s.bedrockIp} (porta ${s.bedrockPort})`);
  if (s.site) linhas.push(`- Site: ${s.site}`);
  if (s.loja) linhas.push(`- Loja: ${s.loja}`);
  return linhas.join('\n');
}

function textOf(response) {
  return response.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();
}

async function callClaude(messages, { maxTokens = 2000 } = {}) {
  const params = {
    model: config.ai.model,
    max_tokens: maxTokens,
    system: systemPrompt(),
    output_config: { effort: 'low' }, // conversa de chat: respostas rápidas e baratas
    messages,
  };
  if (FALLBACK_MODELS.has(config.ai.model)) {
    params.betas = ['server-side-fallback-2026-07-01'];
    params.fallbacks = 'default';
  }
  const response = await client.beta.messages.create(params);
  if (response.stop_reason === 'refusal') {
    return 'Desculpa, não posso ajudar com esse pedido. 😅';
  }
  return textOf(response) || 'Hmm, não consegui pensar numa resposta agora. Tenta perguntar de outro jeito?';
}

/**
 * Responde uma pergunta de um jogador, lembrando das últimas mensagens do mesmo canal.
 */
export async function ask({ channelId, userName, question }) {
  if (!client) {
    return 'A IA ainda não foi configurada. Peça para um admin colocar a `ANTHROPIC_API_KEY` no arquivo `.env`.';
  }
  const history = histories.get(channelId) ?? [];
  const userMsg = { role: 'user', content: `${userName} perguntou: ${question}` };
  const messages = [...history, userMsg];

  try {
    const answer = await callClaude(messages);
    const updated = [...messages, { role: 'assistant', content: answer }].slice(-MAX_HISTORY);
    // o histórico precisa começar com uma mensagem do usuário
    while (updated.length && updated[0].role !== 'user') updated.shift();
    histories.set(channelId, updated);
    return answer;
  } catch (err) {
    return handleError(err);
  }
}

/**
 * Gera uma curiosidade nova sobre Minecraft (usada na mensagem diária quando DAILY_USE_AI=true).
 */
export async function generateCuriosity(evitar = []) {
  if (!client) return null;
  const pedido = [
    'Escreva UMA curiosidade verdadeira e pouco conhecida sobre Minecraft, em 1 a 3 frases, em português do Brasil.',
    'Responda só com a curiosidade, sem título e sem introdução.',
  ];
  if (evitar.length) pedido.push(`Não repita estas curiosidades:\n- ${evitar.slice(-15).join('\n- ')}`);
  try {
    return await callClaude([{ role: 'user', content: pedido.join('\n') }], { maxTokens: 1000 });
  } catch (err) {
    console.error('[IA] Falha ao gerar curiosidade:', err?.message ?? err);
    return null;
  }
}

function handleError(err) {
  if (err instanceof Anthropic.RateLimitError) {
    return 'Estou recebendo muitas perguntas agora. Tenta de novo em alguns segundos! ⏳';
  }
  if (err instanceof Anthropic.AuthenticationError) {
    console.error('[IA] Chave da API inválida. Confira ANTHROPIC_API_KEY no .env.');
    return 'A IA está com problema de configuração. Avise a staff! 🔧';
  }
  if (err instanceof Anthropic.APIError) {
    console.error(`[IA] Erro da API (${err.status}):`, err.message);
  } else {
    console.error('[IA] Erro inesperado:', err);
  }
  return 'Deu um erro ao falar com a IA. Tenta de novo daqui a pouco.';
}

export function clearHistory(channelId) {
  histories.delete(channelId);
}
