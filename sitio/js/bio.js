/* Bio: cuatro slides. De fondo, SICKBOY tratado segun el tema de cada uno */
(() => {
  const slides = $$('.slide'), cvs = $$('.fondo'), N = slides.length, forma = new Path2D(LETRAS.join(' '));
  const color = ['rgba(0,0,0,.3)', 'rgba(0,0,0,.3)', 'rgba(0,0,0,.27)', '#262626'];
  let sello = [], prog = 0; const vis = new Array(N).fill(false);
  function medir() {
    const W = Math.round(Math.min(1600, innerWidth * Math.min(devicePixelRatio, 1.5))), H = Math.round(W * cvs[0].clientHeight / cvs[0].clientWidth);
    sello = cvs.map((c, i) => { c.width = W; c.height = H; const s = document.createElement('canvas'), h = i === 2 ? Math.ceil(H / 3) : H; s.width = W; s.height = h; const x = s.getContext('2d'), m = W * .012; x.setTransform((W - 2 * m) / 1392, 0, 0, (h * (i === 2 ? .9 : .965)) / 200, m, h * (i === 2 ? .05 : .0175)); x.fillStyle = color[i]; x.fill(forma); return s; });
  }
  const az = (i) => { const x = Math.sin(i * 127.1 + 3.3) * 43758.5453; return x - Math.floor(x); };
  const out = ease('expo.out'), io = ease('power3.inOut');
  const FONDO = [
    /* +160: cortes que saltan al pulso de 160 BPM */
    (c, s, W, H, T) => { const n = 12, b = T / .375, k = Math.floor(b), p = out(b - k); for (let i = 0; i < n; i++) { const d = (j) => az(i * 7 + j * 13) > .52 ? (az(i * 3 + j * 5) - .5) * W * .16 : 0, x = d(k) + (d(k + 1) - d(k)) * p, y = Math.floor(H * i / n), h = Math.floor(H * (i + 1) / n) - y; c.drawImage(s, 0, y, W, h, x, y, W, h); } },
    /* Metro y la playa: la senal viaja como olas */
    (c, s, W, H, T) => { const n = Math.min(110, Math.round(H / 7)), h = H / n; for (let i = 0; i < n; i++) { const u = i / n, x = Math.sin(u * 13 - T * 1.5) * W * .011 + Math.sin(u * 41 + T * 2.3) * W * .004, g = h * (.6 + .34 * Math.sin(u * 8 - T * 1.1)); c.drawImage(s, 0, i * h, W, h, x, i * h + (h - g) / 2, W, g); } },
    /* Thre3Style: tres platos, tres filas, cada una con su scratch */
    (c, s, W, H, T) => { for (let i = 0; i < 3; i++) { const v = T * .5 + i * .37, k = Math.floor(v), f = v - k, tiron = f < .55 ? 0 : Math.sin((f - .55) / .45 * Math.PI * 4) * .07 * (1 - (f - .55) / .45); let x = ((T * .035 * (i % 2 ? -1 : 1) + tiron + (i === 1 ? .5 : 0)) % 1 + 1) % 1 * W; const y = i * H / 3; c.drawImage(s, x, y); c.drawImage(s, x - W, y); } },
    /* Volume down: ecualizador que se apaga con el scroll */
    (c, s, W, H, T, p) => { const n = W < 700 ? 40 : 84, w = W / n, vol = 1 - .965 * io(frac(p, .12, .9)); for (let i = 0; i < n; i++) { const o = .72 + .28 * Math.sin(T * 5.1 + az(i) * 40) * Math.sin(T * 2.3 + i * .5), h = Math.max(H * .008, H * vol * (.25 + .75 * o)); c.drawImage(s, i * w, 0, w * .84, H, i * w, H - h, w * .84, h); } },
  ];
  medir();
  const pintar = (T) => FONDO.forEach((f, i) => { if (!vis[i]) return; const c = cvs[i].getContext('2d'), { width: W, height: H } = cvs[i]; c.clearRect(0, 0, W, H); f(c, sello[i], W, H, T, prog * N - i); });
  let w = innerWidth, q; addEventListener('resize', () => { if (TACTIL && innerWidth === w) return; w = innerWidth; clearTimeout(q); q = setTimeout(() => { medir(); if (!MOV) quieto(); }, 160); });
  const quieto = () => cvs.forEach((cv, i) => { cv.getContext('2d').drawImage(sello[i], 0, 0); if (i === 2) [1, 2].forEach((k) => cv.getContext('2d').drawImage(sello[i], 0, k * cv.height / 3)); });
  if (!MOV) return quieto();

  let cerca = false; new IntersectionObserver((l) => { cerca = l[0].isIntersecting; }).observe($('.bio'));
  let cuadro = 0; gsap.ticker.add((T) => { if (cerca && !document.hidden && !(TACTIL && cuadro++ % 2)) pintar(T); });
  const GIRO = [[-7, 5, -3], [6, -5, 4], [-5, 7, -4], [5, -6]];
  const partes = slides.map((s) => ({ s, txt: $('.txt', s), polas: $$('.pola', s) }));
  /* la tercera va encima de las otras dos: se apoya justo donde terminan sus leyendas. Si no entra, se achican las tres parejo */
  const zona = () => {
    const b = $('.barra').offsetHeight, v = vertical();
    partes.forEach(({ s, txt, polas }, i) => {
      s.style.setProperty('--z', Math.max(200, txt.offsetTop - b - 8) + 'px'); if (polas.length < 3) return;
      const p = polas[2], y0 = () => s.getBoundingClientRect().top; polas.forEach((o, k) => { o.style.transform = `rotate(${GIRO[i][k]}deg)`; });
      const fin = (o) => { const g = document.createRange(); g.selectNodeContents($('figcaption', o)); const r = g.getBoundingClientRect(), q = p.getBoundingClientRect(); return r.right + 6 < q.left || r.left - 6 > q.right ? o.offsetTop + o.offsetHeight * .8 : r.bottom - y0(); };
      const tope = v ? txt.offsetTop - 6 : innerHeight - 10;
      for (let k = 1; k > .85; k -= .035) {
        s.style.setProperty('--k', k); const alto = p.getBoundingClientRect().height, ideal = Math.max(fin(polas[0]), fin(polas[1])) + 3, y = Math.min(ideal, tope - alto);
        p.style.top = y + (alto - p.offsetHeight) / 2 + 'px'; if (y === ideal) break;
      }
    });
  };
  const medirZona = () => { zona(); paso(st); };
  const paso = (st) => {
    prog = st.progress; const e = prog * N;
    partes.forEach(({ s, txt, polas }, i) => {
      const p = i ? io(frac(e, i - .32, i + .08)) : 1, sale = i < N - 1 ? io(frac(e, i + .68, i + 1.08)) : 0;
      vis[i] = p > 0 && sale < 1; s.style.visibility = vis[i] ? 'visible' : 'hidden'; if (!vis[i]) return;
      s.style.clipPath = s.style.webkitClipPath = p < 1 ? `inset(${(1 - p) * 100}% 0 0 0)` : 'none';
      txt.style.transform = `translate3d(0,${-sale * 18}%,0)`; txt.style.filter = p < 1 ? `blur(${(1 - p) * 18}px)` : 'none';
      /* las polaroids ya estan puestas cuando entra el slide: aparecen todas juntas, con el */
      polas.forEach((o, k) => { o.style.transform = `translate3d(0,${-sale * 14}vh,0) rotate(${GIRO[i][k]}deg)`; });
    });
  };
  const st = ScrollTrigger.create({ trigger: '.bio', start: 'top top', end: 'bottom bottom', onUpdate: paso, onRefresh: paso });
  medirZona(); addEventListener('resize', medirZona); document.addEventListener('idioma', medirZona); document.fonts?.ready.then(medirZona);
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); $$('.bio img').forEach((i) => { i.loading = 'eager'; i.decode?.().catch(() => {}); }); } }, { rootMargin: '100% 0px' }).observe($('.bio'));
})();
