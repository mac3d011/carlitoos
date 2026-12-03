/* CarlitoOS · modelos de slide (1280x720)
   O mesmo arquivo é usado na prévia do painel e no gerador de vídeos do servidor.
   Uso: CX.montar(elemento, dados)  ->  desenha e já começa a animar. */
(function (g) {
  var BASE = g.CX_BASE || '';
  var CSS = "\
@font-face{font-family:'Inter Tight';src:url(" + BASE + "inter-tight-latin-wght-normal.woff2) format('woff2');font-weight:100 900;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}\
@font-face{font-family:'Inter Tight';src:url(" + BASE + "inter-tight-latin-ext-wght-normal.woff2) format('woff2');font-weight:100 900;unicode-range:U+0100-02AF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}\
@font-face{font-family:'Archivo';src:url(" + BASE + "archivo-latin-900-italic.woff2) format('woff2');font-weight:900;font-style:italic}\
.cx{position:relative;width:1280px;height:720px;overflow:hidden;font-family:'Inter Tight',sans-serif;color:#fff;--bg:#081F89;--c1:#0E2BA8;--ac:#3CB198;--ink:#030827;background:var(--bg)}\
.cx *{box-sizing:border-box}\
.cx .ab{position:absolute}\
.cx .logo{font-family:'Archivo',sans-serif;font-style:italic;font-weight:900;font-size:30px;line-height:1;letter-spacing:-.01em;color:#fff}\
.cx .logo b{color:var(--ac)}\
.cx .pill{display:inline-block;border-radius:999px;padding:7px 16px;font-size:15px;font-weight:800;letter-spacing:.06em;background:var(--ac);color:var(--ink)}\
.cx h1{margin:0;font-weight:300;letter-spacing:-.04em;line-height:.95}\
.cx h1 b{display:block;font-weight:800}\
.cx .sub{font-size:23px;font-weight:500;color:#C9D0F0;margin-top:20px;line-height:1.3}\
@keyframes cx-up{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}\
@keyframes cx-pop{0%{transform:scale(.4);opacity:0}70%{transform:scale(1.04);opacity:1}100%{transform:scale(1)}}\
@keyframes cx-drop{0%{transform:translateY(-90px) rotate(-6deg) scale(.85);opacity:0}70%{transform:translateY(8px) rotate(1deg);opacity:1}100%{transform:none}}\
@keyframes cx-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}\
@keyframes cx-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}\
@keyframes cx-ring{from{transform:scale(1);opacity:.7}to{transform:scale(1.35);opacity:0}}\
@keyframes cx-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}\
@keyframes cx-zoom{from{transform:scale(1)}to{transform:scale(1.1)}}\
@keyframes cx-fall{from{transform:translateY(-60px) rotate(0)}to{transform:translateY(800px) rotate(540deg)}}\
@keyframes cx-snow{from{transform:translateY(-30px)}to{transform:translateY(760px)}}\
@keyframes cx-marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}\
@keyframes cx-drift{0%,100%{transform:translate(0,0)}50%{transform:translate(40px,-30px)}}\
@keyframes cx-line{from{transform:scaleX(0)}to{transform:scaleX(1)}}\
.cx.on .up{animation:cx-up .7s ease-out both}\
.cx.on .pop{animation:cx-pop .8s cubic-bezier(.2,.9,.3,1.2) both}\
.cx.on .drop{animation:cx-drop 1.1s cubic-bezier(.2,.9,.3,1) both}\
.cx .d1{animation-delay:.15s!important}.cx .d2{animation-delay:.3s!important}.cx .d3{animation-delay:.45s!important}.cx .d4{animation-delay:.6s!important}.cx .d5{animation-delay:.75s!important}.cx .d6{animation-delay:.9s!important}.cx .d7{animation-delay:1.05s!important}.cx .d8{animation-delay:1.2s!important}\
/* foto com círculos (destaque e oferta) */\
.cx .c1{left:90px;top:90px;width:600px;height:600px;border-radius:50%;background:var(--c1)}\
.cx .c2{left:160px;top:160px;width:460px;height:460px;border-radius:50%;background:var(--ac)}\
.cx.on .c2{animation:cx-pop .9s cubic-bezier(.2,.9,.3,1.2) .15s both,cx-breathe 6s ease-in-out 1.2s infinite}\
.cx .rg{left:160px;top:160px;width:460px;height:460px;border-radius:50%;border:3px solid var(--ac);opacity:0}\
.cx.on .rg{animation:cx-ring 2.6s ease-out 1.2s infinite}\
.cx .pic{left:130px;top:125px;width:520px;height:520px;display:flex;align-items:center;justify-content:center}\
.cx .pic img{max-width:100%;max-height:100%;object-fit:contain}\
.cx.on .pic{animation:cx-drop 1.1s cubic-bezier(.2,.9,.3,1) .35s both}\
.cx.on .pic img{animation:cx-float 5s ease-in-out 1.5s infinite}\
.cx .txt{left:770px;right:64px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center}\
.cx .cta{display:flex;align-items:center;gap:14px;font-size:21px;line-height:1.25;margin-top:34px}\
.cx .cta i{width:44px;height:6px;border-radius:9px;background:var(--ac);transform-origin:0 50%}\
.cx.on .cta i{animation:cx-line .8s ease-out 1.4s both}\
/* oferta */\
.cx .preco{display:flex;align-items:flex-start;gap:6px;font-weight:800;letter-spacing:-.04em;line-height:.9;margin-top:22px;color:#fff}\
.cx .preco small{font-size:34px;margin-top:12px;font-weight:600}\
.cx .preco .cent{font-size:46px;margin-top:8px}\
.cx .de{font-size:22px;color:#C9D0F0;text-decoration:line-through;margin-top:16px}\
.cx .star{right:-90px;top:-90px;width:300px;height:300px}\
.cx.on .star{animation:cx-pop .8s cubic-bezier(.2,.9,.3,1.2) .9s both}\
.cx.on .star svg{animation:cx-spin 18s linear infinite}\
.cx .star span{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;padding:70px 70px 0 0;font-weight:800;font-size:28px;color:var(--ink);text-align:center;line-height:1}\
/* aviso */\
.cx .bl1{left:-160px;top:-200px;width:620px;height:620px;border-radius:50%;background:var(--c1)}\
.cx .bl2{right:-120px;bottom:-260px;width:560px;height:560px;border-radius:50%;background:var(--ac);opacity:.95}\
.cx.on .bl1{animation:cx-pop 1s ease-out both,cx-drift 9s ease-in-out 1s infinite}\
.cx.on .bl2{animation:cx-pop 1s ease-out .2s both,cx-drift 11s ease-in-out 1.2s infinite reverse}\
.cx .ico{width:150px;height:150px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:84px;line-height:1}\
.cx.on .ico{animation:cx-pop .8s cubic-bezier(.2,.9,.3,1.2) .2s both}\
.cx.on .ico span{display:inline-block;animation:cx-float 3s ease-in-out 1.2s infinite}\
/* aniversário */\
.cx.aniv{--bg:#3CB198;--c1:#F6F4EF;--ac:#081F89;color:#030827}\
.cx.aniv .logo{color:#030827}.cx.aniv .logo b{color:#081F89}\
.cx.aniv .sub{color:#0B3B33}\
.cx.aniv .pill{background:#030827;color:#3CB198}\
.cx .cf{top:0;width:14px;height:26px;border-radius:4px}\
.cx.on .cf{animation:cx-fall linear infinite}\
.cx .foto{border-radius:50%;overflow:hidden;background:#F6F4EF;border:10px solid #F6F4EF}\
.cx .foto img{width:100%;height:100%;object-fit:cover}\
/* imagem cheia */\
.cx .full{left:0;top:0;width:1280px;height:720px}\
.cx .full img{width:100%;height:100%;object-fit:cover}\
.cx.on .full img{animation:cx-zoom 9s ease-out both}\
.cx .leg{left:48px;bottom:48px;max-width:860px;background:#fff;color:#081F89;border-radius:28px;padding:22px 30px;font-size:40px;letter-spacing:-.03em;line-height:1.05}\
.cx .leg b{font-weight:800}\
/* temas */\
.cx.t-bf{--bg:#0B0B12;--c1:#17172B;--ac:#3CB198}\
.cx .bfbar{left:0;right:0;bottom:0;height:52px;background:#000;overflow:hidden;display:flex;align-items:center;z-index:5}\
.cx .bfbar div{white-space:nowrap;font-family:'Archivo',sans-serif;font-style:italic;font-weight:900;font-size:26px;color:#fff}\
.cx.on .bfbar div{animation:cx-marq 16s linear infinite}\
.cx .bfbar b{color:#3CB198;margin:0 24px}\
.cx.t-natal{--bg:#050A24;--c1:#0E1A5C;--ac:#3CB198}\
.cx .sn{top:0;border-radius:50%;background:#fff}\
.cx.on .sn{animation:cx-snow linear infinite}\
/* painel de vendas */\
.cx.vendas{--bg:#081F89;background:#081F89}\
.cx .vb1{right:-180px;top:-260px;width:620px;height:620px;border-radius:50%;background:#0E2BA8}\
.cx .vb2{right:300px;top:-120px;width:200px;height:200px;border-radius:50%;background:#0E2BA8;opacity:.6}\
.cx .vestrada{left:0;right:0;top:282px;height:56px;background:#050A24;overflow:hidden}\
.cx .vfaixa{position:absolute;left:0;top:25px;width:2600px;height:6px;background:repeating-linear-gradient(90deg,rgba(246,244,239,.55) 0 46px,transparent 46px 92px)}\
@keyframes cx-faixa{from{transform:translateX(0)}to{transform:translateX(-92px)}}\
.cx.on .vfaixa{animation:cx-faixa .45s linear infinite}\
.cx .vprog{left:0;top:282px;height:5px;background:#3CB198;transform-origin:0 50%}\
.cx.on .vprog{animation:cx-line 2.4s cubic-bezier(.25,.8,.3,1) .3s both}\
@keyframes cx-chega{from{transform:translateX(-1500px)}to{transform:none}}\
.cx.on .vcam{animation:cx-chega 2.4s cubic-bezier(.25,.8,.3,1) .3s both}\
.cx.on .roda{animation:cx-spin .35s linear 7 .3s}\
.cx .vbalao{position:absolute;left:150px;top:-96px;transform:translateX(-50%);background:#3CB198;color:#050A24;border-radius:22px;padding:8px 22px 10px;text-align:center;white-space:nowrap}\
.cx .vbalao:after{content:'';position:absolute;left:50%;bottom:-10px;margin-left:-11px;border:11px solid transparent;border-bottom:0;border-top-color:#3CB198}\
.cx .vbalao b{display:block;font-size:52px;font-weight:800;letter-spacing:-.05em;line-height:1}\
.cx .vbalao b small{font-size:28px}\
.cx .vbalao>span{display:block;font-size:15px;font-weight:700;margin-top:-2px}\
.cx .vt{position:absolute;width:384px;height:124px;border-radius:26px;background:rgba(5,10,36,.55);display:flex;align-items:center;gap:18px;padding:0 22px}\
.cx .vi{width:64px;height:64px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;color:#050A24}\
.cx .vl{font-size:17px;font-weight:600;color:#C9D0F0}\
.cx .vv{font-size:42px;font-weight:800;letter-spacing:-.04em;line-height:1.05;color:#fff;white-space:nowrap}\
.cx .vv small{font-size:21px;font-weight:600;color:#C9D0F0;margin-right:5px;letter-spacing:0}\
.cx .vv em{font-style:normal;font-size:15px;font-weight:600;color:#C9D0F0;margin-left:10px;letter-spacing:0}\
.cx .vs{position:absolute;right:18px;top:14px;font-size:14px;font-weight:700;display:flex;align-items:center;gap:6px}\
.cx .vs i{width:8px;height:8px;border-radius:50%}\
.cx .vivo{display:inline-block;width:12px;height:12px;border-radius:50%;background:#3CB198;margin-right:10px;vertical-align:middle}\
@keyframes cx-pulso{0%{box-shadow:0 0 0 0 rgba(60,177,152,.7)}100%{box-shadow:0 0 0 14px rgba(60,177,152,0)}}\
.cx.on .vivo{animation:cx-pulso 2s ease-out infinite}\
";

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tam(txt, grande) { var n = String(txt || '').length; var t = n <= 8 ? 104 : n <= 12 ? 92 : n <= 16 ? 80 : n <= 22 ? 66 : n <= 30 ? 56 : 46; return grande ? Math.round(t * 1.12) : t; }
  var LOGO = '<div class="logo"><b>C</b>ARLITO</div>';
  // pseudo-aleatório fixo: o vídeo sai igual toda vez
  function rnd(i) { var x = Math.sin(i * 99.13) * 43758.5; return x - Math.floor(x); }

  function decor(d) {
    if (d.tema === 'bf') return '<div class="ab bfbar"><div>' + Array(9).join('BLACK FRIDAY <b>●</b> SÓ NA CARLITO <b>●</b> ') + '</div></div>';
    if (d.tema === 'natal') {
      var s = ''; for (var i = 0; i < 40; i++) { var z = 4 + Math.round(rnd(i) * 8); s += '<i class="ab sn" style="left:' + Math.round(rnd(i + 50) * 1280) + 'px;width:' + z + 'px;height:' + z + 'px;opacity:' + (.35 + rnd(i + 9) * .5).toFixed(2) + ';animation-duration:' + (6 + rnd(i + 3) * 6).toFixed(1) + 's;animation-delay:-' + (rnd(i + 7) * 10).toFixed(1) + 's"></i>'; }
      return s;
    }
    return '';
  }

  function titulo(d, grande) {
    var a = esc(d.titulo), b = esc(d.destaque);
    var fs = tam((d.titulo || '').length > (d.destaque || '').length ? d.titulo : d.destaque, grande);
    return '<h1 style="font-size:' + fs + 'px">' + (a ? '<span class="up d4" style="display:block">' + a + '</span>' : '') + (b ? '<b class="up d5">' + b + '</b>' : '') + '</h1>';
  }

  function foto(d) {
    return '<div class="ab c1 pop"></div><div class="ab c2"></div><div class="ab rg"></div>' +
      (d.img ? '<div class="ab pic"><img src="' + esc(d.img) + '" alt=""></div>' : '<div class="ab pic" style="font-family:Archivo;font-style:italic;font-weight:900;font-size:300px;color:var(--ink)">C</div>');
  }

  var M = {};
  M.destaque = function (d) {
    return foto(d) +
      '<div class="ab" style="left:56px;top:44px">' + LOGO + '</div>' +
      '<div class="ab txt">' + (d.codigo ? '<div><span class="pill up d3">CÓD. ' + esc(d.codigo) + '</span></div>' : '') +
      '<div style="margin-top:22px">' + titulo(d) + '</div>' +
      (d.sub ? '<div class="sub up d6">' + esc(d.sub) + '</div>' : '') +
      '<div class="cta up d8"><i></i><div><b>Tem na Carlito.</b><br><span style="font-weight:300">' + esc(d.rodape || 'Pede no balcão ou no WhatsApp') + '</span></div></div></div>';
  };

  M.oferta = function (d) {
    var p = String(d.preco || '').replace(/^R\$\s*/i, '').trim(), int = p, cent = '';
    var m = p.match(/^(.*?)[,.](\d{2})$/); if (m) { int = m[1]; cent = ',' + m[2]; }
    var fs = int.length <= 3 ? 150 : int.length <= 5 ? 124 : 100;
    return foto(d) +
      '<div class="ab star"><svg width="300" height="300" viewBox="-150 -150 300 300"><polygon fill="#fff" points="' + (function () { var s = ''; for (var i = 0; i < 32; i++) { var r = i % 2 ? 128 : 150, a = i * Math.PI / 16; s += (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1) + ' '; } return s; })() + '"/></svg><span>' + esc(d.selo || 'OFERTA') + '</span></div>' +
      '<div class="ab" style="left:56px;top:44px">' + LOGO + '</div>' +
      '<div class="ab txt" style="right:40px">' +
      '<div><span class="pill up d3">' + esc(d.etiqueta || 'OFERTA DA SEMANA') + '</span></div>' +
      '<div style="margin-top:20px">' + titulo({ titulo: d.titulo, destaque: d.destaque }).replace(/font-size:\d+px/, 'font-size:' + Math.min(tam((d.titulo || '') + (d.destaque || '')) + 10, 66) + 'px') + '</div>' +
      (d.de ? '<div class="de up d6">de R$ ' + esc(String(d.de).replace(/^R\$\s*/i, '')) + '</div>' : '') +
      (p ? '<div class="preco pop d7" style="font-size:' + fs + 'px"><small>R$</small>' + esc(int) + (cent ? '<span class="cent">' + esc(cent) + '</span>' : '') + '</div>' : '') +
      (d.sub ? '<div class="sub up d8" style="margin-top:14px">' + esc(d.sub) + '</div>' : '') + '</div>';
  };

  M.aviso = function (d) {
    return '<div class="ab bl1"></div><div class="ab bl2"></div>' +
      '<div class="ab" style="left:56px;top:44px">' + LOGO + '</div>' +
      '<div class="ab" style="left:150px;right:150px;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">' +
      (d.icone ? '<div class="ico"><span>' + esc(d.icone) + '</span></div>' : '') +
      '<div style="margin-top:' + (d.icone ? 34 : 0) + 'px">' + titulo(d, true) + '</div>' +
      (d.sub ? '<div class="sub up d6" style="font-size:26px;color:#fff;max-width:820px">' + esc(d.sub) + '</div>' : '') + '</div>';
  };

  M.aniversario = function (d) {
    var cf = '', cores = ['#081F89', '#F6F4EF', '#030827', '#0E2BA8', '#ffffff'];
    for (var i = 0; i < 34; i++) cf += '<i class="ab cf" style="left:' + Math.round(rnd(i + 1) * 1280) + 'px;background:' + cores[i % 5] + ';animation-duration:' + (4 + rnd(i + 2) * 4).toFixed(1) + 's;animation-delay:-' + (rnd(i + 5) * 8).toFixed(1) + 's"></i>';
    var nome = d.destaque || d.titulo || '';
    return cf +
      '<div class="ab" style="left:56px;top:44px">' + LOGO + '</div>' +
      (d.img ? '<div class="ab foto pop d2" style="left:770px;top:150px;width:420px;height:420px"><img src="' + esc(d.img) + '" alt=""></div>' : '<div class="ab pop d2" style="left:800px;top:170px;width:380px;height:380px;border-radius:50%;background:#F6F4EF;display:flex;align-items:center;justify-content:center;font-size:170px">🎂</div>') +
      '<div class="ab" style="left:80px;width:660px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center">' +
      '<div><span class="pill up d2">' + esc(d.etiqueta || 'ANIVERSARIANTE') + '</span></div>' +
      '<h1 style="font-size:70px;margin-top:24px"><span class="up d3" style="display:block">Feliz aniversário,</span><b class="up d4" style="font-size:' + tam(nome, true) + 'px">' + esc(nome) + '!</b></h1>' +
      (d.sub ? '<div class="sub up d6">' + esc(d.sub) + '</div>' : '') + '</div>';
  };

  M.imagem = function (d) {
    return '<div class="ab full">' + (d.img ? '<img src="' + esc(d.img) + '" alt="">' : '') + '</div>' +
      '<div class="ab" style="right:44px;top:40px;background:#081F89;border-radius:999px;padding:12px 20px">' + LOGO.replace('font-size:30px', '') + '</div>' +
      ((d.titulo || d.destaque) ? '<div class="ab leg up d4"><span style="font-weight:300">' + esc(d.titulo) + '</span> <b>' + esc(d.destaque) + '</b></div>' : '');
  };


  // números: contam do zero até o valor (no vídeo, quadro a quadro; na prévia, sozinho)
  function fmt(v, tipo) {
    var n = Number(v) || 0;
    function mil(x, casas) { var p = x.toFixed(casas).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return p.join(','); }
    if (tipo === 'moeda') return mil(n, 2);
    if (tipo === 'pct') return mil(n, 1);
    if (tipo === 'mi') return mil(n / 1e6, 2);
    if (tipo === 'mil') return mil(n / 1e3, 1);
    return mil(n, 0);
  }
  function num(v, tipo, atraso) { return '<span data-n="' + (Number(v) || 0) + '" data-f="' + tipo + '" data-a="' + (atraso || 0) + '">' + fmt(v, tipo) + '</span>'; }

  var ICONES = {
    caixa: '<path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M4 8.5 12 13l8-4.5M12 13v7"/>',
    recibo: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    engrenagem: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    alvo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.3"/>',
    prancheta: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    volta: '<path d="M9 7H4V2"/><path d="M4.5 7A8.5 8.5 0 1 1 3.6 13"/>'
  };
  function icone(n) { return '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:34px;height:34px">' + ICONES[n] + '</svg>'; }
  var SIT = { bom: ['#3CB198', 'No alvo'], atencao: ['#FFC845', 'Atenção'], ruim: ['#FF6B5E', 'Abaixo'] };

  // caminhão desenhado (original), visto de lado
  var CAMINHAO = '<svg viewBox="0 0 250 110" width="250" height="110" style="width:250px;height:110px;overflow:visible">' +
    '<rect x="0" y="6" width="166" height="74" rx="10" fill="#F6F4EF"/>' +
    '<text x="83" y="52" text-anchor="middle" font-family="Archivo" font-style="italic" font-weight="900" font-size="25" fill="#081F89"><tspan fill="#3CB198">C</tspan>ARLITO</text>' +
    '<path d="M172 30h38c6 0 10 3 13 8l14 22c2 3 3 6 3 9v11h-68z" fill="#3CB198"/>' +
    '<path d="M184 38h24l12 20h-36z" fill="#050A24" opacity=".85"/>' +
    '<rect x="166" y="70" width="80" height="10" rx="3" fill="#0B3B33"/>' +
    '<g class="roda" style="transform-origin:42px 86px"><circle cx="42" cy="86" r="17" fill="#050A24"/><circle cx="42" cy="86" r="7" fill="#AEB6E0"/><path d="M42 72v28M28 86h28" stroke="#050A24" stroke-width="3"/></g>' +
    '<g class="roda" style="transform-origin:86px 86px"><circle cx="86" cy="86" r="17" fill="#050A24"/><circle cx="86" cy="86" r="7" fill="#AEB6E0"/><path d="M86 72v28M72 86h28" stroke="#050A24" stroke-width="3"/></g>' +
    '<g class="roda" style="transform-origin:212px 86px"><circle cx="212" cy="86" r="17" fill="#050A24"/><circle cx="212" cy="86" r="7" fill="#AEB6E0"/><path d="M212 72v28M198 86h28" stroke="#050A24" stroke-width="3"/></g></svg>';
  var BANDEIRA = '<svg viewBox="0 0 60 120" width="60" height="120" style="width:60px;height:120px"><rect x="4" y="0" width="6" height="120" rx="3" fill="#F6F4EF"/>' +
    (function () { var q = ''; for (var l = 0; l < 4; l++) for (var c = 0; c < 4; c++) q += '<rect x="' + (10 + c * 11) + '" y="' + (4 + l * 9) + '" width="11" height="9" fill="' + ((l + c) % 2 ? '#050A24' : '#F6F4EF') + '"/>'; return q; })() + '</svg>';

  M.vendas = function (d) {
    var meta = Math.max(0, Number(d.meta) || 0), frac = Math.min(meta, 100) / 100;
    var cot = Number(d.cotacoes) || 0, st = d.status || {};
    var X0 = 48, X1 = 1150, pos = Math.round(X0 + frac * (X1 - X0 - 250));
    function tile(i, ic, lab, val, sit) {
      var col = i % 3, lin = Math.floor(i / 3), x = 48 + col * 400, y = 436 + lin * 140;
      var cor = SIT[sit] ? SIT[sit][0] : '#3CB198';
      return '<div class="vt pop" style="left:' + x + 'px;top:' + y + 'px;animation-delay:' + (.9 + i * .1).toFixed(2) + 's">' +
        '<div class="vi" style="background:' + cor + '">' + icone(ic) + '</div>' +
        '<div style="min-width:0"><div class="vl">' + lab + '</div><div class="vv">' + val + '</div></div>' +
        (SIT[sit] ? '<div class="vs" style="color:' + cor + '"><i style="background:' + cor + '"></i>' + SIT[sit][1] + '</div>' : '') + '</div>';
    }
    return '<div class="ab vb1"></div><div class="ab vb2"></div>' +
      '<div class="ab" style="left:48px;top:36px">' + LOGO + '</div>' +
      '<div class="ab up d1" style="left:48px;top:72px;font-size:36px;letter-spacing:-.03em;font-weight:300">Vendas de <b style="font-weight:800">' + esc(d.mes || 'este mês') + '</b></div>' +
      '<div class="ab up d2" style="right:48px;top:48px;font-size:18px;font-weight:600;color:#fff;background:rgba(5,10,36,.45);border-radius:999px;padding:12px 20px"><span class="vivo"></span>Atualizado às ' + esc(d.atualizado || '--:--') + '</div>' +
      // estrada
      '<div class="ab vestrada"><div class="vfaixa"></div></div>' +
      '<div class="ab vprog" style="width:' + (pos - X0 + 200) + 'px"></div>' +
      '<div class="ab" style="left:' + (X1 + 18) + 'px;top:198px">' + BANDEIRA + '</div>' +
      '<div class="ab" style="left:' + (X1 - 6) + 'px;top:330px;font-size:17px;font-weight:800;letter-spacing:.04em;color:#F6F4EF">META</div>' +
      '<div class="ab vcam" style="left:' + pos + 'px;top:206px">' +
        '<div class="vbalao"><b>' + num(meta, 'pct', 400) + '<small>%</small></b><span>da meta</span></div>' + CAMINHAO + '</div>' +
      '<div class="ab up d6" style="left:48px;top:364px;font-size:21px;font-weight:600;color:#C9D0F0">' + (meta >= 100 ? '🏁 Meta batida! Bora passar dela.' : 'Faltam <b style="color:#fff">' + fmt(100 - meta, 'pct') + '%</b> pra chegar na meta') + '</div>' +
      tile(0, 'caixa', 'Pedidos no mês', num(d.pedidos, 'int', 1000), '') +
      tile(1, 'recibo', 'Ticket médio', '<small>R$</small>' + num(d.ticket, 'moeda', 1100), st.ticket) +
      tile(2, 'engrenagem', 'Peças vendidas', num(d.produtos, 'int', 1200) + '<em>' + fmt(d.por_venda, 'int') + ' por venda</em>', '') +
      tile(3, 'alvo', 'Conversão', num(d.conversao, 'pct', 1300) + '<small style="margin-left:2px">%</small>', st.conversao) +
      tile(4, 'prancheta', 'Cotações em aberto', '<small>R$</small>' + num(cot, cot >= 1e6 ? 'mi' : 'mil', 1400) + '<small style="margin-left:6px">' + (cot >= 1e6 ? 'mi' : 'mil') + '</small>', '') +
      tile(5, 'volta', 'Devolução', num(d.dev_pct, 'pct', 1500) + '<small style="margin-left:2px">%</small><em>' + fmt(d.dev_nfs, 'int') + ' NFs</em>', st.dev_pct);
  };

  var INFO = {
    destaque: { nome: 'Peça em destaque', dur: 8, campos: ['img', 'codigo', 'titulo', 'destaque', 'sub', 'rodape'] },
    oferta: { nome: 'Oferta', dur: 8, campos: ['img', 'titulo', 'destaque', 'preco', 'de', 'selo', 'sub'] },
    aviso: { nome: 'Aviso', dur: 7, campos: ['icone', 'titulo', 'destaque', 'sub'] },
    aniversario: { nome: 'Aniversário', dur: 8, campos: ['img', 'destaque', 'sub'] },
    imagem: { nome: 'Imagem', dur: 7, campos: ['img', 'titulo', 'destaque'] },
    vendas: { nome: 'Painel de vendas', dur: 12, campos: [], auto: true }
  };

  function html(d) {
    var f = M[d.modelo] || M.aviso;
    return f(d) + decor(d);
  }

  function montar(el, d) {
    if (!document.getElementById('cx-css')) { var s = document.createElement('style'); s.id = 'cx-css'; s.textContent = CSS; document.head.appendChild(s); }
    el.className = 'cx ' + (d.modelo === 'aniversario' ? 'aniv ' : '') + 't-' + (d.tema || 'padrao');
    if (d.modelo === 'vendas') el.className += ' vendas';
    el.innerHTML = html(d);
    void el.offsetWidth; el.classList.add('on');
    var ns = el.querySelectorAll('[data-n]');
    function tick(t) {
      for (var i = 0; i < ns.length; i++) {
        var n = ns[i], k = Math.min(Math.max((t - Number(n.getAttribute('data-a'))) / 1600, 0), 1);
        n.textContent = fmt(Number(n.getAttribute('data-n')) * (1 - Math.pow(1 - k, 3)), n.getAttribute('data-f'));
      }
    }
    if (ns.length) {
      el.cxTick = tick; g.CX_TICK = tick;
      if (!g.CX_RENDER) { var t0 = Date.now(); tick(0); (function laco() { var t = Date.now() - t0; tick(t); if (t < 3000 && el.isConnected !== false) requestAnimationFrame(laco); })(); }
    }
    return el;
  }

  g.CX = { montar: montar, modelos: INFO, esc: esc, fmt: fmt };
})(typeof window !== 'undefined' ? window : this);
