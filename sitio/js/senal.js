/* Segunda mitad: despues de "Volume down" no hay senal, el volumen vuelve y el cierre golpea */
(() => {
  html.classList.add('senal');
  const az = (i) => { const x = Math.sin(i * 91.7 + 1.9) * 43758.5453; return x - Math.floor(x); };
  const dpr = () => Math.min(devicePixelRatio, 1.5), io = ease('power2.inOut');
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const logo = new Path2D(LETRAS.join(' '));
  const marca = (W, H, color) => { const s = lienzo(W, H), x = s.getContext('2d'), m = W * .012; x.setTransform((W - 2 * m) / 1392, 0, 0, H * .965 / 200, m, H * .0175); x.fillStyle = color; x.fill(logo); return s; };
  const ver = (e, f) => new IntersectionObserver((l) => f(l[0].isIntersecting), { rootMargin: '5% 0px' }).observe(e);

  /* Fechas: una sola linea baja, a todo el ancho. Se cortan con el scroll y el mouse, y vuelven a leerse */
  const filas = $$('.nada p').map((li, i) => { const f = { li, i, cv: $('canvas', li), txt: $('span', li), g: 1, sem: i * 50, ve: false, sucia: true }; ver(li, (v) => { f.ve = v; if (v) { f.g = Math.max(f.g, .8); f.sucia = true; } }); li.addEventListener('pointermove', (e) => { f.g = Math.min(1, f.g + Math.abs(e.movementX) / 260); }, { passive: true }); return f; });
  const pincel = (x) => { x.font = '400 200px "Archivo Black"'; try { x.letterSpacing = '-7px'; } catch {} };
  function componer() {
    /* cada bloque ocupa lo que mide su texto: las letras quedan parejas entre los dos */
    const r = lienzo(1, 1).getContext('2d'); pincel(r); filas.forEach((f) => { f.li.style.flexGrow = r.measureText(f.txt.textContent.toUpperCase()).width; });
    filas.forEach((f) => {
      const W = f.cv.width = Math.min(2400, Math.round(f.cv.clientWidth * dpr())), H = f.cv.height = Math.round(W * f.cv.clientHeight / f.cv.clientWidth);
      const s = lienzo(W, H), x = s.getContext('2d'), T = f.txt.textContent.toUpperCase(); pincel(x);
      const m = x.measureText(T), a = m.actualBoundingBoxLeft, w = a + m.actualBoundingBoxRight + 2, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      x.setTransform(W / w, 0, 0, H / h, 0, 0); x.fillStyle = '#fff'; x.fillText(T, a, m.actualBoundingBoxAscent); f.s = s; f.sucia = true;
    });
  }
  function fila(f) {
    const c = f.cv.getContext('2d'), { width: W, height: H } = f.cv, n = 13; c.clearRect(0, 0, W, H);
    for (let k = 0; k < n; k++) { const y = Math.floor(H * k / n), h = Math.floor(H * (k + 1) / n) - y, r = az(f.sem + k * 3.1), x = f.g < .012 || r < .35 ? 0 : (az(f.sem * 1.7 + k) - .5) * W * .42 * f.g * f.g; c.drawImage(f.s, 0, y, W, h, x, y, W, h); }
  }

  /* Escuchar: el ecualizador que se apago en la Bio vuelve a subir */
  const L = $('.listen'), lc = $('.telon canvas', L); let ls, lve = false, vol = 0; ver(L, (v) => { lve = v; });
  function subir(T) {
    const r = L.getBoundingClientRect(), p = io(frac(innerHeight - r.top, innerHeight * .15, innerHeight * 1.5)), suena = $('iframe', L) ? 1 : 0; vol += (p - vol) * .12;
    const c = lc.getContext('2d'), { width: W, height: H } = lc, n = innerWidth < 700 ? 40 : 84, w = W / n; c.clearRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { const o = .74 + .26 * Math.sin(T * (4 + suena * 3) + az(i) * 40) * Math.sin(T * 2.1 + i * .5), h = Math.max(H * .01, H * vol * (.3 + .7 * o)); c.drawImage(ls, i * w, 0, w * .84, H, i * w, H - h, w * .84, h); }
  }

  /* Lista: cada tecla es un golpe */
  const golpeador = (S, sc, color) => {
    let ss, k0 = 0, k1 = 0, golpe = 1; const o = {
      medir() { const W = sc.width = Math.round(Math.min(1600, innerWidth * dpr())); sc.height = Math.round(W * sc.clientHeight / sc.clientWidth) || 1; ss = marca(W, sc.height, color); },
      pegar() { k0 = k1; k1++; golpe = 0; }, quieto() { sc.getContext('2d').drawImage(ss, 0, 0); },
      paso(dt) {
        if (golpe >= 1 || !ss) return;
        golpe = Math.min(1, golpe + dt / 420); const p = 1 - Math.pow(2, -10 * golpe), c = sc.getContext('2d'), { width: W, height: H } = sc, n = 12; c.clearRect(0, 0, W, H);
        const d = (j, i) => az(i * 7 + j * 13) > .45 ? (az(i * 3 + j * 5) - .5) * W * .2 : 0;
        for (let i = 0; i < n; i++) { const x = d(k0, i) + (d(k1, i) - d(k0, i)) * p, y = Math.floor(H * i / n), h = Math.floor(H * (i + 1) / n) - y; c.drawImage(ss, 0, y, W, h, x, y, W, h); }
      } };
    S.addEventListener('input', o.pegar); S.addEventListener('submit', o.pegar); return o;
  };
  const S = $('.lista'), lista = golpeador(S, $('canvas.telon', S), '#1f1f1f'); let sve = false; ver(S, (v) => { sve = v; if (v) lista.pegar(); });
  /* Booking usa el mismo golpe, sobre violeta. Lo maneja booking.js */
  const B = $('.booking'); window.telonBooking = golpeador(B, $('canvas.telon', B), 'rgba(0,0,0,.26)');
  function medir() {
    componer(); const W = Math.round(Math.min(1600, innerWidth * dpr()));
    lc.width = W; lc.height = Math.round(W * lc.clientHeight / lc.clientWidth); ls = marca(W, lc.height, 'rgba(0,0,0,.27)');
    lista.medir();
  }
  const quieto = () => { filas.forEach((f) => { f.g = 0; fila(f); }); lc.getContext('2d').drawImage(ls, 0, 0); lista.quieto(); };
  let listo = false, w = innerWidth, q;
  (document.fonts?.load('200px "Archivo Black"') || Promise.resolve()).then(() => { medir(); listo = true; if (!MOV) quieto(); });
  addEventListener('resize', () => { if (TACTIL && innerWidth === w) return; w = innerWidth; clearTimeout(q); q = setTimeout(() => { medir(); lista.pegar(); if (!MOV) quieto(); }, 170); });
  document.addEventListener('idioma', () => { if (!listo) return; medir(); filas.forEach((f) => { f.g = 1; }); lista.pegar(); if (!MOV) quieto(); });
  if (!MOV) return;
  let ya = scrollY, tic = 0, prox = 2.5, cuadro = 0;
  gsap.ticker.add((T, dt) => {
    const y = scrollY, v = Math.abs(y - ya); ya = y; if (!listo || document.hidden) return; const salta = TACTIL && cuadro++ % 2;
    if (T > prox) { prox = T + 1.6 + Math.random() * 2; const f = filas[tic++ % filas.length]; if (f.ve) f.g = Math.max(f.g, .42); } // la senal intenta volver
    filas.forEach((f) => { if (!f.ve) return; f.g = Math.min(1, f.g + Math.min(v, 60) / 900) * Math.pow(.04, dt / 1000); if (f.g < .012 && !f.sucia) return; f.sucia = f.g >= .012; if (!salta || f.g < .012) { if (cuadro % 5 === 0 || !TACTIL && Math.floor(T * 14) !== f.t) { f.t = Math.floor(T * 14); f.sem = f.i * 50 + f.t; } fila(f); } });
    if (lve && !salta) subir(T); if (sve) lista.paso(dt); if (B.open) telonBooking.paso(dt);
  });
})();
