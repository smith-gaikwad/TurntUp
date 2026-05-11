const db = require('../db/db');
const { createBooking, cancelBooking } = require('../services/bookingService');

async function create(req, res, next) {
  try {
    const { concert_id, tier_id, quantity, payment_method } = req.body;
    const booking = await createBooking({
      customerId: req.user.id, concertId: concert_id, tierId: tier_id,
      quantity: parseInt(quantity), paymentMethod: payment_method
    });
    res.status(201).json({ success: true, data: { booking }, message: 'Booking confirmed!' });
  } catch (err) { next(err); }
}

async function getMyBookings(req, res, next) {
  try {
    const [bookings] = await db.query(
      `SELECT b.*, c.artist_name, c.tour_name, c.venue, c.city, c.concert_date, c.concert_time, c.genre, c.accent_color, c.status as concert_status,
        t.tier_name, t.description as tier_description, t.perks
      FROM bookings b JOIN concerts c ON b.concert_id = c.concert_id JOIN ticket_tiers t ON b.tier_id = t.tier_id
      WHERE b.customer_id = ? ORDER BY b.booked_at DESC`, [req.user.id]
    );
    const result = bookings.map(b => ({
      booking_id: b.booking_id, booking_ref: b.booking_ref, quantity: b.quantity,
      price_per_ticket: b.price_per_ticket, convenience_fee: b.convenience_fee,
      total_amount: b.total_amount, payment_status: b.payment_status,
      payment_method: b.payment_method, booking_status: b.booking_status,
      booked_at: b.booked_at, cancelled_at: b.cancelled_at,
      concert: { concert_id: b.concert_id, artist_name: b.artist_name, tour_name: b.tour_name,
        venue: b.venue, city: b.city, concert_date: b.concert_date, concert_time: b.concert_time,
        genre: b.genre, accent_color: b.accent_color, status: b.concert_status },
      tier: { tier_id: b.tier_id, tier_name: b.tier_name, description: b.tier_description, perks: b.perks },
      qr_data: `TURNTUP:${b.booking_ref}:${b.concert_id}:${b.tier_id}:${b.quantity}`
    }));
    res.json({ success: true, data: { bookings: result }, message: 'Bookings fetched' });
  } catch (err) { next(err); }
}

async function getBookingByRef(req, res, next) {
  try {
    const { booking_ref } = req.params;
    let query = `SELECT b.*, c.artist_name, c.tour_name, c.venue, c.city, c.concert_date, c.concert_time, c.genre, c.accent_color, c.status as concert_status,
      t.tier_name, t.description as tier_description, t.perks, cu.name as customer_name, cu.email as customer_email, cu.phone as customer_phone
      FROM bookings b JOIN concerts c ON b.concert_id = c.concert_id JOIN ticket_tiers t ON b.tier_id = t.tier_id
      JOIN customers cu ON b.customer_id = cu.customer_id WHERE b.booking_ref = ?`;
    const params = [booking_ref];
    if (req.user.userType !== 'admin') { query += ' AND b.customer_id = ?'; params.push(req.user.id); }
    const [bookings] = await db.query(query, params);
    if (bookings.length === 0) return res.status(404).json({ success: false, message: 'Booking not found', errors: [] });
    const b = bookings[0];
    res.json({ success: true, data: { booking: {
      booking_id: b.booking_id, booking_ref: b.booking_ref, quantity: b.quantity,
      price_per_ticket: b.price_per_ticket, convenience_fee: b.convenience_fee,
      total_amount: b.total_amount, payment_status: b.payment_status,
      payment_method: b.payment_method, booking_status: b.booking_status,
      booked_at: b.booked_at, cancelled_at: b.cancelled_at,
      concert: { concert_id: b.concert_id, artist_name: b.artist_name, tour_name: b.tour_name,
        venue: b.venue, city: b.city, concert_date: b.concert_date, concert_time: b.concert_time,
        genre: b.genre, accent_color: b.accent_color, status: b.concert_status },
      tier: { tier_id: b.tier_id, tier_name: b.tier_name, description: b.tier_description, perks: b.perks },
      customer: { name: b.customer_name, email: b.customer_email, phone: b.customer_phone },
      qr_data: `TURNTUP:${b.booking_ref}:${b.concert_id}:${b.tier_id}:${b.quantity}`
    }}, message: 'Booking fetched' });
  } catch (err) { next(err); }
}

async function cancel(req, res, next) {
  try {
    const result = await cancelBooking(req.params.booking_ref, req.user.id);
    res.json({ success: true, data: result, message: 'Booking cancelled and refund initiated' });
  } catch (err) { next(err); }
}

module.exports = { create, getMyBookings, getBookingByRef, cancel };
