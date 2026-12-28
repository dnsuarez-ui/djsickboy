// Booking y lista de mails. No tiene claves propias: revisa los datos y los pasa al formulario de Menda
// (www.menda.agency/api/contact), que ya manda a la casilla de la agencia. El asunto llega como "Nuevo mensaje web — SickBoy ...".
// Spam: un campo oculto y un tiempo minimo de llenado. A los bots se les responde "ok" para no darles pistas.

const MENDA = 'https://www.menda.agency/api/contact';
const MIN_MS = 3000;
/* tope de envios por persona. Vive en la memoria de cada instancia de Vercel: frena a un programa simple, no a un ataque repartido */
const TOPE = 6, VENTANA = 10 * 60e3, visto = new Map();
const pasado = (ip) => { const h = Date.now(); if (visto.size > 5000) visto.clear(); const v = (visto.get(ip) || []).filter((x) => h - x < VENTANA); if (v.length >= TOPE) return true; v.push(h); visto.set(ip, v); return false; };
/* el sitio se sirve desde www.menda.agency/projects/djsickboy/ a traves de un rewrite: el origen es menda.agency */
const ORIGEN = /^https:\/\/((www\.)?menda\.agency|djsickboy[a-z0-9-]*\.vercel\.app)$/;

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const MAILOK = /^[a-z0-9_%+'-]+(\.[a-z0-9_%+'-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
/* fecha AAAA-MM-DD que exista y no haya pasado (un dia de margen por los husos horarios) */
const fechaOk = (s) => { const d = new Date(s + 'T00:00:00Z'); return /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(d) && d.toISOString().slice(0, 10) === s && +d > Date.now() - 2 * 864e5; };
const linea = (v, max) => str(v, max).replace(/\s+/g, ' ');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  const { origin } = req.headers; if (!origin || !ORIGEN.test(origin)) return res.status(403).json({ ok: false });

  const b = req.body && typeof req.body === 'object' ? req.body : {};
  if (str(b.company, 200) || !(Number(b.t) >= MIN_MS)) return res.status(200).json({ ok: true });

  const booking = b.kind === 'booking', name = linea(b.name, 100), email = str(b.email, 320), message = str(b.message, 3000), fecha = linea(b.date, 200);
  if ((name.match(/\p{L}/gu) || []).length < 2 || !MAILOK.test(email) || (booking && (message.length < 10 || (fecha && !fechaOk(fecha))))) return res.status(400).json({ ok: false });

  if (pasado(String(req.headers['x-forwarded-for'] || 'nadie').split(',')[0].trim())) return res.status(429).json({ ok: false });

  const texto = booking
    ? `Fecha: ${fecha ? fecha.split('-').reverse().join('/') : '(sin definir)'}\nLugar: ${linea(b.place, 200) || '(sin definir)'}\n\n${message}`
    : 'Se sumó a la lista de mails de SickBoy.';
  try {
    const r = await fetch(MENDA, {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json', Origin: 'https://djsickboy.vercel.app' },
      body: JSON.stringify({ name: `SickBoy ${booking ? 'booking' : 'lista'}: ${name}`, email, message: texto, t: Number(b.t) }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) { console.error('contact: menda', r.status); return res.status(502).json({ ok: false }); }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('contact:', e);
    return res.status(502).json({ ok: false });
  }
};
