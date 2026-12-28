/* Reproductores y formulario */
(() => {
  /* los reproductores externos cargan recien al hacer clic: la pagina no paga ese peso */
  const marco = (src, titulo) => { const f = document.createElement('iframe'); f.src = src; f.title = titulo; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; return f; };
  /* suena uno solo a la vez: al abrir otro, el anterior vuelve a ser link */
  let sonando = null; const abrir = (a, f) => { if (sonando) sonando.f.replaceWith(sonando.a); a.replaceWith(f); sonando = { a, f }; f.focus({ preventScroll: true }); };
  const libre = (e) => !(e.ctrlKey || e.metaKey || e.shiftKey || e.button);
  $('[data-yt]').addEventListener('click', (e) => { if (!libre(e)) return; e.preventDefault(); const f = marco(`https://www.youtube-nocookie.com/embed/${e.currentTarget.dataset.yt}?autoplay=1&rel=0`, 'YouTube'); abrir(e.currentTarget, f); });
  $$('[data-mx]').forEach((a) => a.addEventListener('click', (e) => { if (!libre(e)) return; e.preventDefault(); const f = marco(`https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&autoplay=1&feed=${encodeURIComponent(decodeURIComponent(a.dataset.mx))}`, 'Mixcloud: ' + $('b', a).textContent); abrir(a, f); }));
  /* Formularios: la lista y Booking mandan a api/contact (sin barra: el sitio vive en una carpeta de menda.agency y /api/contact es el de Menda). En esta computadora no hay servidor de mails: avisa que es una demo */
  const LOCAL = /^(localhost|127\.|192\.168\.|10\.|\[?::1)/.test(location.hostname);
  $$('form[data-kind]').forEach((F) => {
    const ok = $('.ok', F), boton = $('button[type=submit] span', F), campos = $$('[required]', F), kind = F.dataset.kind;
    const MAILOK = /^[a-z0-9_%+'-]+(\.[a-z0-9_%+'-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
    /* que le falta a cada campo; las mismas reglas estan en api/contact.js */
    const REGLA = {
      name: (v) => !v ? 'e1' : (v.match(/\p{L}/gu) || []).length < 2 ? 'e1b' : '',
      email: (v) => !v ? 'e2f' : !MAILOK.test(v) || /\.con$/i.test(v) ? 'e2' : '',
      message: (v) => !v ? 'e3' : v.length < 10 ? 'e3b' : '',
    };
    let  dice = null, desde = Date.now(), enviando = false;
    const decir = (k) => { dice = k; ok.classList.toggle('mal', k === 'err'); ok.innerHTML = k ? rico(t(k)).replace('{mail}', `<a href="mailto:${MAIL}">${MAIL}</a>`) : ''; };
    const error = (i) => { const k = REGLA[i.name](i.value.trim()), m = k && t(k); $('#' + i.id + '-e').textContent = m; i.setAttribute('aria-invalid', !!m); return !m; };
    const revisar = () => campos.map(error).every(Boolean);
    F.addEventListener('submit', async (e) => {
      e.preventDefault(); if (enviando) return; decir(null); if (!revisar()) return $('[aria-invalid=true]', F).focus();
      enviando = true; boton.textContent = t('env'); let k = 'ok';
      if (!LOCAL) try {
        const r = await fetch('api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(F)), kind, t: Date.now() - desde }) });
        if (!r.ok) throw new Error(r.status); k = kind === 'booking' ? 'okb' : 'okl';
      } catch { k = 'err'; }
      enviando = false; boton.textContent = t(boton.dataset.t); if (k !== 'err') F.reset(); decir(k);
    });
    /* al salir de un campo con algo escrito se revisa; si ya tenia error, se corrige mientras escribe */
    campos.forEach((i) => { i.addEventListener('blur', () => { if (i.value.trim()) error(i); }); i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true') error(i); }); });
    document.addEventListener('idioma', () => { if (dice) decir(dice); campos.forEach((i) => { if (i.getAttribute('aria-invalid') === 'true') error(i); }); });
  });
})();
