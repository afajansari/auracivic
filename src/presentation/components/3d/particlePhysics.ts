import * as THREE from 'three';

export interface ParticlePhysicsConfig {
  finePm25Count?: number;
  coarsePm10Count?: number;
  chamberRadius?: number;
  maxAltitude?: number;
}

export interface SimulationParams {
  deltaTime: number;
  inversionCeilingY: number;
  windSpeed: number; // m/s
  windDirectionRad: number;
  purifierCadr: number; // m3/h
  temperatureC?: number;
}

export interface ParticleSystemResult {
  points: THREE.Points;
  geometry: THREE.BufferGeometry;
  material: THREE.PointsMaterial;
  update: (params: SimulationParams) => void;
  dispose: () => void;
}

export function initParticleBuffers(
  totalCount: number,
  fineCount: number,
  radius: number,
  maxAltitude: number
) {
  const positions = new Float32Array(totalCount * 3);
  const velocities = new Float32Array(totalCount * 3);
  const colors = new Float32Array(totalCount * 3);

  for (let i = 0; i < totalCount; i++) {
    const isFine = i < fineCount;
    const angle = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * radius;

    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = Math.random() * maxAltitude;
    positions[i * 3 + 2] = Math.sin(angle) * r;

    velocities[i * 3] = (Math.random() - 0.5) * 0.4;
    velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.2;
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.4;

    if (isFine) {
      colors[i * 3] = 0.88;     // PM2.5 amber smog
      colors[i * 3 + 1] = 0.65;
      colors[i * 3 + 2] = 0.35;
    } else {
      colors[i * 3] = 0.45;     // PM10 coarse particulate soot
      colors[i * 3 + 1] = 0.38;
      colors[i * 3 + 2] = 0.32;
    }
  }

  return { positions, velocities, colors };
}

function applyJitterAndSuction(
  idx: number,
  pos: Float32Array,
  vel: Float32Array,
  params: SimulationParams,
  radius: number
) {
  const dt = params.deltaTime;

  // Aerodynamic drag damping to prevent unbounded velocity drift
  vel[idx] *= 0.98;
  vel[idx + 1] *= 0.98;
  vel[idx + 2] *= 0.98;

  // Brownian thermal jitter scaled by ambient temperature
  const jitterScale = 0.08 * (1 + (params.temperatureC ?? 15) / 50);
  vel[idx] += (Math.random() - 0.5) * jitterScale;
  vel[idx + 1] += (Math.random() - 0.5) * jitterScale * 0.5;
  vel[idx + 2] += (Math.random() - 0.5) * jitterScale;

  // Air purifier suction sink field
  if (params.purifierCadr > 0) {
    const px = pos[idx];
    const py = pos[idx + 1];
    const pz = pos[idx + 2];
    const distSq = px * px + py * py + pz * pz + 1.0;
    const suction = (params.purifierCadr / 500) * 1.5;

    vel[idx] -= (px / Math.sqrt(distSq)) * (suction / distSq) * 10 * dt;
    vel[idx + 1] -= (py / Math.sqrt(distSq)) * (suction / distSq) * 10 * dt;
    vel[idx + 2] -= (pz / Math.sqrt(distSq)) * (suction / distSq) * 10 * dt;

    if (distSq < 4.0) {
      pos[idx] = (Math.random() - 0.5) * radius * 1.8;
      pos[idx + 1] = Math.random() * params.inversionCeilingY;
      pos[idx + 2] = (Math.random() - 0.5) * radius * 1.8;
    }
  }
}

function applyAdvectionAndBoundary(
  idx: number,
  pos: Float32Array,
  vel: Float32Array,
  params: SimulationParams,
  radius: number
) {
  const dt = params.deltaTime;
  const windX = Math.cos(params.windDirectionRad) * (params.windSpeed * 0.2);
  const windZ = Math.sin(params.windDirectionRad) * (params.windSpeed * 0.2);

  pos[idx] += (vel[idx] + windX) * dt;
  pos[idx + 1] += vel[idx + 1] * dt;
  pos[idx + 2] += (vel[idx + 2] + windZ) * dt;

  // Thermal Inversion Lid clamp and downward reflection
  if (pos[idx + 1] > params.inversionCeilingY) {
    pos[idx + 1] = params.inversionCeilingY;
    vel[idx + 1] = -0.5 * Math.abs(vel[idx + 1]);
  } else if (pos[idx + 1] < 0.2) {
    pos[idx + 1] = 0.2;
    vel[idx + 1] = 0.5 * Math.abs(vel[idx + 1]);
  }

  // Toroidal boundary coordinate wrap
  if (pos[idx] > radius) pos[idx] = -radius;
  if (pos[idx] < -radius) pos[idx] = radius;
  if (pos[idx + 2] > radius) pos[idx + 2] = -radius;
  if (pos[idx + 2] < -radius) pos[idx + 2] = radius;
}

function applyPhysicsToParticle(
  i: number,
  pos: Float32Array,
  vel: Float32Array,
  params: SimulationParams,
  radius: number
) {
  const idx = i * 3;
  applyJitterAndSuction(idx, pos, vel, params, radius);
  applyAdvectionAndBoundary(idx, pos, vel, params, radius);
}

export function createParticleSystem(config: ParticlePhysicsConfig = {}): ParticleSystemResult {
  const fineCount = config.finePm25Count ?? 8000;
  const coarseCount = config.coarsePm10Count ?? 2000;
  const totalCount = fineCount + coarseCount;
  const radius = config.chamberRadius ?? 90;
  const maxAlt = config.maxAltitude ?? 35;

  const { positions, velocities, colors } = initParticleBuffers(
    totalCount,
    fineCount,
    radius,
    maxAlt
  );

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.8,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);

  const update = (params: SimulationParams) => {
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const posArray = posAttr.array as Float32Array;

    for (let i = 0; i < totalCount; i++) {
      applyPhysicsToParticle(i, posArray, velocities, params, radius);
    }

    posAttr.needsUpdate = true;
  };

  const dispose = () => {
    geometry.dispose();
    material.dispose();
  };

  return { points, geometry, material, update, dispose };
}
