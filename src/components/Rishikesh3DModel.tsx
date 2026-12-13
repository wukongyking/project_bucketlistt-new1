'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Camera,
  Compass,
  ExternalLink,
  Images,
  MapPin,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Star,
  Sun,
  X,
} from 'lucide-react';
import {
  ActivityFocusId,
  RISHIKESH_CAMERA_PRESETS,
  RISHIKESH_OVERVIEW_PRESET,
  RISHIKESH_SURROUNDING_SPOTS,
  SurroundingPhotoSpot,
} from '../data/rishikeshSceneData';
import { buildGoogleDirectionsUrl, formatDistance } from '../utils/geo';
import { PovVideo } from '../types/explore';

interface Rishikesh3DModelProps {
  focusId: ActivityFocusId;
  onSelectFocus: (id: ActivityFocusId) => void;
  povVideos: PovVideo[];
  onBookSlug?: (slug: string) => void;
}

interface ProjectedPin {
  spot: SurroundingPhotoSpot;
  x: number;
  y: number;
  visible: boolean;
}

interface RaftUnit {
  group: THREE.Group;
  paddles: THREE.Object3D[];
  wakeParticles: THREE.Mesh[];
  offset: number;
  speed: number;
}

interface InspectedPoint {
  x: number;
  y: number;
  z: number;
  lat: number;
  lng: number;
  elevationMeters: number;
  nearestSpot: SurroundingPhotoSpot;
  distanceMeters: number;
}

interface RealPhotoItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  focusId: ActivityFocusId;
}

const REAL_RISHIKESH_GALLERY: RealPhotoItem[] = [
  {
    id: 'real-morning',
    title: 'Golden Morning Rafting',
    subtitle: 'Mist & morning sun over Ganga & Lakshman Jhula',
    url: '/media/rishikesh/morning-rafting.jpg',
    focusId: 'rafting',
  },
  {
    id: 'real-jhula',
    title: 'Lakshman Jhula & Ghats',
    subtitle: 'Suspension bridge, Tera Manzil temple & cobble bank',
    url: '/media/rishikesh/lakshman-jhula.png',
    focusId: 'zipline',
  },
  {
    id: 'real-rapids',
    title: 'Shivpuri White-Water Rapids',
    subtitle: 'Turquoise Ganga rapids & canyon cliffs',
    url: '/media/rishikesh/rafting-rapids.png',
    focusId: 'rafting',
  },
  {
    id: 'real-bend',
    title: 'Emerald Ganga Gorge',
    subtitle: 'Boulder riverbanks & lush Himalayan hills',
    url: '/media/rishikesh/ganga-bend.png',
    focusId: 'bungee',
  },
  {
    id: 'real-crew',
    title: 'Forest Valley Dispatch',
    subtitle: 'Group rafting along forested mountain slopes',
    url: '/media/rishikesh/rafting-crew.png',
    focusId: 'overview',
  },
];

function riverCenterX(z: number): number {
  return Math.sin(z * 0.11) * 4.5 + Math.cos(z * 0.05) * 1.4;
}

function terrainHeight(x: number, z: number): number {
  const rx = riverCenterX(z);
  const distFromRiver = Math.abs(x - rx);

  if (distFromRiver < 2.75) {
    return 0.18 + (distFromRiver / 2.75) * 0.75;
  }

  const bankFactor = Math.max(0, distFromRiver - 2.75);
  const canyonWall = Math.pow(Math.min(bankFactor / 19, 1.45), 1.35) * 16.5;
  const ridgeNoise =
    Math.sin(x * 0.19 + z * 0.15) * 1.65 +
    Math.cos(x * 0.37 - z * 0.27) * 0.85 +
    Math.sin(z * 0.11) * 1.15 +
    Math.cos(x * 0.72 + z * 0.61) * 0.28;

  const radial = Math.hypot(x, z);
  const outerLift = radial > 32 ? Math.pow((radial - 32) / 14, 1.35) * 5.2 : 0;

  return 0.92 + canyonWall + outerLift + Math.max(-0.2, ridgeNoise * Math.min(bankFactor / 3.8, 1));
}

function worldToRishikeshLatLng(x: number, z: number): { lat: number; lng: number } {
  return {
    lat: 30.1292 - z * 0.00048,
    lng: 78.3827 + x * 0.00054,
  };
}

function createRealisticSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Realistic natural morning alpine sky (crisp atmospheric perspective, not cartoonish)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
    skyGrad.addColorStop(0.0, '#3b6696');
    skyGrad.addColorStop(0.28, '#6f9ac4');
    skyGrad.addColorStop(0.5, '#b6cde0');
    skyGrad.addColorStop(0.62, '#e3ded6');
    skyGrad.addColorStop(0.75, '#d7dde3');
    skyGrad.addColorStop(1.0, '#cbd5e1');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle realistic high-altitude cloud haze
    for (let i = 0; i < 26; i++) {
      const cx = (i * 97) % 1024;
      const cy = 78 + ((i * 37) % 120);
      const rx = 68 + (i % 4) * 34;
      const ry = 10 + (i % 3) * 6;
      const cGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cGrad.addColorStop(0, 'rgba(248, 250, 252, 0.28)');
      cGrad.addColorStop(1, 'rgba(248, 250, 252, 0)');
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant snow-capped Garhwal Himalayas in natural hazy slate-white
    ctx.fillStyle = 'rgba(203, 218, 232, 0.65)';
    ctx.beginPath();
    ctx.moveTo(0, 512);
    for (let x = 0; x <= 1024; x += 4) {
      const peak =
        274 -
        Math.abs(Math.sin(x * 0.0085)) * 42 -
        Math.max(0, Math.cos(x * 0.022)) * 18;
      ctx.lineTo(x, peak);
    }
    ctx.lineTo(1024, 512);
    ctx.closePath();
    ctx.fill();

    // Realistic atmospheric mountain ridge layers
    const layers: Array<{ baseY: number; amp: number; freq: number; color: string }> = [
      { baseY: 294, amp: 36, freq: 0.012, color: 'rgba(92, 114, 130, 0.65)' },
      { baseY: 314, amp: 28, freq: 0.018, color: 'rgba(65, 86, 78, 0.78)' },
      { baseY: 334, amp: 22, freq: 0.025, color: 'rgba(48, 68, 52, 0.88)' },
    ];
    layers.forEach((layer, idx) => {
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, 512);
      for (let x = 0; x <= 1024; x += 4) {
        const y =
          layer.baseY -
          Math.abs(Math.sin(x * layer.freq + idx * 1.7)) * layer.amp -
          Math.sin(x * layer.freq * 2.3 + idx) * (layer.amp * 0.35);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(1024, 512);
      ctx.closePath();
      ctx.fill();
    });

    // Subtle morning atmospheric mist along base
    const mistGrad = ctx.createLinearGradient(0, 295, 0, 400);
    mistGrad.addColorStop(0, 'rgba(226, 232, 240, 0)');
    mistGrad.addColorStop(0.55, 'rgba(226, 232, 240, 0.45)');
    mistGrad.addColorStop(1, 'rgba(218, 226, 234, 0.94)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 295, 1024, 110);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createSatelliteGroundTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Neutral base so vertex earth tones blend into realistic satellite texture
    ctx.fillStyle = '#cfcfcf';
    ctx.fillRect(0, 0, 1024, 1024);

    // Fine foliage canopy mottling & rock scree grain
    for (let i = 0; i < 14000; i++) {
      const x = (i * 127.31) % 1024;
      const y = (i * 283.73) % 1024;
      const r = 1.2 + (i % 6) * 0.85;
      const shade = 148 + ((i * 31) % 85);
      ctx.fillStyle = `rgba(${shade}, ${shade - 2}, ${shade - 6}, 0.28)`;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.35, r * 0.9, (i % 9) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle rock fracture strata & natural terrain veins
    ctx.strokeStyle = 'rgba(72, 68, 62, 0.14)';
    ctx.lineWidth = 1.2;
    for (let s = 0; s < 140; s++) {
      const sx = (s * 83) % 1024;
      const sy = (s * 149) % 1024;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 28 + (s % 25), sy + ((s % 2 === 0 ? 1 : -1) * (10 + (s % 14))));
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return tex;
}

function createWaterRippleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 950; i++) {
      const x = (i * 47.3) % 512;
      const y = (i * 113.9) % 512;
      const w = 12 + (i % 26);
      const h = 2.5 + (i % 5);
      const lum = i % 2 === 0 ? 225 : 65;
      ctx.fillStyle = `rgba(${lum}, ${lum}, ${lum}, 0.16)`;
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 16);
  return tex;
}

function createFacadeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ece7df';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = 'rgba(100, 116, 139, 0.28)';
    for (let y = 0; y < 256; y += 64) {
      ctx.fillRect(0, y, 256, 6);
    }

    ctx.fillStyle = '#334155';
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const wx = 18 + col * 60;
        const wy = 20 + row * 64;
        ctx.beginPath();
        ctx.roundRect(wx, wy, 22, 32, [10, 10, 2, 2]);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createWaterfallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, 'rgba(148, 210, 220, 0.35)');
    grad.addColorStop(0.5, 'rgba(241, 245, 249, 0.92)');
    grad.addColorStop(1, 'rgba(148, 210, 220, 0.35)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);

    for (let i = 0; i < 110; i++) {
      const x = (i * 17) % 128;
      const y = (i * 41) % 256;
      const h = 16 + (i % 24);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(x, y, 2.5, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createArticulatedJumper(): THREE.Group {
  const person = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.65 });
  const vestMat = new THREE.MeshStandardMaterial({
    color: '#ea580c',
    emissive: '#9a3412',
    emissiveIntensity: 0.25,
    roughness: 0.4,
  });
  const helmetMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 });

  // Torso + safety harness vest
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.42, 6, 10), vestMat);
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), helmetMat);
  head.position.y = 0.45;
  head.castShadow = true;

  // Outstretched arms in swan-dive posture
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.45, 4, 8), suitMat);
  armL.rotation.z = 1.15;
  armL.position.set(-0.34, 0.18, 0);

  const armR = armL.clone();
  armR.rotation.z = -1.15;
  armR.position.set(0.34, 0.18, 0);

  // Legs bound at ankle harness
  const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.5, 6, 8), suitMat);
  legs.position.y = -0.5;

  person.add(torso, head, armL, armR, legs);
  return person;
}

function createInflatableRaft(
  hullColor: string,
  helmetColor: string,
  jacketColor: string
): { group: THREE.Group; paddles: THREE.Object3D[]; wakeParticles: THREE.Mesh[] } {
  const group = new THREE.Group();
  const paddles: THREE.Object3D[] = [];
  const wakeParticles: THREE.Mesh[] = [];

  const hullMat = new THREE.MeshStandardMaterial({
    color: hullColor,
    roughness: 0.38,
    metalness: 0.08,
  });

  const sideL = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.45, 8, 12), hullMat);
  sideL.rotation.x = Math.PI / 2;
  sideL.position.set(-0.48, 0.2, 0);
  sideL.castShadow = true;

  const sideR = sideL.clone();
  sideR.position.set(0.48, 0.2, 0);

  const bow = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.76, 8, 12), hullMat);
  bow.rotation.z = Math.PI / 2;
  bow.position.set(0, 0.25, 0.8);
  bow.castShadow = true;

  const stern = bow.clone();
  stern.position.set(0, 0.22, -0.8);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.14, 1.55),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 })
  );
  floor.position.y = 0.09;

  group.add(sideL, sideR, bow, stern, floor);

  const jacketMat = new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.45 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: helmetColor, roughness: 0.25 });
  const paddleMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.35 });

  const crewOffsets: Array<[number, number, number]> = [
    [-0.38, 0.4, 0.45],
    [0.38, 0.4, 0.45],
    [-0.38, 0.4, 0.0],
    [0.38, 0.4, 0.0],
    [-0.38, 0.4, -0.45],
    [0.38, 0.4, -0.45],
  ];

  crewOffsets.forEach(([cx, cy, cz]) => {
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.3, 10), jacketMat);
    torso.position.set(cx, cy, cz);
    torso.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), helmetMat);
    head.position.set(cx, cy + 0.22, cz);
    head.castShadow = true;

    const paddlePivot = new THREE.Group();
    paddlePivot.position.set(cx + Math.sign(cx) * 0.12, cy + 0.05, cz);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.85, 6), paddleMat);
    shaft.rotation.z = Math.sign(cx) * -0.55;
    shaft.position.set(Math.sign(cx) * 0.2, -0.2, 0);
    paddlePivot.add(shaft);

    group.add(torso, head, paddlePivot);
    paddles.push(paddlePivot);
  });

  const wakeMat = new THREE.MeshBasicMaterial({
    color: '#f1f5f9',
    transparent: true,
    opacity: 0.55,
  });
  for (let w = 0; w < 6; w++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.28 + w * 0.05, 8, 6), wakeMat);
    puff.scale.set(1.5, 0.2, 1.9);
    puff.position.set((w % 2 === 0 ? -1 : 1) * 0.34, 0.02, -1.1 - w * 0.42);
    group.add(puff);
    wakeParticles.push(puff);
  }

  // Scale rafts up 1.38x so they are crisp and immediately visible in the gorge
  group.scale.setScalar(1.38);
  return { group, paddles, wakeParticles };
}

function buildSuspensionBridge(
  zPos: number,
  towerColor: string,
  accentColor: string,
  deckY: number
): THREE.Group {
  const bridge = new THREE.Group();
  const rx = riverCenterX(zPos);
  const spanHalf = 6.3;

  const towerMat = new THREE.MeshStandardMaterial({ color: towerColor, roughness: 0.6 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5 });
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#94a3b8',
    metalness: 0.72,
    roughness: 0.28,
  });

  [-spanHalf, spanHalf].forEach((dx) => {
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 5.6, 0.42), towerMat);
    pillarL.position.set(rx + dx, deckY - 0.6, zPos - 0.65);
    const pillarR = pillarL.clone();
    pillarR.position.z = zPos + 0.65;
    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.52, 1.82), accentMat);
    archBeam.position.set(rx + dx, deckY + 2.2, zPos);
    const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.65, 4), accentMat);
    topCap.rotation.y = Math.PI / 4;
    topCap.position.set(rx + dx, deckY + 2.75, zPos);
    pillarL.castShadow = true;
    pillarR.castShadow = true;
    bridge.add(pillarL, pillarR, archBeam, topCap);
  });

  const deckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(rx - spanHalf - 0.85, deckY - 0.25, zPos),
    new THREE.Vector3(rx, deckY + 0.38, zPos),
    new THREE.Vector3(rx + spanHalf + 0.85, deckY - 0.25, zPos),
  ]);
  const deckGeo = new THREE.TubeGeometry(deckCurve, 28, 0.22, 6, false);
  deckGeo.scale(1, 0.24, 2.2);
  const deckMesh = new THREE.Mesh(deckGeo, steelMat);
  deckMesh.castShadow = true;
  bridge.add(deckMesh);

  [-0.65, 0.65].forEach((zOff) => {
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx - spanHalf, deckY + 2.15, zPos + zOff),
      new THREE.Vector3(rx, deckY + 0.68, zPos + zOff),
      new THREE.Vector3(rx + spanHalf, deckY + 2.15, zPos + zOff),
    ]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 32, 0.036, 6, false), steelMat);
    bridge.add(cable);

    for (let s = 1; s <= 11; s++) {
      const u = s / 12;
      const topP = cableCurve.getPoint(u);
      const botP = deckCurve.getPoint(u);
      const len = Math.max(0.2, topP.y - botP.y);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 4), steelMat);
      rod.position.set(topP.x, botP.y + len / 2, zPos + zOff);
      bridge.add(rod);
    }
  });

  return bridge;
}

function buildTop10Landmarks(
  facadeTex: THREE.CanvasTexture,
  waterfallTex: THREE.CanvasTexture
): {
  root: THREE.Group;
  aartiLights: THREE.PointLight[];
  waterfallMist: THREE.Mesh[];
} {
  const root = new THREE.Group();
  const aartiLights: THREE.PointLight[] = [];
  const waterfallMist: THREE.Mesh[] = [];

  // 1. Lakshman Jhula (z = -10) + Tera Manzil 13-Story Temple in realistic sandstone tones
  root.add(buildSuspensionBridge(-10, '#e2e8f0', '#9a3412', 5.65));

  const rxL = riverCenterX(-10);
  const tx = rxL + 8.4;
  const tz = -11.5;
  const baseY = terrainHeight(tx, tz);
  const tierColors = ['#dfd3c3', '#d6c2a8', '#cbb190', '#c29770', '#a87049', '#8a5233'];
  tierColors.forEach((col, idx) => {
    const w = 2.1 - idx * 0.27;
    const h = 0.78;
    const tier = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, w),
      new THREE.MeshStandardMaterial({ color: col, map: facadeTex, roughness: 0.72 })
    );
    tier.position.set(tx, baseY + 0.35 + idx * 0.72, tz);
    tier.castShadow = true;
    tier.receiveShadow = true;
    root.add(tier);
  });
  const kalash = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.9, 8),
    new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.65, roughness: 0.25 })
  );
  kalash.position.set(tx, baseY + 4.85, tz);
  root.add(kalash);

  // Realistic stone & plastered Tapovan riverside structures (no neon pastels)
  const ghatBuildings: Array<[number, number, string, number]> = [
    [1.8, -2.1, '#dcd5c9', 1.45],
    [3.1, -0.7, '#cbd5e1', 1.7],
    [1.8, 0.8, '#d4c8be', 1.35],
    [3.2, 2.0, '#c7b8a8', 1.55],
  ];
  ghatBuildings.forEach(([dx, dz, col, h]) => {
    const bx = tx + dx;
    const bz = tz + dz;
    const by = terrainHeight(bx, bz);
    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, h, 1.18),
      new THREE.MeshStandardMaterial({ color: col, map: facadeTex, roughness: 0.78 })
    );
    bldg.position.set(bx, by + h * 0.45, bz);
    bldg.castShadow = true;
    bldg.receiveShadow = true;
    root.add(bldg);
  });

  // 2. Ram Jhula (z = 13.5) + Triveni Ghat + Parmarth Niketan + Shiva Monument
  root.add(buildSuspensionBridge(13.5, '#cbd5e1', '#334155', 5.25));

  const rxR = riverCenterX(13.5);
  const ghatStepMat = new THREE.MeshStandardMaterial({ color: '#d6d0c4', roughness: 0.84 });
  for (let st = 0; st < 5; st++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.26, 8.2), ghatStepMat);
    step.position.set(rxR + 3.0 + st * 0.55, 1.0 + st * 0.26, 13.0);
    step.receiveShadow = true;
    root.add(step);
  }

  const parmarthX = rxR + 6.4;
  const parmarthZ = 12.2;
  const parmarthY = terrainHeight(parmarthX, parmarthZ);

  const ashramMain = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 1.8, 4.4),
    new THREE.MeshStandardMaterial({ color: '#e6dfd5', map: facadeTex, roughness: 0.72 })
  );
  ashramMain.position.set(parmarthX + 1.2, parmarthY + 0.75, parmarthZ);
  ashramMain.castShadow = true;
  ashramMain.receiveShadow = true;
  root.add(ashramMain);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 1.0, 0.9, 12),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55 })
  );
  pedestal.position.set(rxR + 3.8, 2.25, 14.6);
  const statueBody = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.2, 10),
    new THREE.MeshStandardMaterial({ color: '#eae2d6', roughness: 0.5 })
  );
  statueBody.position.set(rxR + 3.8, 3.25, 14.6);
  const statueHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 12),
    new THREE.MeshStandardMaterial({ color: '#eae2d6', roughness: 0.5 })
  );
  statueHead.position.set(rxR + 3.8, 3.98, 14.6);
  statueBody.castShadow = true;
  root.add(pedestal, statueBody, statueHead);

  for (let d = 0; d < 4; d++) {
    const lz = 10.6 + d * 1.65;
    const diya = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#f59e0b' })
    );
    diya.position.set(rxR + 2.95, 1.35, lz);
    root.add(diya);
    if (d % 2 === 0) {
      const aLight = new THREE.PointLight('#fb923c', 2.4, 7);
      aLight.position.set(rxR + 2.95, 1.85, lz);
      root.add(aLight);
      aartiLights.push(aLight);
    }
  }

  // 3. The Beatles Ashram (Chaurasi Kutia weathered stone domes)
  const domeMat = new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.85 });
  const domeTrimMat = new THREE.MeshStandardMaterial({ color: '#57534e', roughness: 0.7 });
  const domeCoords: Array<[number, number]> = [
    [11.2, 3.2],
    [12.9, 4.4],
    [11.5, 5.7],
    [13.4, 6.2],
  ];
  domeCoords.forEach(([bx, bz]) => {
    const by = terrainHeight(bx, bz);
    const pod = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      domeMat
    );
    pod.position.set(bx, by + 0.15, bz);
    pod.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.14, 14), domeTrimMat);
    band.position.set(bx, by + 0.18, bz);
    root.add(pod, band);
  });

  // 4. Neer Garh Waterfall & Emerald Plunge Pool
  const wfX = -14.5;
  const wfZ = -4.0;
  const wfTopY = terrainHeight(wfX - 1.5, wfZ);
  const wfBaseY = terrainHeight(wfX + 2.2, wfZ);

  const cliffBacking = new THREE.Mesh(
    new THREE.DodecahedronGeometry(2.5, 1),
    new THREE.MeshStandardMaterial({ color: '#44403c', roughness: 0.94 })
  );
  cliffBacking.scale.set(0.9, 1.9, 1.35);
  cliffBacking.position.set(wfX - 1.2, (wfTopY + wfBaseY) * 0.5, wfZ);
  cliffBacking.castShadow = true;
  root.add(cliffBacking);

  const chute = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, Math.max(4.6, wfTopY - wfBaseY + 1.2), 1, 8),
    new THREE.MeshBasicMaterial({
      map: waterfallTex,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    })
  );
  chute.position.set(wfX + 0.25, (wfTopY + wfBaseY) * 0.5 + 0.3, wfZ);
  chute.rotation.y = Math.PI / 2;
  chute.rotation.z = -0.18;
  root.add(chute);

  const plungePool = new THREE.Mesh(
    new THREE.CylinderGeometry(2.25, 2.45, 0.2, 20),
    new THREE.MeshPhysicalMaterial({
      color: '#14b8a6',
      roughness: 0.09,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9,
    })
  );
  plungePool.position.set(wfX + 1.4, wfBaseY + 0.15, wfZ);
  root.add(plungePool);

  const wfMistMat = new THREE.MeshBasicMaterial({
    color: '#f1f5f9',
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  for (let m = 0; m < 4; m++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.62 + m * 0.16, 8, 6), wfMistMat);
    puff.position.set(
      wfX + 0.9 + m * 0.3,
      wfBaseY + 0.55 + m * 0.25,
      wfZ + (m % 2 === 0 ? -0.4 : 0.4)
    );
    root.add(puff);
    waterfallMist.push(puff);
  }

  return { root, aartiLights, waterfallMist };
}

export const Rishikesh3DModel: React.FC<Rishikesh3DModelProps> = ({
  focusId,
  onSelectFocus,
  povVideos,
  onBookSlug,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const focusIdRef = useRef<ActivityFocusId>(focusId);
  const activityGroupsRef = useRef<{
    bungee: THREE.Group;
    rafting: THREE.Group;
    zipline: THREE.Group;
    camp: THREE.Group;
    waterfallBeacon: THREE.Group;
    ghatBeacon: THREE.Group;
  } | null>(null);
  const flyTargetRef = useRef<{
    pos: THREE.Vector3;
    lookAt: THREE.Vector3;
    active: boolean;
  } | null>(null);
  const pingTargetRef = useRef<{
    pos: THREE.Vector3;
    active: boolean;
    startedAt: number;
  }>({
    pos: new THREE.Vector3(),
    active: false,
    startedAt: 0,
  });

  const [pins, setPins] = useState<ProjectedPin[]>([]);
  const [activeSpot, setActiveSpot] = useState<SurroundingPhotoSpot | null>(null);
  const [activePov, setActivePov] = useState<PovVideo | null>(null);
  const [activePhoto, setActivePhoto] = useState<RealPhotoItem | null>(null);
  const [inspectedPoint, setInspectedPoint] = useState<InspectedPoint | null>(null);
  const [compassDeg, setCompassDeg] = useState<number>(0);
  const [is2DTopDown, setIs2DTopDown] = useState<boolean>(false);

  useEffect(() => {
    focusIdRef.current = focusId;
    setActiveSpot((prev) => (prev && prev.focusId === focusId ? prev : null));
    setInspectedPoint(null);
    pingTargetRef.current.active = false;

    const groups = activityGroupsRef.current;
    if (groups) {
      groups.bungee.visible = focusId === 'overview' || focusId === 'bungee';
      groups.rafting.visible = focusId === 'overview' || focusId === 'rafting';
      groups.zipline.visible = focusId === 'overview' || focusId === 'zipline';
      groups.camp.visible = focusId === 'overview' || focusId === 'camp';
      groups.waterfallBeacon.visible = focusId === 'waterfall';
      groups.ghatBeacon.visible = focusId === 'ghat';
    }

    const preset =
      focusId === 'overview'
        ? RISHIKESH_OVERVIEW_PRESET
        : RISHIKESH_CAMERA_PRESETS.find((p) => p.id === focusId);
    if (!preset) return;
    setIs2DTopDown(false);
    flyTargetRef.current = {
      pos: new THREE.Vector3(...preset.position),
      lookAt: new THREE.Vector3(...preset.lookAt),
      active: true,
    };
  }, [focusId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#c8dae8');
    scene.fog = new THREE.FogExp2('#d7e2ec', 0.0076);

    const initialPreset =
      RISHIKESH_CAMERA_PRESETS.find((p) => p.id === focusIdRef.current) ||
      RISHIKESH_CAMERA_PRESETS[0];

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.2, 300);
    camera.position.set(...initialPreset.position);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.zoomToCursor = true;
    controls.screenSpacePanning = false;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.minDistance = 6.5;
    controls.maxDistance = 85;
    controls.target.set(...initialPreset.lookAt);
    controlsRef.current = controls;

    const onUserInteract = () => {
      if (flyTargetRef.current) flyTargetRef.current.active = false;
    };
    controls.addEventListener('start', onUserInteract);

    // Natural Atmospheric Sky & Reflections
    const skyTex = createRealisticSkyTexture();
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(155, 48, 32),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(20, 16, 12),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
      )
    );
    const envTarget = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envTarget.texture;

    // Realistic Morning Sunlight + Atmospheric Fill
    const hemiLight = new THREE.HemisphereLight('#dcecf7', '#4a4238', 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#fff4e3', 2.35);
    sunLight.position.set(36, 26, -34);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 135;
    sunLight.shadow.bias = -0.0004;
    const d = 44;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight('#9ec5e8', 0.55);
    fillLight.position.set(-28, 16, 30);
    scene.add(fillLight);

    // Subtle Valley Mist along River Gorge
    const mistMat = new THREE.MeshBasicMaterial({
      color: '#f1f5f9',
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
    });
    const mistMeshes: THREE.Mesh[] = [];
    for (let m = 0; m < 7; m++) {
      const mz = -28 + m * 9;
      const mist = new THREE.Mesh(new THREE.SphereGeometry(4.2, 12, 8), mistMat);
      mist.scale.set(2.1, 0.16, 2.8);
      mist.position.set(riverCenterX(mz), 2.1, mz);
      scene.add(mist);
      mistMeshes.push(mist);
    }

    // 1. Realistic Satellite-Toned Topographic Terrain (High-Res 180x180)
    const terrainGeo = new THREE.PlaneGeometry(92, 92, 180, 180);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    const colors: number[] = [];

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = terrainHeight(x, z);
      posAttr.setY(i, y);

      const dist = Math.abs(x - riverCenterX(z));
      const patch = (Math.sin(x * 0.42 + z * 0.34) + 1) * 0.5;
      const micro = (Math.cos(x * 1.15 - z * 0.95) + 1) * 0.5;
      // Subtle topographic contour shading every ~2.5 units of height
      const contour = Math.abs((y * 0.8) % 1 - 0.5) < 0.035 ? -0.025 : 0;

      if (dist < 3.5) {
        // Natural gravel & sandy river bar
        colors.push(0.58 - patch * 0.08, 0.54 - patch * 0.07, 0.48 - patch * 0.06);
      } else if (dist < 4.7 && y < 3.4) {
        // Weathered canyon bank rock
        colors.push(0.41 + micro * 0.07, 0.37 + micro * 0.06, 0.33 + micro * 0.05);
      } else if (y < 7.5) {
        // Deep realistic conifer/sal Himalayan forest
        colors.push(
          Math.max(0.05, 0.12 + patch * 0.05 + contour),
          Math.max(0.1, 0.25 + patch * 0.07 + contour),
          Math.max(0.05, 0.13 + micro * 0.04 + contour)
        );
      } else if (y < 14.0) {
        // Mid-ridge dark olive pine forest
        colors.push(
          Math.max(0.08, 0.16 + patch * 0.06 + contour),
          Math.max(0.12, 0.28 + patch * 0.07 + contour),
          Math.max(0.07, 0.15 + micro * 0.04 + contour)
        );
      } else {
        // High rocky Himalayan granite ridge
        colors.push(
          0.34 + patch * 0.08 + contour,
          0.33 + patch * 0.07 + contour,
          0.31 + micro * 0.05 + contour
        );
      }
    }
    terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainDetailTex = createSatelliteGroundTexture();
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: terrainDetailTex,
      bumpMap: terrainDetailTex,
      bumpScale: 0.32,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: false,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // 2. Deep Glacial Ganga River + Rapid White-Water Foam
    const riverGeo = new THREE.PlaneGeometry(92, 92, 64, 64);
    riverGeo.rotateX(-Math.PI / 2);
    const riverPos = riverGeo.attributes.position;
    const riverBaseY = new Float32Array(riverPos.count);
    const riverColors: number[] = [];

    for (let i = 0; i < riverPos.count; i++) {
      const rx = riverPos.getX(i);
      const rz = riverPos.getZ(i);
      riverBaseY[i] = riverPos.getY(i);
      const dist = Math.abs(rx - riverCenterX(rz));
      const depthMix = Math.max(0, Math.min(1, 1 - dist / 3.4));
      riverColors.push(
        0.24 - depthMix * 0.18,
        0.58 - depthMix * 0.12,
        0.56 - depthMix * 0.08
      );
    }
    riverGeo.setAttribute('color', new THREE.Float32BufferAttribute(riverColors, 3));

    const waterBumpTex = createWaterRippleTexture();
    const riverMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      bumpMap: waterBumpTex,
      bumpScale: 0.16,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.92,
      transparent: true,
      opacity: 0.9,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.position.y = 1.05;
    riverMesh.receiveShadow = true;
    scene.add(riverMesh);

    const foamCount = 96;
    const foamGeo = new THREE.SphereGeometry(0.28, 8, 6);
    const foamMat = new THREE.MeshBasicMaterial({
      color: '#f1f5f9',
      transparent: true,
      opacity: 0.58,
    });
    const foamMesh = new THREE.InstancedMesh(foamGeo, foamMat, foamCount);
    const foamDummy = new THREE.Object3D();
    const foamSeeds = Array.from({ length: foamCount }, (_, idx) => ({
      zBase: -30 + (idx / foamCount) * 60,
      xOff: Math.sin(idx * 3.7) * 1.1,
      scale: 0.5 + (idx % 5) * 0.2,
      speed: 1.55 + (idx % 3) * 0.45,
    }));
    scene.add(foamMesh);

    // Smooth Natural River Cobbles along Ganga Banks
    const rockCount = 260;
    const rockGeo = new THREE.SphereGeometry(0.3, 10, 8);
    const rockMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.82,
      metalness: 0.04,
      bumpMap: terrainDetailTex,
      bumpScale: 0.08,
    });
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    const rockDummy = new THREE.Object3D();
    const rockColor = new THREE.Color();
    const rockPalette = ['#a8a29e', '#948b80', '#78716c', '#858a91', '#b4aa9c', '#68625c'];
    let rockPlaced = 0;
    for (let i = 0; i < 950 && rockPlaced < rockCount; i++) {
      const rz = -32 + ((i * 5.73) % 64);
      const side = i % 2 === 0 ? 1 : -1;
      const rx = riverCenterX(rz) + side * (2.45 + ((i * 0.39) % 1.55));
      const ry = terrainHeight(rx, rz);
      if (ry < 2.25) {
        rockDummy.position.set(rx, Math.max(ry, 0.94), rz);
        const s = 0.42 + (i % 6) * 0.16;
        rockDummy.scale.set(s * 1.35, s * 0.48, s * 1.05);
        rockDummy.rotation.set((i % 3) * 0.15, i * 0.85, (i % 4) * 0.1);
        rockDummy.updateMatrix();
        rocks.setMatrixAt(rockPlaced, rockDummy.matrix);
        rockColor.set(rockPalette[i % rockPalette.length]);
        rocks.setColorAt(rockPlaced, rockColor);
        rockPlaced++;
      }
    }
    rocks.count = rockPlaced;
    rocks.castShadow = true;
    rocks.receiveShadow = true;
    scene.add(rocks);

    // 3. Realistic Scale Himalayan Conifers (No Cartoon Broccoli Balls!)
    const treeCount = 320;
    const pineGeo = new THREE.ConeGeometry(0.42, 1.55, 7);
    const pineMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.9,
      metalness: 0.01,
      bumpMap: terrainDetailTex,
      bumpScale: 0.1,
    });
    const trees = new THREE.InstancedMesh(pineGeo, pineMat, treeCount);
    const treeDummy = new THREE.Object3D();
    const treeColor = new THREE.Color();
    const treePalette = ['#18301d', '#1f3a23', '#274428', '#2d4b2b', '#142919', '#34522f'];
    let placed = 0;
    for (let i = 0; i < 1100 && placed < treeCount; i++) {
      const tx = Math.sin(i * 12.9898) * 38;
      const tz = Math.cos(i * 78.233) * 38;
      const dist = Math.abs(tx - riverCenterX(tz));
      const ty = terrainHeight(tx, tz);
      if (dist > 4.6 && ty > 2.2 && ty < 17.5) {
        const s = 0.65 + (i % 6) * 0.16;
        treeDummy.position.set(tx, ty + s * 0.68, tz);
        treeDummy.scale.set(s, s * 1.25, s);
        treeDummy.rotation.set((i % 3) * 0.05, i * 0.7, 0);
        treeDummy.updateMatrix();
        trees.setMatrixAt(placed, treeDummy.matrix);
        treeColor.set(treePalette[i % treePalette.length]);
        trees.setColorAt(placed, treeColor);
        placed++;
      }
    }
    trees.count = placed;
    trees.castShadow = true;
    trees.receiveShadow = true;
    scene.add(trees);

    // Helper for crisp Google-Maps-style pulsing ground beacon rings
    const createActivityBeacon = (colorHex: string, radius: number) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.82, radius, 40),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      return ring;
    };

    // 4. ACTIVITY 1: 83m Canyon Bungee Steel Rig + Articulated Jumper + 83m Drop Gauge
    const bungeeGroup = new THREE.Group();
    const cliffY = terrainHeight(-8.5, 2);
    const platformY = Math.max(cliffY + 2.5, 11.5);

    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 5.4, 1.5),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.65, roughness: 0.35 })
    );
    tower.position.set(-9.2, platformY - 2.3, 2);
    tower.castShadow = true;
    bungeeGroup.add(tower);

    const cantilever = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 0.38, 1.45),
      new THREE.MeshStandardMaterial({ color: '#ea580c', metalness: 0.4, roughness: 0.35 })
    );
    cantilever.position.set(-7.0, platformY, 2);
    cantilever.castShadow = true;
    bungeeGroup.add(cantilever);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(5.7, 0.45, 1.5),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', wireframe: true })
    );
    rail.position.set(-7.0, platformY + 0.4, 2);
    bungeeGroup.add(rail);

    const jumper = createArticulatedJumper();
    bungeeGroup.add(jumper);

    const cordGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-4.2, platformY, 2),
      new THREE.Vector3(-4.2, platformY - 4, 2),
    ]);
    const cordLine = new THREE.Line(
      cordGeo,
      new THREE.LineBasicMaterial({ color: '#fb923c', linewidth: 2 })
    );
    bungeeGroup.add(cordLine);

    // High-visibility 83m drop guide beam & canyon target ring
    const dropGuide = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 8.6, 8),
      new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.45 })
    );
    dropGuide.position.set(-4.2, platformY - 4.3, 2);
    bungeeGroup.add(dropGuide);

    const bungeeBeaconRing = createActivityBeacon('#f97316', 2.4);
    bungeeBeaconRing.position.set(-4.2, 1.15, 2);
    bungeeGroup.add(bungeeBeaconRing);
    scene.add(bungeeGroup);

    // 5. ACTIVITY 2: 16km Ganga River Rafting + High-Visibility Rafts + Rapid Route Glow
    const raftingGroup = new THREE.Group();
    const raftPoints: THREE.Vector3[] = [];
    for (let z = 28; z >= -28; z -= 2) {
      raftPoints.push(new THREE.Vector3(riverCenterX(z), 1.24, z));
    }
    const raftCurve = new THREE.CatmullRomCurve3(raftPoints);
    const routeTube = new THREE.Mesh(
      new THREE.TubeGeometry(raftCurve, 90, 0.16, 8, false),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.68 })
    );
    raftingGroup.add(routeTube);

    const leadRaft = createInflatableRaft('#1d4ed8', '#dc2626', '#f97316');
    const secondRaft = createInflatableRaft('#b91c1c', '#facc15', '#0284c7');
    const thirdRaft = createInflatableRaft('#0f766e', '#f97316', '#eab308');
    raftingGroup.add(leadRaft.group, secondRaft.group, thirdRaft.group);

    const raftingBeaconRing = createActivityBeacon('#38bdf8', 2.8);
    raftingBeaconRing.position.set(riverCenterX(2), 1.12, 2);
    raftingGroup.add(raftingBeaconRing);
    scene.add(raftingGroup);

    const rafts: RaftUnit[] = [
      { ...leadRaft, offset: 0.0, speed: 0.042 },
      { ...secondRaft, offset: 0.33, speed: 0.042 },
      { ...thirdRaft, offset: 0.66, speed: 0.042 },
    ];

    // 6. ACTIVITY 3: Canyon Flying Fox Zipline + Articulated Flyer + Path Highlight
    const ziplineGroup = new THREE.Group();
    const zipStart = new THREE.Vector3(-12.5, 13.8, -10);
    const zipEnd = new THREE.Vector3(12.5, 12.6, -10);
    const zipTowerL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.45, 4.4, 10),
      new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.6, roughness: 0.35 })
    );
    zipTowerL.position.set(zipStart.x, zipStart.y - 2, zipStart.z);
    const zipTowerR = zipTowerL.clone();
    zipTowerR.position.set(zipEnd.x, zipEnd.y - 2, zipEnd.z);
    ziplineGroup.add(zipTowerL, zipTowerR);

    const zipCableGeo = new THREE.BufferGeometry().setFromPoints([zipStart, zipEnd]);
    const zipCable = new THREE.Line(
      zipCableGeo,
      new THREE.LineBasicMaterial({ color: '#f8fafc' })
    );
    const zipFlightRibbon = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.LineCurve3(zipStart, zipEnd), 24, 0.07, 6, false),
      new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.65 })
    );
    ziplineGroup.add(zipCable, zipFlightRibbon);

    const zipRider = new THREE.Group();
    const trolley = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.24, 0.28),
      new THREE.MeshStandardMaterial({ color: '#f97316', metalness: 0.5 })
    );
    const flyer = createArticulatedJumper();
    flyer.scale.setScalar(0.85);
    flyer.rotation.x = 1.25;
    flyer.position.y = -0.55;
    zipRider.add(trolley, flyer);
    ziplineGroup.add(zipRider);
    scene.add(ziplineGroup);

    const facadeTex = createFacadeTexture();
    const waterfallTex = createWaterfallTexture();
    const {
      root: landmarksRoot,
      aartiLights,
      waterfallMist,
    } = buildTop10Landmarks(facadeTex, waterfallTex);
    scene.add(landmarksRoot);

    // 7. ACTIVITY 4: Realistic Geodesic Expedition Beach Camp + Bonfire + Zone Beacon
    const campGroup = new THREE.Group();
    const campX = riverCenterX(-13) - 3.6;
    const campY = terrainHeight(campX, -13);
    const tentConfigs: Array<[number, number, number, string]> = [
      [campX - 1.35, campY + 0.15, -14.2, '#b45309'],
      [campX + 0.95, campY + 0.15, -13.6, '#d6d3d1'],
      [campX - 0.25, campY + 0.15, -11.6, '#3f6212'],
    ];
    tentConfigs.forEach(([tx, ty, tz, col]) => {
      const deck = new THREE.Mesh(
        new THREE.CylinderGeometry(1.12, 1.18, 0.14, 12),
        new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.85 })
      );
      deck.position.set(tx, ty, tz);
      deck.receiveShadow = true;

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
      );
      dome.position.set(tx, ty + 0.05, tz);
      dome.castShadow = true;
      campGroup.add(deck, dome);
    });
    const fireMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#fb923c' })
    );
    fireMesh.position.set(campX, campY + 0.35, -13.1);
    const fireLight = new THREE.PointLight('#f97316', 5.2, 12);
    fireLight.position.copy(fireMesh.position).add(new THREE.Vector3(0, 0.85, 0));

    const campBeaconRing = createActivityBeacon('#f59e0b', 3.1);
    campBeaconRing.position.set(campX, campY + 0.25, -13.0);
    campGroup.add(fireMesh, fireLight, campBeaconRing);
    scene.add(campGroup);

    // Dedicated highlight beacons for Waterfall & Ghat slides
    const waterfallBeacon = new THREE.Group();
    const wfRing = createActivityBeacon('#2dd4bf', 2.8);
    wfRing.position.set(-13.1, terrainHeight(-12.3, -4) + 0.32, -4);
    waterfallBeacon.add(wfRing);
    scene.add(waterfallBeacon);

    const ghatBeacon = new THREE.Group();
    const ghatRing = createActivityBeacon('#f59e0b', 3.4);
    ghatRing.position.set(riverCenterX(13.5) + 3.8, 1.25, 13.5);
    ghatBeacon.add(ghatRing);
    scene.add(ghatBeacon);

    activityGroupsRef.current = {
      bungee: bungeeGroup,
      rafting: raftingGroup,
      zipline: ziplineGroup,
      camp: campGroup,
      waterfallBeacon,
      ghatBeacon,
    };
    const initFocus = focusIdRef.current;
    bungeeGroup.visible = initFocus === 'overview' || initFocus === 'bungee';
    raftingGroup.visible = initFocus === 'overview' || initFocus === 'rafting';
    ziplineGroup.visible = initFocus === 'overview' || initFocus === 'zipline';
    campGroup.visible = initFocus === 'overview' || initFocus === 'camp';
    waterfallBeacon.visible = initFocus === 'waterfall';
    ghatBeacon.visible = initFocus === 'ghat';

    // 8. Morning Birds gliding across the Valley
    const birdGroup = new THREE.Group();
    const birdMat = new THREE.MeshBasicMaterial({ color: '#334155', side: THREE.DoubleSide });
    const birds: Array<{ mesh: THREE.Group; radius: number; height: number; speed: number; phase: number }> = [];
    for (let b = 0; b < 5; b++) {
      const bird = new THREE.Group();
      const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.13), birdMat);
      wingL.position.x = -0.23;
      wingL.rotation.z = 0.24;
      const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.13), birdMat);
      wingR.position.x = 0.23;
      wingR.rotation.z = -0.24;
      bird.add(wingL, wingR);
      birdGroup.add(bird);
      birds.push({
        mesh: bird,
        radius: 12 + b * 3.0,
        height: 17.0 + (b % 3) * 2.2,
        speed: 0.2 + b * 0.04,
        phase: b * 1.4,
      });
    }
    scene.add(birdGroup);

    // 9. Google-Maps-Style Double-Click 3D Ping Marker + Pulse Ring
    const pingMarkerGroup = new THREE.Group();
    pingMarkerGroup.visible = false;
    const pingRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.68, 28),
      new THREE.MeshBasicMaterial({
        color: '#f97316',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    pingRing.rotation.x = -Math.PI / 2;
    pingRing.position.y = 0.08;
    const pingDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 14, 14),
      new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#ea580c',
        emissiveIntensity: 0.55,
      })
    );
    pingDot.position.y = 0.95;
    const pingStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    pingStem.position.y = 0.45;
    pingMarkerGroup.add(pingRing, pingDot, pingStem);
    scene.add(pingMarkerGroup);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const clock = new THREE.Clock();

    const triggerGoogleMapsDoubleClick = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const rayTargets: THREE.Object3D[] = [terrainMesh, riverMesh, landmarksRoot];
      if (bungeeGroup.visible) rayTargets.push(bungeeGroup);
      if (raftingGroup.visible) rayTargets.push(raftingGroup);
      if (ziplineGroup.visible) rayTargets.push(ziplineGroup);
      if (campGroup.visible) rayTargets.push(campGroup);
      const hits = raycaster.intersectObjects(rayTargets, true);
      if (hits.length === 0) return;

      const hit = hits[0].point;
      const viewDir = new THREE.Vector3().subVectors(camera.position, controls.target);
      const currentDist = Math.max(8, viewDir.length());
      viewDir.normalize();

      const nextDist = Math.max(8.5, currentDist * 0.52);
      const nextCamPos = hit.clone().addScaledVector(viewDir, nextDist);
      const groundAtCam = terrainHeight(nextCamPos.x, nextCamPos.z);
      if (nextCamPos.y < groundAtCam + 2.2) {
        nextCamPos.y = groundAtCam + 2.2;
      }

      flyTargetRef.current = {
        pos: nextCamPos,
        lookAt: hit.clone(),
        active: true,
      };

      pingTargetRef.current = {
        pos: hit.clone(),
        active: true,
        startedAt: clock.getElapsedTime(),
      };
      pingMarkerGroup.position.copy(hit);
      pingMarkerGroup.visible = true;

      let nearestSpot = RISHIKESH_SURROUNDING_SPOTS[0];
      let minDistUnits = Infinity;
      for (const s of RISHIKESH_SURROUNDING_SPOTS) {
        const dUnits = Math.hypot(hit.x - s.worldPos[0], hit.z - s.worldPos[2]);
        if (dUnits < minDistUnits) {
          minDistUnits = dUnits;
          nearestSpot = s;
        }
      }

      const gps = worldToRishikeshLatLng(hit.x, hit.z);
      setInspectedPoint({
        x: hit.x,
        y: hit.y,
        z: hit.z,
        lat: gps.lat,
        lng: gps.lng,
        elevationMeters: 342 + Math.round(hit.y * 8),
        nearestSpot,
        distanceMeters: Math.round(minDistUnits * 55),
      });
    };

    const handleDblClick = (e: MouseEvent) => {
      e.preventDefault();
      triggerGoogleMapsDoubleClick(e.clientX, e.clientY);
    };

    let lastTapTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;
    const handleTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length !== 1) return;
      const touch = e.changedTouches[0];
      const now = performance.now();
      const dt = now - lastTapTime;
      const moveDist = Math.hypot(touch.clientX - lastTapX, touch.clientY - lastTapY);
      if (dt < 280 && moveDist < 24) {
        triggerGoogleMapsDoubleClick(touch.clientX, touch.clientY);
        lastTapTime = 0;
      } else {
        lastTapTime = now;
        lastTapX = touch.clientX;
        lastTapY = touch.clientY;
      }
    };

    renderer.domElement.addEventListener('dblclick', handleDblClick);
    renderer.domElement.addEventListener('touchend', handleTouchEnd, { passive: true });

    let rafId = 0;
    const tmpVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (flyTargetRef.current?.active) {
        camera.position.lerp(flyTargetRef.current.pos, 0.075);
        controls.target.lerp(flyTargetRef.current.lookAt, 0.075);
        if (
          camera.position.distanceTo(flyTargetRef.current.pos) < 0.2 &&
          controls.target.distanceTo(flyTargetRef.current.lookAt) < 0.18
        ) {
          flyTargetRef.current.active = false;
        }
      }

      controls.update();

      waterBumpTex.offset.y = -t * 0.18;
      waterBumpTex.offset.x = Math.sin(t * 0.3) * 0.03;
      waterfallTex.offset.y = t * 1.45;
      for (let i = 0; i < riverPos.count; i++) {
        const rx = riverPos.getX(i);
        const rz = riverPos.getZ(i);
        const wave = Math.sin(rz * 0.55 + t * 2.4) * 0.042 + Math.cos(rx * 0.8 + t * 1.8) * 0.028;
        riverPos.setY(i, riverBaseY[i] + wave);
      }
      riverPos.needsUpdate = true;

      foamSeeds.forEach((f, idx) => {
        const z = ((f.zBase - t * f.speed + 30) % 60) - 30;
        const x = riverCenterX(z) + f.xOff;
        foamDummy.position.set(x, 1.11 + Math.sin(t * 4 + idx) * 0.025, z);
        foamDummy.scale.set(f.scale * 1.25, 0.16, f.scale * 1.9);
        foamDummy.updateMatrix();
        foamMesh.setMatrixAt(idx, foamDummy.matrix);
      });
      foamMesh.instanceMatrix.needsUpdate = true;

      mistMeshes.forEach((m, idx) => {
        m.position.y = 2.1 + Math.sin(t * 0.5 + idx) * 0.15;
      });
      waterfallMist.forEach((wm, idx) => {
        const pulse = 0.85 + Math.sin(t * 2.8 + idx) * 0.25;
        wm.scale.setScalar(pulse);
      });

      birds.forEach((b) => {
        const angle = t * b.speed + b.phase;
        b.mesh.position.set(
          Math.cos(angle) * b.radius,
          b.height + Math.sin(t * 2 + b.phase) * 0.38,
          Math.sin(angle) * b.radius
        );
        b.mesh.rotation.y = -angle;
      });

      // Animate Articulated Bungee Jumper + Pulse Beacon Ring
      const cycle = (t * 0.65) % (Math.PI * 2);
      const dropDepth = Math.abs(Math.sin(cycle)) * 7.8;
      const jumperY = platformY - 0.5 - dropDepth;
      jumper.position.set(-4.2, jumperY, 2);
      const cPos = cordGeo.attributes.position as THREE.BufferAttribute;
      cPos.setXYZ(1, -4.2, jumperY, 2);
      cPos.needsUpdate = true;

      const beaconPulse = 0.94 + Math.sin(t * 3.5) * 0.1;
      bungeeBeaconRing.scale.setScalar(beaconPulse);
      raftingBeaconRing.scale.setScalar(beaconPulse);
      campBeaconRing.scale.setScalar(beaconPulse);
      wfRing.scale.setScalar(beaconPulse);
      ghatRing.scale.setScalar(beaconPulse);

      rafts.forEach((raft) => {
        const progress = (t * raft.speed + raft.offset) % 1;
        const pos = raftCurve.getPointAt(progress);
        const next = raftCurve.getPointAt((progress + 0.01) % 1);
        raft.group.position.copy(pos);
        raft.group.position.y += Math.sin(t * 5.5 + raft.offset * 10) * 0.08;
        raft.group.lookAt(next.x, pos.y, next.z);
        raft.paddles.forEach((p, idx) => {
          p.rotation.x = Math.sin(t * 5 + idx * 0.6) * 0.42;
        });
        raft.wakeParticles.forEach((wp, idx) => {
          wp.scale.x = 1.2 + Math.sin(t * 6 + idx) * 0.3;
        });
      });

      const zipAlpha = (Math.sin(t * 0.7) + 1) / 2;
      zipRider.position.lerpVectors(zipStart, zipEnd, zipAlpha);
      zipRider.position.y -= 0.15 + Math.sin(zipAlpha * Math.PI) * 0.45;
      zipRider.rotation.y = zipAlpha > 0.5 ? 0 : Math.PI;

      fireLight.intensity = 4.6 + Math.sin(t * 14) * 1.1;
      aartiLights.forEach((al, idx) => {
        al.intensity = 2.1 + Math.sin(t * 11 + idx * 2) * 0.6;
      });

      if (pingTargetRef.current.active) {
        const age = t - pingTargetRef.current.startedAt;
        const ringPulse = 1 + ((age * 1.8) % 1) * 1.2;
        pingRing.scale.setScalar(ringPulse);
        (pingRing.material as THREE.MeshBasicMaterial).opacity = Math.max(
          0.18,
          1 - ((age * 1.8) % 1) * 0.85
        );
        pingDot.position.y = 0.95 + Math.sin(t * 4) * 0.1;
      }

      renderer.render(scene, camera);

      const deg = Math.round((controls.getAzimuthalAngle() * 180) / Math.PI);
      setCompassDeg((prev) => (Math.abs(prev - deg) >= 2 ? deg : prev));

      const cw = container.clientWidth || 800;
      const ch = container.clientHeight || 600;
      const activeFocus = focusIdRef.current;
      const activeSpots =
        activeFocus === 'overview'
          ? RISHIKESH_SURROUNDING_SPOTS
          : RISHIKESH_SURROUNDING_SPOTS.filter((spot) => spot.focusId === activeFocus);
      const nextPins: ProjectedPin[] = activeSpots.map((spot) => {
        tmpVec.set(spot.worldPos[0], spot.worldPos[1], spot.worldPos[2]).project(camera);
        const visible = tmpVec.z < 1 && tmpVec.z > -1;
        return {
          spot,
          x: (tmpVec.x * 0.5 + 0.5) * cw,
          y: (-tmpVec.y * 0.5 + 0.5) * ch,
          visible,
        };
      });
      setPins(nextPins);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('dblclick', handleDblClick);
      renderer.domElement.removeEventListener('touchend', handleTouchEnd);
      controls.removeEventListener('start', onUserInteract);
      activityGroupsRef.current = null;
      controls.dispose();
      skyTex.dispose();
      terrainDetailTex.dispose();
      waterBumpTex.dispose();
      facadeTex.dispose();
      waterfallTex.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, []);

  const handleSpotClick = (spot: SurroundingPhotoSpot) => {
    setActiveSpot(spot);
    onSelectFocus(spot.focusId);
  };

  const handleMapZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
    const nextDist = Math.min(82, Math.max(6.8, dir.length() * factor));
    dir.normalize().multiplyScalar(nextDist);
    const nextPos = ctrl.target.clone().add(dir);
    const groundY = terrainHeight(nextPos.x, nextPos.z);
    if (nextPos.y < groundY + 1.8) nextPos.y = groundY + 1.8;

    flyTargetRef.current = {
      pos: nextPos,
      lookAt: ctrl.target.clone(),
      active: true,
    };
  };

  const handleToggle2D3D = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const target = ctrl.target.clone();
    const dist = Math.max(16, Math.min(55, cam.position.distanceTo(target)));
    const nextTopDown = !is2DTopDown;
    setIs2DTopDown(nextTopDown);

    const nextPos = nextTopDown
      ? new THREE.Vector3(target.x, target.y + dist, target.z + 2.5)
      : new THREE.Vector3(target.x + dist * 0.55, target.y + dist * 0.52, target.z + dist * 0.65);

    flyTargetRef.current = {
      pos: nextPos,
      lookAt: target,
      active: true,
    };
  };

  const handleResetNorth = () => {
    setIs2DTopDown(false);
    setInspectedPoint(null);
    pingTargetRef.current.active = false;
    onSelectFocus('overview');
    flyTargetRef.current = {
      pos: new THREE.Vector3(...RISHIKESH_OVERVIEW_PRESET.position),
      lookAt: new THREE.Vector3(...RISHIKESH_OVERVIEW_PRESET.lookAt),
      active: true,
    };
  };

  const spotPovs = povVideos.filter((v) => v.isApproved);

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-900">
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Real Morning Photo Strip + Google Maps Double-Click Hint */}
      <div className="pointer-events-auto absolute left-3 top-14 z-10 flex flex-col gap-1.5">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/80 px-2.5 py-1 text-[10px] font-semibold text-slate-100 backdrop-blur">
          <Sun className="h-3 w-3 text-amber-400" />
          Rishikesh 3D Satellite View • Double-click anywhere to zoom
        </div>
        <div className="hidden sm:flex items-center gap-1.5 rounded-2xl border border-white/20 bg-slate-950/75 p-1.5 backdrop-blur-md shadow-xl">
          <span className="px-1 text-[10px] font-semibold text-slate-200 inline-flex items-center gap-1">
            <Images className="h-3 w-3 text-orange-400" />
            Real Pics:
          </span>
          {REAL_RISHIKESH_GALLERY.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => {
                setActivePhoto(photo);
                onSelectFocus(photo.focusId);
              }}
              title={photo.title}
              className="group relative h-9 w-12 overflow-hidden rounded-lg border border-white/30 transition hover:scale-105 hover:border-orange-400"
            >
              <img
                src={photo.url}
                alt={photo.title}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>

        {/* Google Maps Double-Click Inspected Pin Card */}
        {inspectedPoint && (
          <div className="w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-orange-400/50 bg-slate-950/90 p-3 text-white shadow-2xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-orange-300">
                  <MapPin className="h-3 w-3" />
                  Dropped Pin
                </div>
                <div className="mt-0.5 text-xs font-bold truncate">
                  Near {inspectedPoint.nearestSpot.name}
                </div>
                <div className="text-[11px] text-slate-300">
                  {formatDistance(inspectedPoint.distanceMeters)} away • Elev ~
                  {inspectedPoint.elevationMeters} m
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                  {inspectedPoint.lat.toFixed(5)}° N, {inspectedPoint.lng.toFixed(5)}° E
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInspectedPoint(null);
                  pingTargetRef.current.active = false;
                }}
                aria-label="Clear dropped pin"
                className="rounded-full bg-slate-800 p-1 text-slate-300 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2.5 flex gap-1.5">
              <button
                type="button"
                onClick={() => handleMapZoom(0.65)}
                className="flex-1 rounded-lg bg-slate-800 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-700"
              >
                Zoom Closer
              </button>
              <button
                type="button"
                onClick={() => handleSpotClick(inspectedPoint.nearestSpot)}
                className="flex-1 rounded-lg bg-orange-500 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-orange-400"
              >
                View Spot
              </button>
              <a
                href={buildGoogleDirectionsUrl(
                  inspectedPoint.lat,
                  inspectedPoint.lng,
                  inspectedPoint.nearestSpot.name
                )}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in Google Maps"
                className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] text-sky-300 hover:border-sky-400"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Google-Maps-Style Navigation Controls (Bottom-Right) */}
      <div className="pointer-events-auto absolute bottom-36 right-3 z-20 flex flex-col items-center gap-1.5 md:bottom-4 md:right-4">
        <button
          type="button"
          onClick={handleResetNorth}
          title="Compass / Reset North & Overview"
          aria-label="Reset compass and overview"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/90 text-white shadow-lg backdrop-blur hover:border-orange-400"
        >
          <Compass
            className="h-4 w-4 text-orange-400 transition-transform"
            style={{ transform: `rotate(${-compassDeg}deg)` }}
          />
        </button>

        <button
          type="button"
          onClick={handleToggle2D3D}
          title={is2DTopDown ? 'Switch to 3D Tilt View' : 'Switch to 2D Top-Down View'}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/90 text-[11px] font-bold text-white shadow-lg backdrop-blur hover:border-orange-400"
        >
          {is2DTopDown ? '3D' : '2D'}
        </button>

        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900/90 shadow-lg backdrop-blur">
          <button
            type="button"
            onClick={() => handleMapZoom(0.72)}
            aria-label="Zoom in"
            title="Zoom in"
            className="flex h-9 w-9 items-center justify-center border-b border-slate-800 text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleMapZoom(1.38)}
            aria-label="Zoom out"
            title="Zoom out"
            className="flex h-9 w-9 items-center justify-center border-b border-slate-800 text-white hover:bg-slate-800"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleResetNorth}
            aria-label="Reset overview"
            title="Reset overview"
            className="flex h-8 w-9 items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* High-Visibility Hero Activity Callout Pin anchored to the Active 3D Spot */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {pins.map(({ spot, x, y, visible }) => {
          if (!visible || x < -40 || y < -40 || x > 3000 || y > 2000) return null;
          const selected = activeSpot?.id === spot.id;
          const preset = RISHIKESH_CAMERA_PRESETS.find((p) => p.id === spot.focusId);
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => handleSpotClick(spot)}
              style={{ transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)` }}
              className={`pointer-events-auto absolute left-0 top-0 group flex flex-col items-center transition-transform ${
                selected ? 'z-30 scale-105' : 'z-10 hover:scale-105'
              }`}
            >
              <div
                className={`flex items-center gap-2 rounded-2xl border p-1.5 pr-3 shadow-2xl backdrop-blur-md ${
                  selected
                    ? 'border-orange-400 bg-slate-950/95 text-white'
                    : 'border-white/35 bg-slate-950/88 text-white hover:border-orange-400'
                }`}
              >
                <img
                  src={spot.photoUrl}
                  alt={spot.name}
                  className="h-10 w-10 rounded-xl object-cover border border-white/40"
                />
                <div className="text-left leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
                    <span className="text-xs font-bold whitespace-nowrap">{spot.name}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-300">
                    <span className="inline-flex items-center gap-0.5 text-amber-300 font-semibold">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      {spot.rating}
                    </span>
                    <span>•</span>
                    {preset?.priceInr ? (
                      <span className="font-bold text-orange-300">
                        ₹{preset.priceInr.toLocaleString('en-IN')}
                      </span>
                    ) : (
                      <span>{spot.kind}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="h-3 w-0.5 bg-orange-400/90" />
              <div className="h-2.5 w-2.5 rounded-full border-2 border-white bg-orange-500 shadow" />
            </button>
          );
        })}
      </div>

      {/* Real Photo Lightbox Modal when user clicks a Real Pic thumbnail */}
      {activePhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <div>
                <div className="text-sm font-bold text-white">{activePhoto.title}</div>
                <div className="text-xs text-slate-300">{activePhoto.subtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                className="rounded-full bg-slate-800 p-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={activePhoto.url}
              alt={activePhoto.title}
              className="max-h-[65vh] w-full object-contain bg-black"
            />
          </div>
        </div>
      )}

      {/* Compact Surrounding Spot & POV Card when user taps a 3D Photo Pin */}
      {activeSpot && (
        <div className="absolute right-4 top-16 z-30 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-700/90 bg-slate-900/95 text-white shadow-2xl backdrop-blur-md">
          <div className="relative h-36 w-full">
            <img
              src={activeSpot.photoUrl}
              alt={activeSpot.name}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setActiveSpot(null)}
              className="absolute right-2.5 top-2.5 rounded-full bg-black/70 p-1.5 text-white hover:bg-black"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-semibold text-orange-300">
              <Camera className="h-3 w-3" /> Real Photo • {activeSpot.distanceLabel}
            </span>
          </div>

          <div className="p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold">{activeSpot.name}</h4>
                <p className="mt-0.5 text-[11px] text-slate-300">{activeSpot.description}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-orange-400" />
                {activeSpot.lat.toFixed(4)}, {activeSpot.lng.toFixed(4)}
              </span>
              <span className="text-amber-300 font-semibold">★ {activeSpot.rating}</span>
            </div>

            {spotPovs.length > 0 && (
              <div className="pt-1 border-t border-slate-800 space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Real POV Clips (YT / Instagram)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {spotPovs.map((pov) => (
                    <button
                      key={pov.id}
                      type="button"
                      onClick={() => setActivePov(pov)}
                      className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800/90 px-2 py-1.5 text-[11px] font-medium text-white hover:border-orange-400 whitespace-nowrap"
                    >
                      <Play className="h-3 w-3 text-orange-400 fill-current" />
                      {pov.provider === 'youtube'
                        ? pov.durationLabel.includes('Tour')
                          ? 'Top 10 YT'
                          : 'YouTube POV'
                        : 'IG Reel'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {onBookSlug && (
              <button
                type="button"
                onClick={() => {
                  const preset = RISHIKESH_CAMERA_PRESETS.find((p) => p.id === activeSpot.focusId);
                  onBookSlug(preset?.bookingSlug || 'rishikesh-bungee-83m');
                }}
                className="w-full rounded-xl bg-orange-500 py-2 text-xs font-bold text-white hover:bg-orange-400"
              >
                Book Activity Here
              </button>
            )}
          </div>
        </div>
      )}

      {/* Official YouTube / Instagram POV Modal */}
      {activePov && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <div>
                <div className="text-xs font-bold text-white">{activePov.title}</div>
                <div className="text-[11px] text-slate-400">
                  Credit: {activePov.creatorHandle} ({activePov.provider.toUpperCase()})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePov(null)}
                className="rounded-full bg-slate-800 p-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activePov.provider === 'youtube' ? (
              <iframe
                className="aspect-video w-full bg-black"
                src={`https://www.youtube.com/embed/${encodeURIComponent(
                  activePov.videoIdOrUrl
                )}?autoplay=1&rel=0`}
                title={activePov.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <div className="p-5 space-y-3 text-center">
                <p className="text-xs text-slate-300">
                  Official Instagram Reel embed / creator link for{' '}
                  <strong>{activePov.activityTitle}</strong>.
                </p>
                <a
                  href={activePov.originalPostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-orange-500 px-4 py-2 text-xs font-bold text-white"
                >
                  Open Reel by {activePov.creatorHandle} ↗
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
