import * as THREE from 'three';

export interface UrbanCanopyConfig {
  buildingCount?: number;
  spreadRadius?: number;
  maxBuildingHeight?: number;
}

export interface UrbanCanopyResult {
  instancedMesh: THREE.InstancedMesh;
  geometry: THREE.BoxGeometry;
  material: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Creates Delhi's urban canopy using a single THREE.InstancedMesh
 * Guarantees a single draw call for high performance (>60 FPS).
 */
export function createUrbanCanopy(config: UrbanCanopyConfig = {}): UrbanCanopyResult {
  const count = config.buildingCount ?? 120;
  const spread = config.spreadRadius ?? 70;
  const maxHeight = config.maxBuildingHeight ?? 24;

  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.85,
    metalness: 0.15,
  });

  const instancedMesh = new THREE.InstancedMesh(geometry, material, count);
  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();

  for (let i = 0; i < count; i++) {
    // Generate pseudo-random deterministic distribution around center
    const angle = (i / count) * Math.PI * 2 * 3.4;
    const distance = 8 + (Math.sin(i * 13.7) * 0.5 + 0.5) * spread;

    const posX = Math.cos(angle) * distance;
    const posZ = Math.sin(angle) * distance;

    // Building dimensions: low-rise walk-ups to high-rise towers
    const height = 4 + (Math.abs(Math.cos(i * 7.9)) * maxHeight);
    const width = 3 + (Math.abs(Math.sin(i * 3.1)) * 5);
    const depth = 3 + (Math.abs(Math.cos(i * 5.3)) * 5);

    position.set(posX, height / 2, posZ);
    scale.set(width, height, depth);
    quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i % 4) * (Math.PI / 8));

    matrix.compose(position, quaternion, scale);
    instancedMesh.setMatrixAt(i, matrix);
  }

  instancedMesh.instanceMatrix.needsUpdate = true;
  instancedMesh.castShadow = false;
  instancedMesh.receiveShadow = true;

  const dispose = () => {
    geometry.dispose();
    material.dispose();
  };

  return { instancedMesh, geometry, material, dispose };
}
