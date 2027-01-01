// Everything behind the actors in the castle: a crowd that moves, and the things a busy castle is full of.
import * as THREE from "three";
import { add, ball, block, glow, paint } from "./world";

const pick = <T,>(list: T[], i: number) => list[i % list.length];
const plain = (color = "#ffffff") => paint(color, { roughness: 0.6, userData: { finish: "none" } });

/** Townsfolk as shared shapes, so fifty of them cost the same as one. spots: [x, y, z, which way they face]. */
export function crowd(spots: number[][]) {
  const group = new THREE.Group(), n = spots.length;
  const shirts = ["#e05a47", "#3f8fd2", "#f2b632", "#59a860", "#9a63c4", "#e88ab0", "#e7e2d4", "#2f9c95"], skins = ["#f0c090", "#8a5a3a", "#d9a066", "#5f3d28", "#f3cfa8"], hairs = ["#3a2418", "#1b1210", "#a8532a", "#d8b25a", "#8d8d95"], hats = ["#7a4a2a", "#2f7fd6", "#c8202f"];
  const parts: [THREE.BufferGeometry, string[], number, number, number][] = [
    [block(0.8, 0.95, 0.5, 0.05), shirts, 0, 1.3, 0],
    [block(0.74, 0.85, 0.46, 0.04), ["#4c4a68", "#6b4a33", "#3b5a46", "#39405e"], 0, 0.42, 0],
    [block(0.72, 0.68, 0.66, 0.2), skins, 0, 2.12, 0],
    [block(0.8, 0.28, 0.76, 0.12), hairs, 0, 2.42, -0.03],
    [block(0.78, 0.5, 0.24, 0.1), hairs, 0, 2.2, -0.3],
    [new THREE.SphereGeometry(0.06, 8, 6), ["#1b1420"], -0.16, 2.16, 0.33],
    [new THREE.SphereGeometry(0.06, 8, 6), ["#1b1420"], 0.16, 2.16, 0.33],
    [new THREE.SphereGeometry(0.08, 8, 6), ["#7a2f2f"], 0, 1.97, 0.32],
    [new THREE.ConeGeometry(0.34, 0.5, 12), hats, 0, 2.75, 0],
    [block(0.24, 0.85, 0.28, 0.05), shirts, -0.53, 1.36, 0],
    [block(0.24, 0.85, 0.28, 0.05), shirts, 0.53, 1.36, 0],
  ];
  const meshes = parts.map(([shape, colors]) => {
    const mesh = new THREE.InstancedMesh(shape, plain(), n);
    for (let i = 0; i < n; i++) mesh.setColorAt(i, new THREE.Color(pick(colors, i * 3 + (i >> 2))));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  });
  const body = new THREE.Object3D(), part = new THREE.Object3D();
  body.add(part);
  /** lively: 0 standing about, 1 jumping with both arms up. */
  const move = (t: number, lively = 0.15) => {
    spots.forEach(([x, y, z, turn], i) => {
      const beat = t * (4 + (i % 4) * 0.7) + i * 1.9, size = 0.9 + (i % 5) * 0.05;
      body.position.set(x, y + Math.abs(Math.sin(beat)) * 0.32 * lively, z);
      body.rotation.set(0, turn + Math.sin(t * 1.1 + i * 2) * 0.22, Math.sin(beat) * 0.05);
      body.scale.setScalar(size);
      parts.forEach(([, , px, py, pz], k) => {
        const arm = k === 9 ? -1 : k === 10 ? 1 : 0, raise = arm ? lively * (2.5 + Math.sin(beat * 2 + k) * 0.3) : 0;
        part.scale.setScalar(k === 8 && i % 3 ? 0.001 : 1); // One in three wears a hat.
        part.rotation.set(0, 0, arm * raise);
        // Arms turn from the shoulder, which is 0.4 above their middle.
        part.position.set(px + (arm ? Math.sin(arm * raise) * 0.4 : 0), py + (arm ? 0.4 - Math.cos(raise) * 0.4 : 0), pz);
        body.updateMatrixWorld(true);
        meshes[k].setMatrixAt(i, part.matrixWorld);
      });
    });
    for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
  };
  move(0);
  return Object.assign(group, { move });
}

function torch(x: number, y: number, z: number) {
  const group = new THREE.Group();
  add(group, block(0.16, 0.8, 0.16, 0.04), paint("#5a3524"), [0, 0, 0], [0.3, 0, 0]);
  add(group, new THREE.CylinderGeometry(0.2, 0.13, 0.2, 10), paint("#3a3a44", { metalness: 0.5 }), [0, 0.42, 0.13]);
  const flame = new THREE.Group();
  for (const [r, color, up] of [[0.19, "#ff7a1f", 0], [0.13, "#ffc52e", 0.02], [0.07, "#fff3b0", 0.02]] as const) add(flame, new THREE.ConeGeometry(r, r * 3.2, 10), glow(color), [0, up + r * 1.3, (0.19 - r) * 0.9]).castShadow = false;
  flame.position.set(0, 0.5, 0.13);
  group.add(flame);
  group.position.set(x, y, z);
  return Object.assign(group, { flame });
}

/** The throne room: shields, torches, chandeliers, armour, and everyone who came to see the king. */
export function dressHall(hall: THREE.Group) {
  const gold = paint("#ffc52e", { metalness: 0.35, roughness: 0.3, emissive: "#a86a00", emissiveIntensity: 0.25 }), steel = paint("#b9c2d4", { metalness: 0.55, roughness: 0.3 }), wood = paint("#6b4128");
  const torches = [[-1.75, 4.6], [1.75, 4.6], [-4, 4.6], [4, 4.6]].map(([x, y]) => torch(x, y, -6.6));
  hall.add(...torches);
  for (const [x, y, color] of [[-1.7, 6.9, "#c8202f"], [1.7, 6.9, "#2f7fd6"]] as const) {
    add(hall, new THREE.CylinderGeometry(0.55, 0.55, 0.12, 24), gold, [x, y, -6.66], [Math.PI / 2, 0, 0]);
    add(hall, new THREE.CylinderGeometry(0.45, 0.45, 0.16, 24), paint(color), [x, y, -6.64], [Math.PI / 2, 0, 0]);
    for (const lean of [-0.75, 0.75]) add(hall, block(0.1, 2, 0.06, 0.02), steel, [x, y, -6.72], [0, 0, lean]);
  }
  // Suits of armour on guard, either side of the throne.
  for (const x of [-3.1, 3.1]) {
    add(hall, block(0.9, 0.3, 0.9, 0.05), wood, [x, 0.15, -6]);
    add(hall, block(0.78, 1, 0.5, 0.16), steel, [x, 1.9, -6]);
    for (const s of [-1, 1]) { add(hall, block(0.28, 1.1, 0.34, 0.08), steel, [x + s * 0.2, 0.85, -6]); add(hall, block(0.26, 0.95, 0.3, 0.08), steel, [x + s * 0.54, 1.85, -6]); }
    add(hall, block(0.56, 0.6, 0.56, 0.2), steel, [x, 2.75, -6]);
    add(hall, block(0.42, 0.08, 0.06, 0.02), paint("#1b1420"), [x, 2.8, -5.71]);
    add(hall, new THREE.ConeGeometry(0.12, 0.6, 8), paint("#c8202f"), [x, 3.3, -6.05]);
    add(hall, new THREE.CylinderGeometry(0.05, 0.05, 4, 8), wood, [x + (x < 0 ? 0.75 : -0.75), 2, -5.8]);
    add(hall, new THREE.ConeGeometry(0.16, 0.5, 4), steel, [x + (x < 0 ? 0.75 : -0.75), 4.2, -5.8]);
  }
  const lights = [-2.5, 2].map((z) => {
    const lamp = new THREE.Group();
    add(lamp, new THREE.TorusGeometry(1.3, 0.09, 8, 32), gold, [0, 0, 0], [Math.PI / 2, 0, 0]);
    add(lamp, new THREE.CylinderGeometry(0.04, 0.04, 8, 6), gold, [0, 4, 0]);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, x = Math.sin(a) * 1.3, y = Math.cos(a) * 1.3;
      add(lamp, new THREE.CylinderGeometry(0.07, 0.07, 0.34, 8), paint("#fff6dc"), [x, 0.22, y]);
      add(lamp, new THREE.ConeGeometry(0.07, 0.24, 8), glow("#ffd76a"), [x, 0.5, y]).castShadow = false;
    }
    lamp.position.set(0, 6.3, z);
    hall.add(lamp);
    return lamp;
  });
  const spots: number[][] = [];
  for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) spots.push([side * (2.75 + row * 0.95 + (i % 2) * 0.2), 0, -4.9 + i * 1.15 + row * 0.3, -side * (1.15 - i * 0.08)]);
  const people = crowd(spots);
  hall.add(people);
  return { people, tick: (t: number) => {
    torches.forEach(({ flame }, i) => flame.scale.set(1, 1 + Math.sin(t * 17 + i * 2) * 0.16, 1));
    lights.forEach((lamp, i) => (lamp.rotation.z = Math.sin(t * 0.9 + i) * 0.03));
  } };
}

/** The castle yard: rooftops past the wall, market stalls, bunting, and villagers watching from the top. */
export function dressYard(yard: THREE.Group) {
  const wood = paint("#8a5a33"), dark = paint("#5a3524"), cream = paint("#f4e6c8");
  const roofs = ["#c8553d", "#3f6fa8", "#8a5226", "#5f8f4e"], walls = ["#f4e0b8", "#e9c9a0", "#dfe3ea", "#f0d0c0"];
  for (let i = 0; i < 11; i++) {
    const x = -15 + i * 3, high = 7.6 + (i * 5) % 4 * 1.15, z = -19 - (i % 3) * 2.6;
    add(yard, block(2.7, high, 3, 0.05), paint(pick(walls, i)), [x, high / 2, z]);
    add(yard, new THREE.ConeGeometry(2.35, 2.5, 4), paint(pick(roofs, i), { flatShading: true }), [x, high + 1.2, z], [0, Math.PI / 4, 0]);
    for (const s of [-0.6, 0.6]) add(yard, block(0.55, 0.75, 0.1, 0.03), glow("#ffe9a0"), [x + s, high - 1, z + 1.52]).castShadow = false;
    if (i % 2) add(yard, block(0.5, 1.5, 0.5, 0.04), paint("#a5533f"), [x + 0.8, high + 1.9, z]);
  }
  // Stalls with striped roofs, piled with food.
  [[-5.1, -10.6, "#e02f3c"], [3.1, -11.2, "#2f7fd6"], [6.1, -10.4, "#f2a52e"]].forEach(([x, z, color], k) => {
    const stall = new THREE.Group();
    for (const a of [-1.15, 1.15]) for (const b of [-0.6, 0.6]) add(stall, block(0.12, 2.7, 0.12, 0.03), wood, [a, 1.35, b]);
    add(stall, block(2.5, 0.9, 1.1, 0.05), wood, [0, 0.55, 0.1]);
    for (let i = 0; i < 6; i++) add(stall, block(0.44, 0.08, 1.9, 0.03), i % 2 ? cream : paint(color as string), [-1.1 + i * 0.44, 2.8, 0.15], [0.28, 0, 0]);
    for (let i = 0; i < 14; i++) add(stall, ball(0.15), paint(pick([["#d8342f", "#f08a24", "#7bb53c"], ["#f5cf4a", "#8f4fa8", "#d8342f"], ["#7bb53c", "#f5cf4a", "#f08a24"]][k], i)), [-0.95 + (i % 7) * 0.31, 1.1 + (i > 6 ? 0.18 : 0), 0.42 - (i > 6 ? 0.18 : 0)]);
    stall.position.set(x as number, 0, z as number);
    yard.add(stall);
  });
  for (const [x, z, s] of [[-2.6, -11.6, 1], [-1.7, -11.9, 0.8], [-2.2, -11.7, 0.7], [1.3, -12, 1]]) add(yard, block(s, s, s, 0.04), dark, [x, s / 2 + (s === 0.7 ? 1 : 0), z], [0, x, 0]);
  for (const [x, z] of [[-3.9, -3.5], [4.1, -2.6], [4.6, -3.6]]) add(yard, new THREE.CylinderGeometry(0.75, 0.75, 1.2, 20), paint("#e3b94e", { roughness: 1 }), [x, 0.75, z], [0, x, Math.PI / 2]);
  // Strings of little flags from tower to tower.
  const bunting: THREE.Mesh[] = [];
  for (const [y, z] of [[9.3, -12.4], [7.9, -11.6]]) for (let i = 0; i < 21; i++) {
    const a = i / 20, flag = add(yard, new THREE.ConeGeometry(0.28, 0.6, 3), paint(pick(["#e02f3c", "#ffc52e", "#2f7fd6", "#59a860", "#ffffff"], i)), [-8 + a * 16, y - Math.sin(a * Math.PI) * 1.5, z], [Math.PI, 0, 0]);
    flag.scale.z = 0.15;
    bunting.push(flag);
  }
  const top = crowd(Array.from({ length: 17 }, (_, i) => [-8 + i * 1.0, 5.9 + (i % 2) * 0.12, -14.3, (8 - i) * 0.05]));
  const ground = crowd(Array.from({ length: 16 }, (_, i) => [(i % 2 ? 1 : -1) * (1.9 + (i >> 1) * 0.72), 0, -8.6 - (i % 3) * 0.75, (i % 2 ? -1 : 1) * 0.35]));
  yard.add(top, ground);
  return { top, ground, tick: (t: number) => bunting.forEach((flag, i) => (flag.rotation.x = Math.PI + Math.sin(t * 4 + i * 0.8) * 0.22)) };
}
