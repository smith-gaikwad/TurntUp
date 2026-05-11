const db = require('../db/db');
const generateBookingRef = require('../utils/generateBookingRef');
const { sendBookingConfirmation } = require('./emailService');

/**
 * Create a booking with race-condition-safe DB transaction.
 * Uses SELECT ... FOR UPDATE on the tier row.
 */
async function createBooking({ customerId, concertId, tierId, quantity, paymentMethod = 'card' }) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // 1. Lock the tier row and check availability
    const [tiers] = await conn.query(
      'SELECT t.*, c.artist_name, c.tour_name, c.venue, c.city, c.concert_date, c.concert_time, c.accent_color, c.status as concert_status FROM ticket_tiers t JOIN concerts c ON t.concert_id = c.concert_id WHERE t.tier_id = ? FOR UPDATE',
      [tierId]
    );

    if (tiers.length === 0) {
      throw Object.assign(new Error('Ticket tier not found'), { statusCode: 404 });
    }

    const tier = tiers[0];

    if (tier.concert_status !== 'upcoming' && tier.concert_status !== 'ongoing') {
      throw Object.assign(new Error('Concert is not available for booking'), { statusCode: 400 });
    }

    if (tier.concert_id !== concertId) {
      throw Object.assign(new Error('Tier does not belong to this concert'), { statusCode: 400 });
    }

    const seatsAvailable = tier.total_seats - tier.seats_sold;
    if (seatsAvailable < quantity) {
      throw Object.assign(new Error(`Not enough seats available. Only ${seatsAvailable} left.`), { statusCode: 409 });
    }

    // 2. Calculate pricing
    const pricePerTicket = parseFloat(tier.price);
    const subtotal = pricePerTicket * quantity;
    const convenienceFee = Math.round(subtotal * 0.05 * 100) / 100;
    const totalAmount = subtotal + convenienceFee;

    // 3. Create booking with temporary ref
    const [bookingResult] = await conn.query(
      `INSERT INTO bookings (booking_ref, customer_id, concert_id, tier_id, quantity, price_per_ticket, convenience_fee, total_amount, payment_status, payment_method, booking_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'paid', ?, 'confirmed')`,
      ['TEMP', customerId, concertId, tierId, quantity, pricePerTicket, convenienceFee, totalAmount, paymentMethod]
    );

    const bookingId = bookingResult.insertId;
    const bookingRef = generateBookingRef(bookingId);

    // 4. Update with actual booking ref
    await conn.query('UPDATE bookings SET booking_ref = ? WHERE booking_id = ?', [bookingRef, bookingId]);

    // 5. Increment seats_sold
    await conn.query(
      'UPDATE ticket_tiers SET seats_sold = seats_sold + ? WHERE tier_id = ?',
      [quantity, tierId]
    );

    // 6. Create transaction record
    const gatewayRef = 'PAY_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);
    await conn.query(
      `INSERT INTO transactions (booking_id, amount, type, status, gateway_ref)
       VALUES (?, ?, 'payment', 'success', ?)`,
      [bookingId, totalAmount, gatewayRef]
    );

    await conn.commit();

    // Get customer info for email
    const [customers] = await db.query(
      'SELECT name, email FROM customers WHERE customer_id = ?',
      [customerId]
    );

    // Send confirmation email (non-blocking)
    if (customers.length > 0) {
      sendBookingConfirmation({
        customerName: customers[0].name,
        customerEmail: customers[0].email,
        bookingRef,
        artistName: tier.artist_name,
        tourName: tier.tour_name,
        venue: tier.venue,
        city: tier.city,
        concertDate: tier.concert_date,
        concertTime: tier.concert_time,
        tierName: tier.tier_name,
        quantity,
        totalAmount
      }).catch(err => console.error('Email error:', err.message));
    }

    // Return full booking info
    return {
      booking_id: bookingId,
      booking_ref: bookingRef,
      concert_id: concertId,
      tier_id: tierId,
      quantity,
      price_per_ticket: pricePerTicket,
      convenience_fee: convenienceFee,
      total_amount: totalAmount,
      payment_status: 'paid',
      payment_method: paymentMethod,
      booking_status: 'confirmed',
      gateway_ref: gatewayRef,
      concert: {
        artist_name: tier.artist_name,
        tour_name: tier.tour_name,
        venue: tier.venue,
        city: tier.city,
        concert_date: tier.concert_date,
        concert_time: tier.concert_time,
        accent_color: tier.accent_color
      },
      tier: {
        tier_name: tier.tier_name,
        price: pricePerTicket,
        description: tier.description,
        perks: tier.perks
      }
    };

  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

/**
 * Cancel a booking and process refund.
 */
async function cancelBooking(bookingRef, customerId) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // Get booking
    const [bookings] = await conn.query(
      `SELECT b.*, c.concert_date FROM bookings b
       JOIN concerts c ON b.concert_id = c.concert_id
       WHERE b.booking_ref = ? AND b.customer_id = ?`,
      [bookingRef, customerId]
    );

    if (bookings.length === 0) {
      throw Object.assign(new Error('Booking not found'), { statusCode: 404 });
    }

    const booking = bookings[0];

    if (booking.booking_status !== 'confirmed') {
      throw Object.assign(new Error('Only confirmed bookings can be cancelled'), { statusCode: 400 });
    }

    // Check if concert is at least 2 days away
    const concertDate = new Date(booking.concert_date);
    const twoDaysFromNow = new Date();
    twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);

    if (concertDate <= twoDaysFromNow) {
      throw Object.assign(new Error('Cancellation not allowed within 2 days of the concert'), { statusCode: 400 });
    }

    // Update booking
    await conn.query(
      `UPDATE bookings SET booking_status = 'cancelled', payment_status = 'refunded', cancelled_at = NOW()
       WHERE booking_id = ?`,
      [booking.booking_id]
    );

    // Decrement seats_sold
    await conn.query(
      'UPDATE ticket_tiers SET seats_sold = GREATEST(seats_sold - ?, 0) WHERE tier_id = ?',
      [booking.quantity, booking.tier_id]
    );

    // Create refund transaction
    const gatewayRef = 'REF_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);
    await conn.query(
      `INSERT INTO transactions (booking_id, amount, type, status, gateway_ref)
       VALUES (?, ?, 'refund', 'success', ?)`,
      [booking.booking_id, booking.total_amount, gatewayRef]
    );

    await conn.commit();
    return { message: 'Booking cancelled and refund initiated', bookingRef };

  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { createBooking, cancelBooking };
