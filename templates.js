/* CarlitoOS · modelos de slide (1280x720)
   O mesmo arquivo é usado na prévia do painel e no gerador de vídeos do servidor.
   Uso: CX.montar(elemento, dados)  ->  desenha e já começa a animar. */
(function (g) {
  var BASE = g.CX_BASE || '';
  var CSS = "\
@font-face{font-family:'Inter Tight';src:url(" + BASE + "fonts/inter-tight-latin-wght-normal.woff2) format('woff2');font-weight:100 900;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}\
@font-face{font-family:'Inter Tight';src:url(" + BASE + "fonts/inter-tight-latin-ext-wght-normal.woff2) format('woff2');font-weight:100 900;unicode-range:U+0100-02AF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}\
@font-face{font-family:'Archivo';src:url(" + BASE + "fonts/archivo-latin-900-italic.woff2) format('woff2');font-weight:900;font-style:italic}\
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

  var INFO = {
    destaque: { nome: 'Peça em destaque', dur: 8, campos: ['img', 'codigo', 'titulo', 'destaque', 'sub', 'rodape'] },
    oferta: { nome: 'Oferta', dur: 8, campos: ['img', 'titulo', 'destaque', 'preco', 'de', 'selo', 'sub'] },
    aviso: { nome: 'Aviso', dur: 7, campos: ['icone', 'titulo', 'destaque', 'sub'] },
    aniversario: { nome: 'Aniversário', dur: 8, campos: ['img', 'destaque', 'sub'] },
    imagem: { nome: 'Imagem', dur: 7, campos: ['img', 'titulo', 'destaque'] }
  };

  function html(d) {
    var f = M[d.modelo] || M.aviso;
    return f(d) + decor(d);
  }

  function montar(el, d) {
    if (!document.getElementById('cx-css')) { var s = document.createElement('style'); s.id = 'cx-css'; s.textContent = CSS; document.head.appendChild(s); }
    el.className = 'cx ' + (d.modelo === 'aniversario' ? 'aniv ' : '') + 't-' + (d.tema || 'padrao');
    el.innerHTML = html(d);
    void el.offsetWidth; el.classList.add('on');
    return el;
  }

  g.CX = { montar: montar, modelos: INFO, esc: esc };
})(typeof window !== 'undefined' ? window : this);
