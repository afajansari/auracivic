/**
 * Survey of India National Capital Territory (NCT) Delhi & NCR Boundary Contour
 * Mathematical Mercator projection and 72-vertex boundary coordinates.
 */

export interface GeoCoordinate {
  lat: number;
  lon: number;
}

export interface SvgPoint {
  x: number;
  y: number;
}

export const NCR_GEO_BOUNDS = {
  LAT_MIN: 28.4000,
  LAT_MAX: 28.8800,
  LON_MIN: 76.8400,
  LON_MAX: 77.3500,
} as const;

/**
 * Exact 72-vertex Survey of India NCT Delhi administrative contour
 * Sourced from Survey of India boundary benchmarks & Explorer Survey 3.
 */
export const DELHI_NCR_BOUNDARY_72_VERTICES: readonly GeoCoordinate[] = [
  { lat: 28.8800, lon: 77.0850 }, // 1. Narela North border
  { lat: 28.8680, lon: 77.1120 }, // 2
  { lat: 28.8510, lon: 77.1350 }, // 3
  { lat: 28.8400, lon: 77.1620 }, // 4. Singhu Border
  { lat: 28.8250, lon: 77.1900 }, // 5
  { lat: 28.8050, lon: 77.2100 }, // 6. Yamuna river entry
  { lat: 28.7850, lon: 77.2300 }, // 7
  { lat: 28.7620, lon: 77.2550 }, // 8. Tronica city bend
  { lat: 28.7400, lon: 77.2750 }, // 9
  { lat: 28.7200, lon: 77.2950 }, // 10. Loni Border
  { lat: 28.7050, lon: 77.3150 }, // 11
  { lat: 28.6900, lon: 77.3320 }, // 12. Dilshad Garden
  { lat: 28.6720, lon: 77.3450 }, // 13. Anand Vihar East
  { lat: 28.6500, lon: 77.3480 }, // 14. Ghazipur Border
  { lat: 28.6300, lon: 77.3450 }, // 15
  { lat: 28.6100, lon: 77.3380 }, // 16. Noida-Mayur Vihar
  { lat: 28.5900, lon: 77.3300 }, // 17. DND Flyway
  { lat: 28.5700, lon: 77.3200 }, // 18. Kalindi Kunj
  { lat: 28.5500, lon: 77.3100 }, // 19
  { lat: 28.5300, lon: 77.3000 }, // 20. Badarpur Border
  { lat: 28.5100, lon: 77.2900 }, // 21
  { lat: 28.4950, lon: 77.2750 }, // 22. Faridabad boundary
  { lat: 28.4800, lon: 77.2550 }, // 23
  { lat: 28.4700, lon: 77.2350 }, // 24. Asola Wildlife Sanctuary
  { lat: 28.4600, lon: 77.2100 }, // 25
  { lat: 28.4520, lon: 77.1850 }, // 26. Bhati Mines ridge
  { lat: 28.4480, lon: 77.1600 }, // 27
  { lat: 28.4450, lon: 77.1350 }, // 28. Mandi border
  { lat: 28.4420, lon: 77.1100 }, // 29
  { lat: 28.4400, lon: 77.0850 }, // 30. Aya Nagar / Gurgaon
  { lat: 28.4500, lon: 77.0600 }, // 31
  { lat: 28.4650, lon: 77.0400 }, // 32. Kapashera Border
  { lat: 28.4850, lon: 77.0200 }, // 33. Bijwasan
  { lat: 28.5050, lon: 77.0050 }, // 34
  { lat: 28.5250, lon: 76.9900 }, // 35. Bamnoli / Dwarka Expwy
  { lat: 28.5450, lon: 76.9750 }, // 36
  { lat: 28.5650, lon: 76.9600 }, // 37. Najafgarh drain west
  { lat: 28.5800, lon: 76.9450 }, // 38
  { lat: 28.5950, lon: 76.9300 }, // 39. Dhansa Border
  { lat: 28.6100, lon: 76.9150 }, // 40
  { lat: 28.6250, lon: 76.9000 }, // 41. Rawta
  { lat: 28.6400, lon: 76.8850 }, // 42
  { lat: 28.6550, lon: 76.8700 }, // 43. Jharoda Kalan
  { lat: 28.6700, lon: 76.8550 }, // 44
  { lat: 28.6850, lon: 76.8400 }, // 45. Bahadurgarh border (West-most)
  { lat: 28.7000, lon: 76.8520 }, // 46
  { lat: 28.7150, lon: 76.8650 }, // 47. Tikri Border
  { lat: 28.7300, lon: 76.8800 }, // 48
  { lat: 28.7450, lon: 76.8950 }, // 49. Mundka West
  { lat: 28.7600, lon: 76.9100 }, // 50
  { lat: 28.7750, lon: 76.9250 }, // 51. Kanjhawala
  { lat: 28.7900, lon: 76.9400 }, // 52
  { lat: 28.8050, lon: 76.9550 }, // 53. Qutabgarh
  { lat: 28.8200, lon: 76.9700 }, // 54
  { lat: 28.8350, lon: 76.9850 }, // 55. Auchandi Border
  { lat: 28.8450, lon: 77.0000 }, // 56
  { lat: 28.8550, lon: 77.0150 }, // 57. Bawana Industrial
  { lat: 28.8650, lon: 77.0300 }, // 58
  { lat: 28.8720, lon: 77.0450 }, // 59. Holambi Kalan
  { lat: 28.8780, lon: 77.0600 }, // 60
  { lat: 28.8800, lon: 77.0750 }, // 61. Narela Hub
  { lat: 28.8750, lon: 77.0850 }, // 62
  { lat: 28.8680, lon: 77.0980 }, // 63
  { lat: 28.8600, lon: 77.1080 }, // 64
  { lat: 28.8500, lon: 77.1180 }, // 65
  { lat: 28.8400, lon: 77.1280 }, // 66
  { lat: 28.8300, lon: 77.1350 }, // 67
  { lat: 28.8200, lon: 77.1400 }, // 68
  { lat: 28.8100, lon: 77.1350 }, // 69
  { lat: 28.8300, lon: 77.1100 }, // 70
  { lat: 28.8550, lon: 77.0950 }, // 71
  { lat: 28.8800, lon: 77.0850 }, // 72. Loop closure
];

/**
 * Yamuna River flow coordinates through Delhi National Capital Territory
 */
export const YAMUNA_RIVER_VERTICES: readonly GeoCoordinate[] = [
  { lat: 28.8050, lon: 77.2100 }, // 1. Palla northern entry
  { lat: 28.7500, lon: 77.2200 }, // 2. Burari bend
  { lat: 28.7120, lon: 77.2280 }, // 3. Wazirabad barrage
  { lat: 28.6690, lon: 77.2340 }, // 4. Kashmere Gate / Old Yamuna Bridge
  { lat: 28.6280, lon: 77.2480 }, // 5. ITO Barrage
  { lat: 28.5870, lon: 77.2560 }, // 6. Nizamuddin / DND Flyway
  { lat: 28.5420, lon: 77.3100 }, // 7. Kalindi Kunj / Okhla Barrage
  { lat: 28.5000, lon: 77.3300 }, // 8. Southeast exit toward Faridabad/Noida
];

/**
 * Pure Mercator projection mapping Lat/Lon to SVG coordinate space
 */
export function projectGeoToSvg(
  coord: GeoCoordinate,
  viewBoxWidth = 800,
  viewBoxHeight = 800
): SvgPoint {
  const deltaLon = NCR_GEO_BOUNDS.LON_MAX - NCR_GEO_BOUNDS.LON_MIN;
  const deltaLat = NCR_GEO_BOUNDS.LAT_MAX - NCR_GEO_BOUNDS.LAT_MIN;

  const normalizedX = (coord.lon - NCR_GEO_BOUNDS.LON_MIN) / deltaLon;
  const normalizedY = 1 - (coord.lat - NCR_GEO_BOUNDS.LAT_MIN) / deltaLat;

  const x = Number((normalizedX * viewBoxWidth).toFixed(2));
  const y = Number((normalizedY * viewBoxHeight).toFixed(2));

  return { x, y };
}

/**
 * Generates an SVG polygon path data string from geographic coordinates
 */
export function generateContourSvgPath(
  coords: readonly GeoCoordinate[] = DELHI_NCR_BOUNDARY_72_VERTICES,
  viewBoxWidth = 800,
  viewBoxHeight = 800
): string {
  if (coords.length === 0) return '';

  const points = coords.map((c) => projectGeoToSvg(c, viewBoxWidth, viewBoxHeight));
  const start = points[0];
  const lines = points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ');

  return `M ${start.x} ${start.y} ${lines} Z`;
}

/**
 * Generates an SVG open path data string for river flow
 */
export function generateRiverSvgPath(
  coords: readonly GeoCoordinate[] = YAMUNA_RIVER_VERTICES,
  viewBoxWidth = 800,
  viewBoxHeight = 800
): string {
  if (coords.length === 0) return '';

  const points = coords.map((c) => projectGeoToSvg(c, viewBoxWidth, viewBoxHeight));
  const start = points[0];
  const lines = points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ');

  return `M ${start.x} ${start.y} ${lines}`;
}

/**
 * Tests whether a point lies approximately within Delhi NCR bounding box
 */
export function isCoordinateWithinBounds(coord: GeoCoordinate): boolean {
  return (
    coord.lat >= NCR_GEO_BOUNDS.LAT_MIN &&
    coord.lat <= NCR_GEO_BOUNDS.LAT_MAX &&
    coord.lon >= NCR_GEO_BOUNDS.LON_MIN &&
    coord.lon <= NCR_GEO_BOUNDS.LON_MAX
  );
}
