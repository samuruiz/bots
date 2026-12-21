#!/usr/bin/env bash
# Instala e liga o bot numa máquina Ubuntu (ex.: Oracle Cloud Always Free).
# Uso (na máquina, via SSH):
#   curl -fsSL https://raw.githubusercontent.com/samuruiz/bots/main/scripts/instalar-oracle.sh | bash
# Rodar de novo atualiza o bot para a versão mais nova do GitHub.
set -euo pipefail

REPO="https://github.com/samuruiz/bots.git"
DIR="$HOME/bots"

echo "==> Instalando Node.js 22 e git..."
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 18 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
command -v git >/dev/null || sudo apt-get install -y git

echo "==> Baixando o bot..."
if [ -d "$DIR/.git" ]; then
  git -C "$DIR" pull --ff-only
else
  git clone "$REPO" "$DIR"
fi
cd "$DIR"
npm ci --omit=dev

if [ ! -f .env ]; then
  cp .env.example .env
  echo
  echo "==> Agora preencha o .env (token do bot, IDs, IP do servidor...)."
  echo "    Salve com Ctrl+O, Enter, e saia com Ctrl+X."
  read -rp "    Aperte Enter para abrir o editor..." _ </dev/tty
  nano .env </dev/tty >/dev/tty
fi

echo "==> Ligando o bot com PM2 (reinicia sozinho se cair ou se a máquina reiniciar)..."
command -v pm2 >/dev/null || sudo npm install -g pm2
if pm2 describe bot-minecraft >/dev/null 2>&1; then
  pm2 restart bot-minecraft --update-env
else
  pm2 start src/index.js --name bot-minecraft
fi
pm2 save
sudo env PATH="$PATH" "$(command -v pm2)" startup systemd -u "$USER" --hp "$HOME" >/dev/null

echo
echo "✅ Bot instalado! Comandos úteis:"
echo "   pm2 logs bot-minecraft      # ver o que o bot está fazendo"
echo "   pm2 restart bot-minecraft   # reiniciar (ex.: depois de editar o .env)"
echo "   nano ~/bots/.env            # editar as configurações"
