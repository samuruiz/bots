import 'dotenv/config';

const env = (name, fallback = '') => (process.env[name] ?? '').trim() || fallback;

export const config = {
  token: env('DISCORD_TOKEN'),
  clientId: env('DISCORD_CLIENT_ID'),
  guildId: env('DISCORD_GUILD_ID'),

  ai: {
    enabled: Boolean(env('ANTHROPIC_API_KEY')),
    model: env('AI_MODEL', 'claude-opus-5-5'),
    channelId: env('AI_CHANNEL_ID'),
  },

  daily: {
    channelId: env('DAILY_CHANNEL_ID'),
    cron: env('DAILY_CRON', '0 12 * * *'),
    timezone: env('DAILY_TIMEZONE', 'America/Sao_Paulo'),
    useAi: env('DAILY_USE_AI', 'false').toLowerCase() === 'true',
  },

  server: {
    name: env('SERVER_NAME', 'Meu Servidor'),
    ip: env('SERVER_IP', 'jogar.meuservidor.com'),
    port: env('SERVER_PORT', '25565'),
    version: env('SERVER_VERSION', '1.21'),
    bedrockIp: env('BEDROCK_IP'),
    bedrockPort: env('BEDROCK_PORT', '19132'),
    site: env('SITE_URL'),
    loja: env('LOJA_URL'),
    invite: env('DISCORD_INVITE'),
  },
};

export function requireDiscordConfig({ needClientId = false } = {}) {
  const missing = ['DISCORD_TOKEN', ...(needClientId ? ['DISCORD_CLIENT_ID'] : [])].filter((k) => !process.env[k]?.trim());
  if (missing.length) {
    console.error(`Faltam variáveis no .env: ${missing.join(', ')}. Copie o .env.example para .env e preencha.`);
    process.exit(1);
  }
}
