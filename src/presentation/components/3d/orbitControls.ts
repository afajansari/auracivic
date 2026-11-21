import * as THREE from 'three';

export interface SimpleOrbitState {
  spherical: THREE.Spherical;
  targetSpherical: THREE.Spherical;
  center: THREE.Vector3;
  isDragging: boolean;
  previousPointer: { x: number; y: number };
}

const MIN_POLAR = (15 * Math.PI) / 180; // 15 degrees
const MAX_POLAR = (85 * Math.PI) / 180; // 85 degrees
const DAMPING = 0.05;

export function setupOrbitControls(camera: THREE.PerspectiveCamera, domElement: HTMLElement) {
  const state: SimpleOrbitState = {
    spherical: new THREE.Spherical(80, Math.PI / 3, Math.PI / 4),
    targetSpherical: new THREE.Spherical(80, Math.PI / 3, Math.PI / 4),
    center: new THREE.Vector3(0, 4, 0),
    isDragging: false,
    previousPointer: { x: 0, y: 0 },
  };

  const onPointerDown = (e: PointerEvent) => {
    state.isDragging = true;
    state.previousPointer = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!state.isDragging) return;
    const dx = e.clientX - state.previousPointer.x;
    const dy = e.clientY - state.previousPointer.y;
    state.previousPointer = { x: e.clientX, y: e.clientY };

    state.targetSpherical.theta -= dx * 0.006;
    state.targetSpherical.phi -= dy * 0.006;
    state.targetSpherical.phi = Math.max(MIN_POLAR, Math.min(MAX_POLAR, state.targetSpherical.phi));
  };

  const onPointerUp = () => {
    state.isDragging = false;
  };

  domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  const update = () => {
    // Damped interpolation
    state.spherical.theta += (state.targetSpherical.theta - state.spherical.theta) * DAMPING;
    state.spherical.phi += (state.targetSpherical.phi - state.spherical.phi) * DAMPING;
    state.spherical.radius += (state.targetSpherical.radius - state.spherical.radius) * DAMPING;

    camera.position.setFromSpherical(state.spherical).add(state.center);
    camera.lookAt(state.center);
  };

  const dispose = () => {
    domElement.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
  };

  return { update, dispose };
}
