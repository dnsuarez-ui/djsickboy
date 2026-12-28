/* Booking: pantalla completa que sube como los slides de la Bio. Se cierra con el boton, Escape o el atras del celular */
(() => {
  const D = $('.booking'), hoja = $('.hoja', D), tit = $('h2', D), area = $('textarea', D), HASH = '#booking'; let origen = null, propio = false, cerrando = false;
  if (!D.showModal) { D.showModal = () => D.setAttribute('open', ''); D.close = () => D.removeAttribute('open'); }
  const am = $('[data-mail]', D); am.href = 'mailto:' + MAIL; am.textContent = MAIL;
  const alto = () => { area.style.height = 'auto'; area.style.height = area.scrollHeight + 3 + 'px'; };
  function mostrar() {
    if (D.open) return; menu(false); D.showModal(); D.scrollTop = 0; lenis?.stop(); html.classList.add('quieto'); alto();
    telonBooking.medir(); (TACTIL ? tit : $('input[required]', D)).focus({ preventScroll: true });
    if (!MOV) return telonBooking.quieto(); telonBooking.pegar();
    gsap.fromTo(D, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .85, ease: 'expo.inOut', overwrite: true, onComplete: () => { D.style.clipPath = ''; telonBooking.pegar(); } });
    gsap.fromTo(hoja.children, { y: 70, opacity: 0, filter: 'blur(14px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: .9, delay: .35, stagger: .07, ease: 'expo.out', overwrite: true, clearProps: 'all' });
  }
  function ocultar() {
    if (!D.open || cerrando) return; calendario.cerrar(); const fin = () => { D.close(); D.style.clipPath = ''; cerrando = false; lenis?.start(); html.classList.remove('quieto'); (origen?.offsetParent ? origen : $('.menu').offsetParent ? $('.menu') : null)?.focus({ preventScroll: true }); };
    if (!MOV) return fin(); cerrando = true; gsap.fromTo(D, { clipPath: 'inset(0% 0 0% 0)' }, { clipPath: 'inset(0% 0 100% 0)', duration: .55, ease: 'expo.inOut', overwrite: true, onComplete: fin });
  }
  const abrir = (b) => { origen = b; if (location.hash !== HASH) { history.pushState(null, '', HASH); propio = true; } mostrar(); };
  const cerrar = () => { if (propio) { propio = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search); ocultar(); };
  $$('[data-booking]').forEach((b) => b.addEventListener('click', () => abrir(b)));
  $('.cerrar', D).addEventListener('click', cerrar); D.addEventListener('cancel', (e) => { e.preventDefault(); calendario.abierto() ? calendario.cerrar(true) : cerrar(); });
  addEventListener('popstate', () => { if (location.hash === HASH) mostrar(); else { propio = false; ocultar(); } });
  area.addEventListener('input', alto); $('form', D).addEventListener('reset', () => setTimeout(alto));
  let q; addEventListener('resize', () => { if (!D.open) return; clearTimeout(q); q = setTimeout(() => { telonBooking.medir(); MOV ? telonBooking.pegar() : telonBooking.quieto(); }, 170); });
  document.addEventListener('idioma', () => D.open && alto());
  const c = $('.copiar', D); c.addEventListener('click', async () => { try { await navigator.clipboard.writeText(MAIL); } catch { return void (location.href = 'mailto:' + MAIL); } c.textContent = t('copiado'); setTimeout(() => { c.textContent = t('copiar'); }, 1800); });
  if (location.hash === HASH) mostrar(); // link directo: sitio/#booking
})();
