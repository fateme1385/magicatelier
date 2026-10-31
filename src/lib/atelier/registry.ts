import type * as THREE from "three";
/** Live handles to the running 3D scene, used by export logic. */
export const sceneRegistry: {
  gl: THREE.WebGLRenderer | null;
  scene: THREE.Scene | null;
  garment: THREE.Object3D | null;
  form: THREE.Object3D | null;
  invalidate: (() => void) | null;
} = { gl: null, scene: null, garment: null, form: null, invalidate: null };
