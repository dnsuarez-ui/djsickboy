// Booking y lista de mails: manda un email por Resend. Misma base que api/contact.js del sitio de Menda.
// Variables en Vercel (las mismas que usa Menda): RESEND_API_KEY y CONTACT_TO (la casilla que recibe).
// El remitente compartido de Resend solo entrega al mail de la propia cuenta de Resend. Para usar otra casilla
// o remitente hay que verificar el dominio en Resend y completar CONTACT_FROM.
// Spam: un campo oculto y un tiempo minimo de llenado. A los bots se les responde "ok" para no darles pistas.

const TO = process.env.CONTACT_TO;
const FROM = process.env.CONTACT_FROM || 'SickBoy web <onboarding@resend.dev>';
const MIN_MS = 3000;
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

  const booking = b.kind === 'booking', name = linea(b.name, 200), email = str(b.email, 320), message = str(b.message, 5000), fecha = linea(b.date, 200);
  if ((name.match(/\p{L}/gu) || []).length < 2 || !MAILOK.test(email) || (booking && (message.length < 10 || (fecha && !fechaOk(fecha))))) return res.status(400).json({ ok: false });

  const key = process.env.RESEND_API_KEY;
  if (!key || !TO) { console.error('contact: falta RESEND_API_KEY o CONTACT_TO'); return res.status(500).json({ ok: false }); }

  const text = booking
    ? `Fecha: ${fecha ? fecha.split('-').reverse().join('/') : '(sin definir)'}\nLugar: ${linea(b.place, 200) || '(sin definir)'}\n\n${message}\n\n${name} <${email}>`
    : `Se sumó a la lista de mails:\n\n${name} <${email}>`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: `${booking ? 'SickBoy, booking' : 'SickBoy, lista'}: ${name}`, text }),
    });
    if (!r.ok) { console.error('contact: resend', r.status, await r.text()); return res.status(502).json({ ok: false }); }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('contact:', e);
    return res.status(502).json({ ok: false });
  }
};
