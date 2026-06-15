const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');

// GET /api/services  — public, with search & filter
exports.getServices = async (req, res) => {
  try {
    const { search, category, min_price, max_price, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;
    const conditions = ['s.is_active = 1'];
    const values = [];

    if (search) {
      conditions.push('(s.title LIKE ? OR s.description LIKE ?)');
      values.push(`%${search}%`, `%${search}%`);
    }
    if (category) { conditions.push('s.category = ?'); values.push(category); }
    if (min_price) { conditions.push('s.price >= ?'); values.push(min_price); }
    if (max_price) { conditions.push('s.price <= ?'); values.push(max_price); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT s.*, u.name AS provider_name, u.avatar AS provider_avatar, u.location AS provider_location,
              COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(r.id) AS review_count
       FROM services s
       JOIN users u ON s.provider_id = u.id
       LEFT JOIN reviews r ON r.service_id = s.id
       ${where}
       GROUP BY s.id
       ORDER BY s.created_at DESC
       LIMIT ? OFFSET ?`,
      [...values, parseInt(limit), parseInt(offset)]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM services s ${where}`, values
    );

    res.json({ data: rows, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/services/:id
exports.getService = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, u.name AS provider_name, u.avatar AS provider_avatar, u.bio AS provider_bio,
              u.location AS provider_location,
              COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(r.id) AS review_count
       FROM services s
       JOIN users u ON s.provider_id = u.id
       LEFT JOIN reviews r ON r.service_id = s.id
       WHERE s.id = ?
       GROUP BY s.id`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Service not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/services  — provider only
exports.createService = async (req, res) => {
  try {
    const { title, description, category, price, duration_minutes } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;
    const id = uuidv4();

    await pool.query(
      'INSERT INTO services (id, provider_id, title, description, category, price, duration_minutes, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, req.user.id, title, description, category, price, duration_minutes || 60, image]
    );

    const [rows] = await pool.query('SELECT * FROM services WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/services/:id  — owner only
exports.updateService = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM services WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Service not found' });
    if (rows[0].provider_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorised' });

    const { title, description, category, price, duration_minutes, is_active } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : undefined;

    const fields = [];
    const values = [];
    if (title) { fields.push('title = ?'); values.push(title); }
    if (description) { fields.push('description = ?'); values.push(description); }
    if (category) { fields.push('category = ?'); values.push(category); }
    if (price) { fields.push('price = ?'); values.push(price); }
    if (duration_minutes) { fields.push('duration_minutes = ?'); values.push(duration_minutes); }
    if (is_active !== undefined) { fields.push('is_active = ?'); values.push(is_active); }
    if (image) { fields.push('image = ?'); values.push(image); }

    if (!fields.length) return res.status(400).json({ message: 'Nothing to update' });

    values.push(req.params.id);
    await pool.query(`UPDATE services SET ${fields.join(', ')} WHERE id = ?`, values);

    const [updated] = await pool.query('SELECT * FROM services WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/services/:id  — owner or admin
exports.deleteService = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT provider_id FROM services WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Service not found' });
    if (rows[0].provider_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorised' });

    await pool.query('DELETE FROM services WHERE id = ?', [req.params.id]);
    res.json({ message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/services/my — provider's own listings
exports.getMyServices = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(r.id) AS review_count
       FROM services s
       LEFT JOIN reviews r ON r.service_id = s.id
       WHERE s.provider_id = ?
       GROUP BY s.id
       ORDER BY s.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
