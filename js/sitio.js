// VeriKlesia · RC SOFTWARE
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Menú
  var nav = $('.nav'), menu = $('.menu'), subs = $$('.nav details');
  function cerrar(x) { subs.forEach(function (d) { if (d !== x) d.open = false; }); }
  function movil(abre) { nav.classList.toggle('abre', abre); menu.setAttribute('aria-expanded', String(abre)); if (!abre) cerrar(); }
  if (menu) menu.addEventListener('click', function () { movil(!nav.classList.contains('abre')); });
  subs.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) cerrar(d); }); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.cab')) movil(false); else if (!e.target.closest('.nav details')) cerrar(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var d = subs.filter(function (x) { return x.open; })[0];
    if (d) { d.open = false; $('summary', d).focus(); } else if (nav.classList.contains('abre')) { movil(false); menu.focus(); }
  });
  $$('.sub a').forEach(function (a) { a.addEventListener('click', function () { movil(false); }); });

  // Enlaces de la página anterior (index.html#precios, etc.)
  var viejos = { funciones: 'funciones', seguridad: 'seguridad', descargar: 'descargar', empezar: 'ayuda', novedades: 'novedades', precios: 'precios', preguntas: 'preguntas' };
  if (document.body.dataset.p === 'index' && viejos[location.hash.slice(1)]) location.replace(viejos[location.hash.slice(1)] + '.html');

  // Certificado de la portada
  var ig = $('#ig'), tipo = $('#tipo'), papel = $('.papel');
  if (ig) {
    var hojas = $$('.hoja', papel);
    var escala = function () { hojas.forEach(function (h) { h.style.setProperty('--e', papel.clientWidth / (h.dataset.acostado ? 1056 : 816)); }); };
    var cambia = function () {
      var n = ig.value.trim() || 'Iglesia Evangélica Emanuel';
      $$('[data-ig]', papel).forEach(function (x) { x.textContent = n; });
      $$('[data-se]', papel).forEach(function (x) { x.textContent = n.toUpperCase().slice(0, 44); });
      hojas.forEach(function (h) { h.hidden = h.dataset.t !== tipo.value; if (!h.hidden) papel.classList.toggle('acostado', !!h.dataset.acostado); });
      escala();
    };
    ig.addEventListener('input', cambia); tipo.addEventListener('change', cambia); window.addEventListener('resize', escala); cambia();
  }

  // Verificar un certificado
  $$('form[data-verificar]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = $('input', f).value.toUpperCase().replace(/[^0-9A-F]/g, ''), er = $('.error', f);
      if (c.length < 6) { er.hidden = false; $('input', f).focus(); return; }
      er.hidden = true;
      location.href = f.dataset.verificar + encodeURIComponent(c);
    });
  });

  // Precios
  var datos = $('#datos-precios');
  if (datos) {
    var P = JSON.parse(datos.textContent), tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { }
    var st = { k: 'a', c: (!tz || tz === 'America/La_Paz') ? 'bo' : 'int' };
    var miles = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.'); };
    var pinta = function () {
      P.planes.forEach(function (p, i) {
        var el = $$('.plan')[i], bo = st.c === 'bo', v = bo ? p.bs[st.k] : [p.us[st.k]];
        $('.monto', el).innerHTML = (bo ? 'Bs ' : 'USD ') + miles(v[0]) + ' <small>' + P.per[st.k] + '</small>';
        $('.antes', el).innerHTML = bo ? 'Precio normal: <s>Bs ' + miles(v[1]) + '</s>. Ahorra Bs ' + miles(v[1] - v[0]) + '.' : '';
        $('.bt', el).href = 'https://wa.me/' + P.wa + '?text=' + encodeURIComponent('Hola, quiero la licencia ' + P.nom[st.k] + ' ' + p.n + ' de VeriKlesia' + (bo ? ' con ' + P.etapa : ' (escribo desde fuera de Bolivia)'));
      });
      $('#nota-plan').textContent = P.nota[st.k] + (st.c === 'bo' ? '' : ' Le enviamos por WhatsApp las formas de pago internacionales.');
      $('#promo').hidden = st.c !== 'bo';
      $$('.conm button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === st.k || b.dataset.c === st.c)); });
    };
    $$('.conm button').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.k) st.k = b.dataset.k; else st.c = b.dataset.c; pinta(); }); });
    pinta();
  }
})();
