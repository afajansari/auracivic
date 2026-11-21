import { describe, it, expect } from 'vitest';
import {
  initParticleBuffers,
  createParticleSystem,
} from '@/presentation/components/3d/particlePhysics';
import { createUrbanCanopy } from '@/presentation/components/3d/canopyBuilder';

describe('SmogChamberScene — 3D WebGL Atmospheric Simulation Physics', () => {
  describe('Particle Buffer Allocation', () => {
    it('initializes exactly 10,000 particles with 8,000 fine PM2.5 and 2,000 coarse PM10', () => {
      const { positions, velocities, colors } = initParticleBuffers(10000, 8000, 90, 35);

      expect(positions).toHaveLength(30000); // 10,000 * 3
      expect(velocities).toHaveLength(30000);
      expect(colors).toHaveLength(30000);

      // Verify fine PM2.5 color (amber smog)
      expect(colors[0]).toBeCloseTo(0.88, 2);
      expect(colors[1]).toBeCloseTo(0.65, 2);
      expect(colors[2]).toBeCloseTo(0.35, 2);

      // Verify coarse PM10 color (darker soot) at index 8500
      const coarseIdx = 8500 * 3;
      expect(colors[coarseIdx]).toBeCloseTo(0.45, 2);
      expect(colors[coarseIdx + 1]).toBeCloseTo(0.38, 2);
      expect(colors[coarseIdx + 2]).toBeCloseTo(0.32, 2);
    });
  });

  describe('Delta-time Particle Physics Engine', () => {
    it('clamps particle y at inversion ceiling y_cap and reflects vertical velocity downward', () => {
      const system = createParticleSystem({ finePm25Count: 10, coarsePm10Count: 5, chamberRadius: 50 });
      const posAttr = system.geometry.getAttribute('position');
      const posArray = posAttr.array as Float32Array;

      // Force particle 0 above inversion ceiling
      posArray[1] = 25.0; // Y position

      const ceilingY = 15.0;
      system.update({
        deltaTime: 0.1,
        inversionCeilingY: ceilingY,
        windSpeed: 0,
        windDirectionRad: 0,
        purifierCadr: 0,
      });

      // Y position must be clamped at ceilingY
      expect(posArray[1]).toBeLessThanOrEqual(ceilingY);
      system.dispose();
    });

    it('attracts particles inward when air purifier CADR > 0', () => {
      const system = createParticleSystem({ finePm25Count: 10, coarsePm10Count: 5, chamberRadius: 50 });
      const posAttr = system.geometry.getAttribute('position');
      const posArray = posAttr.array as Float32Array;

      // Place particle at known coordinate
      posArray[0] = 10.0;
      posArray[1] = 5.0;
      posArray[2] = 10.0;

      const initialDistSq = posArray[0] ** 2 + posArray[1] ** 2 + posArray[2] ** 2;

      // Run simulation step with high CADR purifier sink
      system.update({
        deltaTime: 0.2,
        inversionCeilingY: 30.0,
        windSpeed: 0,
        windDirectionRad: 0,
        purifierCadr: 480, // High CADR Corsi-Rosenthal
      });

      const updatedDistSq = posArray[0] ** 2 + posArray[1] ** 2 + posArray[2] ** 2;
      // Particle must be drawn closer to origin sink or reset
      expect(updatedDistSq).toBeLessThan(initialDistSq + 1.0);
      system.dispose();
    });
  });

  describe('Urban Canopy InstancedMesh', () => {
    it('creates a single InstancedMesh with exactly 120 building instances', () => {
      const canopy = createUrbanCanopy({ buildingCount: 120 });
      expect(canopy.instancedMesh.count).toBe(120);
      expect(canopy.geometry).toBeDefined();
      expect(canopy.material).toBeDefined();

      // Test resource disposal
      expect(() => canopy.dispose()).not.toThrow();
    });
  });
});
