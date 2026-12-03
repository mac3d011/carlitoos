/* CarlitoOS · painel das TVs */
(function () {
  'use strict';
  var CFG = window.CARLITO_CONFIG || {};
  var DEMO = !CFG.supabaseUrl || !/^sb_publishable_|^ey/.test(CFG.supabaseAnonKey || '');
  var esc = CX.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var app = $('#app');

  var MODOS = [['loja', 'Loja'], ['intervalo', 'Intervalo'], ['equipe', 'Equipe']];
  var TEMAS = [['padrao', 'Padrão'], ['bf', 'Black Friday'], ['natal', 'Natal']];
  var NOMES = { destaque: 'Peça em destaque', oferta: 'Oferta', aviso: 'Aviso', aniversario: 'Aniversário', imagem: 'Imagem', video: 'Vídeo próprio', ia: 'Pedido pra IA' };
  var EMOJIS = ['🚚', '🔧', '📦', '⚠️', '🎉', '☕', '🕐', '💳', '📣', '✅', '🛞', '❤️'];
  var EXEMPLO = {
    destaque: { img: 'mola-st039k.png', codigo: '17395', titulo: 'Mola', destaque: 'pneumática', sub: 'ST039K · Randon · Facchini' },
    oferta: { img: 'pe-carreta.png', titulo: 'Pé de', destaque: 'carreta', preco: '1.249,90', selo: '-16%', sub: 'Só até sábado' },
    aviso: { icone: '🚚', titulo: 'Entrega grátis', destaque: 'em Ribeirão', sub: 'Pedidos acima de R$ 500' },
    aniversario: { destaque: 'Joana', sub: 'Financeiro · 21 de novembro' },
    imagem: { img: 'kit-motor-sc.png', titulo: 'Chegou', destaque: 'kit motor Scania' }
  };
  var CAMPOS = {
    codigo: ['Código da peça', 'ex: 17395'], titulo: ['Primeira linha', 'ex: Mola'], destaque: ['Segunda linha, em negrito', 'ex: pneumática'],
    sub: ['Linha de apoio', 'ex: Randon · Facchini · kit reposição'], rodape: ['Chamada', 'Pede no balcão ou no WhatsApp'],
    preco: ['Preço', 'ex: 389,90'], de: ['Preço antigo', 'opcional'], selo: ['Texto da estrela', 'ex: -15% ou OFERTA']
  };

  var E = { user: null, conteudos: [], telas: [], modo: 'loja', tv: '' };

  /* ======================= dados ======================= */
  var api = DEMO ? demoApi() : supaApi();

  function supaApi() {
    var sb, urls = {};
    return {
      iniciar: function () {
        return carregarScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js').then(function () {
          sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
          sb.auth.onAuthStateChange(function (ev, s) { var u = s && s.user; if (!!u !== !!E.user) { E.user = u; rota(); } });
          return sb.auth.getSession().then(function (r) { E.user = r.data.session && r.data.session.user; });
        });
      },
      entrar: function (email, senha) { return sb.auth.signInWithPassword({ email: email, password: senha }).then(function (r) { if (r.error) throw new Error('E-mail ou senha não conferem.'); E.user = r.data.user; }); },
      sair: function () { return sb.auth.signOut(); },
      carregar: function () {
        return Promise.all([
          sb.from('conteudos').select('*').order('ordem').order('criado_em', { ascending: true }),
          sb.from('telas').select('*').order('criado_em')
        ]).then(function (r) { if (r[0].error) throw r[0].error; E.conteudos = r[0].data; E.telas = r[1].data || []; });
      },
      salvar: function (c) {
        var q = c.id ? sb.from('conteudos').update(c).eq('id', c.id) : sb.from('conteudos').insert(Object.assign({ autor: E.user.email }, c));
        return q.select().single().then(function (r) { if (r.error) throw r.error; return r.data; });
      },
      apagar: function (id) { return sb.from('conteudos').delete().eq('id', id).then(function (r) { if (r.error) throw r.error; }); },
      salvarTela: function (t) {
        var existe = E.telas.some(function (x) { return x.id === t.id; });
        var q = existe ? sb.from('telas').update(t).eq('id', t.id) : sb.from('telas').insert(t);
        return q.then(function (r) { if (r.error) throw r.error; });
      },
      comando: function (id, cmd) {
        return sb.from('telas').update({ comando: cmd, comando_em: new Date().toISOString() }).eq('id', id).then(function (r) { if (r.error) throw r.error; });
      },
      comandoPendente: function (id) {
        return sb.from('telas').select('comando').eq('id', id).single().then(function (r) { return r.data ? r.data.comando : null; });
      },
      subir: function (arq) {
        var ext = (arq.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
        var nome = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
        return sb.storage.from('uploads').upload(nome, arq, { contentType: arq.type }).then(function (r) { if (r.error) throw new Error('Não consegui enviar o arquivo: ' + r.error.message); return nome; });
      },
      urlFoto: function (p) {
        if (!p) return Promise.resolve(null);
        var c = urls[p]; if (c && c.ate > Date.now()) return Promise.resolve(c.url);
        return sb.storage.from('uploads').createSignedUrl(p, 3600).then(function (r) { if (r.error) return null; urls[p] = { url: r.data.signedUrl, ate: Date.now() + 3e6 }; return r.data.signedUrl; });
      },
      urlVideo: function (p) { return p ? sb.storage.from('videos').getPublicUrl(p).data.publicUrl : null; },
      escutar: function (cb) {
        sb.channel('mudancas').on('postgres_changes', { event: '*', schema: 'public', table: 'conteudos' }, cb)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'telas' }, cb).subscribe();
        setInterval(cb, 60000);
      }
    };
  }

  function demoApi() {
    var CH = 'carlitoos-demo-v1', ouvir = function () {};
    function ler() { try { return JSON.parse(localStorage.getItem(CH)); } catch (e) { return null; } }
    function gravar(d) { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) {} }
    var db = ler();
    if (!db) {
      var n = 0, mk = function (modelo, dados, modo, tema) { n++; return { id: 'd' + n, modelo: modelo, dados: dados, modo: modo || 'loja', tema: tema || 'padrao', telas: [], ativo: true, ordem: n, status: 'pronto', criado_em: new Date(Date.now() - (50 - n) * 6e4).toISOString() }; };
      db = {
        conteudos: [
          mk('destaque', { foto: 'mola-st039k.png', codigo: '17395', titulo: 'Mola', destaque: 'pneumática', sub: 'ST039K · Randon · Facchini' }),
          mk('oferta', { foto: 'pe-carreta.png', titulo: 'Pé de', destaque: 'carreta', preco: '1.249,90', selo: 'OFERTA', sub: 'Pergunte no balcão' }),
          mk('destaque', { foto: 'kit-motor-sc.png', codigo: '21658', titulo: 'Kit motor', destaque: 'Scania', sub: 'SC DS11 · 111/112' }),
          mk('aviso', { icone: '🚚', titulo: 'Entrega no', destaque: 'mesmo dia', sub: 'Pedidos até as 15h' }),
          mk('destaque', { foto: 'mola-st866.png', codigo: '18117', titulo: 'Mola', destaque: 'ST866', sub: 'Suspensor eixo · Randon/Jost' }),
          mk('aniversario', { destaque: 'Joana', sub: 'Financeiro · 21 de novembro' }),
          mk('aviso', { icone: '☕', titulo: 'Bom almoço,', destaque: 'equipe!', sub: 'A loja volta às 13:30' }, 'intervalo'),
          mk('aviso', { icone: '🎯', titulo: 'Meta do mês', destaque: '62% batida', sub: 'Faltam 9 dias úteis' }, 'equipe')
        ],
        telas: [{ id: 'balcao', nome: 'TV do balcão', modo_padrao: 'loja', intervalo_de: '12:00', intervalo_ate: '13:30', visto_em: new Date().toISOString() },
          { id: 'expedicao', nome: 'TV da expedição', modo_padrao: 'equipe', intervalo_de: '12:00', intervalo_ate: '13:30', visto_em: null }]
      };
      gravar(db);
    }
    function fingirGeracao(c) {
      setTimeout(function () { c.status = 'gerando'; gravar(db); ouvir(); }, 1200);
      setTimeout(function () {
        if (c.modelo === 'ia') {
          var p = (c.pedido_ia || '').replace(/\s+/g, ' ').trim().split(' ');
          c.modelo = c.dados.foto ? 'destaque' : 'aviso';
          c.dados = Object.assign({}, c.dados, { icone: '✨', titulo: p.slice(0, 2).join(' ').slice(0, 18), destaque: p.slice(2, 4).join(' ').slice(0, 18) || 'na Carlito', sub: 'Criado pela IA (demonstração)' });
        }
        c.status = 'pronto'; gravar(db); ouvir();
      }, 4200);
    }
    return {
      iniciar: function () { E.user = { email: 'demonstracao@carlito' }; return Promise.resolve(); },
      entrar: function () { return Promise.resolve(); }, sair: function () { localStorage.removeItem(CH); location.reload(); return Promise.resolve(); },
      carregar: function () { E.conteudos = db.conteudos.slice().sort(function (a, b) { return a.ordem - b.ordem; }); E.telas = db.telas; return Promise.resolve(); },
      salvar: function (c) {
        var atual = c.id && db.conteudos.filter(function (x) { return x.id === c.id; })[0];
        if (atual) {
          var mudou = JSON.stringify(atual.dados) !== JSON.stringify(c.dados) || atual.tema !== c.tema || atual.modelo !== c.modelo;
          Object.assign(atual, c); if (mudou) { atual.status = 'fila'; fingirGeracao(atual); }
        } else {
          atual = Object.assign({ id: 'd' + Date.now(), status: 'fila', ordem: db.conteudos.length + 1, criado_em: new Date().toISOString() }, c);
          db.conteudos.push(atual); fingirGeracao(atual);
        }
        gravar(db); return Promise.resolve(atual);
      },
      apagar: function (id) { db.conteudos = db.conteudos.filter(function (x) { return x.id !== id; }); gravar(db); return Promise.resolve(); },
      comando: function () { return Promise.resolve(); },
      comandoPendente: function () { return new Promise(function (ok) { setTimeout(function () { ok(null); }, 1200); }); },
      salvarTela: function (t) { var a = db.telas.filter(function (x) { return x.id === t.id; })[0]; if (a) Object.assign(a, t); else db.telas.push(t); gravar(db); return Promise.resolve(); },
      subir: function (arq) {
        if (!/^image\//.test(arq.type)) return Promise.resolve(URL.createObjectURL(arq));
        return reduzir(arq, 900);
      },
      urlFoto: function (p) { return Promise.resolve(p || null); },
      urlVideo: function (p) { return p || null; },
      escutar: function (cb) { ouvir = cb; }
    };
  }

  function reduzir(arq, max) {
    return new Promise(function (ok, falha) {
      var im = new Image(); im.onload = function () {
        var k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        ok(cv.toDataURL(arq.type === 'image/png' ? 'image/png' : 'image/jpeg', .85));
      }; im.onerror = falha; im.src = URL.createObjectURL(arq);
    });
  }
  function carregarScript(src) { return new Promise(function (ok, falha) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { falha(new Error('Sem internet para carregar o painel.')); }; document.head.appendChild(s); }); }

  /* ======================= utilidades ======================= */
  function aviso(txt) { var a = $('#aviso'); a.textContent = txt; a.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.classList.remove('ver'); }, 3200); }
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function noAr(c) { var h = hoje(); return c.ativo && (!c.inicio || c.inicio <= h) && (!c.fim || c.fim >= h); }
  function naTv(c, tv) { return !tv || !c.telas || !c.telas.length || c.telas.indexOf(tv) >= 0; }
  function online(t) { return t.visto_em && (Date.now() - new Date(t.visto_em).getTime()) < 6 * 60e3; }
  function nomeDe(c) { var d = c.dados || {}; if (c.modelo === 'vendas') return 'Painel de vendas (automático)'; if (c.modelo === 'ia' && c.status !== 'pronto') return c.pedido_ia || 'Pedido pra IA'; return [d.titulo, d.destaque].filter(Boolean).join(' ') || NOMES[c.modelo] || 'Conteúdo'; }
  function saudacao() { var h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }

  // desenha um modelo dentro de uma caixa (escala automática)
  function palco(caixa, d, parado) {
    var p = document.createElement('div'); p.className = 'palco';
    limpar(caixa); caixa.insertBefore(p, caixa.firstChild);
    var ajusta = function () { var k = caixa.clientWidth / 1280; if (k) p.style.transform = 'scale(' + k + ')'; };
    ajusta(); if (window.ResizeObserver) new ResizeObserver(ajusta).observe(caixa);
    var q = document.createElement('div'); p.appendChild(q);
    CX.montar(q, d);
    if (parado) p.getAnimations({ subtree: true }).forEach(function (a) { a.pause(); a.currentTime = parado; });
    return p;
  }
  function limpar(caixa) { $$('.palco,.vazio,video', caixa).forEach(function (n) { if (n.parentNode === caixa) caixa.removeChild(n); }); }
  function placeholder(caixa, ic, txt) { limpar(caixa); caixa.insertAdjacentHTML('afterbegin', '<div class="vazio' + (caixa.clientWidth > 400 ? ' grande' : '') + '"><span class="vi">' + ic + '</span>' + (txt ? '<span class="vt">' + esc(txt) + '</span>' : '') + '</div>'); }

  function desenhar(caixa, c, parado) {
    if (c.modelo === 'video') {
      var u = c.status === 'pronto' && api.urlVideo(c.video);
      if (u && !parado) { limpar(caixa); caixa.insertAdjacentHTML('afterbegin', '<video muted playsinline autoplay src="' + esc(u) + '"></video>'); return; }
      placeholder(caixa, IC.video, 'Vídeo próprio'); return;
    }
    if (c.modelo === 'ia') { placeholder(caixa, IC.ia, 'A IA está criando'); return; }
    var d = Object.assign({}, c.dados, { modelo: c.modelo, tema: c.tema });
    var foto = d.foto_recortada || d.foto;
    if (!foto) { palco(caixa, d, parado); return; }
    caixa.dataset.f = foto;
    api.urlFoto(foto).then(function (u) { if (caixa.dataset.f !== foto) return; d.img = u; palco(caixa, d, parado); });
  }

  /* ======================= telas do app ======================= */
  var IC = {
    inicio: '<svg viewBox="0 0 24 24"><path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/></svg>',
    novo: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    ia: '<svg viewBox="0 0 24 24"><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.9L12 18.5l-1.8-5.8-5.7-1.9L10.2 9z"/><path d="M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></svg>',
    tvs: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M9 20h6"/></svg>',
    controle: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="3"/><circle cx="12" cy="9" r="2.2"/><path d="M10 15h.01M14 15h.01M12 17.5h.01"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 5v14l11-7z"/></svg>',
    split: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 11h17"/></svg>',
    pular: '<svg viewBox="0 0 24 24"><path d="M5 5v14l9-7zM17 5v14"/></svg>',
    recarregar: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/></svg>',
    sino: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
    ligar: '<svg viewBox="0 0 24 24"><path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/></svg>',
    foto: '<svg viewBox="0 0 24 24"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.4-2h5.8l1.4 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.5" r="3.5"/></svg>',
    video: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6" width="12" height="12" rx="2"/><path d="m15.5 10.5 5-3v9l-5-3"/></svg>'
  };

  function moldura(atual, html, classe) {
    var abas = [['#/', 'Início', IC.inicio], ['#/novo', 'Colocar na TV', IC.novo], ['#/ia', 'Pedir pra IA', IC.ia], ['#/controle', 'Controle', IC.controle], ['#/tvs', 'TVs', IC.tvs]];
    app.innerHTML = '<header class="topo"><a class="marca" href="#/"><b>C</b>ARLITO<i>OS</i></a><nav class="nav">' +
      abas.map(function (a) { return '<a href="' + a[0] + '"' + (a[0] === atual ? ' class="ativo" aria-current="page"' : '') + '>' + a[2] + '<span>' + a[1] + '</span></a>'; }).join('') +
      '</nav><div class="conta">' + (DEMO ? '<span class="demo" title="Nada aqui vai pras TVs ainda">Demonstração</span>' : '') + '<button class="sair" id="sair">Sair</button></div></header>' +
      '<main class="' + (classe || '') + '">' + html + '</main>';
    $('#sair').onclick = function () { api.sair(); };
  }
  function titulo(a, b) { return '<h1 class="tit"><span>' + a + '</span><b>' + b + '</b></h1>'; }
  function seg(id, itens, sel) { return '<div class="seg" id="' + id + '" role="group">' + itens.map(function (i) { return '<button type="button" data-v="' + esc(i[0]) + '"' + (i[0] === sel ? ' class="sel" aria-pressed="true"' : '') + '>' + esc(i[1]) + '</button>'; }).join('') + '</div>'; }

  /* ---------- início ---------- */
  var player = { t: null, i: -1 };
  function telaInicio() {
    if (!E.tv && E.telas.length) E.tv = E.telas[0].id;
    var noArCount = E.conteudos.filter(function (c) { return noAr(c) && c.status === 'pronto'; }).length;
    var prepCount = E.conteudos.filter(function (c) { return c.status !== 'pronto' && !c.video; }).length;
    var ligadas = E.telas.filter(online).length;
    moldura('#/',
      '<section class="cabeca">' + titulo(saudacao() + ',', 'equipe.') +
      '<div class="tvstatus">' + E.telas.map(function (t) { return '<span class="pilula"><span class="ponto' + (online(t) ? ' on' : '') + '"></span>' + esc(t.nome) + '</span>'; }).join('') + '</div></section>' +
      '<section class="bento">' +
        '<div class="b-tv"><div class="tvbox"><div class="tv" id="tv"></div></div>' +
          '<div class="tvbar"><span class="vivo"></span><span id="legenda">No ar agora</span>' + (E.telas.length > 1 ? seg('segtv', E.telas.map(function (t) { return [t.id, t.nome]; }), E.tv) : '') + '</div></div>' +
        '<a class="b-novo" href="#/novo"><span class="mais">' + IC.novo + '</span><span class="bt"><span>Colocar</span><b>na TV</b></span><small>Foto de peça, oferta, aviso ou vídeo</small></a>' +
        '<a class="b-ia" href="#/ia"><span class="mais">' + IC.ia + '</span><span class="bt"><span>Pedir</span><b>pra IA</b></span><small>Escreve o que quer e ela monta</small></a>' +
        '<div class="b-num"><b>' + noArCount + '</b><small>no ar</small></div>' +
        '<div class="b-num"><b>' + ligadas + '<i>/' + E.telas.length + '</i></b><small>TVs ligadas</small></div>' +
      '</section>' +
      '<section class="prog"><div class="prog-cab"><h2>Programação</h2>' + seg('segmodo', MODOS, E.modo) + '</div>' +
      '<div class="tira" id="tira"></div><div id="preparo"></div></section>');
    $$('#segmodo button').forEach(function (b) { b.onclick = function () { E.modo = b.dataset.v; telaInicio(); }; });
    $$('#segtv button').forEach(function (b) { b.onclick = function () { E.tv = b.dataset.v; telaInicio(); }; });
    atualizarInicio();
    player.i = -1; tocar();
  }
  function fila() { return E.conteudos.filter(function (c) { return c.modo === E.modo && naTv(c, E.tv); }); }
  function cartao(c, rotulo, status) {
    var b = document.createElement('button'); b.className = 'quadro';
    b.innerHTML = '<div class="mini"></div><div class="qn">' + esc(nomeDe(c)) + '</div>';
    b.onclick = function () { location.hash = '#/editar/' + c.id; };
    var mini = $('.mini', b); desenhar(mini, c, 3200);
    if (rotulo) mini.insertAdjacentHTML('beforeend', '<span class="pos">' + rotulo + '</span>');
    if (status) mini.insertAdjacentHTML('beforeend', status);
    return b;
  }
  function atualizarInicio() {
    var tira = $('#tira'); if (!tira) return;
    var itens = fila().filter(function (c) { return c.status === 'pronto' || c.video; });
    tira.innerHTML = ''; var pos = 0;
    itens.forEach(function (c) {
      var vai = noAr(c); if (vai) pos++;
      var b = cartao(c, vai ? pos : '', vai ? '' : '<span class="etq">' + (c.ativo ? 'Fora do período' : 'Desligado') + '</span>');
      if (!vai) b.classList.add('off');
      tira.appendChild(b);
    });
    tira.insertAdjacentHTML('beforeend', '<a class="quadro add" href="#/novo"><div class="mini">' + IC.novo + '</div><div class="qn">' + (itens.length ? 'Adicionar' : 'Colocar o primeiro') + '</div></a>');
    var prep = E.conteudos.filter(function (c) { return c.status !== 'pronto' && !c.video; });
    var area = $('#preparo');
    area.innerHTML = prep.length ? '<div class="prog-cab"><h2>Preparando</h2><span class="dica">Os vídeos ficam prontos em poucos minutos</span></div><div class="tira" id="tira2"></div>' : '';
    prep.forEach(function (c) {
      $('#tira2').appendChild(cartao(c, '', c.status === 'erro' ? '<span class="etq erro">Deu erro · toque pra ver</span>' : '<span class="etq"><span class="gira"></span>' + (c.status === 'gerando' ? 'Gerando o vídeo' : 'Na fila') + '</span>'));
    });
  }
  function tocar() {
    clearTimeout(player.t);
    var tvEl = $('#tv'); if (!tvEl) return;
    var lista = fila().filter(function (c) { return noAr(c) && (c.status === 'pronto' || c.video) && c.modelo !== 'ia'; });
    var leg = $('#legenda');
    if (!lista.length) { placeholder(tvEl, IC.tvs, 'Nada no modo ' + MODOS.filter(function (m) { return m[0] === E.modo; })[0][1]); if (leg) leg.textContent = 'TV vazia neste modo'; return; }
    player.i = (player.i + 1) % lista.length;
    var c = lista[player.i];
    if (leg) leg.innerHTML = 'No ar agora <i>' + (player.i + 1) + ' de ' + lista.length + '</i>';
    desenhar(tvEl, c);
    var v = $('video', tvEl);
    if (v) { v.onended = tocar; v.onerror = function () { player.t = setTimeout(tocar, 2000); }; }
    else player.t = setTimeout(tocar, ((c.dados && c.dados.segundos) || (CX.modelos[c.modelo] || {}).dur || 8) * 1000);
  }

  /* ---------- criar / editar ---------- */
  function telaEditor(id) {
    var orig = id && E.conteudos.filter(function (c) { return c.id === id; })[0];
    if (id && !orig) { location.hash = '#/'; return; }
    var f = orig ? JSON.parse(JSON.stringify(orig)) : { modelo: 'destaque', tema: 'padrao', dados: { recortar: true }, modo: E.modo || 'loja', telas: [], inicio: null, fim: null, ativo: true };
    if (f.modelo === 'ia') f.modelo = 'aviso';
    var arquivo = null, previaFoto = null;

    moldura(orig ? '' : '#/novo', '<section class="editor">' +
      '<div class="ed-tv"><div class="bola"></div><div class="tvbox"><div class="tv" id="prev"></div></div><div class="replay"><span id="estado"></span><button type="button" id="denovo">Ver de novo</button></div></div>' +
      '<div class="ed-form">' + (orig ? titulo('Editar', esc(nomeDe(orig))) : titulo('O que vai', 'pra TV?')) +
      (orig && orig.status === 'erro' ? '<p class="msgerro">Não deu pra gerar: ' + esc(orig.erro || '') + '. Confira os dados e salve de novo.</p>' : '') +
      '<div class="passo"><span class="pn">1</span><div class="pc"><h3>Escolha o modelo</h3><div class="modelos" id="modelos"></div></div></div>' +
      '<div class="passo"><span class="pn">2</span><div class="pc"><h3>Monte o conteúdo</h3><div id="campos"></div><div class="campo"><span>Tema</span>' + seg('temas', TEMAS, f.tema) + '</div></div></div>' +
      '<div class="passo"><span class="pn">3</span><div class="pc"><h3>Onde e quando</h3>' +
        '<div class="campo"><span>Modo</span>' + seg('modos', MODOS, f.modo) + '</div>' +
        '<div class="campo"><span>TVs</span><div class="chips" id="telas"></div></div>' +
        '<div class="duplo"><label class="campo"><span>Começa <i>opcional</i></span><input type="date" id="inicio"></label><label class="campo"><span>Sai do ar <i>opcional</i></span><input type="date" id="fim"></label></div>' +
        (orig ? '<label class="liga"><input type="checkbox" id="ativo"><span class="sw"></span>Passando na TV</label>' : '') +
      '</div></div>' +
      '<div class="msgerro" id="erro" hidden></div>' +
      '<div class="barra"><button class="btn agua" id="salvar">' + (orig ? 'Salvar alterações' : 'Colocar na TV') + '</button>' +
      '<a class="btn fantasma" href="#/">Cancelar</a>' + (orig ? '<button class="btn perigo" id="apagar">Apagar</button>' : '') + '</div></div></section>');

    var mods = ['destaque', 'oferta', 'aviso', 'aniversario', 'imagem', 'video'];
    $('#modelos').innerHTML = mods.map(function (m) { return '<button type="button" class="modelo" data-m="' + m + '"><div class="mini"></div><span>' + NOMES[m] + '</span></button>'; }).join('');
    $$('#modelos .modelo').forEach(function (b) {
      var m = b.dataset.m, mini = $('.mini', b);
      if (m === 'video') placeholder(mini, IC.video); else palco(mini, Object.assign({ modelo: m }, EXEMPLO[m]), 3200);
      b.onclick = function () { f.modelo = m; campos(); marcar(); previa(true); };
    });
    function marcar() {
      $$('#modelos .modelo').forEach(function (b) { b.classList.toggle('sel', b.dataset.m === f.modelo); b.setAttribute('aria-pressed', b.dataset.m === f.modelo); });
      [['#temas', f.tema], ['#modos', f.modo]].forEach(function (g) { $$(g[0] + ' button').forEach(function (b) { b.classList.toggle('sel', b.dataset.v === g[1]); }); });
      $$('#telas .chip').forEach(function (b) { var v = b.dataset.v; b.classList.toggle('sel', v ? f.telas.indexOf(v) >= 0 : !f.telas.length); });
    }
    $$('#temas button').forEach(function (b) { b.onclick = function () { f.tema = b.dataset.v; marcar(); previa(true); }; });
    $$('#modos button').forEach(function (b) { b.onclick = function () { f.modo = b.dataset.v; marcar(); }; });
    $('#telas').innerHTML = '<button type="button" class="chip" data-v="">Todas</button>' + E.telas.map(function (t) { return '<button type="button" class="chip" data-v="' + esc(t.id) + '">' + esc(t.nome) + '</button>'; }).join('');
    $$('#telas .chip').forEach(function (b) {
      b.onclick = function () {
        var v = b.dataset.v; if (!v) f.telas = [];
        else { var i = f.telas.indexOf(v); if (i >= 0) f.telas.splice(i, 1); else f.telas.push(v); if (f.telas.length === E.telas.length) f.telas = []; }
        marcar();
      };
    });
    $('#inicio').value = f.inicio || ''; $('#fim').value = f.fim || '';
    $('#inicio').onchange = function () { f.inicio = this.value || null; };
    $('#fim').onchange = function () { f.fim = this.value || null; };
    if ($('#ativo')) { $('#ativo').checked = f.ativo; $('#ativo').onchange = function () { f.ativo = this.checked; }; }

    function campos() {
      var c = $('#campos'), m = f.modelo, lista = m === 'video' ? [] : CX.modelos[m].campos.slice().sort(function (a, b) { var o = ['img', 'icone', 'titulo', 'destaque', 'preco', 'de']; var x = o.indexOf(a), y = o.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); }), h = '';
      if (m === 'video') h += '<label class="foto"><span class="th">' + IC.video + '</span><span><b id="fnome">' + (f.dados.foto ? 'Vídeo enviado · toque pra trocar' : 'Escolher o vídeo') + '</b><small>MP4 ou do celular, até 2 minutos. Ajusta sozinho pro tamanho da TV.</small></span><input type="file" id="arq" accept="video/*"></label>';
      lista.forEach(function (k) {
        if (k === 'img') {
          h += '<label class="foto"><span class="th" id="th">' + IC.foto + '</span><span><b id="fnome">' + (f.dados.foto ? 'Foto escolhida · toque pra trocar' : (m === 'aniversario' ? 'Foto da pessoa (opcional)' : 'Escolher a foto')) + '</b><small>Pode tirar na hora com o celular</small></span><input type="file" id="arq" accept="image/*"></label>';
          if (m === 'destaque' || m === 'oferta') h += '<label class="liga"><input type="checkbox" id="rec"' + (f.dados.recortar !== false ? ' checked' : '') + '><span class="sw"></span>Recortar o fundo da foto sozinho</label>';
        } else if (k === 'icone') {
          h += '<div class="campo"><span>Ícone</span><div class="emojis">' + EMOJIS.map(function (e) { return '<button type="button" data-e="' + e + '">' + e + '</button>'; }).join('') + '</div></div>';
        } else {
          var r = CAMPOS[k]; if (m === 'aniversario' && k === 'destaque') r = ['Nome', 'ex: Joana'];
          if (m === 'aniversario' && k === 'sub') r = ['Linha de apoio', 'ex: Financeiro · 21 de novembro'];
          if (m === 'imagem' && k === 'titulo') r = ['Legenda', 'opcional'];
          if (m === 'imagem' && k === 'destaque') r = ['Legenda em negrito', 'opcional'];
          var largo = ['sub', 'rodape', 'codigo', 'selo'].indexOf(k) >= 0 || (m === 'aniversario');
          h += '<label class="campo' + (largo ? '' : ' meio') + '"><span>' + r[0] + '</span><input type="text" data-k="' + k + '" maxlength="' + (largo ? 60 : 30) + '" placeholder="' + esc(r[1]) + '" value="' + esc(f.dados[k] || '') + '"></label>';
        }
      });
      c.innerHTML = '<div class="grade">' + h + '</div>';
      $$('[data-k]', c).forEach(function (i) { i.oninput = function () { f.dados[i.dataset.k] = i.value; previa(); }; });
      $$('[data-e]', c).forEach(function (b) { b.classList.toggle('sel', f.dados.icone === b.dataset.e); b.onclick = function () { f.dados.icone = f.dados.icone === b.dataset.e ? '' : b.dataset.e; $$('[data-e]', c).forEach(function (x) { x.classList.toggle('sel', f.dados.icone === x.dataset.e); }); previa(true); }; });
      if ($('#rec')) $('#rec').onchange = function () { f.dados.recortar = this.checked; previa(); };
      if ($('#arq')) $('#arq').onchange = function () {
        var a = this.files[0]; if (!a) return; arquivo = a; previaFoto = URL.createObjectURL(a);
        $('#fnome').textContent = a.name; if ($('#th')) { $('#th').style.backgroundImage = 'url(' + previaFoto + ')'; $('#th').innerHTML = ''; }
        previa(true);
      };
      if ($('#th') && !arquivo && (f.dados.foto_recortada || f.dados.foto)) api.urlFoto(f.dados.foto_recortada || f.dados.foto).then(function (u) { if (u && $('#th')) { $('#th').style.backgroundImage = 'url(' + u + ')'; $('#th').innerHTML = ''; } });
    }

    var tPrev;
    function previa(doZero) {
      clearTimeout(tPrev);
      tPrev = setTimeout(function () {
        var caixa = $('#prev'); if (!caixa) return;
        var st = $('#estado');
        if (f.modelo === 'video') {
          if (previaFoto) caixa.innerHTML = '<video muted playsinline autoplay loop src="' + previaFoto + '"></video>';
          else if (orig && orig.video) caixa.innerHTML = '<video muted playsinline autoplay loop src="' + esc(api.urlVideo(orig.video)) + '"></video>';
          else placeholder(caixa, IC.video, 'Escolha um vídeo');
          st.textContent = ''; return;
        }
        var d = Object.assign({}, f.dados, { modelo: f.modelo, tema: f.tema });
        var vazio = f.modelo !== 'vendas' && !previaFoto && !f.dados.foto && !['titulo', 'destaque', 'sub', 'preco', 'codigo'].some(function (k) { return f.dados[k]; });
        var mostra = function (dd) { var p = palco(caixa, dd, doZero ? 0 : 3000); if (!doZero) p.getAnimations({ subtree: true }).forEach(function (a) { a.play(); }); };
        if (vazio) { mostra(Object.assign({}, EXEMPLO[f.modelo], { modelo: f.modelo, tema: f.tema })); st.textContent = 'Exemplo · preencha pra ver o seu'; return; }
        st.textContent = f.modelo === 'vendas' ? 'Números mais recentes do ERP' : previaFoto && f.dados.recortar !== false && (f.modelo === 'destaque' || f.modelo === 'oferta') ? 'O fundo da foto é recortado na hora de gerar' : 'Assim vai aparecer na TV';
        if (previaFoto) { d.img = previaFoto; mostra(d); }
        else if (f.dados.foto_recortada || f.dados.foto) api.urlFoto(f.dados.foto_recortada || f.dados.foto).then(function (u) { d.img = u; mostra(d); });
        else mostra(d);
      }, doZero ? 0 : 200);
    }
    $('#denovo').onclick = function () { previa(true); };

    $('#salvar').onclick = function () {
      var erro = $('#erro'); erro.hidden = true;
      var d = f.dados, m = f.modelo;
      var falta = m === 'vendas' ? '' : m === 'video' ? (!arquivo && !d.foto && 'Escolha o vídeo.') :
        m === 'oferta' && !d.preco ? 'Coloque o preço da oferta.' :
        m === 'aniversario' && !d.destaque ? 'Coloque o nome de quem faz aniversário.' :
        (m === 'imagem' || m === 'destaque') && !arquivo && !d.foto ? 'Escolha a foto.' :
        m !== 'imagem' && m !== 'aniversario' && !d.titulo && !d.destaque ? 'Escreva pelo menos uma linha de texto.' : '';
      if (falta) { erro.textContent = falta; erro.hidden = false; return; }
      var b = this; b.disabled = true; b.textContent = arquivo ? 'Enviando a foto…' : 'Salvando…';
      (arquivo ? api.subir(arquivo) : Promise.resolve(null)).then(function (path) {
        var dados = Object.assign({}, d);
        if (path) { dados.foto = path; delete dados.foto_recortada; delete dados.foto_recortada_de; }
        var reg = { modelo: m, tema: f.tema, dados: dados, modo: f.modo, telas: f.telas, inicio: f.inicio, fim: f.fim, ativo: f.ativo };
        if (orig) { reg.id = orig.id; if (orig.modelo === 'ia') reg.pedido_ia = null; }
        return api.salvar(reg);
      }).then(function () {
        aviso(orig ? 'Alterações salvas. A TV atualiza em alguns minutos.' : 'Pronto! Aparece na TV em alguns minutos.');
        E.modo = f.modo; location.hash = '#/';
      }).catch(function (e) { erro.textContent = e.message || 'Não consegui salvar. Confira a internet e tente de novo.'; erro.hidden = false; b.disabled = false; b.textContent = orig ? 'Salvar alterações' : 'Colocar na TV'; });
    };
    if ($('#apagar')) $('#apagar').onclick = function () {
      if (this.dataset.ok) { api.apagar(orig.id).then(function () { aviso('Apagado. Sai da TV na próxima atualização.'); location.hash = '#/'; }); return; }
      this.dataset.ok = 1; this.textContent = 'Toque de novo pra apagar';
    };

    if (f.modelo === 'vendas') {
      var passos = $$('.passo');
      passos[0].style.display = 'none';
      passos[1].querySelector('.pn').textContent = '1';
      passos[2].querySelector('.pn').textContent = '2';
      passos[1].querySelector('.pc').innerHTML = '<h3>Painel automático</h3><p class="lead" style="margin:0 0 18px">Os números vêm do Gerencial do ERP e atualizam sozinhos a cada 5 minutos. Aqui você só escolhe em quais TVs e em qual modo ele passa.</p>';
      marcar(); previa(true);
      return;
    }
    campos(); marcar(); previa(true);
  }

  /* ---------- pedir pra IA ---------- */
  function telaIA() {
    var arquivo = null, modo = E.modo || 'loja';
    var SUG = ['Promoção de molas pneumáticas essa semana', 'Amanhã a loja abre às 9h', 'Parabéns pro Carlos do estoque', 'Chegou lote novo de pé de carreta', 'Lembrete: use EPI no depósito'];
    moldura('#/ia', '<section class="ia"><div class="ia-bola"></div><div class="ia-bola b2"></div>' +
      titulo('Fala o que você', 'quer na TV.') +
      '<p class="lead">Escreve do seu jeito. A IA escolhe o modelo, monta os textos e manda pra fila. Depois dá pra ajustar.</p>' +
      '<div class="compositor"><textarea id="pedido" aria-label="O que você quer na TV" placeholder="ex: oferta do kit motor Scania por 4.990 até sexta"></textarea>' +
      '<div class="comp-bar"><label class="anexo" id="anexo">' + IC.foto + '<span id="fnome">Juntar foto</span><input type="file" id="arq" accept="image/*"></label>' +
      seg('modos', MODOS, modo) + '<button class="btn agua" id="enviar">' + IC.ia + 'Criar</button></div></div>' +
      '<div class="msgerro" id="erro" hidden></div>' +
      '<div class="sug"><span>Experimente</span>' + SUG.map(function (s) { return '<button type="button">' + esc(s) + '</button>'; }).join('') + '</div></section>', 'm-ia');
    $$('.sug button').forEach(function (b) { b.onclick = function () { $('#pedido').value = b.textContent; $('#pedido').focus(); }; });
    $$('#modos button').forEach(function (b) { b.onclick = function () { modo = b.dataset.v; $$('#modos button').forEach(function (x) { x.classList.toggle('sel', x === b); }); }; });
    $('#arq').onchange = function () { arquivo = this.files[0]; if (arquivo) { $('#fnome').textContent = arquivo.name.length > 18 ? 'Foto anexada' : arquivo.name; $('#anexo').classList.add('ok'); } };
    $('#enviar').onclick = function () {
      var txt = $('#pedido').value.trim(), erro = $('#erro'), b = this;
      if (txt.length < 4) { erro.textContent = 'Escreva o que você quer na TV.'; erro.hidden = false; return; }
      b.disabled = true; b.lastChild.textContent = 'Enviando…';
      (arquivo ? api.subir(arquivo) : Promise.resolve(null)).then(function (p) {
        return api.salvar({ modelo: 'ia', pedido_ia: txt, tema: 'padrao', dados: p ? { foto: p, recortar: true } : {}, modo: modo, telas: [], ativo: true });
      }).then(function () { aviso('Pedido enviado. A IA está montando o slide.'); E.modo = modo; location.hash = '#/'; })
        .catch(function (e) { erro.textContent = e.message || 'Não consegui enviar.'; erro.hidden = false; b.disabled = false; b.lastChild.textContent = 'Criar'; });
    };
  }

  /* ---------- TVs ---------- */
  function telaTvs() {
    moldura('#/tvs', titulo('As TVs', 'da loja.') + '<p class="lead">No horário do almoço cada TV troca sozinha pro modo Intervalo. Fora dele, mostra o modo escolhido aqui.</p>' +
      '<div class="lista-tv">' + E.telas.map(function (t) {
        var on = online(t);
        return '<div class="itv" data-id="' + esc(t.id) + '"><div class="itv-cab"><div class="minitv' + (on ? ' on' : '') + '"><i></i></div><div><h3>' + esc(t.nome) + '</h3>' +
          '<p>' + (on ? 'Ligada agora' : t.visto_em ? 'Último sinal ' + new Date(t.visto_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Ainda não conectou') + ' · no box: <code>' + esc(t.id) + '</code></p></div></div>' +
          '<div class="cfg"><div class="campo"><span>Fora do almoço mostra</span>' + seg('m-' + esc(t.id), [['loja', 'Loja'], ['equipe', 'Equipe']], t.modo_padrao || 'loja') + '</div>' +
          '<div class="campo"><span>Pedidos ao vivo na tela <i>só box Android · fica como tela principal</i></span>' + seg('p-' + esc(t.id), [['', 'Não'], ['1', 'Cubatão'], ['2', 'Guarujá']], t.painel_pedidos || '') + '</div>' +
          '<div class="campo"><span>Artes no meio da tela dividida <i>de quanto em quanto tempo entra uma pausa com artes</i></span>' + seg('s-' + esc(t.id), [['0', 'Nunca'], ['1', '1 min'], ['2', '2 min'], ['3', '3 min'], ['5', '5 min']], String(t.slides_a_cada == null ? 5 : t.slides_a_cada)) + '</div>' +
          '<div class="campo"><span>Quantas artes por pausa <i>elas vão revezando a cada pausa</i></span>' + seg('v-' + esc(t.id), [['1', '1 arte'], ['2', '2 artes'], ['0', 'Todas']], String(t.artes_por_vez == null ? 1 : t.artes_por_vez)) + '</div>' +
          '<div class="campo"><span>Alerta de pedido novo <i>toca um som e avisa na tela</i></span>' + seg('a-' + esc(t.id), [['', 'Não'], ['1', 'Cubatão'], ['2', 'Guarujá']], t.alerta_pedidos || '') + '</div>' +
          '<label class="campo"><span>Almoço começa</span><input type="time" data-k="intervalo_de" value="' + esc((t.intervalo_de || '12:00').slice(0, 5)) + '"></label>' +
          '<label class="campo"><span>Almoço termina</span><input type="time" data-k="intervalo_ate" value="' + esc((t.intervalo_ate || '13:30').slice(0, 5)) + '"></label>' +
          '<label class="liga"><input type="checkbox" data-b="mostrar_metas"' + (t.mostrar_metas !== false ? ' checked' : '') + '><span class="sw"></span><span>Mostrar as metas em cima<i>Só vale com a tela dividida ligada. Desligado (ex: balcão), a TV mostra só os pedidos, em tela cheia.</i></span></label>' +
          '<label class="liga"><input type="checkbox" data-b="videos_base"' + (t.videos_base !== false ? ' checked' : '') + '><span class="sw"></span><span>Passar os vídeos de fábrica<i>Vitrine, metas e almoço que vieram prontos. Desligado, a TV passa só o que vocês colocarem no app.</i></span></label>' +
          '<button class="btn fantasma" data-salvar>Salvar</button></div></div>';
      }).join('') +
      '<div class="itv nova"><h3>Adicionar uma TV</h3><div class="cfg"><label class="campo largo"><span>Nome</span><input type="text" id="novaNome" placeholder="ex: TV do estoque"></label><button class="btn agua" id="add">Adicionar TV</button></div></div></div>');
    $$('.itv[data-id]').forEach(function (el) {
      $$('.seg', el).forEach(function (grupo) {
        $$('button', grupo).forEach(function (b) { b.onclick = function () { $$('button', grupo).forEach(function (x) { x.classList.toggle('sel', x === b); }); }; });
      });
      function valor(pref) { var b = el.querySelector('[id="' + pref + el.dataset.id + '"] .sel'); return b ? b.dataset.v : ''; }
      $('[data-salvar]', el).onclick = function () {
        var t = { id: el.dataset.id, modo_padrao: valor('m-') || 'loja', painel_pedidos: valor('p-') || null, alerta_pedidos: valor('a-') || null, slides_a_cada: parseInt(valor('s-') || '5', 10), artes_por_vez: parseInt(valor('v-') || '1', 10) };
        $$('[data-k]', el).forEach(function (i) { t[i.dataset.k] = i.value; });
        $$('[data-b]', el).forEach(function (i) { t[i.dataset.b] = i.checked; });
        api.salvarTela(t).then(function () { aviso('TV salva.'); recarregar(); }).catch(function (e) { aviso(e.message); });
      };
    });
    $('#add').onclick = function () {
      var nome = $('#novaNome').value.trim(); if (!nome) return;
      var id = nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^tv (d[oae]s? )?/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tv';
      api.salvarTela({ id: id, nome: nome, modo_padrao: 'loja' }).then(function () { aviso('TV adicionada. No box, use o nome ' + id); recarregar().then(telaTvs); }).catch(function (e) { aviso(e.message); });
    };
  }

  /* ---------- login ---------- */
  function telaLogin() {
    app.innerHTML = '<div class="login"><div class="lg-arte"><span class="marca"><b>C</b>ARLITO<i>OS</i></span><div class="c1"></div><div class="c2"></div>' +
      titulo('As TVs da loja,', 'na sua mão.') + '</div>' +
      '<form id="f" class="lg-form"><h2>Entrar</h2><p class="lead">Use o e-mail e a senha que o administrador criou pra você.</p>' +
      '<label class="campo"><span>E-mail</span><input type="email" id="email" autocomplete="username" required></label>' +
      '<label class="campo"><span>Senha</span><input type="password" id="senha" autocomplete="current-password" required></label>' +
      '<div class="msgerro" id="erro" hidden></div><button class="btn agua largo">Entrar</button></form></div>';
    $('#f').onsubmit = function (ev) {
      ev.preventDefault(); var b = $('button', this); b.disabled = true;
      api.entrar($('#email').value.trim(), $('#senha').value).then(function () { return recarregar(); }).then(rota)
        .catch(function (e) { $('#erro').textContent = e.message; $('#erro').hidden = false; b.disabled = false; });
    };
  }

  /* ---------- controle (celular) ---------- */
  var BOTOES = [
    ['slides', 'Passar os slides agora', 'Sai da tela dividida e mostra as artes', IC.play, 'agua'],
    ['painel', 'Voltar pra tela dividida', 'Interrompe os slides', IC.split, ''],
    ['proxima', 'Próxima arte', 'Pula a arte que está passando', IC.pular, ''],
    ['recarregar', 'Atualizar a tela', 'Recarrega o ERP e confere o painel', IC.recarregar, ''],
    ['alerta', 'Testar o alerta', 'Toca o som de pedido novo', IC.sino, ''],
    ['reiniciar', 'Reiniciar o app da TV', 'Se a TV travar ou ficar estranha', IC.ligar, '']
  ];
  function telaControle() {
    if (!E.ctv || !E.telas.some(function (t) { return t.id === E.ctv; })) E.ctv = E.telas.length ? E.telas[0].id : null;
    var t = E.telas.filter(function (x) { return x.id === E.ctv; })[0];
    var on = t && online(t);
    moldura('#/controle', titulo('Controle', 'da TV.') +
      (E.telas.length ? '<div class="ctl-tvs">' + seg('ctlTv', E.telas.map(function (x) { return [x.id, x.nome]; }), E.ctv) + '</div>' +
        '<p class="ctl-st"><i class="' + (on ? 'on' : '') + '"></i>' + (on ? 'Ligada agora' : 'Não está respondendo') + '</p>' +
        '<div class="ctl-grade">' + BOTOES.map(function (b) {
          return '<button class="ctl ' + b[4] + '" data-c="' + b[0] + '"><span class="ic">' + b[3] + '</span><span class="tx"><b>' + b[1] + '</b><small>' + b[2] + '</small></span></button>';
        }).join('') + '</div><p class="lead" style="margin-top:18px">A TV obedece em até 5 segundos.</p>'
        : '<p class="lead">Nenhuma TV cadastrada ainda. Crie uma em TVs.</p>'));
    $$('#ctlTv button').forEach(function (b) { b.onclick = function () { E.ctv = b.dataset.v; telaControle(); }; });
    $$('.ctl').forEach(function (b) {
      b.onclick = function () {
        if (b.classList.contains('env')) return;
        var id = E.ctv, txt = b.querySelector('small'), antes = txt.textContent;
        b.classList.add('env'); txt.textContent = 'Enviando...';
        api.comando(id, b.dataset.c).then(function () {
          txt.textContent = 'Esperando a TV...';
          var tent = 0;
          (function conferir() {
            api.comandoPendente(id).then(function (c) {
              if (!c) { txt.textContent = 'A TV recebeu ✓'; b.classList.remove('env'); b.classList.add('ok'); setTimeout(function () { b.classList.remove('ok'); txt.textContent = antes; }, 2500); }
              else if (++tent < 10) setTimeout(conferir, 1500);
              else { txt.textContent = 'A TV não respondeu. Ela está ligada?'; b.classList.remove('env'); setTimeout(function () { txt.textContent = antes; }, 4000); }
            });
          })();
        }).catch(function (e) { b.classList.remove('env'); txt.textContent = antes; aviso(e.message || 'Não consegui enviar.'); });
      };
    });
  }

  /* ======================= rotas ======================= */
  var atual = '';
  function rota() {
    clearTimeout(player.t);
    if (!E.user) { atual = 'login'; telaLogin(); return; }
    var h = location.hash || '#/';
    atual = h;
    window.scrollTo(0, 0);
    if (h === '#/novo') telaEditor();
    else if (h.indexOf('#/editar/') === 0) telaEditor(h.slice(9));
    else if (h === '#/ia') telaIA();
    else if (h === '#/tvs') telaTvs();
    else if (h === '#/controle') telaControle();
    else { atual = '#/'; telaInicio(); }
  }
  function recarregar() { return E.user ? api.carregar() : Promise.resolve(); }
  window.addEventListener('hashchange', rota);

  api.iniciar().then(recarregar).then(function () {
    rota();
    api.escutar(function () { recarregar().then(function () { if (atual === '#/') atualizarInicio(); }); });
  }).catch(function (e) { app.innerHTML = '<main><h2>Não deu pra abrir o painel</h2><p class="msgerro">' + esc(e.message || e) + '</p></main>'; });
})();
