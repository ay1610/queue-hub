// Layout constants for the virtualized card grid on the trending feeds.

export const CARD_ROW_GAP_MOBILE = 16; // px between rows
export const CARD_ROW_GAP_DESKTOP = 16; // px between rows

/** Padding around each virtualized cell, per side. */
export const CARD_CELL_PADDING_MOBILE = 4; // px
export const CARD_CELL_PADDING_DESKTOP = 8; // px

/**
 * Height of everything under the poster: edge print, a two-line title, genre and the
 * action buttons. Measured on the poster frame card.
 */
export const CARD_CHROME_HEIGHT = 168; // px

/** Poster windows are 2:3. */
const POSTER_ASPECT = 3 / 2;

/**
 * A card's height for a given cell width: the poster scales with the column, the text
 * and buttons below it do not. A row is this tall, so rows sit one gap apart.
 */
export function estimateCardHeight(cellWidth: number, isDesktop: boolean) {
  const pad = isDesktop ? CARD_CELL_PADDING_DESKTOP : CARD_CELL_PADDING_MOBILE;
  const posterWidth = Math.max(cellWidth - pad * 2, 0);
  return Math.round(posterWidth * POSTER_ASPECT + CARD_CHROME_HEIGHT + pad * 2);
}
