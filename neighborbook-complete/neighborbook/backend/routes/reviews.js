const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/reviewsController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/service/:serviceId', ctrl.getServiceReviews);
router.get('/my', protect, ctrl.getMyReviews);

router.post('/', protect, [
  body('booking_id').notEmpty().withMessage('Booking ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim(),
], validate, ctrl.createReview);

router.put('/:id', protect, [
  body('rating').optional().isInt({ min: 1, max: 5 }),
], validate, ctrl.updateReview);

router.delete('/:id', protect, ctrl.deleteReview);

module.exports = router;
