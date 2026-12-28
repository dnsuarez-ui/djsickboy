/* Media: seccion fija, columnas en sentidos opuestos, hover con estela y visor */
(() => {
  const sec = $('.media'), caja = $('.cols'), fotos = $$('.foto'), ORDEN = fotos.map((f) => f.dataset.abre), DIR = [-1, 1, -1];
  let nc = 0, tw = [];
  function armar() {
    const n = innerWidth < 700 ? 2 : 3;
    if (n !== nc) { nc = n; caja.classList.add('armada'); caja.replaceChildren(...Array.from({ length: n }, (_, c) => { const d = document.createElement('div'); d.className = 'col'; d.append(...fotos.filter((_, i) => i % n === c)); return d; })); }
    tw.forEach((x) => { x.scrollTrigger?.kill(); x.kill(); }); tw = []; if (!MOV) return;
    const cs = $$('.col', caja), H = caja.clientHeight; gsap.set(cs, { y: 0 });
    const d = cs.map((c) => Math.max(0, c.offsetHeight - H)); sec.style.height = Math.max(...d) + innerHeight + 'px';
    cs.forEach((c, i) => tw.push(gsap.fromTo(c, { y: DIR[i] < 0 ? 0 : -d[i] }, { y: DIR[i] < 0 ? -d[i] : 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: TACTIL ? .35 : true } })));
  }
  armar(); let w = innerWidth, h = innerHeight, q;
  addEventListener('resize', () => { if (innerWidth === w && (TACTIL || innerHeight === h)) return; w = innerWidth; h = innerHeight; clearTimeout(q); q = setTimeout(() => { armar(); ScrollTrigger.refresh(); }, 150); });
  /* las columnas se mueven y no avisan que foto viene: apenas alguien scrollea se piden todas. Antes, solo las que estan a la vista */
  if (MOV) { const pedir = () => { if (scrollY < 8) return; removeEventListener('scroll', pedir); fotos.forEach((f) => { const i = $('img', f); i.loading = 'eager'; i.decoding = 'sync'; i.decode?.().catch(() => {}); }); }; addEventListener('scroll', pedir, { passive: true }); pedir(); }

  /* Hover de todas las fotos que se tocan (galeria y portada del video): la foto deja estela desde el lado por el que entra el mouse, como el hero.
     Solo suma luz, nunca oscurece. Y solo si el mouse se movio: scrollear con el puntero quieto no lo dispara. */
  let activa = null;
  function salir() { if (!activa) return; const f = activa; activa = null; f.classList.remove('viva'); gsap.to($('img', f), { scale: 1, x: 0, duration: .8, ease: 'expo.out', overwrite: true }); $$('.eco', f).forEach((e) => gsap.to(e, { opacity: 0, duration: .25, overwrite: true, onComplete: () => e.remove() })); }
  function entrar(f, dx, dy) {
    salir(); activa = f; f.classList.add('viva'); const i = $('img', f), n = Math.hypot(dx, dy) || 1, r = Math.min(f.offsetWidth, 640); dx /= n; dy /= n;
    gsap.to(i, { scale: 1.06, duration: 1.1, ease: 'expo.out', overwrite: true });
    for (let k = 1; k <= 4; k++) { const e = new Image(); e.src = i.currentSrc || i.src; e.alt = ''; e.className = 'eco'; f.insertBefore(e, $('.etiqueta,.tocar', f)); gsap.fromTo(e, { scale: 1.06, x: -dx * r * .075 * k, y: -dy * r * .075 * k, opacity: .95 - k * .14 }, { x: 0, y: 0, opacity: 0, duration: .75 + k * .12, ease: 'expo.out', onComplete: () => e.remove() }); }
  }
  if (MOV && matchMedia('(hover: hover)').matches) {
    for (const zona of [caja, $('.video')]) {
      zona.addEventListener('pointermove', (v) => { if (v.pointerType !== 'mouse' || (!v.movementX && !v.movementY)) return; const f = v.target.closest('.foto,[data-yt]'); if (f && f !== activa) entrar(f, v.movementX, v.movementY); }, { passive: true });
      zona.addEventListener('pointerleave', salir); zona.addEventListener('click', salir);
    }
    ScrollTrigger.addEventListener('scrollStart', salir);
  }

  /* visor */
  const V = $('.visor'), VI = $('img', V); let vn, desde, cerrando = false;
  if (!V.showModal) { V.showModal = () => V.setAttribute('open', ''); V.close = () => V.removeAttribute('open'); }
  const abierto = () => V.hasAttribute('open');
  const lugar = (n) => { const [, a, b] = FOTOS[n], W = innerWidth, H = innerHeight, mv = W < 700, ah = H - (mv ? 230 : H * .2), k = Math.min(W * (mv ? 1 : .86) / a, ah / b); return { width: a * k, height: b * k, left: (W - a * k) / 2, top: (mv ? 64 : H * .065) + (ah - b * k) / 2 }; };
  function rotulos() { const f = FOTOS[vn]; $('p', V).textContent = f[3]; $('.cerrar', V).textContent = t('cerrar'); $('.ant', V).textContent = t('ant'); $('.sig', V).textContent = t('sig'); }
  function poner(n) { vn = n; const [b, , , nom, a] = FOTOS[n], w = a.find((x) => x >= innerWidth * devicePixelRatio * .86) || a[a.length - 1]; VI.src = `img/f/${b}-${w}.webp`; VI.alt = nom; rotulos(); }
  function abrir(f) {
    if (abierto()) return; salir(); desde = f; poner(f.dataset.abre); const r = f.getBoundingClientRect(), c = lugar(vn); V.showModal(); $('.cerrar', V).focus(); lenis?.stop(); html.classList.add('quieto');
    if (!MOV) return gsap.set(VI, c);
    gsap.fromTo(VI, { left: r.left, top: r.top, width: r.width, height: r.height }, { ...c, duration: .75, ease: 'expo.inOut' });
    gsap.fromTo($$('p,button', V), { opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0px)', duration: .6, delay: .5 });
  }
  function cerrar() {
    if (cerrando || !abierto()) return; const r = desde.dataset.abre === vn && desde.getBoundingClientRect();
    const fin = () => { V.close(); cerrando = false; lenis?.start(); html.classList.remove('quieto'); gsap.set(VI, { clearProps: 'opacity' }); desde.focus({ preventScroll: true }); };
    if (!MOV) return fin(); cerrando = true; gsap.to($$('p,button', V), { opacity: 0, duration: .2, overwrite: true });
    gsap.to(VI, { ...(r ? { left: r.left, top: r.top, width: r.width, height: r.height, duration: .55, ease: 'expo.inOut' } : { opacity: 0, duration: .3 }), overwrite: true, onComplete: fin });
  }
  const paso = (d) => { if (cerrando) return; poner(ORDEN[(ORDEN.indexOf(vn) + d + ORDEN.length) % ORDEN.length]); gsap.killTweensOf(VI); gsap.set(VI, lugar(vn)); if (MOV) gsap.fromTo(VI, { filter: 'blur(24px)', opacity: 0, x: d * 60 }, { filter: 'blur(0px)', opacity: 1, x: 0, duration: .6, ease: 'expo.out' }); };
  caja.addEventListener('click', (e) => { const f = e.target.closest('.foto'); if (f) abrir(f); });
  $('.cerrar', V).addEventListener('click', cerrar); $('.ant', V).addEventListener('click', () => paso(-1)); $('.sig', V).addEventListener('click', () => paso(1));
  V.addEventListener('cancel', (e) => { e.preventDefault(); cerrar(); }); V.addEventListener('click', (e) => { if (e.target === V) cerrar(); });
  V.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') paso(1); if (e.key === 'ArrowLeft') paso(-1); });
  let tx = null; V.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true }); V.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) paso(d < 0 ? 1 : -1); }, { passive: true });
  addEventListener('resize', () => abierto() && gsap.set(VI, lugar(vn)));
})();
