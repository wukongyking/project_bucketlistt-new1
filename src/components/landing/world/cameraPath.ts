import * as THREE from 'three';

export interface CameraMotionState {
  scrollProgress: number;
  time: number;
  reducedMotion: boolean;
}

/**
 * Updates the ocean camera position and look-at target based on scroll progress and time.
 */
export function updateOceanCamera(
  camera: THREE.PerspectiveCamera,
  state: CameraMotionState
): void {
  const { scrollProgress, time, reducedMotion } = state;
  const swayX = reducedMotion ? 0 : Math.sin(time * 0.22) * 1.1;
  const swayY = reducedMotion ? 0 : Math.cos(time * 0.17) * 0.45;

  // Descend gently from sunlit surface toward deeper cerulean water as user scrolls
  const targetY = 2.6 - scrollProgress * 7.5 + swayY;
  const targetZ = 14 - scrollProgress * 3.5;

  camera.position.x = THREE.MathUtils.lerp(camera.position.x, swayX, 0.05);
  camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06);
  camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);

  camera.lookAt(swayX * 0.35, targetY - 1.2 - scrollProgress * 1.4, -12);
}
