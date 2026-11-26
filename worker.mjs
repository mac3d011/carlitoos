// CarlitoOS · gerador de vídeos
// Fica rodando no servidor: pega o que a equipe mandou pelo painel, gera o vídeo animado e publica pras TVs.
import { createClient } from '@supabase/supabase-js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
// lê o .env (sem dependência extra)
for (const l of (fs.existsSync(path.join(AQUI, '.env')) ? fs.readFileSync(path.join(AQUI, '.env'), 'utf8') : '').split('\n')) {
  const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { SUPABASE_URL, SUPABASE_SERVICE_KEY, ANTHROPIC_API_KEY } = process.env;
const CLAUDE_MODELO = process.env.CLAUDE_MODELO || 'claude-sonnet-5-5';
const PYTHON = process.env.PYTHON || path.join(AQUI, '.venv/bin/python');
const TESTE = process.argv.includes('--teste');   // gera um vídeo local sem Supabase
const FPS = 30;
const log = (...a) => console.log(new Date().toISOString().slice(0, 19).replace('T', ' '), ...a);

const sb = TESTE ? null : createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'carlitoos-'));

function rodar(cmd, args, entrada) {
  return new Promise((ok, falha) => {
    const p = spawn(cmd, args, { stdio: [entrada ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
    let err = ''; p.stderr.on('data', d => { err = (err + d).slice(-3000); });
    p.on('error', falha);
    p.on('close', c => c === 0 ? ok() : falha(new Error(`${path.basename(cmd)} falhou: ${err.trim().split('\n').slice(-3).join(' ')}`)));
    if (entrada) entrada(p.stdin);
  });
}

// ---------- Claude: transforma um pedido em slide ----------
const FERRAMENTA = {
  name: 'criar_slide',
  description: 'Cria um slide animado para as TVs da Carlito Autopeças.',
  input_schema: {
    type: 'object',
    properties: {
      modelo: { type: 'string', enum: ['destaque', 'oferta', 'aviso', 'aniversario', 'imagem'], description: 'destaque = uma peça com foto; oferta = peça com preço; aviso = recado com ícone; aniversario = parabéns pra alguém; imagem = foto inteira com legenda' },
      tema: { type: 'string', enum: ['padrao', 'bf', 'natal'] },
      titulo: { type: 'string', description: 'primeira linha, fina. Curta (até 18 letras).' },
      destaque: { type: 'string', description: 'segunda linha, em negrito. Curta (até 18 letras). No aniversário: o nome.' },
      sub: { type: 'string', description: 'linha de apoio, até 45 letras' },
      codigo: { type: 'string' }, preco: { type: 'string', description: 'só número, ex 199,90. Só se a pessoa informou.' },
      de: { type: 'string' }, selo: { type: 'string', description: 'texto curtinho na estrela da oferta, ex -20% ou OFERTA' },
      icone: { type: 'string', description: 'um emoji para o aviso' },
      etiqueta: { type: 'string', description: 'etiqueta pequena em maiúsculas, opcional' }
    },
    required: ['modelo', 'titulo']
  }
};
const SISTEMA = `Você cria slides para as TVs da loja Carlito Autopeças (peças para caminhões e carretas, Brasil).
Regras: textos curtíssimos e visuais, português do Brasil, tom simpático e direto. Nada de textão.
Nunca invente preço, código, data ou nome que a pessoa não informou. Se não tiver preço, não use o modelo oferta.
Se vier uma foto de peça, use destaque ou oferta. Temas: bf = Black Friday, natal = Natal, padrao = o resto.`;

async function perguntarClaude(pedido, fotoArquivo) {
  if (!ANTHROPIC_API_KEY) throw new Error('Falta a chave do Claude (ANTHROPIC_API_KEY) no .env');
  const conteudo = [];
  if (fotoArquivo && fs.statSync(fotoArquivo).size < 4.5e6) {
    const ext = path.extname(fotoArquivo).toLowerCase();
    const tipo = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    conteudo.push({ type: 'image', source: { type: 'base64', media_type: tipo, data: fs.readFileSync(fotoArquivo).toString('base64') } });
  }
  conteudo.push({ type: 'text', text: pedido });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: CLAUDE_MODELO, max_tokens: 800, system: SISTEMA, tools: [FERRAMENTA], tool_choice: { type: 'tool', name: 'criar_slide' }, messages: [{ role: 'user', content: conteudo }] })
  });
  const j = await r.json();
  if (!r.ok) throw new Error('Claude: ' + (j.error?.message || r.status));
  const uso = j.content.find(c => c.type === 'tool_use');
  if (!uso) throw new Error('Claude não devolveu o slide');
  return uso.input;
}

// ---------- recorte de fundo ----------
async function recortar(entrada, saida) {
  await rodar(PYTHON, [path.join(AQUI, 'recorte.py'), entrada, saida]);
  return saida;
}

// ---------- render: anima o modelo e grava quadro a quadro ----------
let navegador;
async function gravar(dados, segundos, saida) {
  navegador ??= await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files', '--disable-gpu'] });
  const page = await navegador.newPage({ viewport: { width: 1280, height: 720 } });
  try {
    await page.goto('file://' + path.join(AQUI, 'render.html'));
    await page.evaluate(async d => {
      CX.montar(document.getElementById('s'), d);
      await document.fonts.ready;
      await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
      document.getAnimations().forEach(a => { a.pause(); a.currentTime = 0; });
    }, dados);
    const total = Math.round(segundos * FPS), fade = 0.3;
    const vf = `fade=t=in:st=0:d=${fade}:c=0x081F89,fade=t=out:st=${(segundos - fade).toFixed(2)}:d=${fade}:c=0x081F89,format=yuv420p`;
    await rodar('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-vf', vf, ...CODEC, saida], async stdin => {
      try {
        for (let f = 0; f < total; f++) {
          await page.evaluate(t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t; }), f * 1000 / FPS);
          const buf = await page.screenshot({ type: 'png' });
          if (!stdin.write(buf)) await new Promise(r => stdin.once('drain', r));
        }
      } finally { stdin.end(); }
    });
  } finally { await page.close(); }
}
// vídeo leve de decodificar (o box é fraco)
const CODEC = ['-c:v', 'libx264', '-profile:v', 'baseline', '-level', '3.1', '-preset', 'medium', '-tune', 'fastdecode',
  '-x264-params', 'no-deblock=1:ref=1:bframes=0', '-crf', '20', '-movflags', '+faststart', '-an'];

async function converterVideo(entrada, saida) {
  const vf = 'scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x081F89,fps=30,format=yuv420p';
  await rodar('ffmpeg', ['-y', '-loglevel', 'error', '-i', entrada, '-t', '120', '-vf', vf, ...CODEC, saida]);
}

function duracaoDe(arquivo) {
  return new Promise(ok => {
    const p = spawn('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arquivo]);
    let o = ''; p.stdout.on('data', d => o += d); p.on('close', () => ok(parseFloat(o) || null));
  });
}

// ---------- Supabase ----------
async function baixar(caminho, destino) {
  const { data, error } = await sb.storage.from('uploads').download(caminho);
  if (error) throw new Error('Não consegui baixar ' + caminho + ': ' + error.message);
  fs.writeFileSync(destino, Buffer.from(await data.arrayBuffer()));
  return destino;
}
async function subir(bucket, caminho, arquivo, tipo) {
  const { error } = await sb.storage.from(bucket).upload(caminho, fs.readFileSync(arquivo), { contentType: tipo, upsert: true });
  if (error) throw new Error('Não consegui enviar ' + caminho + ': ' + error.message);
}

const DURACAO = { destaque: 8, oferta: 8, aviso: 7, aniversario: 8, imagem: 7 };

async function processar(c) {
  const pasta = fs.mkdtempSync(path.join(TMP, 'j-'));
  try {
    let dados = { ...c.dados }, modelo = c.modelo, tema = c.tema;
    let foto = dados.foto ? await baixar(dados.foto, path.join(pasta, 'foto' + (path.extname(dados.foto) || '.jpg'))) : null;

    if (modelo === 'ia') {
      log('  pedindo pro Claude:', (c.pedido_ia || '').slice(0, 80));
      const r = await perguntarClaude(c.pedido_ia || '', foto);
      modelo = r.modelo || 'aviso'; tema = r.tema || tema;
      delete r.modelo; delete r.tema;
      dados = { ...dados, ...r };
    }

    const saida = path.join(pasta, 'final.mp4');
    if (modelo === 'video') {
      if (!foto) throw new Error('Nenhum vídeo enviado');
      await converterVideo(foto, saida);
    } else {
      const d = { ...dados, modelo, tema };
      if (foto) {
        const querRecorte = modelo !== 'imagem' && dados.recortar !== false && !(modelo === 'aniversario');
        if (querRecorte) {
          if (dados.foto_recortada && dados.foto_recortada_de === dados.foto) {
            foto = await baixar(dados.foto_recortada, path.join(pasta, 'recorte.png'));
          } else {
            log('  recortando o fundo da foto');
            const rec = await recortar(foto, path.join(pasta, 'recorte.png'));
            const destino = `recortes/${c.id}.png`;
            await subir('uploads', destino, rec, 'image/png');
            dados.foto_recortada = destino; dados.foto_recortada_de = dados.foto;
            foto = rec;
          }
        }
        d.img = 'file://' + foto;
      }
      const seg = Math.min(Math.max(Number(dados.segundos) || DURACAO[modelo] || 8, 4), 20);
      log(`  gravando ${modelo} (${seg}s)`);
      await gravar(d, seg, saida);
    }

    const nome = `${c.id}-${Date.now()}.mp4`;
    await subir('videos', nome, saida, 'video/mp4');
    const duracao = await duracaoDe(saida);
    const { error } = await sb.from('conteudos').update({ status: 'pronto', erro: null, video: nome, duracao, modelo, tema, dados }).eq('id', c.id);
    if (error) throw new Error(error.message);
    if (c.video && c.video !== nome) await sb.storage.from('videos').remove([c.video]);
    log('  pronto:', nome);
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true });
  }
}

async function proximo() {
  const { data, error } = await sb.from('conteudos').select('*').eq('status', 'fila').order('criado_em').limit(1);
  if (error) throw new Error(error.message);
  if (!data.length) return false;
  const c = data[0];
  const { data: peguei } = await sb.from('conteudos').update({ status: 'gerando' }).eq('id', c.id).eq('status', 'fila').select('id');
  if (!peguei?.length) return true;
  log('Gerando', c.modelo, c.id);
  try { await processar(c); }
  catch (e) {
    log('  ERRO:', e.message);
    await sb.from('conteudos').update({ status: 'erro', erro: e.message.slice(0, 500) }).eq('id', c.id);
  }
  return true;
}

// apaga vídeos que ninguém usa mais (economiza espaço grátis)
async function faxina() {
  const { data: usados } = await sb.from('conteudos').select('video');
  const set = new Set((usados || []).map(u => u.video));
  const { data: arquivos } = await sb.storage.from('videos').list('', { limit: 1000 });
  const lixo = (arquivos || []).map(a => a.name).filter(n => n.endsWith('.mp4') && !set.has(n) && !n.startsWith('base/'));
  if (lixo.length) { await sb.storage.from('videos').remove(lixo); log('Faxina: apaguei', lixo.length, 'vídeo(s) sem uso'); }
}

async function principal() {
  if (TESTE) {
    const i = process.argv.indexOf('--teste'), d = JSON.parse(process.argv[i + 1] || '{"modelo":"aviso","icone":"👋","titulo":"Teste do","destaque":"CarlitoOS"}');
    const saida = process.argv[i + 2] || path.join(AQUI, 'teste.mp4');
    if (d.foto) { d.img = 'file://' + (d.recortar === false ? path.resolve(d.foto) : await recortar(path.resolve(d.foto), path.join(TMP, 'r.png'))); }
    await gravar(d, DURACAO[d.modelo] || 8, saida);
    log('Vídeo de teste:', saida);
    await navegador.close(); return;
  }
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) { console.error('Preencha o .env (SUPABASE_URL e SUPABASE_SERVICE_KEY)'); process.exit(1); }
  log('CarlitoOS gerador ligado. Esperando conteúdo...');
  let ultimaFaxina = 0;
  for (;;) {
    try {
      const teve = await proximo();
      if (Date.now() - ultimaFaxina > 3600e3) { ultimaFaxina = Date.now(); await faxina().catch(e => log('faxina:', e.message)); }
      if (!teve) {
        if (navegador) { await navegador.close().catch(() => {}); navegador = null; } // libera memória pro robô
        await new Promise(r => setTimeout(r, 5000));
      }
    } catch (e) { log('Erro:', e.message); await new Promise(r => setTimeout(r, 15000)); }
  }
}
principal();
