'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createUrbanCanopy } from './canopyBuilder';
import { createParticleSystem } from './particlePhysics';
import { setupOrbitControls } from './orbitControls';
import { SmogChamberHud } from './SmogChamberHud';

export interface SmogChamberCanvasProps {
  inversionHeightMeters?: number;
  windSpeedKmh?: number;
  windDirectionDegrees?: number;
  purifierCadrM3H?: number;
  visibilityKm?: number;
  temperatureC?: number;
  className?: string;
}

export const SmogChamberCanvas: React.FC<SmogChamberCanvasProps> = ({
  inversionHeightMeters = 180,
  windSpeedKmh = 6.5,
  windDirectionDegrees = 315, // NW drift
  purifierCadrM3H = 0,
  visibilityKm = 1.4,
  temperatureC = 12,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [simSpeed, setSimSpeed] = useState<number>(1);
  const speedRef = useRef<number>(simSpeed);
  speedRef.current = simSpeed;

  // Inversion ceiling altitude scaled to 3D space: 100m -> 12 units, 1200m -> 40 units
  const ceilingY = Math.max(10, Math.min(42, 8 + (inversionHeightMeters / 1200) * 32));

  // Mutable live params ref to decouple dynamic telemetry from WebGL context lifecycle
  const liveParamsRef = useRef({
    ceilingY,
    windSpeedKmh,
    windDirectionDegrees,
    purifierCadrM3H,
    temperatureC,
  });

  useEffect(() => {
    liveParamsRef.current = {
      ceilingY,
      windSpeedKmh,
      windDirectionDegrees,
      purifierCadrM3H,
      temperatureC,
    };
  }, [ceilingY, windSpeedKmh, windDirectionDegrees, purifierCadrM3H, temperatureC]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);
    scene.fog = new THREE.FogExp2(0x1e293b, 0.008);

    const camera = new THREE.PerspectiveCamera(45, width / height, 1, 300);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xf8fafc, 0.7);
    const directionalLight = new THREE.DirectionalLight(0xfde047, 1.2);
    directionalLight.position.set(40, 60, 20);
    scene.add(ambientLight, directionalLight);

    const groundGeom = new THREE.PlaneGeometry(240, 240);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    const ground = new THREE.Mesh(groundGeom, groundMat);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const canopy = createUrbanCanopy({ buildingCount: 120, spreadRadius: 75 });
    scene.add(canopy.instancedMesh);

    const particles = createParticleSystem({ finePm25Count: 8000, coarsePm10Count: 2000, chamberRadius: 85 });
    scene.add(particles.points);

    const ceilingGeom = new THREE.PlaneGeometry(180, 180);
    const ceilingMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.12, side: THREE.DoubleSide });
    const ceiling = new THREE.Mesh(ceilingGeom, ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = liveParamsRef.current.ceilingY;
    scene.add(ceiling);

    const orbit = setupOrbitControls(camera, renderer.domElement);
    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const params = liveParamsRef.current;
      // Inactive tab delta-time clamp (max 0.1s)
      const rawDt = Math.min(clock.getDelta(), 0.1);
      const dt = rawDt * speedRef.current;

      particles.update({
        deltaTime: dt,
        inversionCeilingY: params.ceilingY,
        windSpeed: params.windSpeedKmh * (1000 / 3600),
        windDirectionRad: (params.windDirectionDegrees * Math.PI) / 180,
        purifierCadr: params.purifierCadrM3H,
        temperatureC: params.temperatureC,
      });

      ceiling.position.y = params.ceilingY;
      orbit.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      orbit.dispose();
      canopy.dispose();
      particles.dispose();
      groundGeom.dispose();
      groundMat.dispose();
      ceilingGeom.dispose();
      ceilingMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []); // Run setup once on mount; live params flow via liveParamsRef

  return (
    <div className={`relative w-full aspect-video min-h-[380px] max-h-[640px] rounded-2xl border border-border bg-slate-950 overflow-hidden shadow-2xl ${className}`}>
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <SmogChamberHud
        speed={simSpeed}
        onSpeedChange={setSimSpeed}
        inversionHeightMeters={inversionHeightMeters}
        dispersionIndex={inversionHeightMeters < 250 ? 'poor' : inversionHeightMeters < 600 ? 'moderate' : 'favorable'}
        visibilityKm={visibilityKm}
        windSpeedKmh={windSpeedKmh}
        purifierCadr={purifierCadrM3H}
      />
    </div>
  );
};
