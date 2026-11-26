#!/usr/bin/env python3
# CarlitoOS · player do box
# Baixa a programação da TV no Supabase, guarda os vídeos no box e toca tudo (funciona sem internet).
import json, os, sys, time, threading, subprocess, urllib.request, urllib.parse, datetime

AQUI = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(AQUI, 'cache')
ESTADO = os.path.join(AQUI, 'estado.json')
BASE = os.path.expanduser('~/carlitoos-video')      # vídeos que já vieram prontos (loja/equipe/intervalo)
os.environ['TZ'] = 'America/Sao_Paulo'; time.tzset()
os.makedirs(CACHE, exist_ok=True)

def log(*a):
    print(time.strftime('%H:%M:%S'), *a, flush=True)

def ler_conf():
    c = {}
    for l in open(os.path.join(AQUI, 'tv.conf'), encoding='utf-8'):
        if '=' in l and not l.strip().startswith('#'):
            k, v = l.split('=', 1); c[k.strip()] = v.strip()
    return c

CONF = ler_conf()
URL = CONF.get('SUPABASE_URL', '').rstrip('/')
CHAVE = CONF.get('SUPABASE_ANON_KEY', '')
TELA = CONF.get('TELA', 'balcao')
USAR_BASE = CONF.get('VIDEOS_BASE', 'sim') != 'nao'

def pedir(caminho, dados=None):
    req = urllib.request.Request(URL + caminho, data=json.dumps(dados).encode() if dados is not None else None,
                                 headers={'apikey': CHAVE, 'Content-Type': 'application/json'})  # chave nova (sb_publishable) vai só no apikey
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode() or 'null')

def carregar_estado():
    try:
        return json.load(open(ESTADO, encoding='utf-8'))
    except Exception:
        return {'tela': {}, 'itens': []}

def sincronizar():
    tela = pedir('/rest/v1/rpc/ping_tela', {'p_id': TELA}) or {}
    itens = pedir('/rest/v1/programacao?select=*&order=ordem.asc')
    meus = [i for i in itens if not i.get('telas') or TELA in i['telas']]
    for i in meus:
        destino = os.path.join(CACHE, i['video'])
        if not os.path.exists(destino):
            log('baixando', i['video'])
            tmp = destino + '.parte'
            urllib.request.urlretrieve(URL + '/storage/v1/object/public/videos/' + urllib.parse.quote(i['video']), tmp)
            os.replace(tmp, destino)
    # apaga o que saiu da programação
    usados = set(i['video'] for i in meus)
    for f in os.listdir(CACHE):
        if f not in usados:
            os.remove(os.path.join(CACHE, f))
    json.dump({'tela': tela, 'itens': meus}, open(ESTADO + '.tmp', 'w', encoding='utf-8'))
    os.replace(ESTADO + '.tmp', ESTADO)
    return len(meus)

def laco_sincronia():
    while True:
        try:
            if URL and CHAVE:
                n = sincronizar(); log('sincronizado:', n, 'conteúdo(s)')
        except Exception as e:
            log('sem conexão com o painel, seguindo com o que já tenho:', e)
        time.sleep(120)

def hm(txt, padrao):
    try:
        h, m = str(txt or padrao).split(':')[:2]; return int(h) * 60 + int(m)
    except Exception:
        return hm(padrao, padrao)

def modo_agora(tela):
    fixo = ''
    try: fixo = open(os.path.join(AQUI, 'modo.txt')).read().strip()
    except Exception: pass
    if fixo and fixo != 'auto':
        return fixo
    agora = time.localtime(); m = agora.tm_hour * 60 + agora.tm_min
    if hm(tela.get('intervalo_de'), '12:00') <= m < hm(tela.get('intervalo_ate'), '13:30'):
        return 'intervalo'
    return tela.get('modo_padrao') or 'loja'

def lista_do_modo(modo):
    est = carregar_estado(); hoje = datetime.date.today().isoformat()
    arquivos = []
    for i in est['itens']:
        if i.get('modo') != modo: continue
        if i.get('inicio') and i['inicio'] > hoje: continue
        if i.get('fim') and i['fim'] < hoje: continue
        f = os.path.join(CACHE, i['video'])
        if os.path.exists(f): arquivos.append(f)
    base = os.path.join(BASE, modo + '.mp4')
    if (USAR_BASE or not arquivos) and os.path.exists(base):
        arquivos.append(base)
    if modo == 'loja' and os.path.isdir(os.path.join(BASE, 'extra')):
        arquivos += sorted(os.path.join(BASE, 'extra', f) for f in os.listdir(os.path.join(BASE, 'extra')) if f.endswith('.mp4'))
    return est['tela'] or {}, arquivos

MPV = ['mpv', '--fs', '--vo=x11', '--hwdec=no', '--no-osc', '--no-input-default-bindings', '--really-quiet', '--no-terminal',
       '--vd-lavc-threads=4', '--vd-lavc-fast', '--vd-lavc-skiploopfilter=all', '--sws-scaler=fast-bilinear',
       '--framedrop=vo', '--no-audio', '--image-display-duration=8']

def main():
    threading.Thread(target=laco_sincronia, daemon=True).start()
    for c in (['xset', 's', 'off'], ['xset', '-dpms'], ['xset', 's', 'noblank']):
        subprocess.call(c, stderr=subprocess.DEVNULL)
    time.sleep(3)
    while True:
        tela, _ = lista_do_modo('loja')
        modo = modo_agora(tela)
        _, arquivos = lista_do_modo(modo)
        if not arquivos:
            log('nada pra tocar no modo', modo, '- esperando'); time.sleep(20); continue
        lista = os.path.join(AQUI, 'tocando.m3u')
        open(lista, 'w').write('\n'.join(arquivos) + '\n')
        subprocess.call(MPV + ['--playlist=' + lista])
        time.sleep(0.2)

if __name__ == '__main__':
    if '--sincronizar' in sys.argv:
        print(sincronizar(), 'conteúdo(s)'); sys.exit()
    main()
