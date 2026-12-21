#!/bin/bash
# Cole este script em "Cloud-init script" ao criar a instância na Oracle Cloud.
# Ele instala e liga o bot sozinho no primeiro boot. Troque os valores abaixo antes de criar.
cat > /root/bot.env <<'ENV'
DISCORD_TOKEN=COLE_O_TOKEN_DO_BOT_AQUI
DISCORD_GUILD_ID=COLE_O_ID_DO_SERVIDOR_AQUI
ANTHROPIC_API_KEY=COLE_A_CHAVE_DA_IA_AQUI
AI_MODEL=claude-opus-5-5
AI_CHANNEL_ID=
DAILY_CHANNEL_ID=COLE_O_ID_DO_CANAL_GERAL_AQUI
DAILY_CRON=0 12 * * *
DAILY_TIMEZONE=America/Sao_Paulo
DAILY_USE_AI=false
SERVER_NAME=Meu Servidor
SERVER_IP=jogar.meuservidor.com
SERVER_PORT=25565
SERVER_VERSION=1.21
BEDROCK_IP=
BEDROCK_PORT=19132
SITE_URL=
LOJA_URL=
DISCORD_INVITE=
ENV
chmod 600 /root/bot.env

set -e
export HOME=/root
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs git
git clone https://github.com/samuruiz/bots.git /opt/bots
cd /opt/bots
npm ci --omit=dev
ln -sf /root/bot.env /opt/bots/.env
npm install -g pm2
pm2 start src/index.js --name bot-minecraft
pm2 save
pm2 startup systemd -u root --hp /root
