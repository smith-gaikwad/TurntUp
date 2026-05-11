const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { verifyJWT } = require('../middleware/authMiddleware');
const { create, getMyBookings, getBookingByRef, cancel } = require('../controllers/bookingController');

const router = express.Router();

router.post('/', verifyJWT, [
  body('concert_id').isInt({ min: 1 }).withMessage('Valid concert ID required'),
  body('tier_id').isInt({ min: 1 }).withMessage('Valid tier ID required'),
  body('quantity').isInt({ min: 1, max: 10 }).withMessage('Quantity must be between 1 and 10')
], validate, create);

router.get('/mine', verifyJWT, getMyBookings);
router.get('/:booking_ref', verifyJWT, getBookingByRef);
router.post('/:booking_ref/cancel', verifyJWT, cancel);

module.exports = router;
