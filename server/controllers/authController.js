const bcrypt = require('bcrypt');
const crypto = require('crypto');
const db = require('../db/db');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwtUtils');

const SALT_ROUNDS = 12;
const REFRESH_TOKEN_DAYS = 7;

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;

    // Check if email exists
    const [existing] = await db.query('SELECT customer_id FROM customers WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
        errors: [{ field: 'email', message: 'This email is already in use' }]
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const [result] = await db.query(
      'INSERT INTO customers (name, email, password_hash, phone) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, phone || null]
    );

    const customerId = result.insertId;
    const payload = { id: customerId, email, name, userType: 'customer' };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Store refresh token hash
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
    await db.query(
      'INSERT INTO refresh_tokens (user_id, user_type, token_hash, expires_at) VALUES (?, ?, ?, ?)',
      [customerId, 'customer', tokenHash, expiresAt]
    );

    // Set refresh token cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
      path: '/'
    });

    res.status(201).json({
      success: true,
      data: {
        customer: { id: customerId, name, email },
        accessToken
      },
      message: 'Registration successful'
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, password, role = 'customer' } = req.body;

    let user, userType, idField;

    if (role === 'admin') {
      const [rows] = await db.query('SELECT * FROM admins WHERE email = ?', [email]);
      if (rows.length === 0) {
        return res.status(401).json({ success: false, message: 'Invalid credentials', errors: [] });
      }
      user = rows[0];
      userType = 'admin';
      idField = 'admin_id';
    } else {
      const [rows] = await db.query('SELECT * FROM customers WHERE email = ? AND is_active = TRUE', [email]);
      if (rows.length === 0) {
        return res.status(401).json({ success: false, message: 'Invalid credentials', errors: [] });
      }
      user = rows[0];
      userType = 'customer';
      idField = 'customer_id';
    }

    const passwordValid = await bcrypt.compare(password, user.password_hash);
    if (!passwordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials', errors: [] });
    }

    const payload = {
      id: user[idField],
      email: user.email,
      name: user.name,
      userType,
      ...(userType === 'admin' && { role: user.role })
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Store refresh token
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
    await db.query(
      'INSERT INTO refresh_tokens (user_id, user_type, token_hash, expires_at) VALUES (?, ?, ?, ?)',
      [user[idField], userType, tokenHash, expiresAt]
    );

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
      path: '/'
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user[idField],
          name: user.name,
          email: user.email,
          ...(userType === 'admin' ? { role: user.role } : { phone: user.phone }),
          userType
        },
        accessToken
      },
      message: 'Login successful'
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/refresh
 */
async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'No refresh token', errors: [] });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch (e) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token', errors: [] });
    }

    // Verify token exists in DB
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const [tokens] = await db.query(
      'SELECT * FROM refresh_tokens WHERE token_hash = ? AND user_id = ? AND user_type = ? AND expires_at > NOW()',
      [tokenHash, decoded.id, decoded.userType]
    );

    if (tokens.length === 0) {
      return res.status(401).json({ success: false, message: 'Refresh token revoked or expired', errors: [] });
    }

    // Delete old token
    await db.query('DELETE FROM refresh_tokens WHERE token_hash = ?', [tokenHash]);

    // Issue new tokens
    const payload = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      userType: decoded.userType,
      ...(decoded.role && { role: decoded.role })
    };

    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);

    const newTokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
    await db.query(
      'INSERT INTO refresh_tokens (user_id, user_type, token_hash, expires_at) VALUES (?, ?, ?, ?)',
      [decoded.id, decoded.userType, newTokenHash, expiresAt]
    );

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
      path: '/'
    });

    res.json({
      success: true,
      data: { accessToken: newAccessToken },
      message: 'Token refreshed'
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      await db.query('DELETE FROM refresh_tokens WHERE token_hash = ?', [tokenHash]);
    }

    res.clearCookie('refreshToken', { path: '/' });
    res.json({ success: true, data: null, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 */
async function getMe(req, res, next) {
  try {
    const { id, userType } = req.user;

    if (userType === 'admin') {
      const [rows] = await db.query(
        'SELECT admin_id as id, name, email, role, created_at FROM admins WHERE admin_id = ?',
        [id]
      );
      if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
      return res.json({ success: true, data: { user: { ...rows[0], userType: 'admin' } } });
    }

    const [rows] = await db.query(
      'SELECT customer_id as id, name, email, phone, created_at FROM customers WHERE customer_id = ? AND is_active = TRUE',
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: { user: { ...rows[0], userType: 'customer' } } });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, logout, getMe };
