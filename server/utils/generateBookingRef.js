/**
 * Generate a booking reference like "AG1001", "AG1002" etc.
 * @param {number} bookingId - The auto-increment booking ID
 * @returns {string} Formatted booking reference
 */
function generateBookingRef(bookingId) {
  return 'AG' + String(bookingId).padStart(4, '0');
}

module.exports = generateBookingRef;
