// "Take off your boots here and you fall up": one function per scene in the script, in the same order.
import * as THREE from "three";
import { Actor, World, add, ball, block, eyes, glow, house, meadow, paint, person, picture, speckles, tree, type Look, type Shot, type Vec } from "../world";

const clamp = (p: number) => Math.min(1, Math.max(0, p));
const mix = (a: number, b: number, p: number) => a + (b - a) * clamp(p);
const ease = (p: number) => 1 - (1 - clamp(p)) ** 3;
const X = 600; // Both sets stand here, one shown at a time.
const HIGH = 46; // How far above the valley the town really hangs.

const iron = () => paint("#6d7688", { metalness: 0.55, roughness: 0.35 });
function boot(size = 1) {
  const group = new THREE.Group();
  add(group, block(0.66, 0.62, 0.7, 0.1), iron(), [0, 0.36, 0]);
  add(group, block(0.68, 0.36, 0.95, 0.14), iron(), [0, 0.18, 0.16]);
  add(group, block(0.74, 0.12, 1.04, 0.04), paint("#3c4354", { metalness: 0.5, roughness: 0.4 }), [0, 0.04, 0.16]);
  add(group, block(0.72, 0.13, 0.76, 0.05), paint("#8f9ab0", { metalness: 0.6, roughness: 0.3 }), [0, 0.64, 0]);
  for (const x of [-0.24, 0.24]) add(group, ball(0.05), paint("#d5dbe8", { metalness: 0.6 }), [x, 0.3, 0.6]);
  group.scale.setScalar(size);
  return group;
}

/** A person whose legs can wear iron boots or bare feet. */
function walker(look: Look) {
  const actor = person(look), boots: THREE.Group[] = [], feet: THREE.Mesh[] = [];
  actor.legs.forEach((leg) => {
    const one = boot();
    one.position.y = -0.98;
    leg.add(one);
    boots.push(one);
    feet.push(add(leg, block(0.57, 0.38, 0.68, 0.1), paint(look.skin, { roughness: 0.45, userData: { finish: "none" } }), [0, -0.79, 0.05]));
  });
  /** Which feet still have a boot on. */
  const wear = (left: boolean, right = left) => [left, right].forEach((on, i) => { boots[i].visible = on; feet[i].visible = !on; });
  return { actor, wear };
}

function hen() {
  const actor = new Actor(), rust = paint("#ff8f2e"), cream = paint("#ffc46b");
  actor.userData.size = 0.85;
  add(actor, ball(0.62), rust, [0, 1, 0]).scale.set(0.9, 0.9, 1.15);
  add(actor, ball(0.45), cream, [0, 0.92, 0.32]);
  for (let i = 0; i < 3; i++) add(actor, block(0.16, 0.62, 0.2, 0.07), i % 2 ? cream : rust, [(i - 1) * 0.16, 1.4, -0.68], [-0.5, 0, (1 - i) * 0.25]);
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(side * 0.55, 1.2, 0);
    add(wing, block(0.16, 0.62, 0.75, 0.08), paint("#e87420"), [side * 0.05, -0.25, -0.05]);
    actor.add(wing);
    actor.arms.push(wing);
    const leg = new THREE.Group();
    leg.position.set(side * 0.25, 0.5, 0);
    add(leg, new THREE.CylinderGeometry(0.06, 0.06, 0.4, 8), paint("#ffc21f"), [0, -0.12, 0]);
    const shoe = boot(0.55);
    shoe.position.y = -0.5;
    leg.add(shoe);
    actor.add(leg);
    actor.legs.push(leg);
  }
  actor.head.position.set(0, 1.5, 0.45);
  actor.add(actor.head);
  add(actor.head, ball(0.36), rust, [0, 0.2, 0]);
  for (let i = 0; i < 3; i++) add(actor.head, ball(0.12), paint("#e8322f"), [0, 0.6 - Math.abs(i - 1) * 0.07, 0.14 - i * 0.14]);
  add(actor.head, new THREE.ConeGeometry(0.12, 0.3, 4), paint("#ffd23f"), [0, 0.16, 0.46], [Math.PI / 2, 0, 0]);
  add(actor.head, ball(0.1), paint("#e8322f"), [0, -0.05, 0.36]);
  for (const side of [-1, 1]) {
    add(actor.head, ball(0.12), paint("#ffffff"), [side * 0.17, 0.3, 0.25]);
    add(actor.head, ball(0.055), glow("#1b1420"), [side * 0.17, 0.3, 0.36]);
    add(actor.head, block(0.24, 0.06, 0.06, 0.02), glow("#5a1f0a"), [side * 0.16, 0.44, 0.32], [0, 0, side * 0.5]);
  }
  return actor;
}

function cow() {
  const actor = new Actor(), white = paint("#fffaf4"), black = paint("#2a2430");
  add(actor, block(1.5, 1.4, 2.5, 0.35), white, [0, 1.6, 0]);
  for (const [x, y, z] of [[0.62, 1.8, 0.5], [-0.62, 1.6, -0.5], [0.62, 1.5, -0.8], [-0.62, 2, 0.7]]) add(actor, ball(0.42), black, [x, y, z]).scale.x = 0.4;
  add(actor, ball(0.35), paint("#ff9eb5"), [0, 0.95, -0.6]);
  for (const z of [0.85, -0.85]) for (const x of [-0.45, 0.45]) {
    const leg = new THREE.Group();
    leg.position.set(x, 1.1, z);
    add(leg, block(0.4, 1, 0.4, 0.1), white, [0, -0.5, 0]);
    add(leg, block(0.42, 0.25, 0.42, 0.08), black, [0, -0.98, 0]);
    actor.add(leg);
    actor.legs.push(leg);
  }
  actor.head.position.set(0, 2.25, 1.35);
  actor.add(actor.head);
  add(actor.head, block(0.95, 0.95, 0.85, 0.25), white, [0, 0.1, 0]);
  add(actor.head, block(1, 0.5, 0.5, 0.2), paint("#ff9eb5"), [0, -0.25, 0.4]);
  for (const side of [-1, 1]) {
    add(actor.head, ball(0.07), black, [side * 0.22, -0.2, 0.66]);
    add(actor.head, ball(0.16), paint("#ffffff"), [side * 0.26, 0.28, 0.38]);
    add(actor.head, ball(0.08), glow("#1b1420"), [side * 0.26, 0.27, 0.52]);
    add(actor.head, block(0.4, 0.2, 0.12, 0.06), black, [side * 0.66, 0.3, 0], [0, 0, side * -0.3]);
    add(actor.head, new THREE.ConeGeometry(0.1, 0.35, 8), paint("#ffe9c9"), [side * 0.32, 0.72, 0]);
  }
  add(actor, block(0.09, 1.1, 0.09, 0.03), white, [0, 1.6, -1.35], [0.2, 0, 0]);
  return actor;
}

function bird(color: string) {
  const group = new THREE.Group(), wings: THREE.Group[] = [];
  add(group, ball(0.4), paint(color), [0, 0, 0]).scale.set(0.85, 0.8, 1.3);
  add(group, ball(0.27), paint(color), [0, 0.22, 0.5]);
  add(group, new THREE.ConeGeometry(0.09, 0.28, 6), paint("#ffb52e"), [0, 0.2, 0.84], [Math.PI / 2, 0, 0]);
  eyes(group, 0.13, 0.3, 0.7, 0.06, "#1b1420");
  add(group, block(0.35, 0.07, 0.5, 0.03), paint(color), [0, 0.05, -0.7]);
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(side * 0.28, 0.08, 0);
    add(wing, block(1, 0.09, 0.5, 0.04), paint("#ffffff"), [side * 0.5, 0, 0]);
    group.add(wing);
    wings.push(wing);
  }
  return { group, wings };
}

function flowerHat() {
  const hat = new THREE.Group(), pink = paint("#ff7fbf");
  add(hat, new THREE.CylinderGeometry(0.78, 0.82, 0.08, 28), pink, [0, 0, 0]);
  add(hat, new THREE.CylinderGeometry(0.42, 0.5, 0.42, 24), pink, [0, 0.22, 0]);
  add(hat, new THREE.CylinderGeometry(0.505, 0.515, 0.11, 24), paint("#ffffff"), [0, 0.09, 0]);
  for (let i = 0; i < 6; i++) add(hat, ball(0.11), paint("#fff27a"), [-0.05 + Math.sin(i * 1.05) * 0.15, 0.16 + Math.cos(i * 1.05) * 0.15, 0.52]);
  add(hat, ball(0.1), paint("#ff8a2a"), [-0.05, 0.16, 0.58]);
  return hat;
}

function nail(size = 1) {
  const group = new THREE.Group(), steel = paint("#c4cddc", { metalness: 0.55, roughness: 0.3 });
  add(group, new THREE.CylinderGeometry(0.09, 0.09, 0.9, 10), steel, [0, 0.1, 0]);
  add(group, new THREE.CylinderGeometry(0.28, 0.28, 0.11, 18), steel, [0, 0.55, 0]);
  group.scale.setScalar(size);
  return group;
}

export default function fallUp(w: World): Shot[] {
  const stage = new THREE.Group();
  stage.position.x = X;
  w.scene.add(stage);
  const put = <T extends THREE.Object3D>(thing: T) => (w.cast(thing), stage.add(thing), thing);
  /** roll turns the picture itself: Math.PI shows the world upside down. */
  const look = (from: Vec, to: Vec, fov = 50, shake = 0, t = 0, roll = 0) => {
    w.look([from[0] + X, from[1], from[2]], [to[0] + X, to[1], to[2]], fov, shake, t);
    if (roll) w.camera.rotateZ(roll);
  };
  const lay = (thing: THREE.Object3D, at: Vec, turn: Vec = [0, 0, 0], size = 1) => {
    thing.visible = true;
    thing.position.set(...at);
    thing.rotation.set(...turn);
    thing.scale.setScalar(size);
  };

  const kid = walker({ skin: "#b87a4c", shirt: "#e8322f", pants: "#c92a28", hair: "#2a1712", style: "short", dress: true, outfit: "tee", size: 0.95 }), girl = put(kid.actor);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) add(girl.head, ball(0.17 - i * 0.012), paint("#2a1712", { roughness: 0.4 }), [side * (0.56 + i * 0.03), 0.42 - i * 0.24, 0]);
    add(girl.head, ball(0.1), paint("#ffd23f"), [side * 0.66, -0.52, 0]);
  }
  const gran = walker({ skin: "#f0c8a8", shirt: "#f4d9e8", pants: "#7a5fb0", hair: "#f7f4f0", style: "messy", outfit: "plaid", trim: "#d9a0c8", dress: true, size: 0.88 }), grandma = put(gran.actor);
  add(grandma, block(1.32, 0.55, 0.76, 0.18), paint("#2fa35c"), [0, 1.76, 0]);
  for (const side of [-1, 1]) add(grandma, block(0.34, 0.75, 0.12, 0.05), paint("#2fa35c"), [side * 0.3, 1.35, 0.33], [0, 0, side * 0.12]);
  const master = walker({ skin: "#e8bd90", shirt: "#4a6fa8", pants: "#33415c", hair: "#5a3420", style: "short", outfit: "tee", glasses: true, size: 1.2 }), teacher = put(master.actor);
  for (const side of [-1, 1]) add(teacher, new THREE.ConeGeometry(0.16, 0.3, 4), paint("#ff5a4e"), [side * 0.17, 1.86, 0.36], [0, 0, side * Math.PI / 2]);
  add(teacher, ball(0.08), paint("#ffd23f"), [0, 1.86, 0.4]);
  const pop = walker({ skin: "#e8b48a", shirt: "#4fb0c8", pants: "#8a6a4a", hair: "#f4f1ea", style: "bald", beard: true, outfit: "stripes", trim: "#ffffff", size: 1.02 }), grandpa = put(pop.actor);
  add(grandpa.head, block(0.34, 0.7, 0.2, 0.09), paint("#f4f1ea"), [0, -0.55, 0.36]);
  const worn = flowerHat();
  worn.position.set(0, 0.86, 0);
  grandpa.head.add(worn);
  const hat = put(flowerHat()), chicken = put(hen()), moo = put(cow());
  const flock = ["#ff5a5a", "#4f8fff", "#ffc21f"].map((color) => { const one = bird(color); put(one.group); return one; });
  const boots = [put(boot()), put(boot())];
  const sock = put(new THREE.Group());
  add(sock, block(0.45, 0.85, 0.4, 0.13), paint("#ffd23f"), [0, 0.35, 0]);
  add(sock, block(0.45, 0.4, 0.8, 0.14), paint("#ffd23f"), [0, -0.12, 0.2]);
  for (const y of [0.15, 0.45, 0.7]) add(sock, block(0.48, 0.12, 0.43, 0.04), paint("#8f5ae0"), [0, y, 0]);

  // Boot town: houses nailed to the flat side of a huge rock. Turned over, it is the same town from below.
  const town = put(new THREE.Group()), homes: THREE.Group[] = [], pins: THREE.Group[] = [];
  const ground = new THREE.MeshStandardMaterial({ map: speckles("#b79ac4", ["#a98bb8", "#c4a9d0", "#9d80ad", "#cfb8d8"], [9, 9]), roughness: 1 });
  add(town, new THREE.CylinderGeometry(34, 33, 1, 40), ground, [0, -0.5, 0]);
  add(town, new THREE.SphereGeometry(1, 16, 9, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), paint("#a184b3", { flatShading: true }), [0, -0.9, 0]).scale.set(33, 26, 33);
  for (let i = 0; i < 9; i++) add(town, new THREE.IcosahedronGeometry(5 + (i % 3) * 2, 0), paint("#947aa6", { flatShading: true }), [Math.cos(i * 0.7) * 27, -5 - (i % 3) * 3, Math.sin(i * 0.7) * 27]);
  const lane = add(town, new THREE.BoxGeometry(6, 0.08, 46), new THREE.MeshStandardMaterial({ map: speckles("#d8c0a0", ["#e8d2b4", "#cfb490", "#dcc6a8"], [2, 16], true) }), [0, 0.02, -4]);
  lane.castShadow = false;
  const looks: [number, number, string, string, number][] = [[-8.6, -3, "#ff9f6b", "#7a3b5e", 1], [8.6, -5, "#5fb8d8", "#3c5a80", -1], [-8.6, -13, "#ffd05a", "#8a3b2e", 1], [8.6, -15, "#8fd07a", "#5c4436", -1]];
  for (const [x, z, wall, roof, side] of looks) {
    const home = house(wall, roof);
    home.position.set(x, 0, z);
    home.rotation.y = (side * Math.PI) / 2;
    town.add(home);
    homes.push(home);
    for (const [a, b] of [[-2.9, -2.4], [-2.9, 2.4], [2.9, -2.4], [2.9, 2.4]]) { const pin = nail(1.5); pin.position.set(x + a, 0.1, z + b); town.add(pin); pins.push(pin); }
  }
  const bakery = put(house("#ffb3c7", "#b8543a"));
  const sign = picture(512, (c) => { c.fillStyle = "#7a3b2e"; c.fillRect(0, 0, 512, 512); c.fillStyle = "#fff4e0"; c.font = "900 104px Inter, Arial"; c.textAlign = "center"; c.fillText("BAKERY", 256, 294); });
  sign.repeat.set(1, 0.26); sign.offset.set(0, 0.36);
  add(bakery, new THREE.PlaneGeometry(4.2, 1.1), new THREE.MeshStandardMaterial({ map: sign }), [0, 5.3, 2.98]);
  for (let i = 0; i < 6; i++) add(bakery, block(0.85, 0.12, 1.2, 0.04), paint(i % 2 ? "#ff5a4e" : "#fffaf0"), [-2.12 + i * 0.85, 2.7, 3], [0.4, 0, 0]);
  const fence = put(new THREE.Group());
  for (let i = 0; i < 5; i++) { add(fence, block(0.3, 1.7, 0.14, 0.05), paint("#fffaf0"), [-1.2 + i * 0.6, 0.85, 0]); add(fence, new THREE.ConeGeometry(0.21, 0.3, 4), paint("#fffaf0"), [-1.2 + i * 0.6, 1.82, 0], [0, Math.PI / 4, 0]); }
  for (const y of [0.5, 1.2]) add(fence, block(3.1, 0.2, 0.12, 0.04), paint("#f0e2cc"), [0, y, -0.1]);
  const loaves = Array.from({ length: 7 }, (_, i) => { const loaf = put(new THREE.Group()); add(loaf, block(0.7, 0.5, 1.25, 0.24), paint(i % 2 ? "#d9903f" : "#c97f33"), [0, 0, 0]); for (const z of [-0.3, 0, 0.3]) add(loaf, block(0.5, 0.08, 0.1, 0.03), paint("#f7d59a"), [0, 0.25, z], [0, 0.4, 0]); return loaf; });
  const loose = Array.from({ length: 14 }, () => put(nail(1)));
  const table = put(new THREE.Group());
  add(table, block(4, 0.2, 2.2, 0.08), paint("#c98a4a"), [0, 1.5, 0]);
  for (const x of [-1.7, 1.7]) for (const z of [-0.85, 0.85]) { add(table, block(0.22, 1.45, 0.22, 0.04), paint("#a86b34"), [x, 0.75, z]); }
  for (const x of [-1.25, 1.25]) {
    add(table, new THREE.CylinderGeometry(0.55, 0.42, 0.1, 28), paint("#ffffff", { roughness: 0.25 }), [x, 1.67, 0.3]);
    add(table, ball(0.25), paint(x > 0 ? "#ffd23f" : "#8fd07a"), [x, 1.8, 0.3]).scale.y = 0.6;
    const pin = nail(0.8);
    pin.position.set(x, 1.95, 0.3);
    table.add(pin);
  }
  add(table, new THREE.CylinderGeometry(0.55, 0.42, 0.1, 28), paint("#5ac8ff", { roughness: 0.25 }), [0, 1.67, 0.45]);
  const apple = put(new THREE.Group());
  add(apple, ball(0.36), paint("#e8322f", { roughness: 0.3 }), [0, 0, 0]);
  add(apple, block(0.24, 0.05, 0.13, 0.02), paint("#4fae4a"), [0.16, 0.4, 0], [0, 0, 0.4]);
  const applePin = nail(0.75);
  applePin.position.set(-0.05, 0.3, 0);
  apple.add(applePin);
  const board = put(new THREE.Group());
  add(board, block(3.9, 3.1, 0.2, 0.08), paint("#8a4a2b"), [0, 0, 0]);
  add(board, new THREE.PlaneGeometry(3.5, 2.7), new THREE.MeshStandardMaterial({ map: picture(512, (c) => {
    c.fillStyle = "#2f6b4f"; c.fillRect(0, 0, 512, 512);
    c.strokeStyle = c.fillStyle = "#fff8e0"; c.lineWidth = 11; c.lineJoin = c.lineCap = "round";
    c.beginPath(); c.moveTo(40, 420); c.lineTo(472, 420); c.stroke();
    for (const x of [70, 330]) { c.strokeRect(x, 330, 110, 90); c.beginPath(); c.moveTo(x - 12, 330); c.lineTo(x + 55, 270); c.lineTo(x + 122, 330); c.stroke(); }
    c.strokeStyle = c.fillStyle = "#ffd23f"; c.lineWidth = 22;
    c.beginPath(); c.moveTo(256, 400); c.lineTo(256, 130); c.stroke();
    c.beginPath(); c.moveTo(256, 60); c.lineTo(200, 150); c.lineTo(312, 150); c.fill();
    c.strokeStyle = "#fff8e0"; c.lineWidth = 9;
    for (const x of [110, 400]) { c.beginPath(); c.arc(x, 120, 34, Math.PI, 0); c.arc(x + 44, 126, 26, Math.PI, 0.3); c.stroke(); }
  }) }), [0, 0, 0.12]);
  for (const x of [-1.5, 1.5]) add(board, block(0.2, 2.4, 0.2, 0.05), paint("#8a4a2b"), [x, -2.3, -0.1]);

  // Boot, close up, in two halves.
  const halves = [-1, 1].map((side) => {
    const half = put(new THREE.Group());
    add(half, block(0.7, 1.35, 1.45, 0.16), iron(), [side * 0.36, 0.85, 0]);
    add(half, block(0.72, 0.75, 2.1, 0.2), iron(), [side * 0.36, 0.42, 0.45]);
    add(half, block(0.78, 0.22, 2.25, 0.06), paint("#3c4354", { metalness: 0.5, roughness: 0.4 }), [side * 0.37, 0.11, 0.45]);
    add(half, block(0.76, 0.24, 1.55, 0.08), paint("#8f9ab0", { metalness: 0.6, roughness: 0.3 }), [side * 0.37, 1.5, 0]);
    add(half, ball(0.1), paint("#d5dbe8", { metalness: 0.6 }), [side * 0.5, 0.7, 1.45]);
    return half;
  });
  const split = put(new THREE.Group());
  for (let i = 0; i < 6; i++) add(split, new THREE.BoxGeometry(0.09, 0.36, 0.09), glow("#14121f"), [(i % 2 ? 1 : -1) * 0.07, 1.5 - i * 0.24, i < 3 ? 0.76 : 1.52], [0, 0, (i % 2 ? 1 : -1) * 0.5]).castShadow = false;
  const shin = put(new THREE.Group());
  add(shin, block(1.05, 3, 1.05, 0.12), paint("#b87a4c", { roughness: 0.45, userData: { finish: "none" } }), [0, 1.5, 0]);
  add(shin, block(1.6, 0.8, 1.6, 0.2), paint("#e8322f"), [0, 3, 0]);
  add(shin, block(1.08, 0.5, 1.7, 0.18), paint("#b87a4c", { roughness: 0.45, userData: { finish: "none" } }), [0, 0.25, 0.3]);

  // The green valley, which was under them all along.
  const valley = put(new THREE.Group());
  add(valley, new THREE.PlaneGeometry(320, 320), new THREE.MeshStandardMaterial({ map: speckles("#62cf4e", ["#57c343", "#70dc5b", "#4fb83c"], [60, 60]), roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(valley, new THREE.CircleGeometry(8, 48), paint("#2fa8ec", { roughness: 0.12, metalness: 0.05 }), [0, 0.07, -13], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(valley, new THREE.TorusGeometry(8.1, 0.35, 8, 60), paint("#f3e0b0"), [0, 0.02, -13], [Math.PI / 2, 0, 0]).scale.z = 0.5;
  for (let i = 0; i < 3; i++) add(valley, new THREE.TorusGeometry(2 + i * 2, 0.05, 6, 48), glow("#a8e2ff"), [0, 0.1, -13], [Math.PI / 2, 0, 0]).castShadow = false;
  for (const [x, z, s] of [[-11, -9, 1.3], [11.5, -12, 1.5], [-9, -23, 1.6], [8, -25, 1.3], [-15, -17, 1.7], [15, -21, 1.8], [-6, 7, 1.1], [9, 5, 1.2], [0, -31, 1.7]]) { const green = tree(s); green.position.set(x, 0, z); valley.add(green); }
  for (let i = 0; i < 40; i++) {
    const a = i * 2.4, r = 5 + (i % 9) * 2.3, x = Math.cos(a) * r, z = 3 + Math.sin(a) * r * 0.8;
    if (Math.hypot(x, z + 13) < 9.4) continue;
    add(valley, ball(0.17), paint(["#ff6fae", "#fff27a", "#ffffff", "#ff8a4a"][i % 4]), [x, 0.3, z]);
    add(valley, block(0.05, 0.3, 0.05, 0.01), paint("#3a9a34"), [x, 0.13, z]);
  }
  for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.27; add(valley, ball(17), paint(i % 2 ? "#4fb84a" : "#5cc756"), [Math.cos(a) * 78, -6, Math.sin(a) * 78]).scale.y = 0.95; }
  meadow(valley, [-24, 24, -36, 14], (x, z) => Math.hypot(x, z + 13) < 8.9, 2200);
  const puffs = Array.from({ length: 16 }, (_, i) => {
    const cloud = put(new THREE.Group());
    for (let k = 0; k < 4; k++) add(cloud, ball(1.5 + (k % 2) * 0.7), new THREE.MeshBasicMaterial({ color: k % 2 ? "#ffffff" : "#eaf5ff", fog: false, toneMapped: false }), [(k - 1.5) * 1.7, (k % 2) * 0.7, (i + k) % 2]).castShadow = false;
    return cloud;
  });
  const drops = put(new THREE.InstancedMesh(ball(1), new THREE.MeshStandardMaterial({ color: "#8fdcff", roughness: 0.1, emissive: "#2f8fd0", emissiveIntensity: 0.4 }), 90));
  drops.frustumCulled = false;
  const dot = new THREE.Matrix4();
  const splash = (at: Vec, q: number, size = 1) => {
    drops.visible = q > 0 && q < 1;
    for (let i = 0; i < 90; i++) {
      const mess = (n: number) => Math.abs(Math.sin((i + 1) * n) * 43758.5) % 1, a = mess(12.99) * Math.PI * 2, out = q * (0.6 + mess(78.23) * 2.6) * size, r = (0.06 + mess(39.43) * 0.14) * (1 - q) * size;
      drops.setMatrixAt(i, dot.makeScale(r, r, r).setPosition(at[0] + Math.cos(a) * out, at[1] + Math.sin(q * Math.PI) * (0.4 + mess(93.99) * 2.6) * size, at[2] + Math.sin(a) * out));
    }
    drops.instanceMatrix.needsUpdate = true;
  };

  const stool = put(new THREE.Group());
  add(stool, new THREE.CylinderGeometry(0.75, 0.85, 0.85, 14), paint("#8a5a38"), [0, 0.42, -0.1]);
  add(stool, new THREE.CylinderGeometry(0.68, 0.68, 0.06, 24), paint("#e8c79a"), [0, 0.86, -0.1]);
  type Air = { top: string; low: string; sun: string; power: number; fill: number };
  const air = (a: Air) => {
    w.reset("day", X);
    w.clouds.visible = false;
    w.sky.material.uniforms.top.value.set(a.top);
    w.sky.material.uniforms.low.value.set(a.low);
    w["sun"].color.set(a.sun);
    w["sun"].intensity = a.power;
    w["fill"].intensity = a.fill;
    w.scene.fog = new THREE.Fog(a.low, 50, 220);
  };
  /** The town the way its people see it. */
  const down = (evening = false, bread = true) => {
    air(evening ? { top: "#3f5a8f", low: "#ffc48a", sun: "#ffc08a", power: 2, fill: 1 } : { top: "#8fe0b0", low: "#e2f8cf", sun: "#fff4d8", power: 2.7, fill: 1.35 });
    lay(town, [0, 0, 0]);
    pins.forEach((pin) => (pin.position.y = 0.1));
    homes.forEach((home) => (home.rotation.z = 0));
    if (bread) lay(bakery, [0, 0, -17]);
  };
  /** The valley, with the town hanging over it if asked. */
  const up = (rock = true, size = 1) => {
    air({ top: "#3f9ff0", low: "#d8f2ff", sun: "#fff2cc", power: 2.8, fill: 1.4 });
    valley.visible = true;
    if (rock) {
      lay(town, [0, HIGH, -14], [Math.PI, 0, 0], size);
      // Light from low in front, so the underside is not a black lid.
      w["sun"].position.set(X + 14, HIGH - 34, 26);
      w["sun"].target.position.set(X, HIGH, -14);
      w["fill"].intensity = 2.3;
      pins.forEach((pin) => (pin.position.y = 0.1));
    }
  };
  const hero = (x: number, z: number, turn = 0, y = 0, left = true, right = left) => {
    kid.wear(left, right);
    return girl.at(x, z, turn, y);
  };
  const tumble = (t: number, speed = 2) => {
    girl.rotation.z = Math.sin(t * speed) * 0.45;
    girl.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 9 + i * 3) * 0.7));
  };
  const flap = (t: number, speed = 24) => chicken.arms.forEach((wing, i) => { wing.rotation.x = 0; wing.rotation.z = (i ? 1 : -1) * (1.1 + Math.sin(t * speed) * 0.8); });
  const fold = () => chicken.arms.forEach((wing) => (wing.rotation.z = 0));
  const stomp = (t: number, speed = 7) => Math.abs(Math.sin(t * speed)) * 0.18;
  const drift = (t: number, x: number, y: number, z: number, i: number, size = 1) => lay(puffs[i], [x, y, z], [0, 0, 0], size);

  return [
    // In my town, if you take off your boots, you fall up.
    (t, p) => {
      down();
      lay(boots[0], [-0.65, 0, 0], [0, 0.3, 0], 1.7);
      lay(boots[1], [0.75, 0, -0.2], [0, -0.25, 0], 1.7);
      const q = clamp((p - 0.3) * 1.5);
      lay(sock, [-0.6, 1.1 + q * q * 13, 0], [t * 2.5 * q, t * 3 * q, Math.sin(t * 9) * 0.25 * q], 1.25);
      look([0.6, mix(1.7, 1.4, p), 6.8 - p * 0.3], [0, mix(1.5, 3.6, ease((p - 0.35) * 1.7)), 0], 52);
    },
    // So everyone wears iron boots. Even the chicken.
    (t, p) => {
      down();
      if (p < 0.55) {
        const x = mix(-1.6, 1, p * 1.8);
        hero(x, 0.5, 0.75, stomp(t)).mood("happy").run(t, 7, 0.55);
        teacher.at(-2.3, -7, 0.4).mood("calm").run(t, 6, 0.3);
        master.wear(true);
        look([0.2, 1.5, 7.4], [x * 0.5, 1.7, 0], 50, Math.abs(Math.sin(t * 7)) < 0.2 ? 0.06 : 0, t);
      } else {
        const q = (p - 0.55) / 0.45, x = mix(-1.3, 0.8, q);
        chicken.at(x, 0.5, 0.7, stomp(t, 9) * 0.7).run(t, 9, 0.7);
        fold();
        chicken.head.rotation.x = Math.sin(t * 18) * 0.2;
        look([0.1, 1.2, 4.4], [x * 0.6, 0.95, 0.3], 48, Math.abs(Math.sin(t * 9)) < 0.2 ? 0.03 : 0, t);
      }
    },
    // And everything is nailed down. Even lunch.
    (t, p) => {
      down();
      lay(table, [0, 0, 0.8]);
      lay(apple, [0, 2, 1.25], [0, 0, Math.sin(t * 30) * 0.04]);
      const pull = Math.sin(t * 13) * 0.08;
      hero(0, -0.75, 0).mood(p > 0.6 ? "sad" : "angry").reach(1.25 + pull);
      girl.arms[0].rotation.z = 0.55;
      girl.arms[1].rotation.z = -0.55;
      girl.rotation.x = -0.05 - pull;
      girl.head.rotation.x = 0.15;
      look([mix(1.6, 0.3, p), 4.6, mix(7, 5.8, p)], [0, 1.7, 0.2], 48);
    },
    // Last year, Grandma's hat fell into the sky. Grandpa jumped after it.
    (t, p) => {
      down();
      gran.wear(true);
      const blow = ease((p - 0.18) * 1.6), leap = clamp((p - 0.55) * 2.2);
      grandma.at(-1.1, 0, 0.3).mood(p > 0.2 ? "scared" : "happy").reach(p > 0.2 ? 2.7 : 0.2);
      grandma.head.rotation.x = p > 0.25 ? -0.35 : 0;
      lay(hat, [mix(-1.1, 0.7, blow), mix(2.62, 6.2, blow) + leap * 5, 0.05], [0, t * 4 * blow, Math.sin(t * 8) * 0.3 * blow], 0.95);
      pop.wear(p < 0.55);
      worn.visible = false;
      grandpa.at(1.05, 0, -0.2, leap * leap * 9 + (p > 0.45 && p < 0.55 ? -0.12 : 0)).mood(p > 0.25 ? "scared" : "happy").reach(p > 0.5 ? 2.9 : p > 0.25 ? 1.5 : 0.2);
      if (p > 0.55) boots.forEach((one, i) => lay(one, [1.05 + (i ? 0.3 : -0.3), 0, 0], [0, -0.2, 0], 1.02));
      look([0.2, mix(2, 1.4, p), 9.2], [0, mix(2.2, 4.3, ease((p - 0.2) * 1.5)), 0], 52);
    },
    // Every night, Grandma waves at the sky.
    (t, p) => {
      down(true);
      gran.wear(true);
      const back = p > 0.55;
      grandma.at(0, 0.6, back ? Math.PI : 0.2).mood("sad").reach(0.1, 2.75);
      grandma.arms[1].rotation.z = Math.sin(t * 4.5) * 0.4;
      grandma.head.rotation.x = -0.35;
      drift(t, -9 + t, 13, -30, 0, 1.3);
      drift(t, 8 - t * 0.6, 17, -34, 1, 1.5);
      if (back) look([0.7, 1.1, 7], [0, 4, -4], 56);
      else look([0.5, 1.5, 6.2 - p * 0.6], [0, 2, 0], 50);
    },
    // "The sky takes things," said my teacher.
    (t, p) => {
      down();
      lay(board, [0.75, 3.35, -1.1]);
      teacher.at(-1.35, 0.1, 0.45).mood("angry").reach(0.2, 2.1 + Math.sin(t * 9) * 0.12);
      teacher.arms[1].rotation.z = 0.35;
      master.wear(true);
      hero(1.6, 2.4, Math.PI + 0.35).mood("scared");
      look([0.4, 2.5, 9.2 - t * 0.45], [0, 2.6, 0], 50);
    },
    // But our birds fly on their backs. Isn't that weird?
    (t, p) => {
      down();
      flock.forEach((one, i) => {
        lay(one.group, [mix(-6, 5, p * 0.95) + i * 1.5 - 1.2, 5.1 + (i % 2) * 0.95 + Math.sin(t * 4 + i) * 0.15, -1.2 - i * 0.7], [0, Math.PI / 2 - 0.3, Math.PI], 1.15);
        one.group.rotation.set(Math.PI, -Math.PI / 2 + 0.35 + Math.PI, 0);
        one.wings.forEach((wing, k) => (wing.rotation.z = (k ? 1 : -1) * Math.sin(t * 13 + i) * 0.6));
      });
      const ask = p > 0.6;
      hero(0, 0.3, 0).mood(ask ? "calm" : "happy").reach(0.1, ask ? 1.4 : 0.1);
      girl.head.rotation.set(ask ? 0 : -0.3, 0, ask ? 0.45 : 0.1);
      look([0.2, 2, mix(9.4, 7.6, ease((p - 0.5) * 2))], [0, mix(3.7, 3.1, p), 0], 52);
    },
    // Then the ground shook. The nails popped out.
    (t, p) => {
      down();
      const quake = p > 0.1 ? 0.13 : 0, out = clamp((p - 0.42) * 2);
      homes.forEach((home, i) => (home.rotation.z = Math.sin(t * 30 + i) * quake * 0.18));
      pins.forEach((pin, i) => (pin.position.y = 0.1 + Math.max(0, out - (i % 4) * 0.08) ** 2 * 22));
      hero(-0.5, 0.2, 0.15).mood("scared").reach(1.4 + Math.sin(t * 25) * 0.3, 1.4 - Math.sin(t * 25) * 0.3);
      chicken.at(1.2, 0.5, -0.2, Math.abs(Math.sin(t * 15)) * 0.2);
      flap(t);
      loose.forEach((pin, i) => { const q = clamp((p - 0.42) * 1.9 - (i % 5) * 0.06); if (q > 0) lay(pin, [((i * 1.7) % 6.5) - 3.2, 0.3 + q * 6.5, -1.5 - (i % 4)], [t * 5 + i, 0, t * 6], 1.05); });
      look([0.6, 1.9, 8.8 - t * 0.2], [0.1, 2.6, 0], 52, quake * 1.4, t);
    },
    // The bakery went first, bread and all.
    (t, p) => {
      down(false, false);
      const q = ease(p * 0.5) * 0.4 + p * p * 0.6;
      lay(bakery, [0, q * 15, -9], [Math.sin(t * 3) * 0.08, 0.2 + q * 0.4, Math.sin(t * 2.4) * 0.12]);
      loaves.forEach((loaf, i) => { const late = clamp(p * 1.3 - i * 0.09); lay(loaf, [Math.sin(i * 2.2) * 2.2, 0.6 + late * late * 13, -5.6 + (i % 3) * 0.6], [t * 3 + i, i, t * 2], 1.05); });
      hero(-1.1, 1.8, Math.PI - 0.2).mood("scared").reach(2.3);
      teacher.at(1.4, 0.4, Math.PI + 0.3).mood("scared").reach(2.6);
      master.wear(true);
      look([0.5, 1.6, 9.4], [0, mix(3.4, 6.4, p), -5], 58, 0.05, t);
    },
    // Then my left boot cracked.
    (t, p) => {
      down();
      const open = ease((p - 0.55) * 3);
      shin.visible = true;
      shin.position.set(0, 0.25 + open * 0.25, 0);
      halves.forEach((half, i) => { const side = i ? 1 : -1; lay(half, [side * open * 0.75, 0, 0], [0, 0, side * -open * 0.65]); });
      split.visible = p > 0.18 && p < 0.58;
      split.children.forEach((bit, i) => (bit.visible = p > 0.18 + i * 0.05));
      look([mix(1.6, 0.8, p), 2.4, 6.4 - p * 0.4], [0, 1.15, 0.3], 48, p > 0.18 && p < 0.7 ? 0.05 : 0, t);
    },
    // I grabbed the fence. The fence came with me.
    (t, p) => {
      down();
      const off = clamp((p - 0.45) * 1.8), y = off * off * 6.5;
      lay(fence, [0.9, y, 0.7], [0, 0, off * 0.5 + Math.sin(t * 12) * 0.03]);
      hero(mix(-0.75, -0.5, off), 0.25, 0.4, y + mix(0.25, 1, p * 2), false, true).mood("scared").reach(1.35);
      girl.arms[1].rotation.z = 0.25;
      girl.rotation.z = mix(0.3, 1, p * 1.6) + Math.sin(t * 9) * 0.06;
      girl.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 12 + i * 3) * 0.5));
      if (p > 0.45) loose.slice(0, 5).forEach((pin, i) => lay(pin, [0.2 + i * 0.45, y * 1.3 + 0.4 + i * 0.3, 0.9], [t * 6 + i, 0, t * 5], 0.6));
      look([-0.3, 2 + y * 0.6, 9.4], [-0.45, 2.1 + y * 0.8, 0], 52, p > 0.4 && p < 0.55 ? 0.12 : 0, t);
    },
    // I fell into the sky with one angry chicken.
    (t, p) => {
      down();
      const y = 6 + t * 5;
      hero(-0.8, 0, 0.15, y, false, true).mood("scared").reach(2.3 + Math.sin(t * 9) * 0.5, 2.3 - Math.sin(t * 9) * 0.5);
      tumble(t, 2.6);
      chicken.at(1.15, 0.8, -0.35, y + 0.9 + Math.sin(t * 5) * 0.35);
      chicken.rotation.z = Math.sin(t * 6) * 0.35;
      chicken.head.rotation.x = Math.sin(t * 22) * 0.25;
      flap(t, 30);
      for (let i = 0; i < 4; i++) drift(t, (i % 2 ? 1 : -1) * (7 + i), 14 + i * 5, -10 - i * 2, i, 0.9);
      look([mix(-1.6, 0.8, p), y + 5, 8.8], [0, y + 1, 0], 54, 0.04, t);
    },
    // I shut my eyes.
    (t, p) => {
      down();
      const y = 24 + t * 12;
      hero(0, 0, 0, y, false, true).mood("scared").reach(2.6);
      girl.arms[0].rotation.z = 0.5;
      girl.arms[1].rotation.z = -0.5;
      for (let i = 0; i < 16; i++) drift(t, Math.sin(i * 2.4) * mix(9, 3.4, p), y + Math.cos(i * 1.7) * 6 - 2 + (1 - clamp(p * 1.5)) * -9, -3 + Math.cos(i * 2.4) * mix(4, 2, p) - (i % 3), i, mix(0.6, 1.25, p));
      look([0.3, y + 5.4, 6.6], [0, y + 1.4, 0], 56, 0.03, t);
    },
    // Then I heard a moo.
    (t, p) => {
      air({ top: "#ffffff", low: "#eaf6ff", sun: "#ffffff", power: 1.8, fill: 1.9 });
      for (let i = 0; i < 16; i++) drift(t, Math.sin(i * 2.4) * 6.5, 1.5 + Math.cos(i * 1.7) * 6 - t, -5 - (i % 3) * 2, i, 1.4);
      hero(0, 0, 0, -0.1 + Math.sin(t * 4) * 0.1, false, true).mood(p > 0.45 ? "calm" : "scared").reach(p > 0.45 ? 1.2 : 2.6);
      girl.arms[0].rotation.z = 0.4;
      girl.arms[1].rotation.z = -0.4;
      girl.head.rotation.set(0, p > 0.45 ? 0.35 : 0, p > 0.45 ? 0.2 : 0);
      look([0.2, 2.4, 6 - p * 0.8], [0, 1.95, 0], 48);
    },
    // The sky had grass on it. And trees. And a cow.
    (t, p) => {
      up(false);
      const close = p > 0.68;
      if (!close) {
        const part = ease(p * 2.4);
        for (let i = 0; i < 12; i++) drift(t, (i % 2 ? 1 : -1) * mix(2, 15, part) + Math.sin(i) * 2, 15 + (i % 4) * 2, 2 - (i % 3) * 3, i, 1.5);
        moo.at(2.6, 0.5, 0.5).run(0);
        hero(-0.9, 4, 0, 15.5 + Math.sin(t * 3) * 0.2, false, true).mood("scared").reach(1 + Math.sin(t * 7) * 0.3);
        girl.rotation.z = Math.PI;
        look([0.6, 14, 15.5], [0, 8.6, 0], 62, 0, t, Math.PI);
      } else {
        moo.at(0.4, 1, 0.35).run(0);
        moo.head.rotation.set(Math.sin(t * 3) * 0.12, 0, Math.sin(t * 6) * 0.1);
        look([0.6, 2.6, 8], [0.4, 1.9, 0], 48, 0, t, Math.PI);
      }
    },
    // I hadn't fallen up. I had fallen down. To the real ground.
    (t, p) => {
      up(false);
      const turn = ease((p - 0.28) * 1.7), y = mix(24, 9, p * p);
      hero(-0.2, 3, 0, y + 2.7, false, true).mood("scared").reach(2.5 + Math.sin(t * 14) * 0.4, 2.5 - Math.sin(t * 14) * 0.4);
      girl.rotation.z = Math.PI + Math.sin(t * 6) * 0.15;
      girl.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 12 + i * 3) * 0.6));
      moo.at(3.4, 0, 0.3).run(0);
      for (let i = 0; i < 4; i++) drift(t, (i % 2 ? 1 : -1) * (6 + i), 13 + i * 3, -8, i, 1);
      look([0.6, y + 4.4, 12], [0, y - 0.4, 2], 58, p > 0.5 ? 0.06 : 0, t, Math.PI * (1 - turn));
    },
    // Our whole town was stuck to the bottom of a floating rock.
    (t, p) => {
      up(true, 0.5);
      lay(bakery, [-6, mix(34, 26, p), -4], [Math.PI - 0.2, 0.3, 0.2 + t * 0.2], 0.5);
      const y = mix(32, 23, p);
      hero(1.8, 14, 0.3, y, false, true).mood("scared").reach(2.4);
      tumble(t);
      for (let i = 0; i < 6; i++) drift(t, (i % 2 ? 1 : -1) * (12 + i * 3) + t, 24 + i * 6, -48 - i * 4, i, 2.4);
      look([mix(-7, 4, p), mix(25, 27, p), mix(36, 42, p)], [0, mix(44, 41, p), -14], 56);
    },
    // We were the ones living upside down.
    (t, p) => {
      up();
      const hang = (who: Actor, x: number, z: number, i: number) => {
        who.at(x, z, 0, HIGH).mood(i % 2 ? "calm" : "happy").reach(0.15, i === 0 ? 0.6 + Math.sin(t * 8) * 0.4 : 0.15);
        who.rotation.z = Math.PI + Math.sin(t * 2.4 + i) * 0.04;
      };
      gran.wear(true);
      master.wear(true);
      pop.wear(true);
      hang(grandma, -1.45, -5, 0);
      hang(teacher, 1.1, -6.4, 1);
      hero(0, 0);
      girl.visible = false;
      look([mix(-1.6, 0.4, p), HIGH - 2.6, 4.2], [0, HIGH - 2.4, -8], 54);
    },
    // Splash! I landed in a lake.
    (t, p) => {
      up(false);
      const fall = clamp(p * 5.5), wet = clamp((p - 0.17) * 2.2);
      if (fall < 1) { hero(0, -12, 0, mix(4.5, 0, fall * fall) + 2.8, false, true).mood("scared").reach(2.8); girl.rotation.z = Math.PI; }
      else hero(0, -10.6, 0, -1.25 + Math.sin(t * 5) * 0.1, false, true).mood(p > 0.75 ? "happy" : "scared").reach(1.7 + Math.sin(t * 9) * 0.3, 1.7 - Math.sin(t * 9) * 0.3);
      const c = clamp((p - 0.42) * 6);
      if (p > 0.42) { chicken.at(2, -10.4, -0.3, c < 1 ? mix(9, 0, c * c) : -0.55 + Math.sin(t * 6) * 0.08); flap(t, c < 1 ? 30 : 9); }
      const b = clamp((p - 0.62) * 6);
      if (p > 0.62) lay(loaves[0], [-2, b < 1 ? mix(9, 0.1, b * b) : 0.18 + Math.sin(t * 6) * 0.07, -10.2], [0, 0.5, b < 1 ? t * 9 : 0.1], 1);
      if (p < 0.55) splash([0, 0, -11.5], wet * 1.4, 1.5);
      else splash([p < 0.78 ? 2 : -2, 0, -10.4], (p < 0.78 ? p - 0.58 : p - 0.78) * 4, 0.8);
      look([0.3, 2.9, mix(-1.4, -2.6, p)], [0, mix(2.6, 1.3, p * 2), -11], 54, p > 0.17 && p < 0.35 ? 0.14 : 0, t);
    },
    // I took off my last boot. I just stood there.
    (t, p) => {
      up(false);
      if (p < 0.4) {
        hero(0, 1, 0, 0, false, p < 0.18).mood("calm").reach(0.6, 1.2);
        lay(boots[0], [1.05, p < 0.18 ? 0.2 : 0, 1.5], [0, -0.4, 0.2], 1);
        boots[0].visible = p >= 0.18;
        look([0.3, 1.1, 5.6], [0.1, 0.95, 1], 48);
      } else {
        const wiggle = Math.sin(t * 7);
        hero(0, 1, wiggle * 0.12, Math.max(0, wiggle) * 0.12, false).mood(p > 0.65 ? "laugh" : "happy").reach(0.4);
        girl.arms[0].rotation.z = -0.8;
        girl.arms[1].rotation.z = 0.8;
        girl.legs.forEach((leg, i) => (leg.rotation.x = wiggle * (i ? 0.15 : -0.15)));
        lay(boots[0], [1.5, 0, 0.6], [0, -0.4, 0], 1);
        chicken.at(-1.8, -0.5, 0.4).run(0);
        fold();
        look([0.3, 1.9, mix(6.4, 8, p)], [0, 1.7, 0], 50);
      }
    },
    // An old man sat by the lake, in Grandma's hat.
    (t, p) => {
      up(false);
      const turn = ease((p - 0.35) * 2.4);
      pop.wear(false);
      worn.visible = true;
      lay(stool, [0, 0, -2.4]);
      grandpa.at(0, -2.4, Math.PI * (1 - turn), 0.05).mood("happy");
      grandpa.legs.forEach((leg) => (leg.rotation.x = -1.35));
      moo.at(-4.2, -5, 0.9).run(0);
      look([mix(1.3, 0.2, p), 2.4, mix(5.4, 3.4, ease(p))], [0, 1.9, -2.4], 48);
    },
    // "You took your time," said Grandpa.
    (t, p) => {
      up(false);
      const q = ease(p * 2);
      pop.wear(false);
      worn.visible = true;
      grandpa.at(0.55, -1, mix(0, -0.55, q)).mood("laugh").reach(1.35);
      grandpa.arms[0].rotation.z = -0.7 * (1 - q);
      grandpa.arms[1].rotation.z = 0.7 * (1 - q);
      hero(mix(-3.6, -0.55, q), mix(1.4, -0.55, q), mix(1.9, 1.25, q), 0, false).mood("laugh").reach(1.5);
      if (q < 0.95) girl.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 16 + i * 3) * 0.9));
      moo.at(3.4, -5, -0.6).run(0);
      look([mix(-0.4, 0.3, p), 2.4, 6.6 - p * 0.6], [0, 1.95, -0.8], 50);
    },
    // So we shouted up to the whole town.
    (t, p) => {
      up(true, 0.5);
      pop.wear(false);
      worn.visible = true;
      const call = Math.sin(t * 9) * 0.12;
      hero(-0.95, 0, p < 0.45 ? 0.2 : Math.PI - 0.1, 0, false).mood("angry").reach(2.3 + call);
      girl.arms[0].rotation.z = 0.35;
      girl.arms[1].rotation.z = -0.35;
      girl.head.rotation.x = -0.4;
      grandpa.at(0.95, 0, p < 0.45 ? -0.2 : Math.PI + 0.1).mood("laugh").reach(2.6 - call);
      grandpa.head.rotation.x = -0.35;
      if (p < 0.45) {
        w["sun"].position.set(X + 6, 16, 20);
        w["sun"].target.position.set(X, 0, 0);
        w["fill"].intensity = 1.4;
        look([0.3, 1.2, 6.6], [0, 2.2, 0], 52);
      } else look([0.3, 1.2, mix(11, 14, p)], [0, 15, -10], 76);
    },
    // "Take off your boots!"
    (t, p) => {
      up();
      const q = clamp((p - 0.22) * 1.4), y = HIGH - q * q * 5.5;
      boots.forEach((one, i) => lay(one, [i ? 0.3 : -0.3, HIGH, -4], [0, 0, Math.PI], 0.95));
      gran.wear(false);
      grandma.at(0, -4, 0, y).mood("laugh").reach(1.2, 2.5);
      grandma.rotation.z = Math.PI + Math.sin(t * 5) * 0.08;
      grandma.arms[1].rotation.z = Math.sin(t * 13) * 0.5;
      grandma.arms[0].rotation.z = -0.8;
      look([mix(0.8, 0.2, p), HIGH - 2 - q * 3.4, 4.4], [0, HIGH - 2.4 - q * 3.6, -4], 54);
    },
  ];
}
