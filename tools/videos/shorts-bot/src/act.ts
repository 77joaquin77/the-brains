// Small moves every story needs: easing, hands, knees and crowds of one shape.
import * as THREE from "three";
import { Actor, type Vec } from "./world";

export const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 0 before a, 1 after b, smooth between. */
export const ease = (x: number, a: number, b: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const spot = new THREE.Object3D();
export function swarm(count: number, geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  return mesh;
}
/** Place every copy: put(i) moves `spot`. */
export function fill(mesh: THREE.InstancedMesh, put: (i: number) => void) {
  mesh.visible = true;
  for (let i = 0; i < mesh.count; i++) { spot.position.set(0, 0, 0); spot.rotation.set(0, 0, 0); spot.scale.setScalar(1); put(i); spot.updateMatrix(); mesh.setMatrixAt(i, spot.matrix); }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}
export const crouch = (one: Actor, bend: number) => {
  one.legs.forEach((hip) => (hip.rotation.x = -bend)); one.knees.forEach((knee) => (knee.rotation.x = bend * 2));
  one.position.y -= 0.94 * (1 - Math.cos(bend)) * one.scale.y;
};
export const sit = (one: Actor) => { one.legs.forEach((leg) => (leg.rotation.x = -1.45)); one.knees.forEach((knee) => (knee.rotation.x = 1.35)); };
/** Both arms: how far forward, how far out, and the elbow. */
export const arms = (one: Actor, lift: number, out = 0, elbow = 0) => { one.arms.forEach((arm, i) => arm.rotation.set(-lift, 0, (i ? 1 : -1) * out)); one.elbows.forEach((joint) => joint.rotation.set(-elbow, 0, 0)); };
/** Put an item in a hand: 0 is on the left of a figure facing us. */
export const held = (who: Actor, which: number, item: THREE.Object3D, turn: Vec = [0, 0, 0], drop = 0.5) => {
  who.updateMatrixWorld(true);
  item.visible = true;
  who.elbows[which].localToWorld(item.position.set(0, -drop, 0));
  item.rotation.set(...turn);
};
