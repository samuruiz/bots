@echo off
title Bot Minecraft - Discord
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instalando pelo winget...
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  echo.
  echo Node.js instalado. Feche esta janela e abra o iniciar-bot.bat de novo.
  pause
  exit /b
)

if not exist node_modules (
  echo Instalando dependencias, aguarde...
  call npm install --omit=dev
)

if not exist .env (
  copy .env.example .env >nul
  echo.
  echo Preencha o arquivo .env que vai abrir no Bloco de Notas.
  echo Salve, feche o Bloco de Notas e o bot vai ligar.
  start /wait notepad .env
)

:loop
echo.
echo Ligando o bot... (feche esta janela para desligar)
node src/index.js
echo.
echo O bot parou. Reiniciando em 5 segundos...
timeout /t 5 /nobreak >nul
goto loop
