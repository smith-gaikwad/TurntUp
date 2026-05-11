/**
 * Generate a deterministic 7×7 QR-like bit grid from a booking reference string.
 * Uses a simple hash to seed the pattern.
 */
export function generateQR(bookingRef) {
  let hash = 0;
  for (let i = 0; i < bookingRef.length; i++) {
    hash = ((hash << 5) - hash) + bookingRef.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit int
  }

  const grid = [];
  for (let row = 0; row < 7; row++) {
    const r = [];
    for (let col = 0; col < 7; col++) {
      // Always fill corners (finder patterns)
      if ((row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2)) {
        r.push(1);
      } else {
        // Use hash bits
        const bit = (hash >> ((row * 7 + col) % 31)) & 1;
        r.push(bit);
      }
    }
    grid.push(r);
  }
  return grid;
}
