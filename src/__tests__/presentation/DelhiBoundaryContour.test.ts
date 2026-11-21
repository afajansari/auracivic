import { describe, it, expect } from 'vitest';
import {
  DELHI_NCR_BOUNDARY_72_VERTICES,
  YAMUNA_RIVER_VERTICES,
  NCR_GEO_BOUNDS,
  projectGeoToSvg,
  generateContourSvgPath,
  generateRiverSvgPath,
  isCoordinateWithinBounds,
} from '@/presentation/components/map/DelhiBoundaryContour';

describe('DelhiBoundaryContour — Geospatial Invariants', () => {
  it('contains exactly 72 boundary contour coordinates', () => {
    expect(DELHI_NCR_BOUNDARY_72_VERTICES).toHaveLength(72);
  });

  it('verifies that every vertex lies strictly within NCR geographic bounds', () => {
    for (let i = 0; i < DELHI_NCR_BOUNDARY_72_VERTICES.length; i++) {
      const coord = DELHI_NCR_BOUNDARY_72_VERTICES[i];
      expect(isCoordinateWithinBounds(coord)).toBe(true);
      expect(coord.lat).toBeGreaterThanOrEqual(NCR_GEO_BOUNDS.LAT_MIN);
      expect(coord.lat).toBeLessThanOrEqual(NCR_GEO_BOUNDS.LAT_MAX);
      expect(coord.lon).toBeGreaterThanOrEqual(NCR_GEO_BOUNDS.LON_MIN);
      expect(coord.lon).toBeLessThanOrEqual(NCR_GEO_BOUNDS.LON_MAX);
    }
  });

  it('closes the loop back to the initial coordinate', () => {
    const first = DELHI_NCR_BOUNDARY_72_VERTICES[0];
    const last = DELHI_NCR_BOUNDARY_72_VERTICES[71];
    expect(last.lat).toBe(first.lat);
    expect(last.lon).toBe(first.lon);
  });

  it('accurately projects geographic extremes to SVG viewBox (0, 0, 800, 800)', () => {
    // Northwest corner (lat max, lon min) -> (0, 0)
    const nw = projectGeoToSvg({ lat: NCR_GEO_BOUNDS.LAT_MAX, lon: NCR_GEO_BOUNDS.LON_MIN });
    expect(nw.x).toBe(0);
    expect(nw.y).toBe(0);

    // Southeast corner (lat min, lon max) -> (800, 800)
    const se = projectGeoToSvg({ lat: NCR_GEO_BOUNDS.LAT_MIN, lon: NCR_GEO_BOUNDS.LON_MAX });
    expect(se.x).toBe(800);
    expect(se.y).toBe(800);

    // Geographic center
    const center = projectGeoToSvg({
      lat: (NCR_GEO_BOUNDS.LAT_MIN + NCR_GEO_BOUNDS.LAT_MAX) / 2,
      lon: (NCR_GEO_BOUNDS.LON_MIN + NCR_GEO_BOUNDS.LON_MAX) / 2,
    });
    expect(center.x).toBe(400);
    expect(center.y).toBe(400);
  });

  it('generates a valid SVG path data string starting with M and ending with Z', () => {
    const svgPath = generateContourSvgPath();
    expect(svgPath.startsWith('M ')).toBe(true);
    expect(svgPath.endsWith(' Z')).toBe(true);
    // 72 vertices produce 71 'L ' segments
    const lineSegments = svgPath.split('L ');
    expect(lineSegments).toHaveLength(72);
  });

  it('generates a valid open SVG path for Yamuna river flow', () => {
    expect(YAMUNA_RIVER_VERTICES.length).toBeGreaterThanOrEqual(5);
    const riverPath = generateRiverSvgPath();
    expect(riverPath.startsWith('M ')).toBe(true);
    expect(riverPath.includes(' Z')).toBe(false); // open path
  });
});
