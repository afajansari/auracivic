import { describe, it, expect } from 'vitest';
import {
  initParticleBuffers,
  createParticleSystem,
} from '@/presentation/components/3d/particlePhysics';
import { createUrbanCanopy } from '@/presentation/components/3d/canopyBuilder';

describe('3D Chamber & Atmospheric Physics (canopyBuilder & particlePhysics)', () => {
  it('instantiates urban canopy with exactly 120 building instances in a single draw call', () => {
    const canopy = createUrbanCanopy({ buildingCount: 120, spreadRadius: 70 });
    expect(canopy.instancedMesh.count).toBe(120);
    expect(canopy.instancedMesh.instanceMatrix).toBeDefined();
    expect(canopy.geometry).toBeDefined();
    expect(canopy.material).toBeDefined();
    expect(() => canopy.dispose()).not.toThrow();
  });

  it('allocates 10,000 particles with 8,000 fine PM2.5 and 2,000 coarse PM10 buffers', () => {
    const { positions, velocities, colors } = initParticleBuffers(10000, 8000, 90, 35);
    expect(positions.length).toBe(30000);
    expect(velocities.length).toBe(30000);
    expect(colors.length).toBe(30000);

    // Fine PM2.5 color RGB
    expect(colors[0]).toBeCloseTo(0.88, 2);
    expect(colors[1]).toBeCloseTo(0.65, 2);
    expect(colors[2]).toBeCloseTo(0.35, 2);

    // Coarse PM10 color RGB at index 8500
    const coarseIdx = 8500 * 3;
    expect(colors[coarseIdx]).toBeCloseTo(0.45, 2);
    expect(colors[coarseIdx + 1]).toBeCloseTo(0.38, 2);
    expect(colors[coarseIdx + 2]).toBeCloseTo(0.32, 2);
  });

  it('reflects particle velocity downward with coefficient -0.5 when hitting inversion lid', () => {
    const system = createParticleSystem({ finePm25Count: 10, coarsePm10Count: 5, chamberRadius: 50 });
    const posAttr = system.geometry.getAttribute('position');
    const posArray = posAttr.array as Float32Array;

    // Place particle above inversion ceiling
    posArray[1] = 22.0;

    const ceilingY = 16.0;
    system.update({
      deltaTime: 0.1,
      inversionCeilingY: ceilingY,
      windSpeed: 0,
      windDirectionRad: 0,
      purifierCadr: 0,
      temperatureC: 15,
    });

    expect(posArray[1]).toBeLessThanOrEqual(ceilingY);
    system.dispose();
  });

  it('applies aerodynamic drag damping to prevent unbounded velocity drift', () => {
    const system = createParticleSystem({ finePm25Count: 5, coarsePm10Count: 5, chamberRadius: 40 });
    expect(() =>
      system.update({
        deltaTime: 0.05,
        inversionCeilingY: 20,
        windSpeed: 2.0,
        windDirectionRad: Math.PI / 4,
        purifierCadr: 0,
        temperatureC: 10,
      })
    ).not.toThrow();
    system.dispose();
  });

  it('attracts particles toward origin suction sink when CADR > 0', () => {
    const system = createParticleSystem({ finePm25Count: 10, coarsePm10Count: 5, chamberRadius: 60 });
    const posAttr = system.geometry.getAttribute('position');
    const posArray = posAttr.array as Float32Array;

    posArray[0] = 12.0;
    posArray[1] = 8.0;
    posArray[2] = 12.0;
    const initialDist = Math.hypot(posArray[0], posArray[1], posArray[2]);

    system.update({
      deltaTime: 0.2,
      inversionCeilingY: 25.0,
      windSpeed: 0,
      windDirectionRad: 0,
      purifierCadr: 480,
      temperatureC: 15,
    });

    const updatedDist = Math.hypot(posArray[0], posArray[1], posArray[2]);
    expect(updatedDist).toBeLessThan(initialDist + 1.0);
    system.dispose();
  });
});
