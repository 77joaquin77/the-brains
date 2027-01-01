// "Do not tell the king he is a goat": one function per scene in the script, in the same order.
import * as THREE from "three";
import { dressHall, dressYard } from "../castle";
import { Actor, World, add, ball, block, glow, meadow, paint, person, picture, speckles, tree, type Shot } from "../world";

const mix = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

/** The throne room, and the castle yard with the tower. */
const HALL = 400, YARD = 600;

const gold = () => paint("#ffc52e", { metalness: 0.35, roughness: 0.3, emissive: "#a86a00", emissiveIntensity: 0.25 });

function crown() {
  const group = new THREE.Group(), shine = gold();
  add(group, new THREE.CylinderGeometry(0.34, 0.3, 0.2, 20, 1, true), Object.assign(shine, { side: THREE.DoubleSide }), [0, 0.1, 0]);
  add(group, new THREE.TorusGeometry(0.31, 0.04, 8, 24), shine, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    add(group, new THREE.ConeGeometry(0.11, 0.26, 4), shine, [Math.sin(a) * 0.32, 0.3, Math.cos(a) * 0.32]);
    add(group, ball(0.05), paint(i % 2 ? "#e02f3c" : "#2f7fd6", { roughness: 0.2 }), [Math.sin(a) * 0.35, 0.12, Math.cos(a) * 0.35]);
  }
  return group;
}

/** The king. His jaw is a part of its own, because he never stops chewing. */
export function goat() {
  const actor = new Actor(), wool = paint("#fbf8f0"), shade = paint("#e4dccb"), pink = paint("#f3b3a6"), horn = paint("#a08a6a");
  actor.userData.size = 1.15;
  add(actor, block(0.82, 0.8, 1.45, 0.3), wool, [0, 1.12, 0]);
  for (const [x, y, z] of [[-0.3, 1.42, 0.35], [0.3, 1.45, 0.1], [-0.28, 1.45, -0.3], [0.25, 1.4, -0.45], [0, 1.5, -0.05]]) add(actor, ball(0.3), wool, [x, y, z]).scale.y = 0.6;
  add(actor, new THREE.ConeGeometry(0.14, 0.4, 8), wool, [0, 1.5, -0.78], [-0.7, 0, 0]);
  for (const z of [0.48, -0.48]) for (const x of [-0.25, 0.25]) {
    const leg = new THREE.Group();
    leg.position.set(x, 0.85, z);
    add(leg, block(0.24, 0.72, 0.26, 0.08), wool, [0, -0.33, 0]);
    add(leg, block(0.26, 0.18, 0.3, 0.05), paint("#5a4636"), [0, -0.76, 0.02]);
    actor.add(leg); actor.legs.push(leg);
  }
  add(actor, block(0.5, 0.75, 0.5, 0.18), wool, [0, 1.62, 0.62], [0.35, 0, 0]);
  actor.head.position.set(0, 1.95, 0.8);
  actor.add(actor.head);
  add(actor.head, block(0.62, 0.62, 0.62, 0.2), wool, [0, 0.12, 0]);
  add(actor.head, block(0.46, 0.34, 0.42, 0.14), shade, [0, 0.02, 0.42]);
  for (const x of [-0.1, 0.1]) add(actor.head, ball(0.035), paint("#5a3a36"), [x, 0.08, 0.63]);
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.14, 0.3);
  add(jaw, block(0.4, 0.15, 0.42, 0.07), shade, [0, -0.04, 0.1]);
  add(jaw, new THREE.ConeGeometry(0.17, 0.75, 8), wool, [0, -0.42, 0.12], [Math.PI, 0, 0]);
  actor.head.add(jaw);
  for (const side of [-1, 1]) {
    add(actor.head, ball(0.15), paint("#ffffff"), [side * 0.18, 0.22, 0.26]).scale.z = 0.5;
    add(actor.head, block(0.17, 0.07, 0.04, 0.02), paint("#1b1420"), [side * 0.18, 0.2, 0.335]);
    add(actor.head, block(0.32, 0.1, 0.16, 0.04), wool, [side * 0.18, 0.33, 0.27]);
    add(actor.head, block(0.42, 0.18, 0.12, 0.06), pink, [side * 0.46, 0.14, -0.05], [0, 0, side * -0.35]);
    add(actor.head, new THREE.TorusGeometry(0.24, 0.075, 8, 14, 2.9), horn, [side * 0.27, 0.4, -0.18], [0, Math.PI / 2, 0.4]);
  }
  const hat = crown();
  hat.position.set(0, 0.42, 0.04);
  actor.head.add(hat);
  return Object.assign(actor, { jaw, hat });
}

function chicken() {
  const actor = new Actor(), white = paint("#ffffff"), red = paint("#e02f3c"), beak = paint("#ff9d2e");
  add(actor, ball(0.5), white, [0, 0.72, 0]).scale.set(0.9, 0.9, 1.1);
  for (let i = -1; i < 2; i++) add(actor, new THREE.ConeGeometry(0.15, 0.55, 6), white, [i * 0.14, 1.02, -0.52], [-0.75, 0, i * -0.25]);
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.18, 0.35, 0);
    add(leg, block(0.07, 0.3, 0.07, 0.02), beak, [0, -0.14, 0]);
    add(leg, block(0.2, 0.06, 0.28, 0.02), beak, [0, -0.3, 0.07]);
    actor.add(leg); actor.legs.push(leg);
    const wing = new THREE.Group();
    wing.position.set(side * 0.42, 0.95, 0);
    add(wing, block(0.12, 0.42, 0.55, 0.1), white, [side * 0.03, -0.2, -0.05]);
    actor.add(wing); actor.arms.push(wing);
  }
  add(actor, ball(0.3), white, [0, 1.05, 0.3]);
  actor.head.position.set(0, 1.28, 0.36);
  actor.add(actor.head);
  add(actor.head, ball(0.28), white, [0, 0.08, 0]);
  add(actor.head, new THREE.ConeGeometry(0.1, 0.24, 6), beak, [0, 0.05, 0.36], [Math.PI / 2, 0, 0]);
  add(actor.head, ball(0.08), red, [0, -0.12, 0.27]).scale.y = 1.5;
  for (const x of [-0.13, 0.13]) {
    add(actor.head, ball(0.085), paint("#ffffff"), [x, 0.14, 0.2]);
    add(actor.head, ball(0.05), paint("#1b1420", { roughness: 0.2 }), [x * 1.05, 0.15, 0.265]);
  }
  const comb = new THREE.Group();
  for (let i = 0; i < 3; i++) add(comb, ball(0.1), red, [0, 0.38 - Math.abs(i - 1) * 0.04, 0.12 - i * 0.12]);
  actor.head.add(comb);
  const hat = crown();
  hat.position.set(0, 0.27, 0);
  hat.scale.setScalar(0.85);
  actor.head.add(hat);
  return Object.assign(actor, { hat });
}

export function dragon() {
  const actor = new Actor(), skin = paint("#a81f2d", { roughness: 0.5 }), belly = paint("#f0a35a"), bone = paint("#fff0d6"), dark = paint("#3a0810");
  actor.userData.size = 1.9;
  add(actor, ball(1.35), skin, [0, 1.9, 0]).scale.set(1, 1.05, 1.15);
  add(actor, ball(1.12), belly, [0, 1.75, 0.5]).scale.set(0.9, 1.05, 0.95);
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.85, 1.1, 0.2);
    add(leg, ball(0.62), skin, [0, -0.1, 0]);
    add(leg, block(0.75, 0.4, 1.1, 0.16), skin, [0, -0.85, 0.3]);
    for (let i = -1; i < 2; i++) add(leg, new THREE.ConeGeometry(0.1, 0.3, 6), bone, [i * 0.23, -0.92, 0.92], [Math.PI / 2, 0, 0]);
    actor.add(leg); actor.legs.push(leg);
    const arm = new THREE.Group();
    arm.position.set(side * 1, 2.6, 0.75);
    add(arm, block(0.3, 0.85, 0.34, 0.12), skin, [0, -0.35, 0.1]);
    add(arm, ball(0.24), skin, [0, -0.8, 0.15]);
    actor.add(arm); actor.arms.push(arm);
  }
  for (let i = 0; i < 5; i++) add(actor, ball(0.75 - i * 0.13), skin, [0, 1.1 - i * 0.12, -1.25 - i * 0.62]);
  add(actor, new THREE.ConeGeometry(0.4, 0.8, 4), dark, [0, 0.75, -4.4], [-Math.PI / 2, 0, 0]);
  // Wings that look far too small for the job.
  const wings = [-1, 1].map((side) => {
    const wing = new THREE.Group();
    wing.position.set(side * 0.85, 2.9, -0.4);
    const shape = new THREE.Shape([[0, 0], [1.5, 1.2], [2.1, 0.5], [1.55, 0.25], [1.4, -0.35], [0.9, -0.1], [0.55, -0.6]].map(([x, y]) => new THREE.Vector2(side * x, y)));
    add(wing, new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false }), paint("#ff8a3c", { side: THREE.DoubleSide }), [0, 0, 0]);
    actor.add(wing);
    return wing;
  });
  const neck = new THREE.Group();
  neck.position.set(0, 2.8, 0.45);
  for (let i = 0; i < 5; i++) {
    add(neck, ball(0.68 - i * 0.05), skin, [0, i * 0.45, i * 0.12]);
    add(neck, ball(0.5 - i * 0.03), belly, [0, i * 0.45, i * 0.12 + 0.24]);
    add(neck, new THREE.ConeGeometry(0.16, 0.42, 5), bone, [0, i * 0.45 + 0.1, i * 0.12 - 0.68 + i * 0.05], [-1.2, 0, 0]);
  }
  actor.add(neck);
  const { head } = actor;
  head.position.set(0, 2.3, 0.75);
  neck.add(head);
  add(head, block(1.35, 1.05, 1.2, 0.32), skin, [0, 0.2, 0]);
  add(head, block(1.1, 0.5, 1.15, 0.22), skin, [0, 0, 0.95]);
  for (const x of [-0.3, 0.3]) {
    add(head, ball(0.14), skin, [x, 0.25, 1.38]);
    add(head, ball(0.08), dark, [x, 0.27, 1.49]);
  }
  add(head, block(0.9, 0.12, 1.3, 0.05), dark, [0, -0.2, 0.75]);
  for (let i = 0; i < 6; i++) add(head, new THREE.ConeGeometry(0.075, 0.24, 5), bone, [-0.42 + i * 0.168, -0.29, 1.44], [Math.PI, 0, 0]);
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.28, 0.2);
  add(jaw, block(1, 0.3, 1.35, 0.14), skin, [0, -0.12, 0.62]);
  add(jaw, block(0.8, 0.1, 1.1, 0.04), paint("#ff6b7a"), [0, 0.04, 0.6]);
  for (let i = 0; i < 5; i++) add(jaw, new THREE.ConeGeometry(0.07, 0.2, 5), bone, [-0.34 + i * 0.17, 0.09, 1.2]);
  head.add(jaw);
  for (const side of [-1, 1]) {
    add(head, new THREE.ConeGeometry(0.17, 0.95, 7), bone, [side * 0.42, 0.95, -0.35], [-0.55, 0, side * -0.25]);
    add(head, new THREE.ConeGeometry(0.2, 0.6, 4), skin, [side * 0.85, 0.3, -0.25], [0, 0, side * -1.5]);
  }
  const angry = new THREE.Group(), soft = new THREE.Group();
  for (const side of [-1, 1]) {
    add(angry, ball(0.33), glow("#ffd21f"), [side * 0.38, 0.62, 0.55]).scale.z = 0.6;
    add(angry, block(0.1, 0.42, 0.06, 0.03), paint("#1b0508"), [side * 0.36, 0.62, 0.75]);
    add(angry, block(0.7, 0.2, 0.34, 0.07), dark, [side * 0.4, 0.95, 0.62], [0, 0, side * 0.42]);
    add(soft, ball(0.4), paint("#ffffff", { roughness: 0.1 }), [side * 0.4, 0.62, 0.48]).scale.z = 0.6;
    add(soft, ball(0.28), paint("#2a1210", { roughness: 0.1 }), [side * 0.38, 0.6, 0.63]).scale.z = 0.5;
    add(soft, ball(0.1), glow("#ffffff"), [side * 0.38 + 0.1, 0.72, 0.76]);
    add(soft, ball(0.05), glow("#ffffff"), [side * 0.38 - 0.1, 0.5, 0.77]);
    add(soft, block(0.55, 0.12, 0.2, 0.05), dark, [side * 0.45, 1.06, 0.5], [0, 0, side * -0.4]);
  }
  head.add(angry, soft);
  return Object.assign(actor, { neck, jaw, wings, angry, soft });
}

export default function goatKing(w: World): Shot[] {
  const boy = person({ skin: "#f0c090", shirt: "#8a5a33", pants: "#4c6b3a", hair: "#d7302f", style: "cap", outfit: "jacket", trim: "#f0e2c0", size: 0.92 });
  const knight = person({ skin: "#d9a066", shirt: "#aab6cc", pants: "#7f8ba3", hair: "#3b2212", style: "hood", outfit: "stripes", trim: "#dfe6f2", size: 1.1 });
  const plume = paint("#2f7fd6");
  for (let i = 0; i < 5; i++) add(knight.head, ball(0.2 - i * 0.02), plume, [0, 1.12 + Math.sin(i * 0.7) * 0.28, 0.1 - i * 0.2]);
  for (const x of [-0.79, 0.79]) add(knight, ball(0.36), paint("#dfe6f2", { metalness: 0.35, roughness: 0.3 }), [x, 1.96, 0]).scale.y = 0.65;
  const king = goat(), queen = chicken(), beast = dragon();
  w.cast<Actor>(boy, knight, king, queen, beast);
  for (const one of [boy, knight, king, queen, beast]) one.rotation.order = "YXZ"; // Leaning forward is always "x", whichever way they face.

  // The throne room.
  const flat = (mesh: THREE.Mesh) => { mesh.castShadow = false; return mesh; };
  const hall = new THREE.Group();
  hall.position.x = HALL;
  w.scene.add(hall);
  const wall = new THREE.MeshStandardMaterial({ map: speckles("#8b8fa8", ["#a3a7bf", "#b0b4ca", "#999db6"], [5, 4], true), roughness: 0.95 });
  flat(add(hall, new THREE.BoxGeometry(20, 0.2, 24), new THREE.MeshStandardMaterial({ map: speckles("#6f7390", ["#8a8eac", "#9599b6", "#7f83a2"], [5, 6], true), roughness: 0.8 }), [0, -0.1, 3]));
  flat(add(hall, new THREE.BoxGeometry(20, 16, 0.4), wall, [0, 8, -7]));
  for (const x of [-7.5, 7.5]) flat(add(hall, new THREE.BoxGeometry(0.4, 16, 24), wall, [x, 8, 3]));
  flat(add(hall, new THREE.BoxGeometry(3, 0.06, 22), paint("#c8202f"), [0, 0.03, 4]));
  for (const x of [-1.42, 1.42]) flat(add(hall, new THREE.BoxGeometry(0.14, 0.07, 22), gold(), [x, 0.035, 4]));
  for (const x of [-4.2, 4.2]) for (const z of [-4.5, 1.5]) {
    add(hall, new THREE.CylinderGeometry(0.55, 0.6, 14, 14), paint("#c9cce0"), [x, 7, z]);
    add(hall, block(1.6, 0.6, 1.6, 0.1), paint("#dcdff0"), [x, 0.3, z]);
  }
  for (const x of [-2.8, 2.8]) {
    add(hall, block(1.4, 4.4, 0.1, 0.02), paint(x < 0 ? "#2f7fd6" : "#7a35c8"), [x, 6, -6.7]);
    add(hall, new THREE.ConeGeometry(0.7, 0.9, 3), gold(), [x, 6.4, -6.6], [Math.PI / 2, 0, 0]).scale.z = 0.1;
  }
  const pane = flat(add(hall, new THREE.CylinderGeometry(1.9, 1.9, 0.2, 32), new THREE.MeshBasicMaterial({ color: "#8fdcff", toneMapped: false }), [0, 9.2, -6.75], [Math.PI / 2, 0, 0]));
  add(hall, new THREE.TorusGeometry(1.95, 0.18, 10, 36), gold(), [0, 9.2, -6.6]);
  for (const turn of [0, Math.PI / 2]) add(hall, block(0.14, 3.8, 0.12, 0.03), gold(), [0, 9.2, -6.6], [0, 0, turn]);
  const throne = new THREE.Group(), seat = gold();
  add(throne, block(2.1, 0.35, 1.5, 0.08), seat, [0, 0.95, 0]);
  add(throne, block(1.7, 0.16, 1.3, 0.06), paint("#c8202f"), [0, 1.17, 0.05]);
  add(throne, block(2.1, 3.3, 0.3, 0.1), seat, [0, 2.4, -0.75]);
  add(throne, block(1.6, 2.4, 0.12, 0.06), paint("#c8202f"), [0, 2.4, -0.58]);
  for (const x of [-0.95, 0.95]) {
    add(throne, block(0.24, 0.95, 1.4, 0.06), seat, [x, 0.5, 0]);
    add(throne, block(0.26, 0.2, 1.4, 0.06), seat, [x, 1.75, 0.02]);
    add(throne, block(0.2, 0.6, 0.2, 0.05), seat, [x, 1.4, 0.6]);
    add(throne, ball(0.24), seat, [x, 4.2, -0.75]);
  }
  add(throne, new THREE.ConeGeometry(0.5, 0.8, 4), seat, [0, 4.4, -0.75]);
  add(throne, block(0.9, 0.9, 0.1, 0.04), paint("#c8202f"), [0, 2.9, -0.92], [0, 0, Math.PI / 4]);
  const steps = new THREE.Group();
  add(steps, block(6, 0.35, 4, 0.05), paint("#dcdff0"), [0, 0.17, 0]);
  add(steps, block(4.6, 0.35, 2.8, 0.05), paint("#c8202f"), [0, 0.5, -0.4]);

  const court = dressHall(hall);

  // The castle yard.
  const yard = new THREE.Group();
  yard.position.x = YARD;
  w.scene.add(yard);
  flat(add(yard, new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({ map: speckles("#6cc04a", ["#62b542", "#78cc55", "#59a83c"], [40, 40]), roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  flat(add(yard, new THREE.BoxGeometry(9, 0.06, 40), new THREE.MeshStandardMaterial({ map: speckles("#8f8577", ["#b9ad9b", "#aca08e", "#c4b8a6"], [3, 12], true), roughness: 0.95 }), [0, 0.02, 8]));
  const stone = new THREE.MeshStandardMaterial({ map: speckles("#9a9486", ["#c2bbaa", "#b5ae9c", "#cdc6b5"], [10, 3], true), roughness: 1 });
  add(yard, block(44, 6, 1.6, 0.05), stone, [0, 3, -14]);
  for (let i = 0; i < 22; i++) add(yard, block(1.1, 1, 1.7, 0.05), paint("#c2bbaa"), [-21 + i * 2, 6.4, -14]);
  add(yard, block(4.2, 4.6, 0.3, 0.05), paint("#5a3524"), [-3.6, 2.3, -13.1]);
  for (const x of [-9, 9]) {
    add(yard, new THREE.CylinderGeometry(2, 2.2, 10, 16), stone, [x, 5, -13]);
    add(yard, new THREE.ConeGeometry(2.7, 4, 16), paint("#3f7fd6"), [x, 12, -13]);
  }
  for (const [x, z, s] of [[-13, -4, 1.8], [12.5, -3, 1.9], [-11, 6, 1.5]]) { const green = tree(s); green.position.set(x, 0, z); yard.add(green); }
  meadow(yard, [-22, 22, -12, 24], (x, z) => Math.abs(x) < 4.8 || z < -11, 1900);
  const flags = [-5.4, -1.2, 5.2].map((x, i) => {
    add(yard, new THREE.CylinderGeometry(0.08, 0.08, 4, 8), paint("#f4f1ea"), [x, 8.4, -13.6]);
    const cloth = new THREE.Group();
    cloth.position.set(x, 9.8, -13.6);
    for (let k = 0; k < 5; k++) add(cloth, block(0.42, 1.1, 0.06, 0.02), paint(["#e02f3c", "#ffc52e", "#7a35c8"][i]), [0.22 + k * 0.4, 0, 0]);
    yard.add(cloth);
    return cloth;
  });
  const village = dressYard(yard);
  const tower = new THREE.Group();
  add(tower, new THREE.CylinderGeometry(2.2, 2.4, 13, 20), new THREE.MeshStandardMaterial({ map: speckles("#9a9486", ["#d2cbba", "#c5beac", "#ddd6c5"], [4, 5], true), roughness: 1 }), [0, 6.5, 0]);
  add(tower, new THREE.CylinderGeometry(2.8, 2.4, 1, 20), paint("#cdc6b5"), [0, 13.2, 0]);
  for (let i = 0; i < 8; i++) add(tower, block(0.9, 0.9, 0.5, 0.05), paint("#cdc6b5"), [Math.sin(i * Math.PI / 4) * 2.5, 14.1, Math.cos(i * Math.PI / 4) * 2.5], [0, i * Math.PI / 4, 0]);
  for (const y of [4, 8]) add(tower, block(0.8, 1.6, 0.3, 0.1), paint("#2a2438"), [0, y, 2.25]);
  const barrel = new THREE.Group(), lid = new THREE.Group();
  add(barrel, new THREE.CylinderGeometry(0.85, 0.75, 1.9, 20, 1, true), paint("#a5672f", { side: THREE.DoubleSide }), [0, 0.95, 0]);
  add(barrel, new THREE.CylinderGeometry(0.74, 0.74, 0.1, 20), paint("#1a100c"), [0, 1.3, 0]);
  for (const y of [0.35, 1.55]) add(barrel, new THREE.CylinderGeometry(0.86, 0.84, 0.16, 20), paint("#6d7386", { metalness: 0.4 }), [0, y, 0]);
  add(lid, new THREE.CylinderGeometry(0.92, 0.92, 0.14, 20), paint("#8a5226"), [0, 0, 0]);
  add(lid, ball(0.14), paint("#6d7386"), [0, 0.12, 0]);
  const peek = new THREE.Group(); // Two pairs of eyes already in there.
  for (const [x, y] of [[-0.42, 0], [0.38, 0.06]]) for (const side of [-1, 1]) {
    add(peek, ball(0.16), glow("#ffffff"), [x + side * 0.16, y, 0]).castShadow = false;
    add(peek, ball(0.07), paint("#1b1420"), [x + side * 0.15, y, 0.13]).castShadow = false;
  }
  barrel.add(lid, peek);

  // Letters, scraps and the rest.
  const page = (rows: string[], burnt: boolean, size = 74) => picture(512, (c) => {
    c.fillStyle = "#fff6dc"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#2a1712"; c.font = `900 ${size}px Inter, Arial`; c.textAlign = "center";
    rows.forEach((row, i) => c.fillText(row, 256, 256 + (i - (rows.length - 1) / 2) * size * 1.25 + size / 3, 420));
    if (burnt) for (let i = 0; i < 36; i++) {
      const a = i / 36 * Math.PI * 2, x = 256 + Math.max(-256, Math.min(256, Math.cos(a) * 370)), y = 256 + Math.max(-256, Math.min(256, Math.sin(a) * 370));
      c.fillStyle = i % 2 ? "#2a1712" : "#7a4a22"; c.beginPath(); c.arc(x, y, 26 + (i * 7) % 20, 0, 7); c.fill();
    }
  });
  const sheet = (map: THREE.Texture, wide: number, high: number) => {
    const group = new THREE.Group();
    add(group, new THREE.BoxGeometry(wide, high, 0.03), new THREE.MeshStandardMaterial({ map, roughness: 0.9 }), [0, 0, 0]);
    return group;
  };
  const law = picture(512, (c) => {
    c.fillStyle = "#fff6dc"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#2a1712"; c.textAlign = "center"; c.font = "900 130px Inter, Arial"; c.fillText("LAW", 256, 170);
    c.fillStyle = "#c9b48a"; for (const y of [230, 290, 350]) c.fillRect(70, y, 372, 22);
    c.fillStyle = "#c8202f"; c.beginPath(); c.arc(390, 430, 44, 0, 7); c.fill();
  });
  const laws = [sheet(law, 0.95, 1.1), sheet(law, 0.95, 1.1)];
  const question = page(["HAVE YOU", "SEEN MY", "GOAT?"], true, 92);
  const scrap = sheet(question, 1.25, 1.1);
  const mail = Array.from({ length: 12 }, () => sheet(question, 0.75, 0.66));
  const letter = sheet(page(["TO THE", "KING"], true, 110), 0.95, 0.8);
  const smoke = Array.from({ length: 7 }, () => new THREE.Mesh(ball(0.16), new THREE.MeshStandardMaterial({ color: "#6d6875", transparent: true, depthWrite: false })));
  const embers = Array.from({ length: 16 }, (_, i) => new THREE.Mesh(new THREE.OctahedronGeometry(0.06 + (i % 3) * 0.025), glow(["#ff8a1f", "#ffd21f", "#ff4a1a"][i % 3])));
  const loose = crown(), hook = new THREE.Group();
  add(hook, block(0.5, 0.5, 0.12, 0.05), paint("#8a5226"), [0, 0, 0]);
  add(hook, block(0.12, 0.12, 0.7, 0.04), paint("#6d7386"), [0, 0, 0.35]);
  const shade = new THREE.Group(), night = new THREE.MeshBasicMaterial({ color: "#1a0d16" });
  add(shade, new THREE.ShapeGeometry(new THREE.Shape([[-3.4, 1.4], [-2, 0.8], [-0.5, 0.6], [-0.35, 1.6], [0.2, 2], [0.7, 1.5], [0.35, 1.1], [0.5, 0.6], [2, 0.8], [3.4, 1.4], [2.7, -0.3], [1.9, 0], [1.2, -0.7], [0.5, -0.5], [0, -2], [-0.5, -0.5], [-1.2, -0.7], [-1.9, 0], [-2.7, -0.3]].map(([x, y]) => new THREE.Vector2(x, y)))), night, [0, 0, 0]);
  const cover = new THREE.Mesh(new THREE.CircleGeometry(5, 32), new THREE.MeshBasicMaterial({ color: "#0b0a18", transparent: true, opacity: 0.45, depthWrite: false }));
  cover.geometry.rotateX(-Math.PI / 2);
  const tears = [0, 1, 2, 3].map(() => new THREE.Mesh(ball(0.2), paint("#7fd6ff", { emissive: "#2a8fd0", emissiveIntensity: 0.5, roughness: 0.1 })));
  const corner = new THREE.Mesh(block(3, 9, 2.4, 0.05), paint("#a39c8b"));
  corner.castShadow = corner.receiveShadow = true;
  w.cast<THREE.Object3D>(throne, steps, tower, barrel, ...laws, scrap, ...mail, letter, ...smoke, ...embers, loose, hook, shade, cover, ...tears, corner);

  const put = (thing: THREE.Object3D, x: number, y: number, z: number, turn = 0) => {
    thing.visible = true;
    thing.position.set(x, y, z);
    thing.rotation.set(0, turn, 0);
    thing.scale.setScalar(1);
    return thing;
  };
  /** Clear the stage, and put every part that can change back where it started. */
  const start = (sky: "day" | "dusk" | "red" | "room", t: number, x = HALL, lively = 0.12) => {
    w.reset(sky, x, 0);
    if (x === HALL) { court.people.visible = true; court.people.move(t, lively); court.tick(t); }
    else {
      village.ground.visible = sky === "day"; // They run for it while the dragon is angry, and the brave ones watch from the wall.
      village.ground.move(t, lively); village.top.move(t, sky === "red" ? 0.9 : lively); village.tick(t);
    }
    if (sky === "red") w.scene.fog = new THREE.Fog("#b0504a", 45, 170);
    king.hat.visible = queen.hat.visible = true;
    king.jaw.position.set(0, -0.14, 0.3);
    beast.neck.rotation.set(0, 0, 0);
    beast.jaw.rotation.set(0.05, 0, 0);
    beast.jaw.position.x = 0;
    beast.angry.visible = true;
    beast.soft.visible = false;
    beast.wings.forEach((wing) => wing.rotation.set(0, 0, 0));
    (pane.material as THREE.MeshBasicMaterial).color.set("#8fdcff");
    flags.forEach((cloth) => cloth.rotation.set(0, 0, -1.2));
    lid.position.set(0, 1.95, 0);
    lid.rotation.set(0, 0, 0);
    peek.position.set(0, 1.55, 0.25);
    peek.visible = false;
  };
  const talk = (actor: Actor, t: number) => { actor.head.rotation.x += Math.sin(t * 19) * 0.045; };
  const chew = (t: number, speed = 9) => {
    king.jaw.position.set(Math.sin(t * speed) * 0.06, -0.16 - Math.abs(Math.cos(t * speed)) * 0.05, 0.3);
  };
  /** The king stands on his throne. Nobody has told him what the seat is for. */
  const enthrone = (z = -4, turn = 0) => {
    put(steps, HALL, 0, z + 0.4);
    put(throne, HALL, 0.6, z, turn);
    king.at(HALL, z + 0.15, turn, 1.84);
    king.scale.setScalar(1);
  };
  const flap = (t: number, speed = 16) => beast.wings.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * Math.sin(t * speed) * 0.55));
  /** Neck forward by `bow`, with the face kept level (or tipped by `tip`). */
  const bend = (bow: number, tip = 0) => { beast.neck.rotation.x = bow; beast.head.rotation.x = -bow + tip; };
  const spark = (t: number, x: number, y: number, z: number, wide = 2.4) => embers.forEach((one, i) => {
    const q = (t * 0.45 + i * 0.137) % 1;
    put(one, x + Math.sin(i * 2.4 + t) * wide * 0.5, y + q * 3.4, z + Math.cos(i * 1.7) * 0.7, t * 3 + i);
  });

  return [
    // Please don't tell the king he is a goat.
    (t, p) => {
      start("day", t);
      enthrone(-3.6);
      chew(t);
      boy.at(HALL - 1.15, 1.6, 0.35).mood("scared").reach(0, 2.25);
      boy.head.rotation.y = p < 0.45 ? 0 : Math.sin(t * 5) * 0.25;
      talk(boy, t);
      w.look([HALL + 0.3, 2.7, 8.2 - t * 0.5], [HALL + 0.05, 2.3, -1.5], 48);
    },
    // He has the crown. Nobody dares to ask.
    (t, p) => {
      start("day", t);
      enthrone(-3.6);
      chew(t);
      if (p < 0.4) w.look([HALL + 0.4, 2.6, 2.4 - t * 0.6], [HALL, 2.9, -3.6], 46);
      else {
        knight.at(HALL - 1.5, -0.6, 2.2).mood("scared").reach(0.4, 1.5);
        const bow = ease((p - 0.4) * 4);
        knight.rotation.x = bow * 0.6;
        knight.head.rotation.x = bow * 0.2;
        boy.at(HALL + 1.7, -0.3, -2.4).mood("calm");
        king.head.rotation.y = 0.35;
        w.look([HALL + 0.2, 2.8, 7.2 - t * 0.3], [HALL, 2.15, -2], 48);
      }
    },
    // One day, the crown just fell on his head.
    (t, p) => {
      start("dusk", t);
      put(hook, HALL, 4.9, -5.3);
      hook.scale.setScalar(1.3);
      const drop = p < 0.38 ? 0 : Math.min(1, ((p - 0.38) / 0.12) ** 2), on = drop >= 1;
      king.at(HALL + mix(-3.2, -0.95, p / 0.4), -4.5, Math.PI / 2 - 0.35).run(p < 0.4 ? t : 0, 10, 0.5);
      king.hat.visible = on;
      king.head.rotation.x = on ? Math.max(0, 0.5 - (p - 0.5) * 3) * 0.6 : 0.1;
      if (on) { king.head.rotation.y = -0.7 * ease((p - 0.6) * 4); chew(t); }
      if (!on) put(loose, HALL, mix(4.75, 2.9, drop), -4.45).rotation.z = p > 0.2 ? Math.sin(t * 22) * 0.15 + drop : 0;
      loose.scale.setScalar(1.15);
      w.look([HALL + 0.5, 3, mix(4.4, 3.2, p)], [HALL - 0.1, 2.9, -4.5], 48, on && p < 0.6 ? 0.06 : 0, t);
    },
    // If he likes a law, he eats it. If he doesn't, he eats it.
    (t, p) => {
      start("day", t);
      put(steps, HALL, 0, -4.6); put(throne, HALL, 0.6, -5);
      const half = p < 0.5 ? 0 : 1, q = (p - half * 0.5) * 2, gone = ease((q - 0.45) * 2.6);
      boy.at(HALL - 1.5, 0, 1.15).mood(half ? "sad" : "happy").reach(0, 1.6);
      king.at(HALL + 1.25, 0, -1.2);
      king.head.rotation.x = 0.1 + (q > 0.4 ? Math.sin(t * 24) * 0.1 : 0);
      if (q > 0.4) chew(t, 18);
      if (gone < 0.98) {
        put(laws[half], HALL - 0.35 + gone * 0.55, 1.95, 0.35, 0.25);
        laws[half].scale.set(1 - gone, 1 - gone * 0.55, 1);
      }
      if (half) w.look([HALL + 0.4, 2.5, 5.6 - q * 0.4], [HALL - 0.05, 1.95, 0], 50);
      else w.look([HALL - 0.2, 2.2, 7.6 - q * 0.5], [HALL - 0.1, 1.85, 0], 48);
    },
    // "Very wise," says the knight. Every time.
    (t, p) => {
      start("day", t);
      put(steps, HALL, 0, -4.6); put(throne, HALL, 0.6, -5);
      knight.at(HALL - 0.95, 0.3, 0.25).mood("calm").reach(p > 0.3 ? 1.1 : 0);
      knight.arms.forEach((arm, i) => (arm.rotation.z = (i ? -1 : 1) * 0.5));
      knight.head.rotation.x = Math.max(0, Math.sin(t * 5)) * 0.45;
      king.at(HALL + 1.15, 0.2, -0.45);
      chew(t, 16);
      const left = 1 - ease(p * 2.2);
      if (left > 0.05) { put(laws[0], HALL + 0.72, 2.05, 1.62, -0.4); laws[0].scale.setScalar(left * 0.5); }
      w.look([HALL + 0.2, 2.4, 7.4 - t * 0.35], [HALL - 0.05, 2, 0], 46);
    },
    // Every day, somebody sends him a letter with burnt edges. He eats that too.
    (t, p) => {
      start("day", t);
      put(steps, HALL, 0, -4.6); put(throne, HALL, 0.6, -5);
      const slide = ease(p * 2.6), gulp = ease((p - 0.66) * 7);
      king.at(HALL + 0.2, -1.4, 0.12);
      king.head.rotation.x = p < 0.5 ? 0.5 : mix(0.5, 1.05, ease((p - 0.5) * 6)) - gulp * 1.05;
      if (p > 0.7) chew(t, 15);
      boy.at(HALL - 1.85, -1.8, 0.6).mood("calm");
      const z = mix(5.4, 0.75, slide), y = p < 0.55 ? 0.35 : mix(0.35, 1.15, (p - 0.55) * 9);
      if (gulp < 0.9) {
        put(letter, HALL + 0.25, y, z).rotation.set(-0.9, 0, (1 - slide) * 5);
        letter.scale.setScalar(1.15 * (1 - gulp));
        smoke.forEach((one, i) => {
          const q = (t * 0.8 + i / 7) % 1;
          put(one, HALL + 0.25 + Math.sin(i * 2 + t * 3) * 0.3, y + 0.2 + q * 1.5, z).scale.setScalar(0.6 + q);
          (one.material as THREE.MeshStandardMaterial).opacity = (1 - q) * 0.6;
        });
      }
      w.look([HALL + 0.5, 2.9, 7.6 - t * 0.35], [HALL, 0.95, -0.5], 50);
    },
    // Then one day, no letter came. A dragon did.
    (t, p) => {
      const over = p > 0.55;
      start(over ? "red" : "day", t);
      put(steps, HALL, 0, -4.6); put(throne, HALL, 0.6, -5);
      if (!over) {
        boy.at(HALL - 0.6, 0.6, 0.3).mood("calm").reach(0.9, 0.9);
        boy.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.5));
        boy.head.rotation.set(0.35, Math.sin(t * 3) * 0.5, 0);
        king.at(HALL + 1.35, -1.2, -0.4); chew(t);
        w.look([HALL + 0.3, 3.4, 7.4 - t * 0.2], [HALL, 1.75, 0], 48);
      } else {
        const q = (p - 0.55) / 0.45;
        (pane.material as THREE.MeshBasicMaterial).color.set("#ff9a5a");
        put(shade, HALL + mix(-3.5, 0.2, ease(q * 1.6)), mix(10.4, 9.2, q), -6.5).scale.setScalar(mix(0.55, 0.85, q));
        boy.at(HALL - 0.6, 0.4, Math.PI).mood("scared");
        king.at(HALL + 1.2, -0.4, Math.PI + 0.3);
        boy.head.rotation.x = -0.4;
        w.look([HALL + 0.3, 1.6, 9.4], [HALL, 5, -3], 56, 0.05, t);
      }
    },
    // It landed on our tall tower. Now it's short.
    (t, p) => {
      start("day", t, YARD);
      const down = ease((p - 0.38) * 7), fall = Math.min(1, p / 0.38);
      put(tower, YARD, 0, -7).scale.set(1 + down * 0.14, 1 - down * 0.55, 1 + down * 0.14);
      const top = 13.7 * (1 - down * 0.55);
      beast.at(YARD, -7, Math.sin(p * 3) * 0.2, top + (1 - fall ** 2) * 13);
      beast.scale.setScalar(1.7);
      beast.scale.y *= 1 - Math.sin(Math.min(1, down) * Math.PI) * 0.2;
      flap(t, p < 0.42 ? 26 : 5);
      if (p > 0.4) w.puff((p - 0.4) * 1.6, YARD, -4, 2);
      boy.at(YARD - 1.5, 5, Math.PI).mood("scared").reach(2.4);
      w.look([YARD + 1, 1.8, mix(25, 21, p)], [YARD, mix(11.5, 7.8, ease((p - 0.3) * 3)), -6], 56, p > 0.38 && p < 0.7 ? 0.35 : 0, t);
    },
    // "Bring me your king!" it roared.
    (t, p) => {
      start("red", t, YARD);
      put(tower, YARD, 0, -9).scale.set(1.14, 0.45, 1.14);
      beast.at(YARD, -9, 0, 6.15);
      beast.scale.setScalar(1.7);
      const roar = ease(p * 4);
      bend(0.75 * roar, 0.22 + Math.sin(t * 30) * 0.03);
      beast.jaw.rotation.x = 0.1 + roar * 0.55 + Math.sin(t * 32) * 0.06;
      beast.wings.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * 0.35 * roar));
      flags.forEach((cloth, i) => cloth.rotation.set(0, Math.sin(t * 36 + i) * 0.15, Math.sin(t * 40 + i) * 0.08));
      spark(t, YARD, 9, -3, 4);
      if (p < 0.5) w.look([YARD + 0.8, 5, 10], [YARD, 11.2, -6], 58, 0.12, t);
      else w.look([YARD + 0.4, 13.4, 7.4 - t * 0.3], [YARD, 12.6, -5], 50, 0.16, t);
    },
    // Our bravest knight ran to hide in a barrel. It was full.
    (t, p) => {
      start("day", t, YARD);
      put(barrel, YARD + 0.7, 0, 0.6);
      const run = p / 0.35, pop = ease((p - 0.55) * 6);
      if (p < 0.35) knight.at(YARD + mix(-3.6, -1.05, run), 1.2, Math.PI / 2 - 0.2).mood("scared").run(t, 19).reach(2.2 + Math.sin(t * 20) * 0.4);
      else if (p < 0.55) knight.at(YARD - 1.0, 1.0, 1.2, Math.abs(Math.sin(t * 9)) * 0.35).mood("scared").reach(1.7);
      else knight.at(YARD - mix(1.0, 1.55, pop), 1.1, 0.75).mood("scared").reach(0.9 + pop, 0.9 + pop);
      barrel.rotation.z = p > 0.4 && p < 0.6 ? Math.sin(t * 45) * 0.08 : 0;
      lid.position.set(0, 1.95 + pop * 0.62, -pop * 0.25);
      lid.rotation.x = -pop * 0.45;
      peek.visible = pop > 0.05;
      peek.position.y = mix(1.5, 2.12, pop);
      if (p < 0.55) w.look([YARD + 0.2, 2.2, 9.6], [YARD - 0.1, 1.75, 0], 46);
      else w.look([YARD, 2.7, 7.8 - t * 0.12], [YARD - 0.15, 1.8, 0.5], 48);
    },
    // So it was just me. And the goat.
    (t, p) => {
      start("day", t, YARD);
      put(cover, YARD + 0.3, 0.07, 1);
      boy.at(YARD - 0.8, 1, 0.1).mood("scared");
      boy.position.x += Math.sin(t * 36) * 0.015;
      boy.head.rotation.y = p > 0.5 ? 0.7 : 0;
      king.at(YARD + 0.9, 0.7, -0.25);
      chew(t);
      const q = ease(p * 1.3);
      w.look([YARD + 0.5, mix(6, 2.3, q), mix(19, 7.6, q)], [YARD, mix(1.4, 1.75, q), 0], 48);
    },
    // The dragon bent down.
    (t, p) => {
      start("red", t, YARD);
      const q = ease(p * 1.3);
      beast.at(YARD, -6.4);
      beast.scale.setScalar(2.1);
      bend(mix(0, 1.6, q), mix(0.1, 0.3, q));
      boy.at(YARD - 0.7, 3.4, Math.PI - 0.2).mood("scared");
      king.at(YARD + 0.8, 3.2, Math.PI + 0.2);
      boy.head.rotation.x = -0.3;
      w.look([YARD + 0.4, 1.5, mix(14, 11, q)], [YARD, mix(6.5, 3.4, q), -2], 56, p > 0.4 && p < 0.7 ? 0.1 : 0.02, t);
    },
    // "You never answered my letters," it growled.
    (t) => {
      start("red", t, YARD);
      beast.at(YARD, -6.4);
      beast.scale.setScalar(2.1);
      bend(1.68, 0.2);
      beast.jaw.rotation.x = 0.16 + Math.max(0, Math.sin(t * 13)) * 0.16;
      beast.head.rotation.z = Math.sin(t * 1.6) * 0.05;
      king.at(YARD + 0.1, 3.1, Math.PI + 0.15, -0.75);
      spark(t, YARD, 1.6, 1.4, 3.4);
      w.look([YARD + 0.1, 4.2, 9 - t * 0.4], [YARD, 3.5, 0], 50, 0.03, t);
    },
    // The king looked up. Then he burped.
    (t, p) => {
      start("day", t, YARD);
      put(cover, YARD, 0.07, 0.5);
      king.at(YARD + 0.05, 0.3, 0.25);
      const burp = p > 0.66;
      king.head.rotation.x = -ease(p * 3) * 0.4 + (burp ? -0.15 * Math.max(0, 1 - (p - 0.66) * 6) : 0);
      if (burp) {
        const q = (p - 0.66) / 0.34;
        king.jaw.position.set(0, -0.14 - Math.max(0, 0.22 - q * 0.3), 0.3);
        put(scrap, YARD + 0.35 + Math.sin(q * 7) * 0.2, 2.75 + Math.sin(q * Math.PI) * 0.9, 1.6 + q * 0.7).rotation.set(Math.sin(t * 6) * 0.3, 0, Math.sin(t * 9) * 0.3);
        scrap.scale.setScalar(0.3 + q * 0.35);
        if (q < 0.6) smoke.slice(0, 4).forEach((one, i) => { put(one, YARD + 0.35 + (i - 1.5) * q, 2.35 + q * (0.6 + i * 0.3), 1.7).scale.setScalar(0.8 + q * 2); (one.material as THREE.MeshStandardMaterial).opacity = 0.6 - q; });
      } else chew(t, p < 0.3 ? 9 : 4);
      w.look([YARD + 0.3, 1.9, mix(6.3, 5.2, p)], [YARD + 0.1, 2.15, 0.5], 46, burp && p < 0.8 ? 0.09 : 0, t);
    },
    // The dragon froze. Its lip began to shake.
    (t, p) => {
      start("dusk", t, YARD);
      beast.at(YARD, -6.4);
      beast.scale.setScalar(2.1);
      const back = ease(p * 2);
      bend(mix(1.68, 0.5, back), 0.25);
      beast.angry.visible = p < 0.5;
      beast.soft.visible = p >= 0.5;
      const shake = p > 0.45 ? 1 : 0;
      beast.jaw.rotation.x = 0.12 + shake * Math.sin(t * 34) * 0.07;
      beast.jaw.position.x = shake * Math.sin(t * 41) * 0.03;
      if (p < 0.45) w.look([YARD + 0.6, 5, 12], [YARD, mix(4, 8, back), -3], 54);
      else w.look([YARD + 0.3, 9.6, mix(7.6, 6, (p - 0.45) * 2)], [YARD, 9.2, -2], 48);
    },
    // "Gerald?" it whispered.
    (t, p) => {
      start("dusk", t, YARD);
      beast.at(YARD, -6.4);
      beast.scale.setScalar(2.1);
      bend(mix(1.3, 1.62, ease(p * 1.5)), 0.2);
      beast.angry.visible = false; beast.soft.visible = true;
      beast.jaw.rotation.x = 0.1 + Math.max(0, Math.sin(t * 11)) * 0.12;
      beast.head.rotation.z = 0.12;
      tears.forEach((one, i) => { const q = (t * 0.6 + i * 0.27) % 1; put(one, YARD + (i % 2 ? 1.15 : -1.15), 4.5 - q * 2.8, 1.2).scale.set(0.7, 1.1, 0.7); });
      king.at(YARD + 0.5, 2.9, Math.PI + 0.5, -0.9);
      king.head.rotation.x = -0.35;
      w.look([YARD + 0.2, 4.2, 9.8 - t * 0.5], [YARD, 3.8, -1], 50);
    },
    // I found a scrap of the last letter. It said, "Have you seen my goat?"
    (t, p) => {
      start("day", t, YARD);
      if (p < 0.6) {
        boy.at(YARD, 0.6).mood("calm").reach(1.5);
        boy.head.rotation.x = 0.08;
        put(scrap, YARD, 1.32, 1.75).rotation.x = -0.25;
        scrap.scale.setScalar(0.95);
        w.look([YARD + 0.1, 2.7, mix(6.4, 5.6, p * 1.6)], [YARD, 1.55, 1], 46);
      } else {
        beast.at(YARD + 1.8, -9, -0.15);
        beast.scale.setScalar(1.35);
        beast.angry.visible = false; beast.soft.visible = true;
        boy.at(YARD - 0.9, 1, 0.3).mood("scared").reach(1.35);
        boy.head.rotation.y = mix(1.1, -0.2, ease((p - 0.75) * 6));
        put(scrap, YARD - 0.6, 1.5, 1.95, 0.3).scale.setScalar(0.7);
        king.at(YARD + 1.0, 1, -0.3); chew(t);
        w.look([YARD, 2.2, 8], [YARD + 0.05, 2.7, 0], 50);
      }
    },
    // Every single letter asked that. And Gerald ate them all.
    (t) => {
      start("day", t, YARD);
      king.at(YARD, 0.4, Math.sin(t * 5) * 0.35, Math.abs(Math.sin(t * 7)) * 0.35);
      king.head.rotation.x = -0.35 + Math.sin(t * 14) * 0.25;
      king.jaw.position.set(0, -0.16 - Math.max(0, Math.sin(t * 14)) * 0.18, 0.3);
      mail.forEach((one, i) => {
        const q = (t * 0.42 + i * 0.29) % 1, home = i % 3 === 0;
        const x = Math.sin(i * 2.4) * 1.75, y = 6.4 - q * 6;
        if (home && y < 2.6) { one.visible = false; return; }
        put(one, YARD + (home ? mix(x * 0.5, 0.1, q * 1.6) : x), y, home ? 1.6 : (i % 4) * 0.7 - 0.6).rotation.set(Math.sin(t * 3 + i) * 0.35, Math.sin(t * 2 + i * 2) * 0.4, Math.sin(t * 2.4 + i) * 0.4);
        one.scale.setScalar(1.15);
      });
      w.look([YARD + Math.sin(t) * 0.4, 1.8, 7.2 - t * 0.2], [YARD, 2.35, 0], 50);
    },
    // "Very wise," said the knight.
    (t, p) => {
      start("day", t, YARD);
      put(corner, YARD + 1.95, 4.5, 0);
      const out = ease(p * 3);
      knight.at(YARD + mix(1.5, 0.05, out), -0.9, -0.1).mood("calm").reach(0, 0.4);
      knight.rotation.z = out * 0.2;
      knight.head.rotation.x = p > 0.4 ? Math.max(0, Math.sin(t * 7)) * 0.45 : 0;
      put(barrel, YARD - 1.6, 0, -2.6);
      w.look([YARD - 0.3, 2.5, 5.6 - t * 0.3], [YARD - 0.05, 2.1, -0.8], 48);
    },
    // They flew home together. Gerald waved. Or he was chewing.
    (t, p) => {
      start("dusk", t, YARD);
      beast.angry.visible = false; beast.soft.visible = true;
      flap(t, 22);
      const near = p > 0.45;
      if (!near) {
        beast.at(YARD + mix(-2.2, 1.4, p * 2.2), mix(-4, -16, p * 2.2), 0.45, mix(6, 10, p * 2.2) + Math.sin(t * 9) * 0.3);
        beast.scale.setScalar(1.5);
        bend(0.5, 0);
        boy.at(YARD - 1.0, 5, Math.PI).reach(0, 2.6 + Math.sin(t * 13) * 0.35);
        knight.at(YARD + 1.1, 4.6, Math.PI).reach(2.7 + Math.sin(t * 12) * 0.3, 0);
      } else {
        beast.at(YARD, -5, -0.35, 6 + Math.sin(t * 8) * 0.25);
        beast.scale.setScalar(1.7);
        bend(0.7, 0);
      }
      beast.updateMatrixWorld(true);
      const seat3 = beast.head.localToWorld(new THREE.Vector3(0, 0.55, 0.1));
      king.at(seat3.x, seat3.z, near ? -0.2 : 0.45, seat3.y);
      king.scale.setScalar(near ? 1.15 : 0.95);
      king.legs[0].rotation.x = -1.5 + Math.sin(t * 13) * 0.5;
      king.legs[0].rotation.z = -0.4;
      chew(t);
      if (near) w.look([YARD + 0.4, seat3.y + 1, seat3.z + 7.6 - (p - 0.45) * 2], [seat3.x, seat3.y + 0.35, seat3.z], 50);
      else w.look([YARD + 0.3, 2, 13], [YARD, 6.4, -4], 56);
    },
    // But his crown fell off. It rolled away.
    (t, p) => {
      start("day", t);
      put(steps, HALL, 0, -4.6); put(throne, HALL, 0.6, -5);
      if (p < 0.66) {
        const q = p / 0.66;
        put(loose, HALL + Math.sin(q * 6) * 0.5, 0.52, mix(-3, 4.2, q));
        loose.rotation.set(0, Math.PI / 2 + Math.cos(q * 6) * 0.25, 0);
        loose.rotation.z = Math.PI / 2;
        loose.scale.setScalar(1.4);
        loose.rotateY(-q * 18);
        w.look([HALL + 0.5, 1.6, mix(4, 8.6, q)], [HALL, 0.4, mix(-2, 4, q)], 46);
      } else {
        const q = (p - 0.66) / 0.34, drop = Math.min(1, q * 2.4) ** 2;
        queen.at(HALL, 3, Math.PI);
        queen.scale.setScalar(1.3);
        queen.hat.visible = false;
        queen.head.rotation.x = drop >= 1 ? Math.max(0, 0.6 - q) * 0.5 : 0;
        put(loose, HALL, mix(4.2, 2.06, drop), 2.55);
        loose.rotation.z = drop < 1 ? (1 - drop) * 2 : Math.sin(t * 30) * Math.max(0, 0.9 - q) * 0.25;
        loose.scale.setScalar(1.15);
        w.look([HALL + 0.2, 2.9, 5.7], [HALL, 2.2, 2.6], 44);
      }
    },
    // So now we have a brand new queen.
    (t, p) => {
      start("day", t);
      put(throne, HALL, 0, 1.2, Math.PI);
      boy.at(HALL - 2.05, -0.5, 0.35).mood("happy").reach(0.2, 1.3);
      knight.at(HALL + 2.1, -0.6, -0.35).mood("scared").reach(1.3, 0.2);
      const bow = Math.sin(Math.min(1, p * 1.4) * Math.PI) * 0.55;
      boy.rotation.x = knight.rotation.x = bow;
      w.look([HALL + 0.3, 3, 11.4 - t * 0.4], [HALL, 1.9, 0], 48);
    },
    // Please don't tell her she's a chicken.
    (t, p) => {
      start("day", t);
      const turn = Math.PI * (1 - ease((p - 0.05) * 2.6));
      put(throne, HALL, 0, 1.2, turn);
      queen.at(HALL + Math.sin(turn) * 0.1, 1.2 + Math.cos(turn) * 0.1, turn, 1.25);
      queen.scale.setScalar(1.2);
      if (p > 0.5) {
        queen.head.rotation.z = Math.sin(t * 5) > 0 ? 0.4 : -0.25;
        queen.reach(-0.2, -0.2);
        queen.arms.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * Math.max(0, Math.sin(t * 16)) * 0.7));
      }
      boy.at(HALL - 2.05, -0.5, 0.35).mood("scared").reach(0, 2);
      knight.at(HALL + 2.1, -0.6, -0.35).mood("scared");
      knight.head.rotation.x = p > 0.6 ? Math.max(0, Math.sin(t * 7)) * 0.35 : 0;
      w.look([HALL + 0.2, 2.9, mix(10.6, 6.2, ease((p - 0.35) * 1.5))], [HALL, 2.35, 0.8], 48);
    },
  ];
}
