// "My snowman moves closer every night": one function per scene in the script, in the same order.
import * as THREE from "three";
import { Actor, World, add, ball, block, glow, house, paint, person, picture, speckles, type Shot } from "../world";

const mix = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

/** HOME is the living room with the yard and the woods behind its window. FRONT is the house as the woods see it. MAP is a little model. */
const HOME = 400, FRONT = 700, MAP = 1000;

function pine(size: number, dark = false) {
  const group = new THREE.Group(), green = paint(dark ? "#245a4a" : "#2f7a5a", { flatShading: true }), snow = paint("#f4faff", { flatShading: true });
  add(group, new THREE.CylinderGeometry(0.18, 0.26, 1.2, 7), paint("#6b4128"), [0, 0.6, 0]);
  for (let i = 0; i < 3; i++) {
    add(group, new THREE.ConeGeometry(1.45 - i * 0.35, 1.9, 7), green, [0, 1.8 + i * 1.15, 0], [0, i, 0]);
    add(group, new THREE.ConeGeometry(0.85 - i * 0.2, 0.9, 7), snow, [0, 2.36 + i * 1.15, 0], [0, i, 0]);
  }
  group.scale.setScalar(size);
  return group;
}

type Nose = "carrot" | "spoon" | "banana" | "none";
/** The snowman. His stick arms point sideways until they are lifted. */
function snowman() {
  const actor = new Actor(), snow = paint("#f7fbff", { roughness: 0.9 }), coal = paint("#1b1826"), stick = paint("#6b4128");
  actor.userData.size = 1.15;
  add(actor, ball(0.95), snow, [0, 0.8, 0]);
  add(actor, ball(0.7), snow, [0, 1.95, 0]);
  for (let i = 0; i < 3; i++) add(actor, ball(0.075), coal, [0, 1.7 + i * 0.25, 0.68 - Math.abs(i - 1) * 0.04]);
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.6, 2.1, 0);
    add(arm, new THREE.CylinderGeometry(0.05, 0.07, 1.2, 6), stick, [side * 0.55, 0, 0], [0, 0, side * 1.4]);
    for (const tilt of [-0.6, 0.1, 0.7]) add(arm, new THREE.CylinderGeometry(0.03, 0.04, 0.36, 5), stick, [side * 1.24, 0.1 + tilt * 0.18, 0], [0, 0, -side * (1.4 - tilt)]);
    actor.add(arm); actor.arms.push(arm);
  }
  const wrap = paint("#e02f3c");
  add(actor, new THREE.TorusGeometry(0.46, 0.15, 10, 24), wrap, [0, 2.5, 0], [Math.PI / 2, 0, 0]);
  add(actor, block(0.28, 0.75, 0.12, 0.05), wrap, [0.34, 2.12, 0.6], [-0.2, 0, 0.15]);
  add(actor, block(0.28, 0.75, 0.12, 0.05), wrap, [-0.3, 2.1, -0.66], [0.2, 0, 0.1]);
  actor.head.position.set(0, 2.62, 0);
  actor.add(actor.head);
  add(actor.head, ball(0.54), snow, [0, 0.36, 0]);
  for (const x of [-0.19, 0.19]) add(actor.head, ball(0.085), coal, [x, 0.5, 0.46]);
  for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; add(actor.head, ball(0.045), coal, [Math.sin(a) * 0.27, 0.27 - Math.cos(a) * 0.12, 0.5 - Math.abs(a) * 0.05]); }
  const carrot = new THREE.Group(), spoon = new THREE.Group(), banana = new THREE.Group(), silver = paint("#dfe6f2", { metalness: 0.6, roughness: 0.25 }), yellow = paint("#ffd92e", { roughness: 0.5 });
  add(carrot, new THREE.ConeGeometry(0.11, 0.7, 8), paint("#ff8a1f"), [0, 0, 0.33], [Math.PI / 2, 0, 0]);
  add(spoon, block(0.07, 0.05, 0.6, 0.02), silver, [0, 0, 0.3]);
  add(spoon, ball(0.17), silver, [0, 0, 0.7]).scale.set(1, 0.45, 1.4);
  for (let i = 0; i < 6; i++) {
    const a = i * 0.16;
    add(banana, block(0.19 - Math.abs(i - 2.5) * 0.022, 0.19 - Math.abs(i - 2.5) * 0.022, 0.21, 0.07), yellow, [0, 0.9 - Math.cos(a) * 0.9, Math.sin(a) * 1.05 + 0.06], [-a, 0, 0]);
  }
  add(banana, block(0.07, 0.07, 0.12, 0.02), paint("#5a4020"), [0, 0.32, 0.92], [-0.9, 0, 0]);
  const noses = { carrot, spoon, banana };
  for (const nose of Object.values(noses)) { nose.position.set(0, 0.38, 0.5); actor.head.add(nose); }
  return Object.assign(actor, { nose(kind: Nose) { for (const [name, nose] of Object.entries(noses)) nose.visible = name === kind; return actor; } });
}

function dog() {
  const actor = new Actor(), brown = paint("#a5672f"), dark = paint("#6b3f1c"), cream = paint("#f0d2a0");
  actor.userData.size = 0.95;
  add(actor, ball(0.5), brown, [0, 0.72, 0]).scale.set(1, 0.95, 1.2);
  add(actor, ball(0.36), cream, [0, 0.6, 0.22]);
  for (const z of [0.3, -0.3]) for (const x of [-0.25, 0.25]) {
    const leg = new THREE.Group();
    leg.position.set(x, 0.42, z);
    add(leg, block(0.2, 0.42, 0.22, 0.07), brown, [0, -0.2, 0]);
    actor.add(leg); actor.legs.push(leg);
  }
  const tail = new THREE.Group();
  tail.position.set(0, 0.95, -0.5);
  add(tail, ball(0.14), brown, [0, 0.12, -0.08]);
  add(tail, ball(0.11), cream, [0, 0.28, -0.12]);
  actor.add(tail);
  actor.head.position.set(0, 1.05, 0.45);
  actor.add(actor.head);
  add(actor.head, ball(0.42), brown, [0, 0.16, 0]);
  add(actor.head, ball(0.23), cream, [0, 0.04, 0.32]);
  add(actor.head, ball(0.09), paint("#1b1420"), [0, 0.13, 0.53]);
  for (const x of [-1, 1]) {
    add(actor.head, block(0.16, 0.42, 0.26, 0.07), dark, [x * 0.42, 0.14, -0.02], [0, 0, x * 0.25]);
    add(actor.head, ball(0.1), paint("#ffffff"), [x * 0.16, 0.28, 0.34]).scale.z = 0.6;
    add(actor.head, ball(0.06), paint("#1b1420", { roughness: 0.2 }), [x * 0.15, 0.28, 0.4]);
  }
  const carrot = new THREE.Group(), spoon = new THREE.Group();
  add(carrot, new THREE.ConeGeometry(0.11, 0.8, 8), paint("#ff8a1f"), [0, 0, 0], [0, 0, Math.PI / 2]);
  const silver = paint("#dfe6f2", { metalness: 0.6, roughness: 0.25 });
  add(spoon, block(0.75, 0.07, 0.07, 0.02), silver, [-0.1, 0, 0]);
  add(spoon, ball(0.17), silver, [0.4, 0, 0]).scale.set(1.4, 1, 0.5);
  for (const one of [carrot, spoon]) { one.position.set(0, -0.06, 0.52); actor.head.add(one); }
  return Object.assign(actor, { tail, carrot, spoon });
}

function giant() {
  const actor = new Actor();
  actor.userData.size = 3.5;
  const ice = [["#59b8ea", "#1b5f94"], ["#8fdcff", "#2f86b8"], ["#3f93cf", "#154a7a"]].map(([color, emissive]) => paint(color, { emissive, emissiveIntensity: 0.45, roughness: 0.2, flatShading: true }));
  const chunk = (parent: THREE.Object3D, r: number, tone: number, at: [number, number, number], turn = 0) => add(parent, new THREE.DodecahedronGeometry(r, 0), ice[tone], at, [turn, turn * 1.7, turn * 0.6]);
  chunk(actor, 0.72, 0, [0, 1.95, 0], 0.4); chunk(actor, 0.52, 2, [0, 1.35, 0], 1.1);
  chunk(actor, 0.45, 1, [-0.52, 2.35, 0], 0.9); chunk(actor, 0.45, 1, [0.52, 2.35, 0], 2.1);
  for (const [x, z, tilt] of [[-0.62, -0.1, 0.5], [0.62, -0.1, -0.5], [-0.3, -0.3, 0.2], [0.32, -0.3, -0.2], [0, -0.35, 0]]) add(actor, new THREE.ConeGeometry(0.16, 0.85, 4), ice[1], [x, 2.85, z], [-0.25, 0, tilt]);
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(), leg = new THREE.Group();
    arm.position.set(side * 0.85, 2.35, 0);
    chunk(arm, 0.32, 0, [side * 0.05, -0.3, 0], side); chunk(arm, 0.28, 2, [side * 0.08, -0.75, 0.05], side * 2); chunk(arm, 0.4, 1, [side * 0.08, -1.2, 0.1], side * 3);
    for (let i = -1; i < 2; i++) add(arm, new THREE.ConeGeometry(0.09, 0.4, 4), ice[1], [side * 0.08 + i * 0.18, -1.55, 0.2], [Math.PI, 0, 0]);
    actor.add(arm); actor.arms.push(arm);
    leg.position.set(side * 0.36, 1.15, 0);
    chunk(leg, 0.32, 0, [0, -0.3, 0], side * 1.4);
    add(leg, block(0.6, 0.5, 0.75, 0.05), ice[2], [0, -0.88, 0.08]);
    actor.add(leg); actor.legs.push(leg);
  }
  actor.head.position.set(0, 2.62, 0.18);
  actor.add(actor.head);
  chunk(actor.head, 0.46, 0, [0, 0.3, 0], 0.2);
  add(actor.head, block(0.62, 0.2, 0.3, 0.04), ice[2], [0, 0.02, 0.24]);
  for (let i = 0; i < 5; i++) add(actor.head, new THREE.ConeGeometry(0.05, 0.2, 4), ice[1], [-0.22 + i * 0.11, 0.08, 0.41]);
  const lights = [-1, 1].map((side) => {
    const eye = add(actor.head, ball(0.12), glow("#3ff0ff"), [side * 0.18, 0.38, 0.38]);
    eye.castShadow = false;
    add(actor.head, block(0.32, 0.1, 0.2, 0.02), ice[2], [side * 0.2, 0.54, 0.38], [0, 0, side * 0.4]);
    return eye;
  });
  for (let i = 0; i < 3; i++) add(actor.head, new THREE.ConeGeometry(0.1, 0.5, 4), ice[1], [-0.22 + i * 0.22, 0.82, -0.05], [0, i, (1 - i) * 0.35]);
  return Object.assign(actor, { lights });
}

export default function snowmanCloser(w: World): Shot[] {
  const boy = person({ skin: "#f3c9a0", shirt: "#2f7fd6", pants: "#33415c", hair: "#35a35a", style: "beanie", outfit: "stripes", trim: "#7ab8f5", size: 0.92 });
  for (const y of [1.2, 1.5, 1.8]) add(boy, block(1.2, 0.27, 0.66, 0.12), paint("#2f7fd6", { roughness: 0.5 }), [0, y, 0]);
  add(boy, block(0.06, 0.9, 0.05, 0.01), paint("#ffd23f"), [0, 1.5, 0.335]);
  const sister = person({ skin: "#f3c9a0", shirt: "#ff8fb5", pants: "#ff8fb5", hair: "#17131c", style: "short", outfit: "tee", trim: "#ffd1e0", size: 1.06 });
  add(sister.head, ball(0.12), paint("#ff5a8f"), [0.12, 1.04, -0.32]);
  for (const [x, y, z, r] of [[0.16, 1.2, -0.42, 0.24], [0.2, 1.0, -0.62, 0.21], [0.22, 0.72, -0.7, 0.17]]) add(sister.head, ball(r), paint("#17131c", { roughness: 0.42 }), [x, y, z]);
  const pal = snowman(), more = Array.from({ length: 9 }, snowman), potato = dog(), big = giant();
  const ten = [pal, ...more];
  w.cast<Actor>(boy, sister, potato, big, ...ten);
  for (const one of [boy, sister, potato, big, ...ten]) one.rotation.order = "YXZ"; // Leaning forward is always "x".

  const flat = (mesh: THREE.Mesh) => { mesh.castShadow = false; return mesh; };
  const snowy = () => new THREE.MeshStandardMaterial({ map: speckles("#eef5ff", ["#ffffff", "#e3eefc", "#f6faff"], [30, 30]), roughness: 1 });
  const fence = (set: THREE.Group, z: number) => {
    for (let i = 0; i < 26; i++) {
      add(set, block(0.6, 1.7, 0.16, 0.05), paint("#a5673a"), [-15 + i * 1.2, 0.85, z]);
      add(set, block(0.66, 0.16, 0.24, 0.07), paint("#ffffff"), [-15 + i * 1.2, 1.75, z]);
    }
    add(set, block(31, 0.18, 0.12, 0.03), paint("#8a5226"), [0, 1.1, z + 0.12]);
  };

  // The living room, with the yard behind it.
  const home = new THREE.Group();
  home.position.x = HOME;
  w.scene.add(home);
  flat(add(home, new THREE.PlaneGeometry(200, 200), snowy(), [0, 0, -40], [-Math.PI / 2, 0, 0]));
  const room = new THREE.Group(), wall = paint("#f2b56b"), outside = paint("#fff4e0");
  const slab = (x0: number, x1: number, y0: number, y1: number) => flat(add(room, new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.3), wall, [(x0 + x1) / 2, (y0 + y1) / 2, -5]));
  slab(-7, -2.9, 0, 11); slab(0.3, 1.5, 0, 11); slab(3.7, 7, 0, 11); slab(-2.9, 0.3, 0, 1.5); slab(-2.9, 0.3, 4.6, 11); slab(1.5, 3.7, 4.2, 11);
  for (const x of [-7, 7]) flat(add(room, new THREE.BoxGeometry(0.3, 11, 13), paint("#e8a558"), [x, 5.5, 1.5]));
  flat(add(room, new THREE.BoxGeometry(14, 0.12, 13), new THREE.MeshStandardMaterial({ map: speckles("#8a5a38", ["#a06b43", "#b0784d", "#96633d"], [3, 3], true) }), [0, 0.02, 1.4]));
  flat(add(room, new THREE.CylinderGeometry(3, 3, 0.05, 32), paint("#3f8fc0"), [0, 0.1, 1]));
  flat(add(room, new THREE.CylinderGeometry(2.4, 2.4, 0.06, 32), paint("#f4f1ea"), [0, 0.105, 1]));
  for (const x of [-2.95, 0.35]) add(room, block(0.22, 3.5, 0.5, 0.04), outside, [x, 3.05, -4.95]);
  for (const y of [1.45, 4.65]) add(room, block(3.7, 0.22, 0.6, 0.04), outside, [-1.3, y, -4.9]);
  for (const x of [1.45, 3.75]) add(room, block(0.2, 4.3, 0.5, 0.04), outside, [x, 2.15, -4.95]);
  add(room, block(2.6, 0.2, 0.5, 0.04), outside, [2.6, 4.3, -4.95]);
  add(room, block(1.1, 1.3, 0.1, 0.03), paint("#8a5226"), [-4.7, 3.6, -4.8]);
  add(room, block(0.9, 1.1, 0.12, 0.02), paint("#9be3ff"), [-4.7, 3.6, -4.78]);
  add(room, new THREE.ConeGeometry(0.35, 0.7, 5), paint("#ffffff"), [-4.7, 3.4, -4.7]).scale.z = 0.1;
  add(room, new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8), paint("#6b4128"), [-5.2, 1.6, -3.6]);
  add(room, new THREE.CylinderGeometry(0.4, 0.65, 0.8, 18), glow("#ffe9a8"), [-5.2, 3.5, -3.6]);
  const bars = new THREE.Group();
  add(bars, block(0.12, 3.1, 0.12, 0.02), outside, [0, 0, 0]);
  add(bars, block(3.2, 0.12, 0.12, 0.02), outside, [0, 0, 0]);
  bars.position.set(-1.3, 3.05, -5);
  room.add(bars);
  const door = new THREE.Group();
  door.position.set(3.65, 0, -4.9);
  add(door, block(2.15, 4.1, 0.18, 0.05), paint("#d7443e"), [-1.07, 2.1, 0]);
  add(door, block(1.3, 1.1, 0.24, 0.05), paint("#b5322d"), [-1.07, 3.05, 0]);
  add(door, block(1.3, 1.1, 0.24, 0.05), paint("#b5322d"), [-1.07, 1.3, 0]);
  add(door, ball(0.12), paint("#ffd23f"), [-1.9, 2, 0.18]);
  room.add(door);
  const curtains = [-1, 1].map((side) => {
    const cloth = new THREE.Group();
    for (let i = 0; i < 5; i++) add(cloth, new THREE.CylinderGeometry(0.2, 0.2, 3.9, 10), paint(i % 2 ? "#3aa7a0" : "#45bdb5"), [side * (0.18 + i * 0.35), 0, 0]);
    room.add(cloth);
    return cloth;
  });
  add(room, new THREE.CylinderGeometry(0.07, 0.07, 4.6, 8), paint("#8a5226"), [-1.3, 5, -4.45], [0, 0, Math.PI / 2]);
  w.cast(room);
  room.position.x = HOME;
  fence(home, -32);
  const woods: THREE.Group[] = [];
  for (let i = 0; i < 30; i++) {
    const one = pine(1.5 + (i * 7 % 5) * 0.22, i % 2 === 0);
    one.position.set(-22 + (i % 10) * 4.9 + (Math.floor(i / 10) % 2) * 2.3, 0, -36 - Math.floor(i / 10) * 4 - (i * 3 % 4) * 0.6);
    home.add(one);
    woods.push(one);
  }
  const swing = new THREE.Group(), post = paint("#d7443e");
  for (const x of [-1.5, 1.5]) for (const z of [-0.9, 0.9]) add(swing, new THREE.CylinderGeometry(0.09, 0.09, 4.2, 8), post, [x, 2, z * 0.55], [z * -0.24, 0, 0]);
  add(swing, new THREE.CylinderGeometry(0.1, 0.1, 3.4, 8), post, [0, 4.02, 0], [0, 0, Math.PI / 2]);
  const seat = new THREE.Group();
  seat.position.set(0, 4, 0);
  for (const x of [-0.5, 0.5]) add(seat, new THREE.CylinderGeometry(0.03, 0.03, 2.9, 6), paint("#4a4a5a"), [x, -1.45, 0]);
  add(seat, block(1.2, 0.12, 0.5, 0.04), paint("#ffd23f"), [0, -2.9, 0]);
  add(seat, block(1.2, 0.1, 0.5, 0.05), paint("#ffffff"), [0, -2.8, 0]);
  swing.add(seat);
  swing.position.set(2.2, 0, -16);
  swing.position.x += HOME;
  w.cast(swing);

  // The front of the house.
  const front = new THREE.Group();
  front.position.x = FRONT;
  w.scene.add(front);
  flat(add(front, new THREE.PlaneGeometry(200, 200), snowy(), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const cottage = house("#f2b56b", "#8a3b2e");
  const snowCap = new THREE.ExtrudeGeometry(new THREE.Shape([[-3.3, -0.05], [0, 2.62], [3.3, -0.05], [3.3, 0.22], [0, 2.95], [-3.3, 0.22]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 6, bevelEnabled: false });
  add(cottage, snowCap, paint("#ffffff"), [0, 4.62, -3]);
  add(cottage, new THREE.CylinderGeometry(0.66, 0.66, 0.16, 24), paint("#fff4e0"), [0, 5.55, 2.92], [Math.PI / 2, 0, 0]);
  add(cottage, new THREE.CylinderGeometry(0.54, 0.54, 0.18, 24), glow("#0b1026"), [0, 5.55, 2.94], [Math.PI / 2, 0, 0]);
  cottage.scale.setScalar(1.5);
  cottage.position.set(0, 0, -9);
  front.add(cottage);
  for (const [x, z, s] of [[-8.5, -10, 1.7], [8.8, -9, 1.9], [-12, -16, 2.3], [11.5, -17, 2.4], [-5.5, -20, 2.4], [5.5, -21, 2.6]]) { const one = pine(s); one.position.set(x, 0, z); front.add(one); }
  const attic = [-1, 1].map((side) => new THREE.Mesh(ball(0.3), glow("#3ff0ff")).translateX(FRONT + side * 0.34).translateY(8.35).translateZ(-4.4));

  // The little model that explains it.
  const map = new THREE.Group();
  map.position.x = MAP;
  w.scene.add(map);
  add(map, block(9.5, 0.5, 17, 0.2), paint("#a5672f"), [0, -0.3, 0]);
  flat(add(map, new THREE.BoxGeometry(8.8, 0.12, 16.2), snowy(), [0, 0, 0]));
  flat(add(map, new THREE.PlaneGeometry(80, 80), paint("#2c6f8f"), [0, -0.6, 0], [-Math.PI / 2, 0, 0]));
  const toy = house("#f2b56b", "#c8443a");
  toy.scale.setScalar(0.55); toy.position.set(0, 0, 5.8); toy.rotation.y = Math.PI; map.add(toy);
  for (let i = 0; i < 14; i++) { const one = pine(0.45 + (i % 3) * 0.08, i % 2 === 0); one.position.set(-3.8 + (i % 7) * 1.27, 0.05, -7.2 + Math.floor(i / 7) * 1.1); map.add(one); }
  const dots = Array.from({ length: 6 }, (_, i) => flat(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 18), glow(i < 3 ? "#35b8ff" : "#ff5a4a"))));

  // Night: a dark blue dome, and moonlight instead of the sun.
  const heaven = picture(1024, (c) => {
    const fade = c.createLinearGradient(0, 0, 0, 1024);
    fade.addColorStop(0, "#0a1240"); fade.addColorStop(0.38, "#1d3480"); fade.addColorStop(0.5, "#4a78c8"); fade.addColorStop(1, "#6a94d8");
    c.fillStyle = fade; c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = "#ffffff";
    for (let i = 0; i < 260; i++) { c.globalAlpha = 0.4 + (i % 6) * 0.1; c.fillRect((i * 397) % 1024, (i * 211) % 440, 1.4, 2.8); }
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 20), new THREE.MeshBasicMaterial({ map: heaven, side: THREE.BackSide, fog: false, toneMapped: false }));
  const moon = flat(new THREE.Mesh(ball(7), new THREE.MeshBasicMaterial({ color: "#fff6d0", fog: false, toneMapped: false })));
  const sunlight = w.scene.children.find((one): one is THREE.DirectionalLight => one instanceof THREE.DirectionalLight)!;

  const couch = new THREE.Group(), cloth = paint("#7a4fc0"), pad = paint("#9468d8");
  add(couch, block(4, 0.7, 1.5, 0.15), cloth, [0, 0.5, 0]);
  add(couch, block(4, 1.7, 0.5, 0.18), cloth, [0, 1.1, -0.65]);
  for (const x of [-1.95, 1.95]) add(couch, block(0.5, 1.25, 1.6, 0.18), cloth, [x, 0.75, 0]);
  for (const x of [-0.85, 0.85]) add(couch, block(1.6, 0.32, 1.2, 0.12), pad, [x, 0.95, 0.12]);
  const blanket = add(new THREE.Group(), block(1.7, 0.5, 1.3, 0.2), paint("#ffd23f"), [0, 0, 0]);
  const flakes = Array.from({ length: 40 }, () => flat(new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), new THREE.MeshBasicMaterial({ color: "#ffffff" }))));
  const shards = Array.from({ length: 12 }, (_, i) => new THREE.Mesh(new THREE.TetrahedronGeometry(0.35 + (i % 3) * 0.15), paint("#8fdcff", { emissive: "#2f86b8", emissiveIntensity: 0.5, flatShading: true })));
  const shade = flat(new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#0a1838", transparent: true, opacity: 0.5, depthWrite: false })));
  const puddle = new THREE.Group();
  const water = paint("#6fc4f0", { roughness: 0.08, emissive: "#2a7fb0", emissiveIntensity: 0.25 });
  for (const [x, z, r] of [[0, 0, 1.3], [0.9, 0.3, 0.8], [-0.9, 0.2, 0.9], [0.2, 0.7, 0.9]]) flat(add(puddle, new THREE.CylinderGeometry(r, r, 0.04, 28), water, [x, 0.03, z]));
  const scarf = new THREE.Group();
  for (let i = 0; i < 7; i++) add(scarf, block(0.42, 0.14, 0.36, 0.05), paint(i % 2 ? "#e02f3c" : "#c8202c"), [-1.0 + i * 0.32, 0.1, Math.sin(i * 0.9) * 0.22], [0, Math.cos(i * 0.9) * -0.5, 0]);
  const fruit = new THREE.Group();
  for (let i = 0; i < 8; i++) { const a = -0.84 + i * 0.24; add(fruit, block(0.26, 0.3 - Math.abs(i - 3.5) * 0.045, 0.28 - Math.abs(i - 3.5) * 0.03, 0.09), paint("#ffd92e", { roughness: 0.5 }), [Math.sin(a) * 0.85, 0.85 - Math.cos(a) * 0.85, 0], [0, 0, a]); }
  add(fruit, block(0.1, 0.22, 0.1, 0.03), paint("#5a4020"), [0.74, 0.4, 0], [0, 0, -0.6]);
  const track = flat(new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 1.5), paint("#b5d3f0")));
  const lids = [-1, 1].map(() => flat(new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: "#05060d", fog: false, depthTest: false }))));
  w.cast<THREE.Object3D>(...attic, ...dots, dome, moon, couch, blanket, ...flakes, ...shards, shade, puddle, scarf, fruit, track, ...lids);

  const put = (thing: THREE.Object3D, x: number, y: number, z: number, turn = 0) => {
    thing.visible = true;
    thing.position.set(x, y, z);
    thing.rotation.set(0, turn, 0);
    thing.scale.setScalar(1);
    return thing;
  };
  type Time = "day" | "night" | "dawn";
  /** Clear the stage, and put every part that can change back where it started. */
  const start = (time: Time, x = HOME, z = 0, indoors = true) => {
    w.reset(time === "dawn" ? "dusk" : time === "day" ? "day" : "dusk", x, z);
    if (time === "night") {
      put(dome, x, 0, z);
      put(moon, x + 26, 62, z - 105);
      sunlight.color.set("#a9c6ff");
      sunlight.intensity = 1.9;
      w.scene.fog = new THREE.Fog("#4a78c8", 45, 190);
    }
    if (time === "dawn") { sunlight.color.set("#ffc46a"); sunlight.intensity = 3; w.scene.fog = new THREE.Fog("#f0a070", 45, 190); }
    room.visible = indoors;
    home.visible = x === HOME; front.visible = x === FRONT; map.visible = x === MAP;
    door.rotation.y = 0;
    bars.rotation.z = 0;
    curtains.forEach((one, i) => { one.position.set(i ? 0.45 : -3.05, 3.05, -4.45); one.scale.set(0.42, 1, 1); });
    ten.forEach((one) => one.nose("banana"));
    potato.carrot.visible = potato.spoon.visible = false;
    potato.tail.rotation.set(0, 0, 0);
    big.lights.forEach((eye) => eye.scale.setScalar(1));
    woods.forEach((one) => (one.rotation.z = 0));
    seat.rotation.x = 0;
  };
  const snowing = (t: number, x: number, z: number, wide = 6, deep = 8) => flakes.forEach((one, i) => {
    const q = (t * 0.16 + i * 0.618) % 1;
    put(one, x + ((i * 0.377) % 1 - 0.5) * wide + Math.sin(t + i) * 0.25, 7 - q * 7, z + ((i * 0.731) % 1 - 0.5) * deep);
  });
  const wag = (t: number) => (potato.tail.rotation.z = Math.sin(t * 22) * 0.6);
  /** Stick arms: 0 sideways, 1 straight up. */
  const lift = (one: Actor, amount: number) => one.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * amount * 1.25));
  const stare = (x: number, z: number, lean = 0) => { pal.at(x, z, Math.PI); pal.rotation.x = lean; };
  const chips = (q: number, x: number, y: number, z: number, wide = 4) => shards.forEach((one, i) => {
    const a = i * 2.4;
    put(one, x + Math.cos(a) * q * wide, y + Math.sin(i * 1.7) * 1.4 + q * 3 - q * q * 9, z + Math.sin(a) * q * 2 + 1);
    one.rotation.set(q * 9 + i, q * 7, i);
    one.visible = q > 0 && q < 1;
  });

  return [
    // My snowman moves closer every night.
    (t, p) => {
      start("day");
      const near = p > 0.5;
      swing.visible = true;
      stare(HOME - 0.75, near ? -8.4 : -20);
      snowing(t, HOME - 1, -12, 8, 10);
      boy.at(HOME - 2.25, -3.3, Math.PI - 0.3);
      if (p > 0.72) { boy.at(HOME - 2.25, -3.3, mix(Math.PI - 0.3, 0.35, ease((p - 0.72) * 6))).mood("scared"); }
      const shut = Math.max(0, 1 - Math.abs(p - 0.5) / 0.09);
      lids.forEach((one, i) => { put(one, HOME - 1.0, 2.5 + (i ? -1 : 1) * (2.75 - shut * 0.8), 0.6); one.renderOrder = 9; one.visible = shut > 0; });
      w.look([HOME - 1, 2.6, 3.6 - t * 0.3], [HOME - 1.1, 2.5, -5], 48);
    },
    // On Monday, I built him by the fence.
    (t, p) => {
      start("day", HOME, -26, false);
      snowing(t, HOME, -24);
      const on = ease((p - 0.35) * 5), press = p > 0.55 ? Math.max(0, Math.sin(t * 16)) * 0.05 : 0;
      pal.at(HOME + 0.7, -28.6, 0.25).nose("carrot");
      pal.head.position.y = 2.62 + (1 - on) * 0.75 - press;
      boy.at(HOME - 1.15, -28, 1.05).mood("happy").reach(mix(2.5, 1.95, on) + press);
      w.look([HOME + 0.6, 2.4, -20.2 - t * 0.35], [HOME, 1.85, -28.6], 46);
    },
    // On Tuesday, he was by the swing.
    (t, p) => {
      pal.head.position.y = 2.62;
      if (p < 0.55) {
        start("day", HOME, -14, false);
        snowing(t, HOME, -12);
        swing.visible = true;
        seat.rotation.x = Math.sin(t * 2.4) * 0.3;
        stare(HOME - 0.15, -16);
        w.look([HOME + 0.2, 2.2, -8.6 - t * 0.4], [HOME + 0.75, 1.9, -16], 50);
      } else {
        start("day", FRONT);
        snowing(t, FRONT, 1);
        boy.at(FRONT - 0.95, 0, 0.12).mood("scared");
        sister.at(FRONT + 1.0, -0.2, -0.2).mood("angry").reach(0, 0);
        sister.head.rotation.y = -Math.sin(Math.min(1, (p - 0.6) * 5) * 1.57) * 0.5;
        w.look([FRONT + 0.2, 2.2, 7.6 - t * 0.2], [FRONT, 1.95, 0], 46);
      }
    },
    // My dog, Potato, ate his nose. So I used a spoon.
    (t, p) => {
      start("day", FRONT);
      pal.head.position.y = 2.62;
      snowing(t, FRONT, 1);
      const taken = p > 0.18;
      pal.at(FRONT + 0.35, -0.6, 0).nose(!taken ? "carrot" : p < 0.68 ? "none" : "spoon");
      if (p < 0.55) {
        if (!taken) { potato.at(FRONT - 0.7, 1.0, 2.2, 1.3 + Math.sin(p * 17) * 0.55); potato.rotation.x = -0.4; }
        else potato.at(FRONT - 0.7 - (p - 0.18) * 1.5, 1 + (p - 0.18) * 9, -0.25).run(t, 24, 0.9);
        potato.carrot.visible = taken;
        wag(t);
        w.look([FRONT + 0.1, 2.1, 8.2], [FRONT - 0.05, 1.8, 0], 48);
      } else {
        boy.at(FRONT - 1.35, 0.1, 1.0).mood("happy").reach(0, p < 0.72 ? mix(1.2, 2.25, (p - 0.55) * 7) : 0.6);
        w.look([FRONT - 0.1, 2.7, 6.2 - (p - 0.55)], [FRONT - 0.1, 2.35, -0.3], 46);
      }
    },
    // Potato took the spoon. So I used a banana.
    (t, p) => {
      start("day", FRONT);
      snowing(t, FRONT, 1);
      pal.at(FRONT, -0.6).nose(p < 0.62 ? "none" : "banana");
      if (p < 0.5) {
        const q = p * 2;
        potato.at(FRONT + mix(2.4, -2.2, q), 1.6, -Math.PI / 2 + 0.55, Math.abs(Math.sin(t * 12)) * 0.2).run(t, 24, 0.9);
        potato.spoon.visible = true; wag(t);
        boy.at(FRONT + mix(4.2, 1.3, q), 0.6, -Math.PI / 2 + 0.3).mood("angry").run(t, 17).reach(1.8);
        w.look([FRONT, 1.7, 7.8], [FRONT, 1.65, 0], 48);
      } else {
        boy.at(FRONT + 1.6, -0.3, -0.7).mood("laugh").reach(p < 0.68 ? 2.1 : 2.8, 0.3);
        const pop = 1 + Math.max(0, 0.8 - p) * (p > 0.62 ? 1.5 : 0);
        pal.head.scale.setScalar(pop);
        w.look([FRONT + 0.5, 3.2, mix(5.6, 4.6, (p - 0.5) * 2)], [FRONT + 0.15, 2.85, -0.4], 46);
      }
    },
    // On Wednesday, he was at our front door.
    (t, p) => {
      start("day");
      pal.head.scale.setScalar(1);
      const open = ease((p - 0.08) * 2.2);
      door.rotation.y = open * 1.75;
      stare(HOME + 2.55, -6.5);
      boy.at(HOME + mix(1.35, 0.95, ease((p - 0.5) * 5)), -2.2, Math.PI - 0.75).reach(0, 1.4 - open).mood("scared");
      if (p > 0.62) boy.at(HOME + 0.95, -1.9, mix(Math.PI - 0.75, 0.4, ease((p - 0.62) * 7))).mood("scared").reach(2.3);
      w.look([HOME + 1.7, 2.6, 4.2 - t * 0.35], [HOME + 2.05, 2.2, -5], 48, p > 0.5 && p < 0.62 ? 0.06 : 0, t);
    },
    // "Not funny," said my sister, from behind the couch.
    (t, p) => {
      start("day");
      put(couch, HOME - 0.4, 0.05, 0);
      const up = ease((p - 0.1) * 4);
      sister.at(HOME - 0.35, -1.2, 0, mix(-2.3, -0.32, up)).mood("angry");
      sister.head.rotation.y = Math.sin(t * 2.4) * 0.35;
      potato.at(HOME + 0.95, 0.1, -0.3, 1.1); wag(t);
      potato.legs.forEach((leg) => (leg.rotation.x = -1.2));
      w.look([HOME - 0.1, 2.4, 6.8 - t * 0.45], [HOME - 0.1, 1.75, -1], 46);
    },
    // And he always had his back to us. Why?
    (t, p) => {
      if (p < 0.55) {
        start("day", HOME, -14, false);
        snowing(t, HOME, -11);
        stare(HOME - 0.3, -14);
        const a = mix(0, 0.75, p / 0.55);
        w.look([HOME - 0.3 + Math.sin(a) * 6.4, 2.4, -14 + Math.cos(a) * 6.4], [HOME - 0.3, 2.0, -14], 46);
      } else {
        start("day", FRONT);
        snowing(t, FRONT, 1);
        pal.at(FRONT, 0);
        const a = mix(0.7, 0.05, ease((p - 0.55) * 2));
        w.look([FRONT + Math.sin(a) * 4.8, 2.7, Math.cos(a) * 4.8], [FRONT, 2.6, 0], 44);
      }
    },
    // We pushed the couch against the door.
    (t, p) => {
      start("day");
      const x = mix(-0.6, 2.45, ease(p * 1.25));
      const moving = p < 0.75;
      put(couch, HOME + x, 0.05, -3.4);
      boy.at(HOME + x - 2.75, -3.2, Math.PI / 2 - 0.25).mood("angry").run(moving ? t : 0, 13, 0.6).reach(1.55);
      sister.at(HOME + x - 2.5, -4.1, Math.PI / 2 - 0.25).mood("angry").run(moving ? t : 0.2, 12, 0.6).reach(1.5);
      boy.rotation.x = sister.rotation.x = 0.2;
      potato.at(HOME + x + 0.3, -3.15, 0.2, 1.12 + Math.abs(Math.sin(t * 10)) * (moving ? 0.12 : 0)); wag(t);
      w.look([HOME + x * 0.6 - 0.7, 2.6, 5.4], [HOME + x * 0.6 - 0.6, 1.8, -3.4], 48, p > 0.8 && p < 0.9 ? 0.1 : 0, t);
    },
    // That night, I heard steps. Crunch. Crunch.
    (t, p) => {
      start("night");
      const boom = [0.5, 0.75].some((at) => p > at && p < at + 0.1) ? 1 : 0;
      bars.rotation.z = boom * Math.sin(t * 60) * 0.06;
      put(couch, HOME - 1.2, 0.05 + boom * 0.08, -2.2);
      const up = ease((p - 0.3) * 5);
      boy.at(HOME - 1.2, -2.3, 0, mix(-0.4, 0.28, up) + boom * 0.12).mood(up > 0.2 ? "scared" : "calm");
      boy.legs.forEach((leg) => (leg.rotation.x = -1.5));
      boy.head.rotation.set(mix(0.4, 0, up), up * Math.sin(t * 5) * 0.4, mix(0.35, 0, up));
      put(blanket, HOME - 1.2, 1.25, -1.4);
      stare(HOME - 0.1, -11);
      w.look([HOME - 1, 2.6, mix(5, 3.4, ease(p))], [HOME - 1.2, 2.2, -3], 46, boom * 0.12, t);
    },
    // But they came from the woods.
    (t, p) => {
      start("night", HOME, -22, false);
      stare(HOME - 0.2, -18);
      woods.forEach((one, i) => { const q = p > 0.3 ? 1 : 0; one.rotation.z = q * Math.sin(t * 17 + i) * 0.09 * (Math.abs(one.position.x) < 11 ? 1 : 0.2); });
      snowing(t, HOME, -14);
      w.look([HOME + 0.6, 1.9, mix(-8.4, -10.4, p)], [HOME, 4.1, -30], 52, p > 0.33 && p < 0.5 ? 0.12 : 0.02, t);
    },
    // Two blue eyes opened above the trees.
    (t, p) => {
      start("night", HOME, -26, false);
      big.at(HOME, -43, 0, mix(3, 5.4, ease(p * 1.6)));
      const open = ease((p - 0.42) * 6);
      big.lights.forEach((eye) => eye.scale.set(1.35, Math.max(0.03, open * 1.35), 1.35));
      woods.forEach((one, i) => (one.rotation.z = Math.sin(t * 15 + i) * 0.05));
      snowing(t, HOME, -22);
      w.look([HOME + 0.4, 4.6, mix(-14, -19, ease(p))], [HOME, mix(9, 11.5, p), -42], 50, open > 0 && open < 0.95 ? 0.12 : 0, t);
    },
    // It was made of ice. It was taller than our house.
    (t, p) => {
      if (p < 0.55) {
        start("night", HOME, -26, false);
        const q = p / 0.55;
        big.at(HOME, mix(-38, -29, ease(q * 1.3))).run(t, 5, 0.6).reach(0.6 + Math.sin(t * 5) * 0.3);
        put(shade, HOME, 0.05, mix(-26, -19, q)).scale.set(5, 1, 7);
        snowing(t, HOME, -16);
        w.look([HOME + 1.4, 1.2, -10], [HOME, 6.4, -30], 56, Math.max(0, Math.sin(t * 10)) * 0.18, t);
      } else {
        start("night", FRONT);
        big.at(FRONT + 4.2, 2.4, Math.PI + 0.35).reach(0.4);
        pal.at(FRONT - 1.5, -1.8);
        w.look([FRONT + 0.6, 3.6, 24 - t * 0.5], [FRONT, 6.2, 0], 50, 0.03, t);
      }
    },
    // Then my snowman lifted his little arms.
    (t, p) => {
      start("night", FRONT);
      snowing(t, FRONT, 1);
      const up = ease((p - 0.2) * 3);
      pal.at(FRONT, 0);
      lift(pal, mix(-0.15, 0.8, up) + Math.sin(t * 12) * 0.03);
      pal.head.rotation.x = -up * 0.4;
      put(shade, FRONT, 0.05, 2).scale.set(6, 1, 6);
      w.look([FRONT + 0.3, mix(2.8, 1.4, up), mix(5.4, 6.4, up)], [FRONT, 2.35, 0], 50);
    },
    // He wasn't coming to get us. He was standing guard.
    (t, p) => {
      start("night", HOME, -20, false);
      const q = ease(p * 1.2);
      stare(HOME - 0.2, -15);
      lift(pal, 0.75);
      big.at(HOME + 0.2, -26).reach(0.5 + Math.sin(t * 2) * 0.12);
      big.rotation.x = 0.06;
      snowing(t, HOME, -12);
      w.look([HOME + mix(1.6, 0.3, q), 1.3, mix(-9.6, -7.2, q)], [HOME, mix(4, 5.7, q), -24], 56);
    },
    // Every night, that thing came closer. So he did too.
    (t, p) => {
      start("day", MAP);
      const a = p < 0.18 ? 0 : p < 0.58 ? 1 : 2, b = p < 0.4 ? 0 : p < 0.8 ? 1 : 2;
      const step = (from: number, at: number) => Math.min(1, Math.max(0, (p - at) * 9));
      const gz = -5.4 + step(0, 0.18) * 2.4 + step(0, 0.58) * 2.4, sz = -1.6 + step(0, 0.4) * 2 + step(0, 0.78) * 2;
      big.at(MAP, gz, 0, Math.sin(step(0, 0.18) * Math.PI) * 0.7 + Math.sin(step(0, 0.58) * Math.PI) * 0.7 + 0.06);
      big.scale.setScalar(0.95);
      pal.at(MAP, sz, Math.PI, Math.sin(step(0, 0.4) * Math.PI) * 0.6 + Math.sin(step(0, 0.78) * Math.PI) * 0.6 + 0.06);
      pal.scale.setScalar(0.62);
      dots.slice(0, 3).forEach((one, i) => { put(one, MAP - 1.7, 0.1, -5.4 + i * 2.4); one.visible = i <= a; });
      dots.slice(3).forEach((one, i) => { put(one, MAP + 1.7, 0.1, -1.6 + i * 2); one.visible = i <= b; });
      w.look([MAP + mix(1.6, -0.4, p), 15.5, 13.5], [MAP, 0, 1.2], 46);
    },
    // The giant pushed. My snowman pushed back. All night long.
    (t, p) => {
      start("night", HOME, -20, false);
      const slide = p < 0.55 ? ease(p * 2) * 1.5 : 1.5 - ease((p - 0.55) * 1.6) * 0.9;
      const heave = Math.sin(t * 9) * 0.08;
      big.at(HOME - 7.3 + slide, -20, Math.PI / 2 - 0.12).reach(1.3 + heave, 1.2 - heave);
      big.scale.setScalar(2.5);
      big.rotation.x = 0.42;
      big.head.rotation.x = -0.1;
      pal.at(HOME - 0.1 + slide, -19.4, -Math.PI / 2 + 0.3).reach(0);
      pal.rotation.x = 0.28;
      pal.arms[0].rotation.y = -1.2; pal.arms[1].rotation.y = 1.2;
      put(track, HOME - 0.1 + slide / 2 - 0.4, 0.03, -19.6).scale.x = Math.max(0.1, slide + 0.8);
      chips(((t * 0.9) % 1.4), HOME - 0.9 + slide, 2.2, -20.4, 1.4);
      if (p < 0.5) w.look([HOME - 0.6, 2.8, -3.6], [HOME - 1.4, 3.2, -20], 48, 0.05, t);
      else w.look([HOME + 1.4, 2.2, -5.4 - (p - 0.5) * 2], [HOME - 0.7, 3.2, -20], 48, 0.06, t);
    },
    // Then the sun came up. The giant ran away.
    (t, p) => {
      start("dawn", HOME, -22, false);
      stare(HOME - 1, -14);
      lift(pal, 0.8);
      const flee = ease((p - 0.45) * 1.6);
      if (p < 0.45) {
        big.at(HOME + 0.5, -24).reach(2.5, 2.2);
        big.position.x += Math.sin(t * 40) * 0.08;
        big.head.rotation.y = 0.4;
      } else big.at(HOME + 0.5 + flee * 1.5, mix(-24, -40, flee), Math.PI - 0.1).run(t, 13, 0.8).reach(2.4);
      chips(p < 0.45 ? p * 2.2 : (p - 0.4) * 1.6, HOME + 0.5, 8, big.position.z + 3, 6);
      w.look([HOME + 0.6, 1.6, -5.6], [HOME, 5.4, -24], 56, p > 0.45 ? 0.08 : 0.04, t);
    },
    // But the sun found my snowman, too.
    (t, p) => {
      start("dawn", FRONT);
      const melt = ease(p * 1.1);
      pal.at(FRONT + 0.2, 0.4);
      pal.scale.set(1.15 * (1 + melt * 0.22), 1.15 * (1 - melt * 0.58), 1.15 * (1 + melt * 0.22));
      lift(pal, -melt * 0.6);
      pal.head.rotation.z = melt * 0.25;
      put(puddle, FRONT + 0.2, 0, 0.8).scale.setScalar(0.4 + melt * 0.9);
      boy.at(FRONT - mix(2.6, 1.55, p * 1.6), mix(-4.4, -0.3, p * 1.6), p < 0.62 ? 0.3 : 0.9).mood("scared");
      if (p < 0.62) boy.run(t, 16); 
      boy.reach(1.7);
      w.look([FRONT + 0.3, 2.3, 7.8 - t * 0.3], [FRONT - 0.2, 1.6, 0], 48);
    },
    // All that was left was a banana.
    (t, p) => {
      start("dawn", FRONT);
      put(puddle, FRONT, 0, 0.6);
      put(scarf, FRONT - 0.1, 0.02, 0.1, 0.15);
      put(fruit, FRONT + 0.35, 0.1, 1.1, 0.3);
      const lie = ease((p - 0.25) * 2.4);
      potato.at(FRONT - 0.95, 0.5, 0.65, -lie * 0.32);
      potato.legs.forEach((leg, i) => (leg.rotation.x = lie * (i < 2 ? -1.45 : 1.45)));
      potato.head.rotation.x = lie * 0.45;
      boy.at(FRONT + 0.9, -1.5, -0.2).mood("sad");
      boy.head.rotation.x = 0.35;
      w.look([FRONT + 0.2, 3.2, mix(7.8, 6.6, p)], [FRONT - 0.05, 0.4, 0], 48);
    },
    // So I built him again. And nine more.
    (t, p) => {
      start("day", FRONT);
      snowing(t, FRONT, 4);
      ten.forEach((one, i) => {
        const at = i ? 0.42 + i * 0.045 : 0.06, up = Math.min(1, Math.max(0, (p - at) * 9)), over = up < 1 ? up * (1.6 - up * 0.6) : 1;
        const back = i > 4;
        one.at(FRONT + (i ? back ? (i - 7) * 1.95 : [-3.1, -1.2, 1.2, 3.1][i - 1] * 1.05 : 0), i ? back ? -2.6 : 0.4 + (i % 3 ? 0.4 : 0) : 2.2, 0);
        one.scale.multiplyScalar(Math.max(0.001, over));
        one.visible = up > 0;
        lift(one, 0.3 + Math.sin(t * 5 + i) * 0.12);
      });
      if (p < 0.38) boy.at(FRONT - 1.6, 2.2, 0.8).mood("happy").reach(1.8 + Math.sin(t * 14) * 0.2);
      else boy.at(FRONT + 1.55, 3.6, -0.2, Math.abs(Math.sin(t * 9)) * 0.3).mood("laugh").reach(2.8);
      const back = ease((p - 0.34) * 2.6);
      w.look([FRONT, mix(2.4, 5.4, back), mix(8.6, 18.5, back)], [FRONT, mix(1.8, 1.3, back), mix(2, 0, back)], 48);
    },
    // This morning, all ten had turned around.
    (t, p) => {
      start("day");
      const open = ease((p - 0.1) * 3.4);
      curtains.forEach((one, i) => { one.position.x = i ? mix(-1.3, 0.45, open) : mix(-1.3, -3.05, open); one.scale.x = mix(1.05, 0.42, open); });
      // Each curtain hangs from the middle outwards.
      curtains[0].position.x = -1.3 - open * 1.1; curtains[1].position.x = -1.3 + open * 1.1;
      ten.forEach((one, i) => {
        const row = i < 3 ? 0 : i < 6 ? 1 : 2, k = i < 3 ? i - 1 : i < 6 ? i - 4 : i - 7.5;
        one.at(HOME - 1.25 + k * [1.75, 2.1, 2.0][row] + (row === 1 ? 0.5 : 0), -8.4 - row * 3.2, 0, 0);
        one.scale.multiplyScalar(1 + row * 0.24);
        one.head.rotation.y = 0;
      });
      boy.at(HOME - 2.7, -2.7, Math.PI - 0.45).reach(p < 0.35 ? 1.9 : 0.6);
      if (p > 0.6) boy.at(HOME - 2.7, -2.7, mix(Math.PI - 0.45, 0.45, ease((p - 0.6) * 6))).mood("scared").reach(0.6);
      w.look([HOME - 1.15, 2.9, mix(3.4, 1.6, ease(p))], [HOME - 1.2, 2.75, -5], 48);
    },
    // They were looking at our house.
    (t, p) => {
      start("night", FRONT);
      ten.forEach((one, i) => {
        const a = (i - 4.5) * 0.3;
        one.at(FRONT + Math.sin(a) * 6.5, 3.4 - Math.cos(a) * 1.8 + (i % 2) * 1.2, Math.PI - a * 0.5);
        one.head.rotation.x = -0.3;
      });
      const open = ease((p - 0.55) * 4);
      attic.forEach((eye) => { eye.visible = open > 0; eye.scale.set(1, Math.max(0.05, open), 0.6); });
      snowing(t, FRONT, 8, 8, 10);
      const q = ease(p * 1.2);
      w.look([FRONT + 0.3, mix(3, 8.4, q), mix(11, 15.5, q) - open * 3], [FRONT, mix(3, 5.9, q), -4], 50, open > 0 && open < 0.95 ? 0.12 : 0, t);
    },
  ];
}
