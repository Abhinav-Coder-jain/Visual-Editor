/**
 * Converts absolute pixel coordinates to percentages relative to the Section
 * @param pixelPos The X or Y position in pixels from the drag event
 * @param containerSize The absolute Width or Height of the Section in pixels
 */
export const calculatePercentage = (pixelPos: number, containerSize: number): number => {
  return parseFloat(((pixelPos / containerSize) * 100).toFixed(2));
};

/**
 * Converts percentage back to pixels for rendering if needed
 */
export const calculatePixels = (percentage: number, containerSize: number): number => {
  return (percentage / 100) * containerSize;
};