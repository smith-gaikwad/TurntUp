const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { verifyJWT } = require('../middleware/authMiddleware');
const { register, login, refresh, logout, getMe } = require('../controllers/authController');

const router = express.Router();

router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain a number'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required')
], validate, register);

router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  body('role').optional().isIn(['customer', 'admin']).withMessage('Role must be customer or admin')
], validate, login);

router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', verifyJWT, getMe);

module.exports = router;
