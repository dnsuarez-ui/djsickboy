/* Base: idiomas, barra, scroll suave, titulos con desenfoque */
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const html = document.documentElement;
const MOV = html.classList.contains('mov');
/* si cambian la opcion de movimiento con la pagina abierta, se recarga; salvo que haya algo escrito en un formulario */
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => { if (![...document.querySelectorAll('input:not([type=hidden]),textarea')].some((i) => i.value)) location.reload(); });
const TACTIL = matchMedia('(pointer: coarse)').matches;
const ease = gsap.parseEase, clamp = gsap.utils.clamp;
const frac = (v, a, b) => clamp(0, 1, (v - a) / (b - a));
const vertical = () => innerWidth < 1024 && innerHeight > innerWidth;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* idiomas: ingles por defecto; ?lang=es abre en otro */
let L = 'en';
try { const q = new URLSearchParams(location.search).get('lang') || localStorage.getItem('sb-lang'); if (TX[q]) L = q; } catch {}
const t = (k) => TX[L][k];
const rico = (x) => x.replace(/&/g, '&amp;').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); // **negrita**
const menuAbierto = () => html.classList.contains('menu-abierto');
function textos() {
  html.lang = L; document.title = t('titulo'); $('meta[name=description]').content = t('desc');
  $$('[data-t]').forEach((e) => { e.innerHTML = rico(t(e.dataset.t)); e.removeAttribute('aria-label'); });
  $$('[data-l]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === L));
  $('.idiomas').setAttribute('aria-label', t('idioma')); $('.menu').textContent = t(menuAbierto() ? 'cerrar' : 'menu');
}
if (L !== 'en') textos();
$$('[data-l]').forEach((b) => b.addEventListener('click', () => {
  L = b.dataset.l; try { localStorage.setItem('sb-lang', L); } catch {}
  textos(); document.dispatchEvent(new Event('idioma')); ScrollTrigger.refresh();
}));

/* scroll suave solo con mouse o trackpad: en tactil manda el del sistema */
let lenis = null;
if (MOV && !TACTIL) {
  lenis = new Lenis({ lerp: .11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((x) => lenis.raf(x * 1000)); gsap.ticker.lagSmoothing(0);
}
const ir = (y) => lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: MOV ? 'smooth' : 'auto' });
function menu(v) { html.classList.toggle('menu-abierto', v); $('.menu').setAttribute('aria-expanded', v); $('.menu').textContent = t(v ? 'cerrar' : 'menu'); }
$('.menu').addEventListener('click', () => menu(!menuAbierto()));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuAbierto()) { menu(false); $('.menu').focus(); } });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href').slice(1), d = document.getElementById(id); if (!d) return;
  e.preventDefault(); menu(false); history.replaceState(null, '', id === 'top' ? location.pathname + location.search : '#' + id);
  const aire = d.matches('.media,.bio,.lista,#top') ? 0 : $('.barra').offsetHeight + 24;
  ir(id === 'top' ? 0 : d.getBoundingClientRect().top + scrollY - aire);
  if (id !== 'top') { d.tabIndex = -1; d.focus({ preventScroll: true }); }
});

/* titulos: cada letra entra desde el desenfoque, una sola vez */
function enfocar(e) {
  const s = e.textContent; e.setAttribute('aria-label', s); e.style.opacity = 1;
  e.innerHTML = s.split(' ').map((p) => `<span class="pal" aria-hidden="true">${[...p].map((c) => `<span class="car">${c}</span>`).join('')}</span>`).join(' ');
  gsap.fromTo($$('.car', e), { filter: 'blur(22px)', opacity: 0, xPercent: 18 }, { filter: 'blur(0px)', opacity: 1, xPercent: 0, duration: 1.05, ease: 'expo.out', stagger: .035, clearProps: 'filter,opacity,transform' });
}
if (MOV) {
  const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); enfocar(x.target); } }), { threshold: .35 });
  $$('.t-seccion').forEach((e) => { e.style.opacity = 0; io.observe(e); });
}
document.fonts?.ready.then(() => ScrollTrigger.refresh());
