import * as THREE from 'three';

export interface MotesHandle {
  update: (delta: number, time: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

function createGlossyBubbleTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.44;

    // Translucent sky-blue body
    const bodyGrad = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
    bodyGrad.addColorStop(0.0, 'rgba(125, 211, 232, 0.08)');
    bodyGrad.addColorStop(0.72, 'rgba(56, 202, 230, 0.24)');
    bodyGrad.addColorStop(0.92, 'rgba(186, 244, 255, 0.72)');
    bodyGrad.addColorStop(1.0, 'rgba(186, 244, 255, 0.0)');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Crisp outer rim
    ctx.strokeStyle = 'rgba(210, 248, 255, 0.88)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
    ctx.stroke();

    // Upper-left specular highlight
    const specGrad = ctx.createRadialGradient(
      cx - r * 0.36,
      cy - r * 0.36,
      1,
      cx - r * 0.36,
      cy - r * 0.36,
      r * 0.34
    );
    specGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.95)');
    specGrad.addColorStop(0.5, 'rgba(224, 249, 255, 0.55)');
    specGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.arc(cx - r * 0.36, cy - r * 0.36, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createMicroBubbleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.42;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0.0, 'rgba(215, 250, 255, 0.9)');
    grad.addColorStop(0.45, 'rgba(125, 211, 232, 0.45)');
    grad.addColorStop(1.0, 'rgba(56, 202, 230, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

interface BubbleParticleData {
  baseX: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
}

export function createOceanMotes(scene: THREE.Scene): MotesHandle {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const glossyTex = createGlossyBubbleTexture();
  const microTex = createMicroBubbleTexture();
  disposables.push(glossyTex, microTex);

  // Foreground layer: rising glossy sky-blue bubbles
  const fgCount = 58;
  const fgGeom = new THREE.BufferGeometry();
  const fgPositions = new Float32Array(fgCount * 3);
  const fgData: BubbleParticleData[] = [];

  for (let i = 0; i < fgCount; i++) {
    const x = (Math.random() - 0.5) * 32;
    const y = (Math.random() - 0.5) * 26;
    const z = -2 + Math.random() * 9; // foreground in front of micro-bubbles
    fgPositions[i * 3] = x;
    fgPositions[i * 3 + 1] = y;
    fgPositions[i * 3 + 2] = z;
    fgData.push({
      baseX: x,
      speed: 1.1 + Math.random() * 1.4,
      swayAmp: 0.25 + Math.random() * 0.45,
      swayFreq: 0.7 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
    });
  }

  fgGeom.setAttribute('position', new THREE.BufferAttribute(fgPositions, 3));
  const fgMat = new THREE.PointsMaterial({
    map: glossyTex,
    size: 0.92,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const fgPoints = new THREE.Points(fgGeom, fgMat);
  group.add(fgPoints);
  disposables.push(fgGeom, fgMat);

  // Background layer: finer shimmering aqua micro-bubbles
  const bgCount = 140;
  const bgGeom = new THREE.BufferGeometry();
  const bgPositions = new Float32Array(bgCount * 3);
  const bgData: BubbleParticleData[] = [];

  for (let i = 0; i < bgCount; i++) {
    const x = (Math.random() - 0.5) * 44;
    const y = (Math.random() - 0.5) * 30;
    const z = -16 + Math.random() * 12;
    bgPositions[i * 3] = x;
    bgPositions[i * 3 + 1] = y;
    bgPositions[i * 3 + 2] = z;
    bgData.push({
      baseX: x,
      speed: 0.55 + Math.random() * 0.75,
      swayAmp: 0.15 + Math.random() * 0.25,
      swayFreq: 0.5 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
    });
  }

  bgGeom.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
  const bgMat = new THREE.PointsMaterial({
    map: microTex,
    size: 0.34,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const bgPoints = new THREE.Points(bgGeom, bgMat);
  group.add(bgPoints);
  disposables.push(bgGeom, bgMat);

  scene.add(group);

  const updateLayer = (
    geom: THREE.BufferGeometry,
    data: BubbleParticleData[],
    delta: number,
    time: number,
    yMin: number,
    yMax: number
  ) => {
    const attr = geom.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      let y = arr[i * 3 + 1] + d.speed * delta;
      if (y > yMax) {
        y = yMin;
      }
      arr[i * 3] = d.baseX + Math.sin(time * d.swayFreq + d.phase) * d.swayAmp;
      arr[i * 3 + 1] = y;
    }
    attr.needsUpdate = true;
  };

  const update = (delta: number, time: number, reducedMotion: boolean) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    updateLayer(fgGeom, fgData, dt, time, -13, 13);
    updateLayer(bgGeom, bgData, dt, time, -15, 15);
  };

  const dispose = () => {
    scene.remove(group);
    for (const item of disposables) {
      item.dispose();
    }
  };

  return { update, dispose };
}
