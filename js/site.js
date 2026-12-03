(function () {
  var html = document.documentElement;
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  var main = document.getElementById('conteudo');
  var mq = window.matchMedia('(min-width:960px)');

  if (btn && menu) {
    var inertes = [main, document.querySelector('footer'), document.querySelector('.pular'), document.querySelector('.logo'), document.querySelector('.topo__wa')];
    var aberto = function () { return btn.getAttribute('aria-expanded') === 'true'; };
    var definir = function (o) {
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Fechar menu' : 'Abrir menu');
      menu.classList.toggle('aberto', o);
      html.classList.toggle('trava', o);
      inertes.forEach(function (el) { if (el) { if (o) el.setAttribute('inert', ''); else el.removeAttribute('inert'); } });
    };
    btn.addEventListener('click', function () { definir(!aberto()); });
    menu.addEventListener('click', function (e) {
      var l = e.target.closest('a');
      if (!l) return;
      definir(false);
      var alvo = document.getElementById((l.getAttribute('href') || '').slice(1));
      if (alvo) alvo.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', function (e) {
      if (!aberto()) return;
      if (e.key === 'Escape') { definir(false); btn.focus(); return; }
      if (e.key !== 'Tab') return;
      var lista = Array.prototype.slice.call(menu.querySelectorAll('a')).concat([btn]);
      var a = document.activeElement, i = lista.indexOf(a);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); lista[lista.length - 1].focus(); }
      else if (!e.shiftKey && (i === lista.length - 1 || i < 0)) { e.preventDefault(); lista[0].focus(); }
    });
    var aoMudar = function () { if (mq.matches && aberto()) definir(false); };
    if (mq.addEventListener) mq.addEventListener('change', aoMudar); else mq.addListener(aoMudar);
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('.menu a[href^="#"]'));
  var ids = links.map(function (a) { return a.getAttribute('href').slice(1); });
  var hero = document.querySelector('.hero');
  var faixa = document.getElementById('contato');
  var visiveis = new Map();
  var atual = null;
  function marcar() {
    var achou = false, id = null;
    visiveis.forEach(function (v, el) { if (v) { achou = true; id = ids.indexOf(el.id) > -1 ? el.id : null; } });
    if (achou) atual = id;
    links.forEach(function (a) {
      if (a.getAttribute('href') === '#' + atual) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { visiveis.set(e.target, e.isIntersecting); });
      marcar();
    }, { rootMargin: '-20% 0px -79% 0px' });
    var alvos = [hero].concat(ids.map(function (i) { return document.getElementById(i); }), [faixa]);
    alvos.forEach(function (el) { if (el) { visiveis.set(el, false); io.observe(el); } });
  }

  var svg = main && main.querySelector('.tubo');
  if (!svg) return;
  function caminho(pts, R) {
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length - 1; i++) {
      var a = pts[i - 1], b = pts[i], c = pts[i + 1];
      var d1 = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
      var d2 = [Math.sign(c[0] - b[0]), Math.sign(c[1] - b[1])];
      var l1 = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
      var l2 = Math.abs(c[0] - b[0]) + Math.abs(c[1] - b[1]);
      var r = Math.min(R, i - 1 === 0 ? l1 : l1 / 2, i + 1 === pts.length - 1 ? l2 : l2 / 2);
      var p1 = [b[0] - d1[0] * r, b[1] - d1[1] * r];
      var p2 = [b[0] + d2[0] * r, b[1] + d2[1] * r];
      var sweep = (d1[0] * d2[1] - d1[1] * d2[0]) > 0 ? 1 : 0;
      d += ' L' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 ' + sweep + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    var z = pts[pts.length - 1];
    return d + ' L' + z[0] + ' ' + z[1];
  }
  function montar() {
    var W = main.clientWidth, H = main.offsetHeight, topo = main.getBoundingClientRect().top;
    var T = parseFloat(getComputedStyle(html).getPropertyValue('--T'));
    var sonda = document.createElement('div');
    sonda.style.cssText = 'position:absolute;visibility:hidden;width:0;height:0;margin-left:var(--lane-edge)';
    main.appendChild(sonda);
    var E = parseFloat(getComputedStyle(sonda).marginLeft) || 0;
    main.removeChild(sonda);
    var R = T * 1.3;
    function centro(el) { var r = el.getBoundingClientRect(); return r.top - topo + r.height / 2; }
    var xL = E + T / 2, xR = W - E - T / 2;
    var b = Array.prototype.map.call(main.querySelectorAll('.banda'), centro);
    var f = document.getElementById('contato'), fr = f.getBoundingClientRect();
    var fy = fr.top - topo;
    var rod = document.querySelector('.rodape');
    var fim = rod ? rod.getBoundingClientRect().bottom - topo : fy + fr.height;
    H = Math.ceil(fim);
    var hr = document.querySelector('.hero').getBoundingClientRect(), y0 = Math.round(hr.bottom - topo);
    var pts = [[xR, y0], [xR, b[0]], [xL, b[0]], [xL, b[1]], [xR, b[1]], [xR, b[2]], [xL, b[2]], [xL, b[3]], [xR, b[3]], [xR, H + 8]];
    var d = caminho(pts, R);
    svg.style.height = H + 'px';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    ['t-claro', 't-azul'].forEach(function (id) {
      var p = svg.querySelector('#' + id); p.setAttribute('d', d); p.setAttribute('stroke-width', T);
    });
    var a = svg.querySelector('#cp-claro rect'), c = svg.querySelector('#cp-azul rect');
    a.setAttribute('x', 0); a.setAttribute('y', 0); a.setAttribute('width', W); a.setAttribute('height', fy);
    c.setAttribute('x', 0); c.setAttribute('y', fy); c.setAttribute('width', W); c.setAttribute('height', H - fy);
  }
  montar();
  window.addEventListener('load', montar);
  window.addEventListener('resize', montar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(montar);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(montar);
    ro.observe(main);
    var rodape = document.querySelector('.rodape');
    if (rodape) ro.observe(rodape);
  }
  Array.prototype.forEach.call(main.querySelectorAll('img'), function (im) { if (!im.complete) im.addEventListener('load', montar); });
})();
