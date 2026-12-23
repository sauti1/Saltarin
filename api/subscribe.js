// POST /api/subscribe  { name, phone, consent }  -> guarda el WhatsApp para promociones
const { redis } = require('./_redis');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metodo no permitido' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    if (body.website) return res.status(200).json({ ok: true }); // trampa anti-bots
    if (!body.consent) return res.status(400).json({ error: 'Debes aceptar recibir mensajes' });

    let digits = String(body.phone || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('57')) digits = digits.slice(2);
    if (!/^3\d{9}$/.test(digits)) {
      return res.status(400).json({ error: 'Escribe un celular colombiano de 10 digitos (ej: 3001234567)' });
    }
    const phone = '57' + digits;
    const name = String(body.name || '').trim().slice(0, 40);
    const exists = await redis(['HEXISTS', 'contacts', phone]);
    if (!exists) {
      await redis(['HSET', 'contacts', phone, JSON.stringify({ name, date: new Date().toISOString() })]);
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'No pudimos guardar tu numero, intenta de nuevo' });
  }
};
