#!/bin/bash
# Instala o player CarlitoOS no box. Uso: bash instalar.sh
set -e
cd "$(dirname "$0")"
DEST=~/carlitoos-tv
mkdir -p "$DEST"
cp carlitoos_tv.py "$DEST/"
command -v python3 >/dev/null || sudo apt-get install -y python3

if [ ! -f "$DEST/tv.conf" ]; then
  echo "== Configuração da TV =="
  read -rp "Endereço do Supabase (https://....supabase.co): " URL
  read -rp "Publishable key do Supabase (sb_publishable_...): " CHAVE
  read -rp "Nome desta TV no painel (ex: balcao): " TELA
  printf "SUPABASE_URL=%s\nSUPABASE_ANON_KEY=%s\nTELA=%s\nVIDEOS_BASE=sim\n" "$URL" "$CHAVE" "${TELA:-balcao}" > "$DEST/tv.conf"
fi
[ -f "$DEST/modo.txt" ] || echo auto > "$DEST/modo.txt"

echo "Testando a conexão com o painel..."
python3 "$DEST/carlitoos_tv.py" --sincronizar || echo "(sem conexão agora; a TV tenta de novo sozinha a cada 2 minutos)"

cp ~/.xinitrc ~/.xinitrc.backup-$(date +%Y%m%d%H%M)
sed -i '/^exec /d' ~/.xinitrc
echo "exec python3 $DEST/carlitoos_tv.py > $DEST/log.txt 2>&1" >> ~/.xinitrc
echo "Pronto! Reiniciando a tela..."
sudo systemctl daemon-reload
sudo systemctl restart getty@tty1
