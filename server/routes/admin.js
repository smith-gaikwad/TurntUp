const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { verifyJWT } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');
const ctrl = require('../controllers/adminController');

const router = express.Router();

// All admin routes require auth + admin role
router.use(verifyJWT, requireAdmin);

router.get('/stats', ctrl.getStats);
router.get('/concerts', ctrl.getAdminConcerts);

router.post('/concerts', [
  body('artist_name').trim().notEmpty().withMessage('Artist name is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('concert_date').isDate().withMessage('Valid date required'),
  body('concert_time').notEmpty().withMessage('Time is required'),
  body('tiers').isArray({ min: 1 }).withMessage('At least one tier is required')
], validate, ctrl.createConcert);

router.put('/concerts/:id', ctrl.updateConcert);

router.put('/concerts/:id/status', [
  body('status').isIn(['upcoming', 'cancelled', 'completed']).withMessage('Invalid status')
], validate, ctrl.updateConcertStatus);

router.get('/bookings', ctrl.getAdminBookings);
router.get('/customers', ctrl.getCustomers);

module.exports = router;
