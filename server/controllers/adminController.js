const db = require('../db/db');

async function getStats(req, res, next) {
  try {
    const [[{ total_concerts }]] = await db.query('SELECT COUNT(*) as total_concerts FROM concerts');
    const [[{ active_concerts }]] = await db.query("SELECT COUNT(*) as active_concerts FROM concerts WHERE status IN ('upcoming','ongoing')");
    const [[{ completed_concerts }]] = await db.query("SELECT COUNT(*) as completed_concerts FROM concerts WHERE status = 'completed'");
    const [[{ total_bookings }]] = await db.query('SELECT COUNT(*) as total_bookings FROM bookings');
    const [[{ confirmed_bookings }]] = await db.query("SELECT COUNT(*) as confirmed_bookings FROM bookings WHERE booking_status = 'confirmed'");
    const [[{ cancelled_bookings }]] = await db.query("SELECT COUNT(*) as cancelled_bookings FROM bookings WHERE booking_status = 'cancelled'");
    const [[{ total_revenue }]] = await db.query("SELECT COALESCE(SUM(total_amount),0) as total_revenue FROM bookings WHERE payment_status = 'paid'");
    const [[{ revenue_this_month }]] = await db.query("SELECT COALESCE(SUM(total_amount),0) as revenue_this_month FROM bookings WHERE payment_status = 'paid' AND MONTH(booked_at) = MONTH(NOW()) AND YEAR(booked_at) = YEAR(NOW())");
    const [[{ bookings_this_month }]] = await db.query("SELECT COUNT(*) as bookings_this_month FROM bookings WHERE MONTH(booked_at) = MONTH(NOW()) AND YEAR(booked_at) = YEAR(NOW())");
    const [[{ total_customers }]] = await db.query("SELECT COUNT(*) as total_customers FROM customers WHERE is_active = TRUE");

    const [topConcertRows] = await db.query(
      `SELECT c.artist_name, c.tour_name, COUNT(b.booking_id) as booking_count
       FROM concerts c LEFT JOIN bookings b ON c.concert_id = b.concert_id AND b.booking_status = 'confirmed'
       GROUP BY c.concert_id ORDER BY booking_count DESC LIMIT 1`
    );

    const [revenueByConcert] = await db.query(
      `SELECT c.artist_name as concert_name, COUNT(b.booking_id) as bookings, COALESCE(SUM(b.total_amount),0) as revenue
       FROM concerts c LEFT JOIN bookings b ON c.concert_id = b.concert_id AND b.payment_status = 'paid'
       GROUP BY c.concert_id ORDER BY revenue DESC LIMIT 5`
    );

    res.json({ success: true, data: {
      total_concerts, active_concerts, completed_concerts, total_bookings,
      confirmed_bookings, cancelled_bookings, total_revenue: parseFloat(total_revenue),
      revenue_this_month: parseFloat(revenue_this_month), bookings_this_month,
      total_customers, top_concert: topConcertRows[0] || null, revenue_by_concert: revenueByConcert
    }});
  } catch (err) { next(err); }
}

async function getAdminConcerts(req, res, next) {
  try {
    const [concerts] = await db.query(
      `SELECT c.*, COUNT(b.booking_id) as booking_count,
        COALESCE(SUM(CASE WHEN b.payment_status='paid' THEN b.total_amount ELSE 0 END),0) as revenue,
        (SELECT SUM(tt.total_seats) FROM ticket_tiers tt WHERE tt.concert_id = c.concert_id) as total_capacity,
        (SELECT SUM(tt.seats_sold) FROM ticket_tiers tt WHERE tt.concert_id = c.concert_id) as total_sold
      FROM concerts c LEFT JOIN bookings b ON c.concert_id = b.concert_id
      GROUP BY c.concert_id ORDER BY c.concert_date DESC`
    );
    res.json({ success: true, data: { concerts } });
  } catch (err) { next(err); }
}

async function createConcert(req, res, next) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const { artist_name, tour_name, venue, city, state, concert_date, concert_time, genre, description, accent_color, tiers } = req.body;
    const [result] = await conn.query(
      `INSERT INTO concerts (artist_name, tour_name, venue, city, state, concert_date, concert_time, genre, description, accent_color, created_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [artist_name, tour_name || null, venue, city, state || 'Maharashtra', concert_date, concert_time, genre || null, description || null, accent_color || '#F5E642', req.user.id]
    );
    const concertId = result.insertId;
    if (tiers && tiers.length > 0) {
      for (const tier of tiers) {
        await conn.query(
          `INSERT INTO ticket_tiers (concert_id, tier_name, price, total_seats, description, perks) VALUES (?,?,?,?,?,?)`,
          [concertId, tier.name, tier.price, tier.total_seats, tier.description || null, tier.perks ? JSON.stringify(tier.perks) : null]
        );
      }
    }
    await conn.commit();
    const [concert] = await db.query('SELECT * FROM concerts WHERE concert_id = ?', [concertId]);
    const [tierRows] = await db.query('SELECT * FROM ticket_tiers WHERE concert_id = ?', [concertId]);
    res.status(201).json({ success: true, data: { concert: { ...concert[0], tiers: tierRows } }, message: 'Concert created' });
  } catch (err) { await conn.rollback(); next(err); }
  finally { conn.release(); }
}

async function updateConcert(req, res, next) {
  try {
    const { id } = req.params;
    const { artist_name, tour_name, venue, city, concert_date, concert_time, genre, description, accent_color } = req.body;
    await db.query(
      `UPDATE concerts SET artist_name=COALESCE(?,artist_name), tour_name=COALESCE(?,tour_name), venue=COALESCE(?,venue),
       city=COALESCE(?,city), concert_date=COALESCE(?,concert_date), concert_time=COALESCE(?,concert_time),
       genre=COALESCE(?,genre), description=COALESCE(?,description), accent_color=COALESCE(?,accent_color)
       WHERE concert_id=?`,
      [artist_name, tour_name, venue, city, concert_date, concert_time, genre, description, accent_color, id]
    );
    const [concert] = await db.query('SELECT * FROM concerts WHERE concert_id = ?', [id]);
    res.json({ success: true, data: { concert: concert[0] }, message: 'Concert updated' });
  } catch (err) { next(err); }
}

async function updateConcertStatus(req, res, next) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const { id } = req.params;
    const { status } = req.body;
    await conn.query('UPDATE concerts SET status = ? WHERE concert_id = ?', [status, id]);
    if (status === 'cancelled') {
      const [bookings] = await conn.query(
        "SELECT booking_id, tier_id, quantity, total_amount FROM bookings WHERE concert_id = ? AND booking_status = 'confirmed'", [id]
      );
      for (const b of bookings) {
        await conn.query("UPDATE bookings SET booking_status='cancelled', payment_status='refunded', cancelled_at=NOW() WHERE booking_id=?", [b.booking_id]);
        await conn.query('UPDATE ticket_tiers SET seats_sold = GREATEST(seats_sold - ?, 0) WHERE tier_id = ?', [b.quantity, b.tier_id]);
        await conn.query("INSERT INTO transactions (booking_id, amount, type, status, gateway_ref) VALUES (?,?,'refund','success',?)",
          [b.booking_id, b.total_amount, 'REF_CANCEL_' + Date.now()]);
      }
    }
    await conn.commit();
    res.json({ success: true, message: `Concert status updated to ${status}` });
  } catch (err) { await conn.rollback(); next(err); }
  finally { conn.release(); }
}

async function getAdminBookings(req, res, next) {
  try {
    const { concert_id, status, page = 1, limit = 20, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let query = `SELECT b.*, c.artist_name, c.tour_name, cu.name as customer_name, cu.email as customer_email,
      t.tier_name FROM bookings b JOIN concerts c ON b.concert_id = c.concert_id
      JOIN customers cu ON b.customer_id = cu.customer_id JOIN ticket_tiers t ON b.tier_id = t.tier_id WHERE 1=1`;
    const params = [];
    if (concert_id) { query += ' AND b.concert_id = ?'; params.push(concert_id); }
    if (status) { query += ' AND b.booking_status = ?'; params.push(status); }
    if (search) { query += ' AND (b.booking_ref LIKE ? OR cu.email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    const countQuery = query.replace(/SELECT b\.\*.*?FROM/, 'SELECT COUNT(*) as total FROM');
    const [[{ total }]] = await db.query(countQuery, params);
    query += ' ORDER BY b.booked_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    const [bookings] = await db.query(query, params);
    res.json({ success: true, data: { bookings, total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) }});
  } catch (err) { next(err); }
}

async function getCustomers(req, res, next) {
  try {
    const [customers] = await db.query(
      `SELECT cu.customer_id, cu.name, cu.email, cu.phone, cu.created_at,
        COUNT(b.booking_id) as total_bookings,
        COALESCE(SUM(CASE WHEN b.payment_status='paid' THEN b.total_amount ELSE 0 END),0) as total_spent
      FROM customers cu LEFT JOIN bookings b ON cu.customer_id = b.customer_id
      WHERE cu.is_active = TRUE GROUP BY cu.customer_id ORDER BY cu.created_at DESC`
    );
    res.json({ success: true, data: { customers } });
  } catch (err) { next(err); }
}

module.exports = { getStats, getAdminConcerts, createConcert, updateConcert, updateConcertStatus, getAdminBookings, getCustomers };
