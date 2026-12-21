# 🤖 Bot de Discord para servidor de Minecraft

Bot em português feito com [discord.js](https://discord.js.org) que:

- **Responde perguntas dos jogadores com IA** (Claude, da Anthropic), seja pelo `/perguntar`, mencionando o bot em qualquer canal, ou em um canal só para a IA.
- **Manda todo dia uma curiosidade de Minecraft** no canal geral, no horário que você escolher.
- Tem comandos úteis para o servidor.

| Comando | O que faz |
|---|---|
| `/perguntar` | Pergunta algo para a IA |
| `/ip` | Mostra o IP (Java e Bedrock) e a versão |
| `/status` | Mostra se o servidor está online e quantos jogadores tem |
| `/piadas` | Conta uma piada de Minecraft (resposta em spoiler) |
| `/curiosidade` | Mostra uma curiosidade na hora |
| `/links` | Site, loja e convite do Discord |
| `/ping` | Latência do bot |
| `/limpar-ia` | Faz a IA esquecer a conversa do canal (só staff) |
| `/ajuda` | Lista os comandos |

---

## 1. Criar o bot no Discord

1. Acesse o [Discord Developer Portal](https://discord.com/developers/applications) e clique em **New Application**.
2. Em **General Information**, copie o **Application ID** (vai no `DISCORD_CLIENT_ID`).
3. Em **Bot**:
   - Clique em **Reset Token** e copie o token (vai no `DISCORD_TOKEN`). Nunca mostre esse token para ninguém.
   - Ative **Message Content Intent** (necessário para o bot ler as perguntas quando é mencionado ou no canal de IA).
4. Em **OAuth2 > URL Generator**, marque `bot` e `applications.commands`. Em permissões, marque: *View Channels*, *Send Messages*, *Embed Links*, *Read Message History* e *Add Reactions*. Abra o link gerado e adicione o bot ao seu servidor.
5. No Discord, ative **Configurações > Avançado > Modo Desenvolvedor**. Depois, clique com o botão direito no servidor e em **Copiar ID** (vai no `DISCORD_GUILD_ID`), e no canal geral para o `DAILY_CHANNEL_ID`.

## 2. Chave da IA

Crie uma chave em [console.anthropic.com](https://console.anthropic.com/) > **API Keys** e coloque em `ANTHROPIC_API_KEY`.

> 💰 A API da IA é paga por uso (cada pergunta custa uma fração de centavo de dólar; você coloca créditos no console e pode definir um limite de gasto). O bot funciona sem a chave: só as respostas com IA ficam desligadas. Para gastar menos, você pode trocar o `AI_MODEL` para `claude-haiku-5-5`, que é bem mais barato.

## 3. Configurar

Copie `.env.example` para `.env` e preencha. As principais variáveis:

| Variável | Para que serve |
|---|---|
| `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, `DISCORD_GUILD_ID` | Dados do bot e do servidor |
| `ANTHROPIC_API_KEY` | Chave da IA |
| `AI_CHANNEL_ID` | (opcional) canal onde o bot responde toda mensagem |
| `DAILY_CHANNEL_ID` | Canal da curiosidade diária |
| `DAILY_CRON` | Horário da curiosidade. `0 12 * * *` = todo dia ao meio-dia. `30 18 * * *` = 18:30 |
| `DAILY_USE_AI` | `true` para a IA escrever uma curiosidade nova todo dia, `false` para usar a lista pronta |
| `SERVER_NAME`, `SERVER_IP`, `SERVER_PORT`, `SERVER_VERSION`, `BEDROCK_IP`... | Dados do servidor de Minecraft |

As piadas e curiosidades ficam em `src/data/piadas.js` e `src/data/curiosidades.js`. É só editar.

## 4. Rodar no seu PC

**Windows, jeito fácil:** dê dois cliques no `iniciar-bot.bat`. Ele instala o Node.js se precisar, instala as dependências, abre o `.env` no Bloco de Notas para você preencher e liga o bot. Se o bot cair, ele reinicia sozinho. O bot fica online enquanto a janela estiver aberta.

**Pelo terminal:**

Precisa do [Node.js](https://nodejs.org) 18.17 ou mais novo.

```bash
npm install
npm start        # o bot registra os comandos de barra sozinho ao ligar
```

---

## 5. Deixar online 24h de graça

O bot precisa ficar ligado o tempo todo num computador. Se você desligar o PC, ele cai. Duas opções gratuitas:

### Opção A: Discloud (mais fácil, brasileira)

O plano grátis da [Discloud](https://discloud.com) dá 100 MB de RAM para 1 bot, o que é suficiente para este bot. A limitação é que o reinício automático em caso de erro só existe nos planos pagos.

1. Entre em [discloud.com](https://discloud.com), clique em **Enter** e faça login.
2. Vá em [Applications](https://discloud.com/dashboard) e clique em **+ Upload** (canto superior direito).
3. Escolha **Upload ZIP** e envie um `.zip` do projeto **sem** `node_modules`, `.env` e `.git`. O `discloud.config` já está pronto na raiz.
4. No painel do app, vá em **Variables**, use **Paste .env** e cole o conteúdo do seu `.env` preenchido. Salve e faça um rebuild.
5. Pronto: ao ligar, o bot registra os comandos de barra sozinho. Use `/ajuda` no seu servidor para testar.

### Opção B: Oracle Cloud Always Free (mais potente)

A [Oracle Cloud](https://www.oracle.com/cloud/free/) tem uma máquina virtual gratuita para sempre, bem mais forte que a Discloud. É um pouco mais técnico, e o cadastro pede verificação de conta (normalmente com cartão, sem cobrança).

1. Crie a conta em [oracle.com/cloud/free](https://www.oracle.com/cloud/free/).
2. No painel, vá em **Compute > Instances > Create instance**. Em **Image**, escolha **Ubuntu**. Em **Shape**, escolha **Ampere (VM.Standard.A1.Flex)** com 1 OCPU e 6 GB (ou a **VM.Standard.E2.1.Micro**), as duas marcadas como *Always Free-eligible*. Em **Add SSH keys**, clique em **Save private key** e guarde o arquivo `.key`.
3. Quando a instância ficar verde (*Running*), copie o **Public IP address** e conecte pelo terminal do Windows (PowerShell):
   ```powershell
   ssh -i C:\caminho\da\chave.key ubuntu@IP_PUBLICO
   ```
4. Já dentro da máquina, rode este comando. Ele instala tudo, abre o `.env` para você preencher e liga o bot com o PM2 (que reinicia o bot sozinho se ele cair ou se a máquina reiniciar):
   ```bash
   curl -fsSL https://raw.githubusercontent.com/samuruiz/bots/main/scripts/instalar-oracle.sh | bash
   ```
   Rodar o mesmo comando de novo depois atualiza o bot.
5. Para ver os logs: `pm2 logs bot-minecraft`.

> A Oracle pode desligar máquinas grátis que ficam muito paradas por 7 dias. Um bot pequeno às vezes cai nessa regra; se acontecer, é só ligar a instância de novo pelo painel.

---

## Estrutura

```
src/
  index.js            # inicia o bot, responde menções e o canal de IA
  ai.js               # integração com a IA (Claude)
  daily.js            # curiosidade diária agendada
  deploy-commands.js  # registra os comandos de barra
  commands/           # um arquivo por comando
  data/               # piadas e curiosidades
```
