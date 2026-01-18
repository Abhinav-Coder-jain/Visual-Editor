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


// Add to app/utils/coords.ts
export const getFlowHeightPercentage = (sectionId: string): number => {
  const section = document.getElementById(sectionId);
  const flowZone = section?.querySelector('.flow-zone'); // We will add this class next
  if (!section || !flowZone) return 0;

  const sectionHeight = section.offsetHeight;
  const flowHeight = (flowZone as HTMLElement).offsetHeight;

  return (flowHeight / sectionHeight) * 100; // Returns the % of section occupied by flow
};


// app/utils/coords.ts

/**
 * Calculates the bottom Y-coordinate of the ordered zone relative to the section.
 * This is the Dynamic Anchor Point.
 */
export const getOrderedZoneBottom = (sectionId: string): number => {
  const section = document.getElementById(sectionId);
  const orderedZone = section?.querySelector('.ordered-zone');
  
  if (!section || !orderedZone) return 0;

  const sectionRect = section.getBoundingClientRect();
  const orderedRect = orderedZone.getBoundingClientRect();

  // Return the distance from the top of the section to the bottom of the flow
  return orderedRect.bottom - sectionRect.top;
};