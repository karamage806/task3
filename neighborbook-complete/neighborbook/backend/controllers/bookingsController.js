const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');

// POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const { service_id, scheduled_at, notes } = req.body;

    const [service] = await pool.query('SELECT * FROM services WHERE id = ? AND is_active = 1', [service_id]);
    if (!service.length) return res.status(404).json({ message: 'Service not found or inactive' });
    if (service[0].provider_id === req.user.id)
      return res.status(400).json({ message: 'You cannot book your own service' });

    // Check for slot conflict
    const [conflict] = await pool.query(
      `SELECT id FROM bookings
       WHERE service_id = ? AND scheduled_at = ? AND status NOT IN ('cancelled')`,
      [service_id, scheduled_at]
    );
    if (conflict.length) return res.status(409).json({ message: 'That time slot is already booked' });

    const id = uuidv4();
    await pool.query(
      'INSERT INTO bookings (id, service_id, client_id, provider_id, scheduled_at, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [id, service_id, req.user.id, service[0].provider_id, scheduled_at, notes || null]
    );

    const [booking] = await pool.query(
      `SELECT b.*, s.title AS service_title, s.price, s.duration_minutes,
              u.name AS provider_name, c.name AS client_name
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN users u ON b.provider_id = u.id
       JOIN users c ON b.client_id = c.id
       WHERE b.id = ?`,
      [id]
    );
    res.status(201).json(booking[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/bookings  — own bookings (client or provider)
exports.getMyBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const conditions = ['(b.client_id = ? OR b.provider_id = ?)'];
    const values = [req.user.id, req.user.id];

    if (status) { conditions.push('b.status = ?'); values.push(status); }

    const [rows] = await pool.query(
      `SELECT b.*, s.title AS service_title, s.price, s.duration_minutes, s.category,
              u.name AS provider_name, u.avatar AS provider_avatar,
              c.name AS client_name, c.avatar AS client_avatar
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN users u ON b.provider_id = u.id
       JOIN users c ON b.client_id = c.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY b.scheduled_at DESC
       LIMIT ? OFFSET ?`,
      [...values, parseInt(limit), parseInt(offset)]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/bookings/:id
exports.getBooking = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.*, s.title AS service_title, s.price, s.duration_minutes,
              u.name AS provider_name, c.name AS client_name
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN users u ON b.provider_id = u.id
       JOIN users c ON b.client_id = c.id
       WHERE b.id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Booking not found' });
    const b = rows[0];
    if (b.client_id !== req.user.id && b.provider_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorised' });
    res.json(b);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /api/bookings/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['confirmed', 'completed', 'cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Booking not found' });
    const b = rows[0];

    // Only provider can confirm/complete; either party can cancel
    if (status === 'cancelled') {
      if (b.client_id !== req.user.id && b.provider_id !== req.user.id)
        return res.status(403).json({ message: 'Not authorised' });
    } else {
      if (b.provider_id !== req.user.id)
        return res.status(403).json({ message: 'Only the provider can update this status' });
    }

    await pool.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: `Booking ${status}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/bookings/:id  — client cancel (pending only)
exports.deleteBooking = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Booking not found' });
    const b = rows[0];
    if (b.client_id !== req.user.id) return res.status(403).json({ message: 'Not authorised' });
    if (b.status !== 'pending') return res.status(400).json({ message: 'Only pending bookings can be deleted' });

    await pool.query('DELETE FROM bookings WHERE id = ?', [req.params.id]);
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/bookings/stats  — dashboard stats for current user
exports.getStats = async (req, res) => {
  try {
    const id = req.user.id;
    const [[totals]] = await pool.query(
      `SELECT
         SUM(status = 'pending') AS pending,
         SUM(status = 'confirmed') AS confirmed,
         SUM(status = 'completed') AS completed,
         SUM(status = 'cancelled') AS cancelled,
         COUNT(*) AS total
       FROM bookings
       WHERE client_id = ? OR provider_id = ?`,
      [id, id]
    );

    const [monthly] = await pool.query(
      `SELECT DATE_FORMAT(scheduled_at, '%Y-%m') AS month, COUNT(*) AS count
       FROM bookings
       WHERE (client_id = ? OR provider_id = ?) AND scheduled_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY month
       ORDER BY month ASC`,
      [id, id]
    );

    res.json({ totals, monthly });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
