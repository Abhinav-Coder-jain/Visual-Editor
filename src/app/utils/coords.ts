/**
 * Converts absolute pixel coordinates to percentages relative to the Section.
 */
export const calculatePercentage = (pixelPos: number, containerSize: number): number => {
  return parseFloat(((pixelPos / containerSize) * 100).toFixed(2));
};

/**
 * Converts percentage back to pixels for rendering.
 */
export const calculatePixels = (percentage: number, containerSize: number): number => {
  return (percentage / 100) * containerSize;
};

/**
 * UNIT RELATIVITY ENGINE: Converts "24px" to "%" relative to section height.
 * It ignores existing relative units like em, rem, or %.
 */
export const pxToPct = (pxValue: string | number, anchorPx: number): string => {
  const numericValue = typeof pxValue === 'string' ? parseFloat(pxValue) : pxValue;
  if (isNaN(numericValue) || anchorPx === 0) return "0%";
  return `${((numericValue / anchorPx) * 100).toFixed(2)}%`;
};

export const pctToPx = (pctValue: string | number, anchorPx: number): number => {
  const numericPct = typeof pctValue === 'string' ? parseFloat(pctValue) : pctValue;
  if (isNaN(numericPct)) return 0;
  return (numericPct * anchorPx) / 100;
};

/**
 * Phase 4.4: Calculates percentage relative to a specific anchor point.
 */
export const calculateRelativePercentage = (
  pixelPos: number, 
  anchorY: number, 
  availableSpace: number
): number => {
  const relativePixel = pixelPos - anchorY;
  return parseFloat(((relativePixel / availableSpace) * 100).toFixed(2));
};

/**
 * Phase 3 & 4: Physics and Ceiling calculations.
 */
export const getOrderedZoneBottom = (sectionId: string): number => {
  const section = document.getElementById(sectionId);
  const orderedZone = section?.querySelector('.ordered-zone');
  if (!section || !orderedZone) return 0;
  const sectionRect = section.getBoundingClientRect();
  const orderedRect = orderedZone.getBoundingClientRect();
  return orderedRect.bottom - sectionRect.top;
};

export const getFlowHeightPercentage = (sectionId: string): number => {
  const section = document.getElementById(sectionId);
  const orderedZone = section?.querySelector('.ordered-zone'); 
  if (!section || !orderedZone) return 0;
  const sectionHeight = section.offsetHeight;
  const flowHeight = (orderedZone as HTMLElement).offsetHeight;
  return (flowHeight / sectionHeight) * 100; 
};

// app/utils/coords.ts

/**
 * Calculates a suggested height for a section based on content density 
 * and viewport width change to maintain design breathing room.
 */
export const calculateSuggestedHeight = (
  currentHeight: number,
  sourceWidth: number,
  targetWidth: number,
  contentUsagePct: number // How much of the current section is actually used by elements
): number => {
  const widthRatio = sourceWidth / targetWidth;
  
  // Linear scaling factor: as width decreases, height must increase 
  // proportionally to accommodate the vertical stacking of flex items.
  const expansionFactor = widthRatio > 1 ? widthRatio * 0.8 : 1; 
  
  const suggestedHeight = currentHeight * expansionFactor * (contentUsagePct / 100 + 0.2);
  
  // Return rounded height clamped between reasonable limits
  return Math.round(Math.max(400, Math.min(suggestedHeight, 3000)));
};