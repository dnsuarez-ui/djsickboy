/* Hero: logo elastico y fotos en exposicion larga */
(() => {
  const logo = $('.grande'), marco = $('.marco');
  new IntersectionObserver((l) => html.classList.toggle('con-marca', !l[0].isIntersecting), { rootMargin: '-52px 0px 0px' }).observe($('.logo'));
  if (!MOV) return;
  gsap.from($$('path', logo), { yPercent: 110, filter: 'blur(18px)', opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .05, clearProps: 'all' });

  /* Easter egg. Tirando hacia arriba en el tope, el logo crece parejo y empuja la foto.
     Al soltar, o cuando llega a la mitad de la pantalla, rebota y vuelve. */
  const base = () => logo.getBoundingClientRect().width * 200 / 1392;
  const e = { tira: 0 }; let libre, bloqueado = false, dedo = null;
  gsap.set(logo, { transformOrigin: '50% 0%' });
  const pinta = () => { gsap.set(logo, { scaleY: Math.max(.2, 1 + e.tira / base()) }); gsap.set(marco, { y: e.tira }); };
  const limite = () => Math.max(60, innerHeight * .5 - $('.logo').getBoundingClientRect().top - parseFloat(getComputedStyle($('.logo')).paddingTop) - base());
  const soltar = () => { if (e.tira) gsap.to(e, { tira: 0, duration: 1.5, ease: 'elastic.out(1.15,.3)', overwrite: true, onUpdate: pinta }); };
  const tirar = (px, dur) => {
    if (bloqueado) return; const m = limite(), v = Math.min(m, px);
    if (v >= m) { bloqueado = true; gsap.to(e, { tira: m, duration: .08, overwrite: true, onUpdate: pinta, onComplete: soltar }); return; }
    gsap.to(e, { tira: v, duration: dur, ease: 'power2.out', overwrite: true, onUpdate: pinta });
  };
  let meta = 0;
  addEventListener('wheel', (v) => {
    if (scrollY > 1 || v.deltaY >= 0 || v.ctrlKey || html.classList.contains('menu-abierto') || $('.visor').open) return;
    clearTimeout(libre); libre = setTimeout(() => { if (!bloqueado) soltar(); bloqueado = false; meta = 0; }, 140);
    const d = -v.deltaY * (v.deltaMode === 1 ? 24 : 1); meta += Math.min(90, d) * .5; tirar(meta, .25);
  }, { passive: true });
  addEventListener('touchstart', (v) => { dedo = scrollY <= 1 && v.touches.length === 1 && !v.target.closest('.barra') ? v.touches[0].clientY : null; bloqueado = false; }, { passive: true });
  addEventListener('touchmove', (v) => { if (dedo === null || scrollY > 1) return; const d = v.touches[0].clientY - dedo; if (d > 0) tirar(d * .9, .06); }, { passive: true });
  for (const x of ['touchend', 'touchcancel']) addEventListener(x, () => { if (dedo !== null && !bloqueado) soltar(); dedo = null; }, { passive: true });

  /* Exposicion larga en WebGL: las luces dejan estela, el resto se desenfoca */
  const HERO = FOTOS_HERO;

  /* Version liviana, para equipos sin placa de video o que se traban con el efecto: las mismas fotos con zoom lento y fundido.
     Solo transform y opacity. Empieza en la foto que se este viendo. */
  let liviana = false;
  async function aliviar(desde = 0) {
    if (liviana) return; liviana = true;
    const una = $('picture', marco), capas = []; let i = desde, visible = true; capas[0] = una;
    new IntersectionObserver((x) => { visible = x[x.length - 1].isIntersecting; }).observe(marco);
    const zoom = (e) => gsap.fromTo(e, { scale: 1 }, { scale: 1.08, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: 1 });
    const capa = async (n) => { if (capas[n]) return capas[n]; const p = document.createElement('picture'), m = new Image(); m.alt = ''; m.src = archivo(HERO[n]); p.append(m); await m.decode(); return (capas[n] = p); };
    const pasar = async () => {
      if (!visible || document.hidden) return gsap.delayedCall(1, pasar);
      const n = (i + 1) % HERO.length, antes = $('img', capas[i]); let p; try { p = await capa(n); } catch { return; }
      const m = $('img', p); i = n; marco.append(p); zoom(m);
      gsap.fromTo(m, { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power2.inOut', onComplete() { gsap.killTweensOf(antes); gsap.delayedCall(4, pasar); } });
    };
    try { const p = await capa(i); if (p !== una) marco.append(p); zoom($('img', p)); } catch { i = 0; }
    html.classList.remove('gl'); $('canvas', marco)?.remove(); gsap.delayedCall(4, pasar);
  }
  const archivo = (n) => { const [b, , , , anchos] = FOTOS[n], quiere = Math.min(1920, Math.max(marco.clientWidth, marco.clientHeight * 1.5) * Math.min(devicePixelRatio, 1.5)); return `img/f/${b}-${anchos.find((a) => a >= quiere) || anchos[anchos.length - 1]}.webp`; };
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return void aliviar();
  /* sin placa, WebGL lo dibuja el procesador y traba la pagina */
  const info = gl.getExtension('WEBGL_debug_renderer_info'), placa = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(placa)) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return void aliviar(); }
  const PASOS = TACTIL ? 12 : 20;
  const FS = `precision highp float;uniform sampler2D A,B;uniform vec2 R,Ia,Ib,M,V;uniform float P,S;uniform vec3 Za,Zb;uniform vec2 Ca,Cb;
vec2 cam(vec2 u,vec3 z){return (u-vec2(.5,.45))/z.x+vec2(.5,.45)+z.yz;}
vec2 cub(vec2 u,vec2 i){float a=R.x/R.y,b=i.x/i.y;vec2 s=a>b?vec2(1.,b/a):vec2(a/b,1.);return (u-vec2(.5,.45))*s+vec2(.5,.45);}
vec3 luz(sampler2D T,vec2 u,vec2 d,vec2 i,vec2 c0,float j){vec3 m=vec3(0.);for(int k=0;k<${TACTIL ? 7 : 12};k++){float f=(float(k)+j)/${TACTIL ? 7 : 12}.;vec3 c=texture2D(T,cub(clamp(u-d*f,0.,1.),i)).rgb;float l=max(c.r,max(c.g,c.b));m=max(m,c*smoothstep(.45,.95,l)*(1.-f*f));}vec2 q=cub(u,i)-c0;q.x*=i.x/i.y;return m*(1.-.9*exp(-dot(q,q)*45.));}
vec3 est(sampler2D T,vec2 u,vec2 d,vec2 i,float j){vec3 m=texture2D(T,cub(u,i)).rgb,s=m;for(int k=1;k<${PASOS};k++){float f=(float(k)+j-.5)/${PASOS - 1}.;vec3 c=texture2D(T,cub(clamp(u-d*f,0.,1.),i)).rgb;s+=c;m=max(m,c*(1.-f*.7));}return mix(s/${PASOS}.,m,.72);}
void main(){vec2 u=gl_FragCoord.xy/R;u.y=1.-u.y;float a=R.x/R.y,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
vec2 q=u-M;q.x*=a;vec2 h=V*exp(-dot(q,q)*7.);vec2 c=u-vec2(.5,.6);vec2 g=vec2(-c.y*1.1+.25,c.x*.7+sin(u.x*9.)*.06);
float p=P;vec2 ua=u,ub=u;
ua=cam(u,Za);ub=cam(u,Zb);
vec3 x=est(A,ua,h+g*p*p*1.1,Ia,j);
vec2 e=g*(.12+.04*sin(S*.9))*sin(S*.55)+vec2(.035*cos(S*.7),.02*sin(S*.43));x=1.-(1.-x)*(1.-luz(A,ua,e,Ia,Ca,j)*.85);
if(p>0.){vec3 y=est(B,ub,h-g*(1.-p)*(1.-p)*1.1,Ib,j);
y=1.-(1.-y)*(1.-luz(B,ub,e,Ib,Cb,j)*.85);
float l=dot(y,vec3(.333));x=mix(x,y,smoothstep(.3,.72,p+(l-.4)*.3));x*=1.+.5*sin(p*3.1416);}
gl_FragColor=vec4(x,1.);}`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return void aliviar();
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const k of ['A', 'B', 'R', 'Ia', 'Ib', 'M', 'V', 'P', 'S', 'Za', 'Zb', 'Ca', 'Cb']) U[k] = gl.getUniformLocation(pr, k); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
  let calidad = 1, ve = true, vivo = true;
  const tam = () => { const k = Math.min(devicePixelRatio, TACTIL ? 1.25 : 1.5, 1920 / marco.clientWidth) * calidad; cv.width = marco.clientWidth * k; cv.height = marco.clientHeight * k; gl.viewport(0, 0, cv.width, cv.height); dibujar(0, 0, true); };
  const textura = async (n) => {
    /* la primera es la que ya esta en la pagina: no se baja de nuevo */
    let i; if (n === HERO[0]) { i = $('img', marco); await i.decode(); }
    else { const q = await fetch(archivo(n)).then((r) => r.blob()); try { i = await createImageBitmap(q); } catch { i = new Image(); i.src = URL.createObjectURL(q); await i.decode(); } }
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
    for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
    const r = { x, w: i.naturalWidth || i.width, h: i.naturalHeight || i.height }; i.close?.(); return r;
  };
  const CARA = [[.58, .35], [.36, .45], [.41, .26], [.53, .24]]; // donde esta la cara en cada foto: ahi la estela no la tapa
  const nace = {}, T = [], h = { p: 0, mx: .5, my: .5, vx: 0, vy: 0 }; let ia = 0, ib = 1, mx = .5, my = .5, lentos = 0, medio = false, par = false;
  const lugar = (v) => { const r = marco.getBoundingClientRect(); return [(v.clientX - r.left) / r.width, (v.clientY - r.top) / r.height]; };
  marco.addEventListener('pointerenter', (v) => { [mx, my] = lugar(v); });
  marco.addEventListener('pointermove', (v) => { const [x, y] = lugar(v); h.vx = clamp(-.4, .4, h.vx + (x - mx) * 1.1); h.vy = clamp(-.4, .4, h.vy + (y - my) * 1.1); mx = x; my = y; }, { passive: true });
  function dibujar(_, dt, forzar) {
    if (!vivo || !T[ia] || (!ve && !forzar)) return;
    h.vx *= .93; h.vy *= .93; h.mx += (mx - h.mx) * .18; h.my += (my - h.my) * .18;
    /* ahora se dibuja siempre: en equipos lentos baja la cantidad de pixeles y, si no alcanza, dibuja cuadro por medio; si igual se traba, pasa a la version liviana */
    if (!forzar) { lentos = dt > 26 && dt < 200 ? lentos + 1 : Math.max(0, lentos - .15); if (lentos > 25) { lentos = 0; if (calidad > .5) { calidad *= .7; gsap.delayedCall(0, tam); } else if (!medio) medio = true; else { vivo = false; return void aliviar(ia); } } if (medio && (par = !par)) return; }
    const a = T[ia], b = T[ib] || a; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.x); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.x);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.Ia, a.w, a.h); gl.uniform2f(U.Ib, b.w, b.h); gl.uniform2f(U.M, h.mx, h.my); gl.uniform2f(U.V, h.vx, h.vy); gl.uniform1f(U.P, h.p);
    /* la foto respira y sus luces dejan estela todo el tiempo; la transicion es el pico de ese movimiento */
    const ahora = performance.now() / 1000; gl.uniform1f(U.S, ahora % 1000); gl.uniform2f(U.Ca, ...CARA[ia]); gl.uniform2f(U.Cb, ...CARA[ib]);
    for (const [i, u] of [[ia, U.Za], [ib, U.Zb]]) { const e = ahora - (nace[i] ??= ahora), z = 1.04 - .04 * Math.cos(e * .45), l = (z - 1) * .35; gl.uniform3f(u, z, Math.sin(e * .31) * l * (i % 2 ? -1 : 1), Math.sin(e * .23) * l * .6); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const siguiente = () => {
    if (!vivo) return; if (!ve || document.hidden || !T[(ia + 1) % HERO.length]) return gsap.delayedCall(1, siguiente);
    ib = (ia + 1) % HERO.length; delete nace[ib]; gsap.to(h, { p: 1, duration: 1.9, ease: 'power2.inOut', onComplete() { ia = ib; h.p = 0; gsap.delayedCall(3.4, siguiente); } });
  };
  marco.append(cv);
  new IntersectionObserver((x) => { ve = x[x.length - 1].isIntersecting; }).observe(marco);
  cv.addEventListener('webglcontextlost', () => { vivo = false; aliviar(ia); });
  textura(HERO[0]).then(async (x) => { T[0] = x; tam(); new ResizeObserver(tam).observe(marco); gsap.ticker.add((x, dt) => dibujar(x, dt)); html.classList.add('gl'); gsap.delayedCall(2.6, siguiente); 
    /* las otras tres se piden de a una, cuando ya cargo lo principal */
    const pedir = async (i) => { if (!vivo || i >= HERO.length) return; try { T[i] = await textura(HERO[i]); } catch {} gsap.delayedCall(2.5, pedir, [i + 1]); }; gsap.delayedCall(1, pedir, [1]); }).catch(() => aliviar());
})();
