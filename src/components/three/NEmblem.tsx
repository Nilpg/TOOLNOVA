'use client';

import { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { getCachedQualityConfig, QualityConfig } from '@design-system/quality';

interface NEmblemProps {
  size?: number;
  quality?: QualityConfig;
  className?: string;
  ariaLabel?: string;
}

const NGeometry = () => {
  const groupRef = useRef<THREE.Group>(null);
  const quality = getCachedQualityConfig();

  useEffect(() => {
    if (!groupRef.current) return;

    const group = groupRef.current;
    group.clear();

    const createN = () => {
      const shape = new THREE.Shape();
      const thickness = 0.15;
      const width = 1;
      const height = 1.4;
      const diagonalWidth = 0.25;

      shape.moveTo(0, 0);
      shape.lineTo(0, height);
      shape.lineTo(thickness, height);
      shape.lineTo(thickness, diagonalWidth + thickness);
      shape.lineTo(width - thickness, height - diagonalWidth - thickness);
      shape.lineTo(width - thickness, height);
      shape.lineTo(width, height);
      shape.lineTo(width, 0);
      shape.lineTo(width - thickness, 0);
      shape.lineTo(width - thickness, height - diagonalWidth - thickness);
      shape.lineTo(thickness, diagonalWidth + thickness);
      shape.lineTo(thickness, 0);
      shape.lineTo(0, 0);

      const extrudeSettings = {
        depth: 0.12,
        bevelEnabled: true,
        bevelSegments: 8,
        bevelSize: 0.02,
        bevelThickness: 0.02,
      };

      return new THREE.ExtrudeGeometry(shape, extrudeSettings);
    };

    const geometry = createN();
    geometry.center();

    const chromeMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1e3a5f,
      metalness: 0.95,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
      envMapIntensity: 1.5,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, chromeMaterial);
    mesh.castShadow = quality.enableShadows;
    mesh.receiveShadow = quality.enableShadows;
    group.add(mesh);

    const edges = new THREE.EdgesGeometry(geometry);
    const edgeLines = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.6 })
    );
    group.add(edgeLines);

    const innerGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.1, 0.14),
      new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide,
      })
    );
    group.add(innerGlow);

    return () => {
      geometry.dispose();
      chromeMaterial.dispose();
      edges.dispose();
      edgeLines.material.dispose();
      innerGlow.geometry.dispose();
      (innerGlow.material as THREE.Material).dispose();
    };
  }, [quality.enableShadows]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.15;
    groupRef.current.rotation.x = Math.cos(t * 0.25) * 0.08;

    const pulse = 1 + Math.sin(t * 1.5) * 0.02;
    groupRef.current.scale.setScalar(pulse);
  });

  return <group ref={groupRef} />;
};

const Starfield = ({ count = 1500 }: { count?: number }) => {
  const starsRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!starsRef.current) return;
    const group = starsRef.current;
    group.clear();

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const radius = 10 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      sizes[i] = Math.random() * 1.5 + 0.5;

      const colorChoice = Math.random();
      if (colorChoice < 0.4) {
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 1.0; colors[i * 3 + 2] = 1.0;
      } else if (colorChoice < 0.6) {
        colors[i * 3] = 0.6; colors[i * 3 + 1] = 0.8; colors[i * 3 + 2] = 1.0;
      } else if (colorChoice < 0.8) {
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.6; colors[i * 3 + 2] = 1.0;
      } else {
        colors[i * 3] = 0.4; colors[i * 3 + 1] = 0.9; colors[i * 3 + 2] = 1.0;
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    group.add(points);

    return () => {
      group.remove(points);
      geometry.dispose();
      material.dispose();
    };
  }, [count]);

  useFrame((state) => {
    if (!starsRef.current) return;
    const t = state.clock.getElapsedTime();
    starsRef.current.rotation.y = t * 0.002;
    starsRef.current.rotation.x = t * 0.001;
  });

  return <group ref={starsRef} />;
};

const Nebula = ({ layers = 2 }: { layers?: number }) => {
  const nebulaRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!nebulaRef.current) return;
    const group = nebulaRef.current;
    group.clear();

    const disposables: { geometry: THREE.BufferGeometry; material: THREE.Material }[] = [];

    for (let i = 0; i < layers; i++) {
      const geometry = new THREE.SphereGeometry(15 + i * 3, 32, 32);
      const material = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0x1e3a5f : 0x4c1d95,
        transparent: true,
        opacity: 0.03 + i * 0.01,
        side: THREE.BackSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.scale.setScalar(1 + i * 0.2);
      group.add(mesh);
      disposables.push({ geometry, material });
    }

    return () => {
      group.clear();
      disposables.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
    };
  }, [layers]);

  useFrame((state) => {
    if (!nebulaRef.current) return;
    const t = state.clock.getElapsedTime();
    nebulaRef.current.rotation.y = t * 0.0005;
    nebulaRef.current.rotation.x = Math.sin(t * 0.1) * 0.02;
    nebulaRef.current.children.forEach((child, i) => {
      if (child instanceof THREE.Mesh) {
        child.scale.setScalar(1 + Math.sin(t * 0.2 + i) * 0.02);
      }
    });
  });

  return <group ref={nebulaRef} />;
};

const ParticleField = ({ count = 800 }: { count?: number }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const quality = getCachedQualityConfig();

  useEffect(() => {
    if (!pointsRef.current || quality.particleCount === 0) return;

    const actualCount = Math.min(count, quality.particleCount);
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(actualCount * 3);
    const velocities = new Float32Array(actualCount * 3);
    const lifetimes = new Float32Array(actualCount);

    for (let i = 0; i < actualCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;

      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;

      lifetimes[i] = Math.random() * Math.PI * 2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('lifetime', new THREE.BufferAttribute(lifetimes, 1));

    const material = new THREE.PointsMaterial({
      size: 0.06,
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    pointsRef.current.geometry = geometry;
    pointsRef.current.material = material;

    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [count, quality.particleCount]);

  useFrame((_, delta) => {
    if (!pointsRef.current || !pointsRef.current.geometry.attributes.position) return;
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const velocities = pointsRef.current.geometry.attributes.velocity.array as Float32Array;
    const lifetimes = pointsRef.current.geometry.attributes.lifetime.array as Float32Array;

    for (let i = 0; i < positions.length / 3; i++) {
      positions[i * 3] += velocities[i * 3] * delta * 60;
      positions[i * 3 + 1] += velocities[i * 3 + 1] * delta * 60;
      positions[i * 3 + 2] += velocities[i * 3 + 2] * delta * 60;

      lifetimes[i] += delta * 0.5;

      if (Math.abs(positions[i * 3]) > 5 || Math.abs(positions[i * 3 + 1]) > 5 || Math.abs(positions[i * 3 + 2]) > 5) {
        positions[i * 3] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return <points ref={pointsRef} />;
};

const SceneContent = ({ quality }: { quality: QualityConfig }) => {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[5, 10, 7]}
        intensity={quality.enableShadows ? 2.5 : 1.5}
        castShadow={quality.enableShadows}
        shadow-mapSize-width={quality.tier === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality.tier === 'high' ? 2048 : 1024}
        shadow-camera-near={0.1}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.001}
      />
      <directionalLight position={[-5, 5, -7]} intensity={0.8} color="#22d3ee" />
      <pointLight position={[0, 3, 5]} intensity={0.5} color="#a78bfa" distance={20} decay={2} />

      {quality.nebulaLayers > 0 && <Nebula layers={quality.nebulaLayers} />}
      {quality.starCount > 0 && <Starfield count={quality.starCount} />}
      {quality.particleCount > 0 && <ParticleField count={quality.particleCount} />}

      <NGeometry />

      <Html
        transform
        position={[0, -1.8, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        style={{
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <div style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontWeight: 300,
          fontSize: '0.35rem',
          letterSpacing: '0.4em',
          textTransform: 'uppercase',
          color: '#67e8f9',
          textShadow: '0 0 10px rgba(34, 211, 238, 0.5)',
          whiteSpace: 'nowrap',
        }}>
          TOOLNOVA
        </div>
      </Html>

      <Html
        transform
        position={[0, -2.2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        style={{
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <div style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontWeight: 400,
          fontSize: '0.18rem',
          letterSpacing: '0.15em',
          color: '#93c5fd',
          opacity: 0.8,
          whiteSpace: 'nowrap',
        }}>
          One Universe. Every Tool You Need.
        </div>
      </Html>
    </>
  );
};

export function NEmblem({
  size = 400,
  quality: qualityProp,
  className = '',
  ariaLabel = 'TOOLNOVA 3D Emblem',
}: NEmblemProps) {
  const quality = qualityProp || getCachedQualityConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      applyQualityToCanvas(canvasRef.current, quality);
    }
  }, [quality]);

  if (quality.tier === 'static') {
    return (
      <div
        ref={containerRef}
        className={`n-emblem-static ${className}`}
        role="img"
        aria-label={ariaLabel}
        style={{
          width: size,
          height: size,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, var(--color-space-900) 0%, var(--color-space-800) 100%)',
          borderRadius: 'var(--radius-2xl)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div style={{
          width: size * 0.5,
          height: size * 0.5,
          background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: size * 0.25,
          color: 'white',
          letterSpacing: '-0.02em',
          boxShadow: 'var(--shadow-primary)',
        }}>
          N
        </div>
        <div style={{
          marginTop: size * 0.08,
          fontWeight: 300,
          fontSize: size * 0.055,
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          color: 'var(--color-text-muted)',
        }}>
          TOOLNOVA
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`n-emblem-canvas ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={ariaLabel}
    >
      <Canvas
        ref={canvasRef}
        camera={{ position: [0, 0, 8], fov: 35 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', display: 'block' }}
        shadows={quality.enableShadows}
      >
        <SceneContent quality={quality} />
        {quality.tier !== 'reduced' && quality.tier !== 'static' && <OrbitControls enableZoom={false} enablePan={false} autoRotate={true} autoRotateSpeed={0.3} />}
      </Canvas>
    </div>
  );
}

function applyQualityToCanvas(canvas: HTMLCanvasElement, config: QualityConfig): void {
  if (config.tier === 'static') {
    canvas.style.display = 'none';
  }
}