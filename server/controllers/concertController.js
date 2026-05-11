const db = require('../db/db');

/**
 * GET /api/concerts
 * Public — returns upcoming concerts with search/filter/sort
 */
async function getConcerts(req, res, next) {
  try {
    const { search, genre, city, date_from, date_to, sort, status } = req.query;

    let query = `
      SELECT c.*,
        (SELECT MIN(t.price) FROM ticket_tiers t WHERE t.concert_id = c.concert_id) as starting_price,
        (SELECT SUM(t.total_seats) FROM ticket_tiers t WHERE t.concert_id = c.concert_id) as total_capacity,
        (SELECT SUM(t.seats_sold) FROM ticket_tiers t WHERE t.concert_id = c.concert_id) as total_sold
      FROM concerts c
      WHERE 1=1
    `;
    const params = [];

    // Default to upcoming only unless specified
    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    } else {
      query += ' AND c.status IN ("upcoming", "ongoing")';
    }

    if (search) {
      query += ' AND (c.artist_name LIKE ? OR c.tour_name LIKE ? OR c.venue LIKE ? OR c.city LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    if (genre) {
      const genres = genre.split(',');
      query += ` AND c.genre IN (${genres.map(() => '?').join(',')})`;
      params.push(...genres);
    }

    if (city) {
      query += ' AND c.city = ?';
      params.push(city);
    }

    if (date_from) {
      query += ' AND c.concert_date >= ?';
      params.push(date_from);
    }

    if (date_to) {
      query += ' AND c.concert_date <= ?';
      params.push(date_to);
    }

    // Sort
    switch (sort) {
      case 'date_desc':
        query += ' ORDER BY c.concert_date DESC';
        break;
      case 'price_asc':
        query += ' ORDER BY starting_price ASC';
        break;
      case 'price_desc':
        query += ' ORDER BY starting_price DESC';
        break;
      case 'popularity':
        query += ' ORDER BY total_sold DESC';
        break;
      default:
        query += ' ORDER BY c.concert_date ASC';
    }

    const [concerts] = await db.query(query, params);

    // Get tiers for each concert
    const concertIds = concerts.map(c => c.concert_id);
    let tiers = [];
    if (concertIds.length > 0) {
      const [tierRows] = await db.query(
        `SELECT * FROM ticket_tiers WHERE concert_id IN (${concertIds.map(() => '?').join(',')})`,
        concertIds
      );
      tiers = tierRows;
    }

    const result = concerts.map(c => {
      const concertTiers = tiers.filter(t => t.concert_id === c.concert_id);
      const totalCapacity = concertTiers.reduce((sum, t) => sum + t.total_seats, 0);
      const totalSold = concertTiers.reduce((sum, t) => sum + t.seats_sold, 0);
      const soldPercentage = totalCapacity > 0 ? Math.round((totalSold / totalCapacity) * 100) : 0;

      return {
        ...c,
        tiers: concertTiers.map(t => ({
          ...t,
          seats_available: t.total_seats - t.seats_sold,
          sold_percentage: t.total_seats > 0 ? Math.round((t.seats_sold / t.total_seats) * 100) : 0
        })),
        total_capacity: totalCapacity,
        total_sold: totalSold,
        sold_percentage: soldPercentage,
        is_sold_out: totalSold >= totalCapacity,
        starting_price: c.starting_price
      };
    });

    res.json({
      success: true,
      data: { concerts: result, total: result.length },
      message: 'Concerts fetched successfully'
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/concerts/:id
 * Public — returns full concert detail with all tiers
 */
async function getConcertById(req, res, next) {
  try {
    const { id } = req.params;

    const [concerts] = await db.query('SELECT * FROM concerts WHERE concert_id = ?', [id]);
    if (concerts.length === 0) {
      return res.status(404).json({ success: false, message: 'Concert not found', errors: [] });
    }

    const concert = concerts[0];
    const [tiers] = await db.query(
      'SELECT * FROM ticket_tiers WHERE concert_id = ? ORDER BY price DESC',
      [id]
    );

    const tiersWithAvailability = tiers.map(t => ({
      ...t,
      seats_available: t.total_seats - t.seats_sold,
      sold_percentage: t.total_seats > 0 ? Math.round((t.seats_sold / t.total_seats) * 100) : 0,
      is_sold_out: t.seats_sold >= t.total_seats
    }));

    const totalCapacity = tiers.reduce((sum, t) => sum + t.total_seats, 0);
    const totalSold = tiers.reduce((sum, t) => sum + t.seats_sold, 0);

    res.json({
      success: true,
      data: {
        concert: {
          ...concert,
          tiers: tiersWithAvailability,
          total_capacity: totalCapacity,
          total_sold: totalSold,
          sold_percentage: totalCapacity > 0 ? Math.round((totalSold / totalCapacity) * 100) : 0,
          is_sold_out: totalSold >= totalCapacity,
          starting_price: tiers.length > 0 ? Math.min(...tiers.map(t => parseFloat(t.price))) : 0
        }
      },
      message: 'Concert fetched successfully'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getConcerts, getConcertById };
