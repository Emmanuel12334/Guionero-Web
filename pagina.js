'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const APP = 'https://emmanuel12334.github.io/Guionero-App/';
  const PALABRAS_POR_MINUTO = 150; // el mismo ritmo que usa la app
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const contar = t => (t.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu) || []).length;
  const reloj = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const pausado = (btn, si) => { if (si) btn.setAttribute('data-pausado', ''); else btn.removeAttribute('data-pausado'); };

  /* ---------- portada: hoja y teleprompter ---------- */
  const dialogo = $('dialogo'), MAX = 600;
  const leer = () => dialogo.innerText.replace(/\u00a0/g, ' ').replace(/\n{2,}/g, '\n').trim();
  const teleTexto = $('teleTexto'), teleVentana = $('teleVentana'), telePlay = $('telePlay');
  let teleY = 0, teleCorre = !quieto.matches, teleVisible = true, teleAntes = 0;
  const teleInicio = () => { teleY = teleVentana.clientHeight * .2; pintarTele(); };
  const pintarTele = () => { teleTexto.style.transform = 'translate3d(0,' + teleY.toFixed(1) + 'px,0)'; };

  function actualizar() {
    const texto = leer(), n = contar(texto), s = n ? Math.max(1, Math.round(n * 60 / PALABRAS_POR_MINUTO)) : 0;
    $('durTexto').textContent = reloj(s);
    $('durPalabras').textContent = 'hablando, ' + n + (n === 1 ? ' palabra' : ' palabras');
    $('teleDialogo').textContent = texto || 'Escribe algo en la hoja…';
  }
  dialogo.addEventListener('input', () => { actualizar(); teleInicio(); $('copiarAviso').textContent = ''; });
  dialogo.addEventListener('beforeinput', e => {
    if (/^format/.test(e.inputType)) e.preventDefault();
    if (/^insert/.test(e.inputType) && e.inputType !== 'insertCompositionText' && dialogo.textContent.length >= MAX && getSelection().isCollapsed) e.preventDefault();
  });
  const insertar = (e, datos) => {
    e.preventDefault();
    const texto = (datos?.getData('text/plain') || '').slice(0, Math.max(0, MAX - dialogo.textContent.length));
    if (texto) document.execCommand('insertText', false, texto);
  };
  dialogo.addEventListener('paste', e => insertar(e, e.clipboardData));
  dialogo.addEventListener('drop', e => e.preventDefault());

  const mostrarPlay = () => {
    pausado(telePlay, !teleCorre);
    telePlay.setAttribute('aria-pressed', String(teleCorre));
    telePlay.setAttribute('aria-label', teleCorre ? 'Pausar el teleprompter' : 'Mover el teleprompter');
  };
  telePlay.addEventListener('click', () => { teleCorre = !teleCorre; mostrarPlay(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { teleVisible = es[0].isIntersecting; }).observe(teleVentana);
  function cuadro(t) {
    const dt = Math.min(60, t - teleAntes); teleAntes = t;
    if (teleCorre && teleVisible) {
      teleY -= dt * .026;
      if (teleY < -teleTexto.offsetHeight) teleY = teleVentana.clientHeight * .75;
      pintarTele();
    }
    if (reproduce) avanzar(dt);
    requestAnimationFrame(cuadro);
  }

  $('copiarBtn').addEventListener('click', async () => {
    const aviso = $('copiarAviso');
    const guion = 'GANCHO\nA CÁMARA: ' + (leer().replace(/\n/g, ' ') || '…') + '\n\nLLAMADA A LA ACCIÓN\n';
    let copiado = false;
    try { await navigator.clipboard.writeText(guion); copiado = true; } catch (_) {}
    aviso.textContent = copiado ? 'Copiado. Abre Guionero y pégalo en la hoja: ' : 'Tu navegador no dejó copiar. Selecciona el diálogo, cópialo y pégalo en Guionero: ';
    const a = document.createElement('a'); a.href = APP; a.textContent = 'abrir Guionero'; aviso.append(a, '.');
  });

  /* ---------- pega: del texto suelto al formato ---------- */
  const papel = $('papel'), pegarBtn = $('pegarBtn');
  let tocado = false;
  function formato(crudo) {
    if (papel.classList.contains('crudo') === crudo) return;
    const lineas = [...papel.children], antes = lineas.map(l => l.getBoundingClientRect());
    papel.classList.toggle('crudo', crudo);
    pegarBtn.textContent = crudo ? 'Pegar en Guionero' : 'Ver cómo lo pegaste';
    if (quieto.matches || !papel.animate) return;
    lineas.forEach((l, i) => {
      const d = l.getBoundingClientRect();
      l.animate([{ transform: 'translate(' + (antes[i].left - d.left) + 'px,' + (antes[i].top - d.top) + 'px)' }, { transform: 'none' }], { duration: 520, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
  }
  pegarBtn.addEventListener('click', () => { tocado = true; formato(!papel.classList.contains('crudo')); });
  if ('IntersectionObserver' in window && !quieto.matches) {
    papel.style.minHeight = papel.offsetHeight + 'px';
    formato(true);
    const mira = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      mira.disconnect();
      setTimeout(() => { if (!tocado) formato(false); }, 1300);
    }, { threshold: .75 });
    mira.observe(papel);
  }

  /* ---------- ¿te suena?: la respuesta se marca al llegar a ella ---------- */
  if ('IntersectionObserver' in window && !quieto.matches) {
    const marca = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('marcado'); marca.unobserve(e.target); } }), { rootMargin: '0px 0px -22% 0px', threshold: .4 });
    document.querySelectorAll('.alivio').forEach(p => { p.classList.add('por-marcar'); marca.observe(p); });
  }

  /* ---------- la página como video: capítulos, tiempo y reproducir ---------- */
  const secciones = [...document.querySelectorAll('[data-capitulo]')], pista = $('pista'), playBtn = $('playBtn');
  const copia = document.querySelector('main').cloneNode(true);
  copia.querySelectorAll('[data-sin-contar]').forEach(n => n.remove());
  const TOTAL = Math.round(contar(copia.textContent) * 60 / PALABRAS_POR_MINUTO);
  $('tTotal').textContent = reloj(TOTAL);
  const tramos = secciones.map(s => {
    const a = document.createElement('a'), b = document.createElement('b'), n = document.createElement('span');
    a.href = '#' + s.id; a.setAttribute('aria-label', 'Ir a ' + s.dataset.capitulo); n.textContent = s.dataset.capitulo;
    a.append(b, n); pista.append(a);
    return a;
  });
  $('reproductor').hidden = false;

  let limites = [], fin = 1, reproduce = false, lugar = 0, pendiente = false;
  function medir() {
    fin = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    // Un capítulo empieza cuando su sección llega a la mitad de la pantalla.
    const tops = secciones.map((s, i) => i ? Math.min(fin, s.getBoundingClientRect().top + scrollY - innerHeight * .45) : 0);
    limites = tops.map((t, i) => [t, i + 1 < tops.length ? tops[i + 1] : fin]);
    tramos.forEach((a, i) => { a.style.flex = Math.max(fin * .03, limites[i][1] - limites[i][0]) + ' 1 0'; });
    pintar();
  }
  function pintar() {
    pendiente = false;
    const y = Math.max(0, Math.min(fin, scrollY));
    let actual = 0;
    limites.forEach(([a, b], i) => {
      const p = b > a ? Math.max(0, Math.min(1, (y - a) / (b - a))) : (y >= fin - 2 ? 1 : 0);
      tramos[i].style.setProperty('--p', p.toFixed(4));
      if (y >= a - 2 && (b > a || y >= fin - 2)) actual = i;
    });
    tramos.forEach((a, i) => { if (i === actual) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    $('capActual').textContent = secciones[actual].dataset.capitulo;
    $('barraEmpezar').hidden = actual === 0;
    $('tActual').textContent = reloj(TOTAL * y / fin);
  }
  function reproducir(si) {
    reproduce = si; lugar = scrollY;
    if (si && lugar >= fin - 2) lugar = 0;
    document.documentElement.style.scrollBehavior = si ? 'auto' : '';
    pausado(playBtn, !si);
    playBtn.setAttribute('aria-label', si ? 'Pausar la página' : 'Reproducir la página');
  }
  function avanzar(dt) {
    lugar = Math.min(fin, lugar + dt * fin / (TOTAL * 1000));
    scrollTo(0, lugar);
    if (lugar >= fin) reproducir(false);
  }
  playBtn.addEventListener('click', () => reproducir(!reproduce));
  for (const tipo of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(tipo, e => { if (reproduce && !playBtn.contains(e.target)) reproducir(false); }, { passive: true });
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
  addEventListener('load', medir);
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(document.body); else addEventListener('resize', medir);

  reproducir(false); mostrarPlay(); actualizar(); teleInicio(); medir();
  requestAnimationFrame(t => { teleAntes = t; cuadro(t); });

  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
})();
