#!/bin/bash
# Instala o gerador de vídeos do CarlitoOS no servidor (Ubuntu 24.04, ARM ou x86).
# Uso: bash servidor/install.sh
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
echo "== 1/5 Programas do sistema =="
sudo apt-get update -y
sudo apt-get install -y ffmpeg python3-venv curl git fonts-noto-color-emoji
if ! command -v node >/dev/null || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
echo "== 2/5 Gerador (Node + navegador) =="
cd "$DIR"
npm install --omit=dev
npx playwright install --with-deps chromium
echo "== 3/5 Recorte de fundo (IA de imagem) =="
python3 -m venv .venv
.venv/bin/pip install --upgrade pip
.venv/bin/pip install "rembg[cpu]" pillow
.venv/bin/python -c "from rembg import new_session; new_session('isnet-general-use')"
echo "== 4/5 Teste =="
node worker.mjs --teste '{"modelo":"aviso","icone":"✅","titulo":"Servidor","destaque":"funcionando!"}' "$DIR/teste.mp4"
echo "== 5/5 Serviço (liga sozinho quando o servidor reinicia) =="
[ -f .env ] || cp .env.exemplo .env
sudo tee /etc/systemd/system/carlitoos-gerador.service >/dev/null <<SVC
[Unit]
Description=CarlitoOS gerador de videos
After=network-online.target
Wants=network-online.target

[Service]
User=$USER
WorkingDirectory=$DIR
ExecStart=$(command -v node) $DIR/worker.mjs
Restart=always
RestartSec=10
Nice=10
MemoryMax=3G

[Install]
WantedBy=multi-user.target
SVC
sudo systemctl daemon-reload
sudo systemctl enable carlitoos-gerador
echo
echo "Pronto! Agora preencha as chaves:  nano $DIR/.env"
echo "Depois ligue:                      sudo systemctl restart carlitoos-gerador"
echo "Pra ver o que ele está fazendo:    journalctl -u carlitoos-gerador -f"
