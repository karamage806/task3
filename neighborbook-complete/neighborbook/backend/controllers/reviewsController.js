const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');

// POST /api/reviews
exports.createReview = async (req, res) => {
  try {
    const { booking_id, rating, comment } = req.body;

    const [booking] = await pool.query(
      'SELECT * FROM bookings WHERE id = ? AND client_id = ?',
      [booking_id, req.user.id]
    );
    if (!booking.length) return res.status(404).json({ message: 'Booking not found or not yours' });
    if (booking[0].status !== 'completed')
      return res.status(400).json({ message: 'You can only review completed bookings' });

    const [existing] = await pool.query('SELECT id FROM reviews WHERE booking_id = ?', [booking_id]);
    if (existing.length) return res.status(409).json({ message: 'You have already reviewed this booking' });

    const id = uuidv4();
    await pool.query(
      'INSERT INTO reviews (id, booking_id, service_id, reviewer_id, rating, comment) VALUES (?, ?, ?, ?, ?, ?)',
      [id, booking_id, booking[0].service_id, req.user.id, rating, comment || null]
    );

    const [review] = await pool.query(
      `SELECT r.*, u.name AS reviewer_name, u.avatar AS reviewer_avatar, s.title AS service_title
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       JOIN services s ON r.service_id = s.id
       WHERE r.id = ?`,
      [id]
    );
    res.status(201).json(review[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/reviews/service/:serviceId  — public
exports.getServiceReviews = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, u.name AS reviewer_name, u.avatar AS reviewer_avatar
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       WHERE r.service_id = ?
       ORDER BY r.created_at DESC`,
      [req.params.serviceId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/reviews/my  — reviews left by current user
exports.getMyReviews = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, s.title AS service_title, u.name AS provider_name
       FROM reviews r
       JOIN services s ON r.service_id = s.id
       JOIN users u ON s.provider_id = u.id
       WHERE r.reviewer_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/reviews/:id  — reviewer only
exports.updateReview = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM reviews WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Review not found' });
    if (rows[0].reviewer_id !== req.user.id) return res.status(403).json({ message: 'Not authorised' });

    const { rating, comment } = req.body;
    const fields = [];
    const values = [];
    if (rating) { fields.push('rating = ?'); values.push(rating); }
    if (comment !== undefined) { fields.push('comment = ?'); values.push(comment); }
    if (!fields.length) return res.status(400).json({ message: 'Nothing to update' });

    values.push(req.params.id);
    await pool.query(`UPDATE reviews SET ${fields.join(', ')} WHERE id = ?`, values);

    const [updated] = await pool.query('SELECT * FROM reviews WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/reviews/:id  — reviewer or admin
exports.deleteReview = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT reviewer_id FROM reviews WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Review not found' });
    if (rows[0].reviewer_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorised' });

    await pool.query('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
