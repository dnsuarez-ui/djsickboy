/* Fecha del evento: calendario propio, en el idioma del sitio. Se ve la fecha escrita y se manda AAAA-MM-DD */
const calendario = (() => {
  const campo = $('#bk-d'), valor = $('input[name=date]'), D = $('.booking'), LOC = { en: 'en-US', es: 'es-AR', pt: 'pt-BR' }, MESES = 24;
  const C = document.createElement('div'); C.className = 'cal'; C.hidden = true; C.setAttribute('role', 'dialog');
  C.innerHTML = '<div class="cal-mes"><button type="button" data-p="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3 7 12l9 9"/></svg></button><p aria-live="polite"></p><button type="button" data-p="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 3 9 9-9 9"/></svg></button></div><div class="cal-sem" aria-hidden="true"></div><div class="cal-dias"></div><button type="button" class="cal-borrar"></button>';
  D.append(C);
  const [atras, sigue] = $$('[data-p]', C), titulo = $('p', C), sem = $('.cal-sem', C), dias = $('.cal-dias', C), borrar = $('.cal-borrar', C);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const leer = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
  const f = (d, o) => new Intl.DateTimeFormat(LOC[L], o).format(d), mayus = (s) => s[0].toUpperCase() + s.slice(1);
  const hoy = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const tope = () => { const h = hoy(); return new Date(h.getFullYear(), h.getMonth() + MESES + 1, 0); };
  let foco = hoy();
  const escribir = () => { campo.value = valor.value ? mayus(f(leer(valor.value), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })) : ''; };
  function pintar(enfocar) {
    const a = foco.getFullYear(), m = foco.getMonth(), h = hoy(), fin = tope(), lunes = L === 'es' ? 1 : 0, hueco = (new Date(a, m, 1).getDay() - lunes + 7) % 7;
    titulo.textContent = mayus(f(foco, { month: 'long', year: 'numeric' })); C.setAttribute('aria-label', t('fcal'));
    atras.setAttribute('aria-label', t('fant')); sigue.setAttribute('aria-label', t('fsig')); borrar.textContent = t('fbor'); borrar.disabled = !valor.value;
    atras.disabled = new Date(a, m, 1) <= h; sigue.disabled = new Date(a, m + 1, 1) > fin;
    sem.innerHTML = [...Array(7)].map((_, i) => `<span>${f(new Date(2023, 0, 1 + i + lunes), { weekday: 'short' }).replace('.', '').slice(0, 3)}</span>`).join('');
    dias.innerHTML = [...Array(new Date(a, m + 1, 0).getDate())].map((_, i) => {
      const d = new Date(a, m, i + 1), k = iso(d);
      return `<button type="button" data-d="${k}" tabindex="${+d === +foco ? 0 : -1}" aria-label="${f(d, { dateStyle: 'full' })}" aria-pressed="${k === valor.value}"${+d === +h ? ' aria-current="date"' : ''}${d < h ? ' disabled' : ''}${i ? '' : ` style="grid-column:${hueco + 1}"`}>${i + 1}</button>`;
    }).join('');
    if (enfocar) $('[tabindex="0"]', dias)?.focus({ preventScroll: true });
  }
  function ubicar() {
    const r = campo.getBoundingClientRect(), w = C.offsetWidth, h = C.offsetHeight, abajo = r.bottom + 10;
    C.style.left = clamp(8, Math.max(8, innerWidth - w - 8), r.left) + 'px';
    C.style.top = Math.max(8, abajo + h <= innerHeight - 8 ? abajo : r.top - h - 10 >= 8 ? r.top - h - 10 : innerHeight - h - 8) + 'px';
  }
  function abrir() {
    if (!C.hidden) return; foco = valor.value ? leer(valor.value) : hoy(); if (foco < hoy()) foco = hoy();
    C.hidden = false; campo.setAttribute('aria-expanded', 'true'); pintar(true); ubicar();
    if (MOV) gsap.fromTo(C, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .35, ease: 'expo.out', overwrite: true, clearProps: 'opacity,transform' });
  }
  function cerrar(volver) { if (C.hidden) return; C.hidden = true; campo.setAttribute('aria-expanded', 'false'); if (volver) campo.focus({ preventScroll: true }); }
  const mover = (d) => { foco = new Date(clamp(+hoy(), +tope(), +d)); pintar(true); };
  const mes = (n) => { const u = new Date(foco.getFullYear(), foco.getMonth() + n + 1, 0).getDate(); return new Date(foco.getFullYear(), foco.getMonth() + n, Math.min(foco.getDate(), u)); };
  campo.addEventListener('click', () => (C.hidden ? abrir() : cerrar(true)));
  campo.addEventListener('keydown', (e) => { if (['Enter', ' ', 'ArrowDown'].includes(e.key)) { e.preventDefault(); abrir(); } else if (['Backspace', 'Delete'].includes(e.key)) { valor.value = ''; escribir(); } });
  [atras, sigue].forEach((b) => b.addEventListener('click', () => { foco = new Date(clamp(+hoy(), +tope(), +mes(+b.dataset.p))); pintar(); ubicar(); }));
  dias.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (!b) return; valor.value = b.dataset.d; escribir(); cerrar(true); });
  borrar.addEventListener('click', () => { valor.value = ''; escribir(); cerrar(true); });
  C.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return cerrar(true); }
    if (!e.target.dataset.d) return; const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (n) { e.preventDefault(); mover(new Date(foco.getFullYear(), foco.getMonth(), foco.getDate() + n)); }
    else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); mover(mes(e.key === 'PageUp' ? -1 : 1)); }
  });
  C.addEventListener('focusout', (e) => { if (e.relatedTarget && !C.contains(e.relatedTarget) && e.relatedTarget !== campo) cerrar(); });
  document.addEventListener('pointerdown', (e) => { if (!C.hidden && !C.contains(e.target) && !campo.closest('.campo').contains(e.target)) cerrar(); });
  D.addEventListener('scroll', () => C.hidden || ubicar(), { passive: true }); addEventListener('resize', () => C.hidden || ubicar());
  campo.form.addEventListener('reset', () => { valor.value = ''; cerrar(); });
  document.addEventListener('idioma', () => { escribir(); if (!C.hidden) pintar(); });
  return { cerrar, abierto: () => !C.hidden };
})();
