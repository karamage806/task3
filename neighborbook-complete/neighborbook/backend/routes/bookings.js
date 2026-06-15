const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/bookingsController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(protect);

router.get('/stats', ctrl.getStats);
router.get('/', ctrl.getMyBookings);
router.get('/:id', ctrl.getBooking);

router.post('/', [
  body('service_id').notEmpty().withMessage('Service ID is required'),
  body('scheduled_at').isISO8601().withMessage('Valid date/time required'),
], validate, ctrl.createBooking);

router.patch('/:id/status', [
  body('status').isIn(['confirmed', 'completed', 'cancelled']).withMessage('Invalid status'),
], validate, ctrl.updateStatus);

router.delete('/:id', ctrl.deleteBooking);

module.exports = router;
