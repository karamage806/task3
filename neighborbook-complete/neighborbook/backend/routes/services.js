const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/servicesController');
const { protect, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

router.get('/', ctrl.getServices);
router.get('/my', protect, requireRole('provider', 'admin'), ctrl.getMyServices);
router.get('/:id', ctrl.getService);

router.post('/', protect, requireRole('provider', 'admin'), upload.single('image'), [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('duration_minutes').optional().isInt({ min: 15 }).withMessage('Duration must be at least 15 minutes'),
], validate, ctrl.createService);

router.put('/:id', protect, upload.single('image'), ctrl.updateService);
router.delete('/:id', protect, ctrl.deleteService);

module.exports = router;
