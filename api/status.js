// GET  /api/status  -> estado publico (abierto / cerrado)
// POST /api/status  -> cambia el estado (requiere clave de administrador)
const { redis, checkAdmin } = require('./_redis');

const DEFAULT = { state: 'open', message: '' };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const raw = await redis(['GET', 'status']);
      return res.status(200).json(raw ? JSON.parse(raw) : DEFAULT);
    }
    if (req.method === 'POST') {
      if (!checkAdmin(req)) return res.status(401).json({ error: 'Clave incorrecta' });
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const state = body.state === 'closed' ? 'closed' : 'open';
      const message = String(body.message || '').slice(0, 140);
      const value = { state, message, updated: Date.now() };
      await redis(['SET', 'status', JSON.stringify(value)]);
      return res.status(200).json(value);
    }
    res.status(405).json({ error: 'Metodo no permitido' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
