// GET /api/contacts  (clave admin) -> lista de numeros. ?format=csv descarga CSV
const { redis, checkAdmin } = require('./_redis');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!checkAdmin(req)) return res.status(401).json({ error: 'Clave incorrecta' });
  try {
    const flat = (await redis(['HGETALL', 'contacts'])) || [];
    const rows = [];
    for (let i = 0; i < flat.length; i += 2) {
      let d = {};
      try { d = JSON.parse(flat[i + 1]); } catch (_) {}
      rows.push({ phone: flat[i], name: d.name || '', date: d.date || '' });
    }
    rows.sort((a, b) => (b.date > a.date ? 1 : -1));
    if (req.query && req.query.format === 'csv') {
      const esc = (s) => `"${String(s).replace(/"/g, '""')}"`;
      const csv = 'nombre,whatsapp,fecha\n' + rows.map((r) => [esc(r.name), r.phone, r.date].join(',')).join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="contactos-whatsapp.csv"');
      return res.status(200).send('\ufeff' + csv);
    }
    res.status(200).json({ count: rows.length, rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
