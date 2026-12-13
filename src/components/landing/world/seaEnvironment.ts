import * as THREE from 'three';

export interface SeaEnvironmentHandle {
  group: THREE.Group;
  update: (time: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

function createGradientBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0.0, '#38cae6');
    grad.addColorStop(0.32, '#1385a8');
    grad.addColorStop(0.72, '#09456b');
    grad.addColorStop(1.0, '#052942');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSunbeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0.0, 'rgba(186, 244, 255, 0.42)');
    grad.addColorStop(0.45, 'rgba(125, 211, 232, 0.16)');
    grad.addColorStop(1.0, 'rgba(19, 133, 168, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Soft horizontal falloff
    ctx.globalCompositeOperation = 'destination-in';
    const horiz = ctx.createLinearGradient(0, 0, canvas.width, 0);
    horiz.addColorStop(0.0, 'rgba(0,0,0,0)');
    horiz.addColorStop(0.5, 'rgba(0,0,0,1)');
    horiz.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = horiz;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates pure sea water environment: sunlit-to-deep-sea gradient,
 * undulating caustic water layers, and swaying volumetric sunbeams.
 */
export function createSeaEnvironment(scene: THREE.Scene): SeaEnvironmentHandle {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  // Reduced fog density so depth layers stay clear
  scene.fog = new THREE.FogExp2('#0c5b7d', 0.014);

  const bgTex = createGradientBackdropTexture();
  disposables.push(bgTex);
  scene.background = bgTex;

  // Undulating caustic water layers (pure water, no animals or plants)
  const layerConfigs = [
    { y: 11.5, z: -14, color: '#5be0f7', opacity: 0.24, scale: 1.0, speed: 0.45 },
    { y: 7.5, z: -20, color: '#2cb8d8', opacity: 0.16, scale: 1.25, speed: 0.32 },
  ];

  const causticPlanes: Array<{
    mesh: THREE.Mesh;
    basePositions: Float32Array;
    speed: number;
  }> = [];

  for (const cfg of layerConfigs) {
    const geom = new THREE.PlaneGeometry(75 * cfg.scale, 46 * cfg.scale, 36, 24);
    const mat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: cfg.opacity,
      wireframe: false,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.rotation.x = -Math.PI / 2.25;
    mesh.position.set(0, cfg.y, cfg.z);

    const posAttr = geom.attributes.position as THREE.BufferAttribute;
    const basePositions = new Float32Array(posAttr.array.length);
    basePositions.set(posAttr.array as Float32Array);

    group.add(mesh);
    causticPlanes.push({ mesh, basePositions, speed: cfg.speed });
    disposables.push(geom, mat);
  }

  // Swaying volumetric sunbeams
  const beamTex = createSunbeamTexture();
  disposables.push(beamTex);

  const beams: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseRotZ: number;
    phase: number;
  }> = [];

  const beamCount = 6;
  for (let i = 0; i < beamCount; i++) {
    const width = 4.5 + (i % 3) * 1.8;
    const height = 34;
    const geom = new THREE.PlaneGeometry(width, height);
    const mat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.28 - (i % 2) * 0.06,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geom, mat);
    const baseX = -15 + i * 6.2;
    const baseRotZ = -0.18 + (i % 3) * 0.05;
    mesh.position.set(baseX, 3.5, -12 - (i % 3) * 4);
    mesh.rotation.z = baseRotZ;
    group.add(mesh);

    beams.push({ mesh, baseX, baseRotZ, phase: i * 1.15 });
    disposables.push(geom, mat);
  }

  scene.add(group);

  const update = (time: number, reducedMotion: boolean) => {
    if (reducedMotion) return;

    for (const layer of causticPlanes) {
      const posAttr = layer.mesh.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const base = layer.basePositions;
      const t = time * layer.speed;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = base[i];
        const by = base[i + 1];
        arr[i + 2] =
          base[i + 2] +
          Math.sin(bx * 0.22 + t) * 0.55 +
          Math.cos(by * 0.28 + t * 0.85) * 0.45;
      }
      posAttr.needsUpdate = true;
    }

    for (const beam of beams) {
      beam.mesh.rotation.z = beam.baseRotZ + Math.sin(time * 0.28 + beam.phase) * 0.045;
      beam.mesh.position.x = beam.baseX + Math.cos(time * 0.2 + beam.phase) * 0.6;
    }
  };

  const dispose = () => {
    scene.remove(group);
    scene.background = null;
    scene.fog = null;
    for (const item of disposables) {
      item.dispose();
    }
  };

  return { group, update, dispose };
}
