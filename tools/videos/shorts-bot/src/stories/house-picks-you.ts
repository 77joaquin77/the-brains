// "Your house picks you": walking houses sniff out their owners, and nobody wants the kid but Doug.
import * as THREE from "three";
import { Actor, World, add, ball, block, duck, glow, house, meadow, paint, person, picture, tree, type Look, type Shot, type Vec } from "../world";

const VALLEY = 600, BEACH = -600;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 0 before a, 1 after b, smooth between. */
const ease = (x: number, a: number, b: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type Feel = { shut?: number; brow?: number; x?: number; y?: number; mouth?: number };
/** A building that walks. Its body sits on two bending legs, its windows are eyes and its door is a mouth. */
class Walker extends Actor {
  body = new THREE.Group();
  door = new THREE.Group();
  nose = new THREE.Group();
  tongue = new THREE.Group();
  lids: THREE.Mesh[] = [];
  brows: THREE.Mesh[] = [];
  pupils: THREE.Group[] = [];
  constructor(private shin: number, apart: number, thick: number, color: string, shoe: string) {
    super();
    this.add(this.body);
    for (const side of [-1, 1]) {
      const hip = new THREE.Group(), knee = new THREE.Group(), skin = paint(color, { userData: { finish: "cloth" } }), boot = paint(shoe, { userData: { finish: "none" }, roughness: 0.4 });
      hip.position.x = side * apart;
      add(hip, block(thick, shin + thick * 0.5, thick, thick * 0.3), skin, [0, -shin / 2, 0]);
      knee.position.y = -shin;
      add(knee, block(thick * 0.94, shin + thick * 0.3, thick * 0.94, thick * 0.3), skin, [0, -shin / 2, 0]);
      add(knee, block(thick * 1.3, thick * 0.7, thick * 1.9, thick * 0.28), boot, [0, -shin - thick * 0.05, thick * 0.3]);
      hip.add(knee);
      this.add(hip);
      this.legs.push(hip);
      this.knees.push(knee);
    }
    this.userData.sole = thick * 0.4;
  }
  eye(x: number, y: number, z: number, r: number, lid: string) {
    const eye = new THREE.Group(), pupil = new THREE.Group(), cover = paint(lid, { userData: { finish: "none" } });
    add(eye, ball(r), paint("#ffffff", { roughness: 0.2, userData: { finish: "none" } }), [0, 0, 0]).scale.z = 0.7;
    add(pupil, ball(r * 0.52), paint("#1a1420", { roughness: 0.15 }), [0, 0, 0]).scale.z = 0.35;
    add(pupil, ball(r * 0.17), glow("#ffffff"), [r * 0.17, r * 0.2, r * 0.18]);
    eye.add(pupil);
    const top = add(eye, new THREE.SphereGeometry(r * 1.07, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cover, [0, 0, 0]);
    top.scale.z = 0.74;
    eye.position.set(x, y, z);
    this.body.add(eye);
    this.pupils.push(pupil);
    this.lids.push(top);
    this.brows.push(add(this.body, block(r * 1.7, r * 0.34, r * 0.4, r * 0.15), paint("#3a2418"), [x, y + r * 1.45, z + r * 0.45]));
    pupil.userData.r = r;
    this.brows[this.brows.length - 1].userData.y = y + r * 1.45;
  }
  /** shut 0-1, brow above 0 sad and below 0 cross, x and y where it looks, mouth 0-1. */
  feel({ shut = 0, brow = 0, x = 0, y = 0, mouth = 0 }: Feel = {}) {
    this.pupils.forEach((pupil) => pupil.position.set(x * pupil.userData.r * 0.42, y * pupil.userData.r * 0.42, pupil.userData.r * 0.6));
    this.lids.forEach((lid) => (lid.rotation.x = -1.25 + shut * 2.7));
    this.brows.forEach((one, i) => { const side = this.brows.length === 1 ? 0 : i ? 1 : -1; one.rotation.z = -side * brow * 0.45; one.position.y = one.userData.y + Math.abs(brow) * 0.05; });
    this.door.rotation.y = -mouth * 1.9;
    this.door.rotation.x = 0;
    return this;
  }
  /** Bend both knees: 0 straight, 1.2 right down. */
  squat(bend: number) {
    const hip = 2 * this.shin * Math.cos(bend) + this.userData.sole;
    this.legs.forEach((leg, i) => { leg.position.y = hip; leg.rotation.x = -bend; this.knees[i].rotation.x = bend * 2; });
    this.body.position.set(0, hip, 0);
    this.body.rotation.set(0, 0, 0);
    this.body.scale.setScalar(1);
    return this;
  }
  /** steps counts paces; whole numbers put a foot down. */
  walk(steps: number, reach = 0.55) {
    this.squat(0.3);
    this.legs.forEach((leg, i) => {
      const a = (steps + i) * Math.PI;
      leg.rotation.x += Math.sin(a) * reach;
      this.knees[i].rotation.x += Math.max(0, Math.cos(a)) * reach * 1.6;
    });
    this.body.position.y += Math.abs(Math.sin(steps * Math.PI)) * 0.25 * this.shin;
    this.body.rotation.z = Math.cos(steps * Math.PI) * 0.06;
    this.arms.forEach((arm, i) => (arm.rotation.x = Math.sin((steps + i + 1) * Math.PI) * reach));
    return this;
  }
  place(x: number, z: number, turn = 0) {
    this.at(x, z, turn);
    this.nose.scale.setScalar(1);
    this.tongue.visible = false;
    this.arms.forEach((arm) => arm.scale.setScalar(1)); // The storm hug stretches one.
    return this.squat(0.12).feel();
  }
}

function cottage(color: string, roof: string, legs: string) {
  const home = new Walker(1.15, 1.35, 0.85, legs, "#2e2a3a"), shell = house(color, roof);
  home.body.add(shell);
  home.userData.size = 0.82;
  for (const x of [-1.5, 1.5]) home.eye(x, 3.5, 2.62, 0.8, color);
  add(home.nose, ball(0.46), paint("#ffcf3f", { metalness: 0.4, roughness: 0.25 }), [0, 0, 0]);
  home.nose.position.set(0, 2.95, 3.1);
  home.body.add(home.nose);
  return home;
}

function castle() {
  const home = new Walker(1.5, 1.7, 1.15, "#8a7bb5", "#4a3a78"), stone = paint("#b9b0cc", { userData: { finish: "stone" } }), pale = paint("#d8d0e6", { userData: { finish: "stone" } }), roof = paint("#6a3fb0");
  const { body } = home;
  add(body, block(6.4, 5.6, 4.6, 0.08), stone, [0, 2.8, 0]);
  for (let i = 0; i < 6; i++) add(body, block(0.66, 0.7, 0.66, 0.05), pale, [-2.7 + i * 1.08, 5.9, 2.05]);
  add(body, block(6.6, 0.3, 4.8, 0.05), pale, [0, 5.5, 0]);
  for (const x of [-3.2, 3.2]) for (const z of [-2, 2]) {
    add(body, new THREE.CylinderGeometry(1, 1.1, 7.6, 18), stone, [x, 3.8, z]);
    add(body, new THREE.CylinderGeometry(1.2, 1.1, 0.5, 18), pale, [x, 7.6, z]);
    add(body, new THREE.ConeGeometry(1.35, 2.7, 18), roof, [x, 9.15, z]);
    add(body, new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6), pale, [x, 10.8, z]);
    add(body, block(0.75, 0.45, 0.05, 0.02), paint("#ffd23f"), [x + 0.4, 11.1, z]);
  }
  add(body, new THREE.CylinderGeometry(1.5, 1.5, 4, 20), stone, [0, 7.4, -0.8]);
  add(body, new THREE.ConeGeometry(1.95, 3.4, 20), roof, [0, 11, -0.8]);
  for (const x of [-1.35, 1.35]) home.eye(x, 4, 2.4, 0.85, "#8d80b0");
  const wood = paint("#7a4a2b"), iron = paint("#ffd23f", { metalness: 0.5, roughness: 0.3 });
  add(body, block(2.5, 2.7, 0.12, 0.5), pale, [0, 1.25, 2.3]);
  add(body, block(2.1, 2.4, 0.16, 0.4), paint("#1a1420"), [0, 1.2, 2.32]);
  // The gate is a drawbridge: it drops forward like a jaw.
  home.door.position.set(0, 0.05, 2.44);
  for (let i = 0; i < 4; i++) add(home.door, block(0.52, 2.35, 0.14, 0.03), wood, [-0.78 + i * 0.52, 1.18, 0]);
  for (const y of [0.5, 1.8]) add(home.door, block(2.12, 0.14, 0.2, 0.03), iron, [0, y, 0]);
  body.add(home.door);
  home.userData.size = 0.82;
  return home;
}

function lighthouse() {
  const home = new Walker(1.3, 0.85, 0.85, "#2f6b8f", "#f4f1ea"), { body } = home;
  for (let i = 0; i < 6; i++) add(body, new THREE.CylinderGeometry(1.5 - (i + 1) * 0.12, 1.5 - i * 0.12, 1.4, 28), paint(i % 2 ? "#f7f2e8" : "#e0483f", { userData: { finish: "none" } }), [0, 0.7 + i * 1.4, 0]);
  add(body, new THREE.CylinderGeometry(1.25, 1.1, 0.3, 28), paint("#2b2f3a"), [0, 8.55, 0]);
  add(body, new THREE.CylinderGeometry(0.62, 0.62, 1.1, 20), glow("#ffe98a"), [0, 9.2, 0]);
  for (let i = 0; i < 8; i++) add(body, new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), paint("#2b2f3a"), [Math.sin(i * 0.785) * 0.85, 9.2, Math.cos(i * 0.785) * 0.85]);
  add(body, new THREE.ConeGeometry(1.15, 1, 28), paint("#e0483f", { userData: { finish: "none" } }), [0, 10.25, 0]);
  home.eye(0, 5, 1.15, 0.95, "#c9c2b2");
  add(body, block(1, 1.7, 0.3, 0.3), paint("#2f6b8f"), [0, 0.95, 1.36]);
  home.userData.size = 0.85;
  return home;
}

function suitcase(color: string) {
  const bag = new THREE.Group(), skin = paint(color), strap = paint("#5a3524");
  add(bag, block(1.1, 0.8, 0.42, 0.1), skin, [0, -0.62, 0]);
  for (const x of [-0.3, 0.3]) add(bag, block(0.12, 0.83, 0.45, 0.03), strap, [x, -0.62, 0]);
  add(bag, new THREE.TorusGeometry(0.17, 0.045, 8, 18, Math.PI), strap, [0, -0.22, 0]);
  add(bag, block(0.3, 0.2, 0.02, 0.01), paint("#fff4e0"), [0, -0.7, 0.22]);
  return bag;
}

/** Small, crooked, patched, and no roof. */
function shack() {
  const home = new Walker(0.34, 0.5, 0.42, "#f0a35c", "#c8443a"), { body } = home, lean = new THREE.Group();
  const boards = ["#58b7b0", "#6cc9bf", "#4aa39f"].map((color) => paint(color, { userData: { finish: "wood" } })), cream = paint("#fff4e0"), nail = paint("#5a4636");
  body.add(lean);
  lean.rotation.z = 0.05;
  for (let i = 0; i < 6; i++) {
    const wobble = Math.sin(i * 2.3) * 0.05;
    add(lean, block(2.3 - i * 0.015, 0.36, 1.9, 0.04), boards[i % 3], [wobble, 0.18 + i * 0.345, 0], [0, 0, Math.sin(i * 4.1) * 0.025]);
  }
  // Two patches, and bare rafters where the roof should be.
  add(lean, block(0.62, 0.5, 0.05, 0.02), paint("#f2b84b", { userData: { finish: "wood" } }), [-0.78, 0.4, 0.97], [0, 0, 0.3]);
  add(lean, block(0.5, 0.42, 0.05, 0.02), paint("#e8806a", { userData: { finish: "wood" } }), [0.82, 1.9, 0.96], [0, 0, -0.35]);
  const bare = new THREE.Group(), pole = paint("#9a6b43", { userData: { finish: "wood" } });
  for (const z of [-0.7, 0, 0.7]) for (const side of [-1, 1]) if (z || side > 0) add(bare, block(0.13, 1.25, 0.13, 0.03), pole, [side * 0.5, 2.45, z], [0, 0, side * 0.95]);
  add(bare, block(0.12, 0.12, 1.1, 0.03), pole, [0, 2.84, 0.28], [0.1, 0, 0]);
  const top = new THREE.Group(), tile = paint("#d8433c", { userData: { finish: "roof" } });
  for (const side of [-1, 1]) add(top, block(1.85, 0.2, 2.5, 0.05), tile, [side * 0.72, 2.62, 0], [0, 0, -side * 0.62]);
  add(top, block(0.3, 0.22, 2.56, 0.08), cream, [0, 3.14, 0]);
  add(top, new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-1.2, 0), new THREE.Vector2(1.2, 0), new THREE.Vector2(0, 0.95)]), { depth: 1.8, bevelEnabled: false }), cream, [0, 2.1, -0.9]);
  lean.add(bare, top);
  add(lean, block(0.4, 0.95, 0.4, 0.05), paint("#b5604a", { userData: { finish: "brick" } }), [-0.72, 2.5, -0.5], [0, 0, 0.16]);
  add(lean, block(0.5, 0.14, 0.5, 0.04), cream, [-0.8, 3, -0.5], [0, 0, 0.16]);
  for (const x of [-0.56, 0.56]) home.eye(x, 1.62, 1, x < 0 ? 0.42 : 0.37, "#3f918d");
  add(home.nose, ball(0.14), paint("#ffcf3f", { metalness: 0.4, roughness: 0.25 }), [0, 0, 0]);
  home.nose.position.set(0, 1.3, 1.12);
  body.add(home.nose);
  add(body, block(1, 1.16, 0.06, 0.1), cream, [0, 0.6, 0.96]);
  add(body, block(0.82, 1.02, 0.08, 0.08), paint("#2a1420"), [0, 0.55, 0.97]);
  home.door.position.set(-0.41, 0.05, 1.03);
  add(home.door, block(0.82, 1.02, 0.08, 0.06), paint("#c8443a", { userData: { finish: "wood" } }), [0.41, 0.51, 0]);
  add(home.door, ball(0.06), paint("#ffd23f"), [0.7, 0.48, 0.08]);
  body.add(home.door);
  // A red carpet for a tongue.
  add(home.tongue, block(0.5, 0.07, 1, 0.03), paint("#ff5d73", { userData: { finish: "cloth" } }), [0, 0, 0.5]);
  home.tongue.position.set(0, 0.16, 0.95);
  body.add(home.tongue);
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(), elbow = new THREE.Group(), skin = paint("#f0a35c", { userData: { finish: "cloth" } });
    arm.position.set(side * 1.22, 1.25, 0.25);
    add(arm, block(0.28, 0.62, 0.28, 0.12), skin, [0, -0.25, 0]);
    elbow.position.y = -0.5;
    add(elbow, block(0.26, 0.56, 0.26, 0.11), skin, [0, -0.2, 0]);
    add(elbow, ball(0.21), paint("#ffffff", { userData: { finish: "cloth" } }), [0, -0.52, 0]);
    arm.add(elbow);
    body.add(arm);
    home.arms.push(arm);
    home.elbows.push(elbow);
  }
  const shades = new THREE.Group(), ring = new THREE.Group();
  for (const x of [-0.56, 0.56]) add(shades, block(0.92, 0.6, 0.1, 0.1), paint("#17131d", { roughness: 0.1, metalness: 0.3 }), [x, 1.6, 1.42]);
  add(shades, block(0.5, 0.1, 0.1, 0.03), paint("#17131d"), [0, 1.75, 1.42]);
  for (let i = 0; i < 12; i++) {
    const part = add(ring, new THREE.TorusGeometry(1.75, 0.36, 12, 8, Math.PI / 6 + 0.01), paint(i % 2 ? "#ffffff" : "#ff5d8f", { roughness: 0.3, userData: { finish: "none" } }), [0, 0.35, 0], [Math.PI / 2, 0, (i * Math.PI) / 6]);
    part.receiveShadow = true;
  }
  body.add(shades, ring);
  home.userData.size = 0.78;
  return Object.assign(home, { bare, top, shades, ring });
}

const words = (text: string, back: string, ink: string) => picture(512, (c) => {
  c.fillStyle = back; c.fillRect(0, 0, 512, 512);
  c.fillStyle = ink; c.font = "900 74px Inter, Arial"; c.textAlign = "center"; c.fillText(text, 256, 282);
});

function valley() {
  const set = new THREE.Group(), stone = paint("#cfc6b6", { userData: { finish: "stone" } }), white = paint("#fbf7ee"), wood = paint("#9a6b43");
  add(set, new THREE.PlaneGeometry(320, 320), paint("#62b548", { userData: { finish: "grass" } }), [0, 0, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  // The picking ring, with a gold edge and a house painted on it.
  add(set, new THREE.CylinderGeometry(3.3, 3.5, 0.24, 48), paint("#ffc83d", { metalness: 0.3, roughness: 0.35 }), [0, 0.1, 0]);
  add(set, new THREE.CylinderGeometry(3.05, 3.05, 0.1, 48), paint("#d8433c", { userData: { finish: "none" } }), [0, 0.19, 0]);
  add(set, new THREE.CylinderGeometry(1.9, 1.9, 0.1, 48), white, [0, 0.21, 0]);
  add(set, new THREE.BoxGeometry(6, 0.06, 40), stone, [0, 0.01, 22]);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const a = 0.62 + i * 0.13;
      add(set, block(0.2, 1.1, 0.2, 0.04), white, [side * Math.sin(a) * 17, 0.5, 1 - Math.cos(a) * 15]);
      add(set, block(2.2, 0.13, 0.1, 0.03), white, [side * Math.sin(a + 0.065) * 17, 0.75, 1 - Math.cos(a + 0.065) * 15], [0, side * -(a + 0.065), 0]);
    }
    add(set, new THREE.CylinderGeometry(0.16, 0.2, 7.4, 12), wood, [side * 5.6, 3.7, -5.5]);
    add(set, ball(0.32), paint("#ffc83d", { metalness: 0.4, roughness: 0.3 }), [side * 5.6, 7.5, -5.5]);
  }
  const sign = words("PICKING DAY", "#2f6fc4", "#ffffff");
  sign.repeat.set(1, 0.24); sign.offset.set(0, 0.38);
  add(set, block(7.4, 1.9, 0.16, 0.05), paint("#ffc83d"), [0, 8.1, -5.5]);
  add(set, new THREE.PlaneGeometry(7, 1.6), new THREE.MeshStandardMaterial({ map: sign, userData: { finish: "none" } }), [0, 8.1, -5.4]);
  const colors = ["#ff5d73", "#ffd23f", "#4fb3e8", "#6fcf6a", "#c98bff"];
  for (let i = 0; i < 11; i++) add(set, new THREE.ConeGeometry(0.3, 0.66, 3), paint(colors[i % 5]), [-5 + i, 6.75 - Math.sin((i / 10) * Math.PI) * 0.7, -5.4], [Math.PI, 0, 0]).scale.z = 0.1;
  [[-34, -58, 26], [18, -72, 34], [52, -44, 22], [-64, -30, 24], [-8, -96, 40], [70, 10, 26], [-74, 18, 30]].forEach(([x, z, r], i) =>
    add(set, new THREE.SphereGeometry(r, 28, 14), paint(i % 2 ? "#58a945" : "#6ab852", { userData: { finish: "grass" } }), [x, -r * 0.5, z]));
  for (let i = 0; i < 46; i++) {
    const a = -1.9 + (i / 45) * 3.8, far = 24 + ((i * 7) % 5) * 5, green = tree(1 + ((i * 3) % 5) * 0.22);
    green.position.set(Math.sin(a) * far, 0, -Math.cos(a) * far);
    set.add(green);
  }
  for (let i = 0; i < 7; i++) {
    const far = house(["#f2b84b", "#5fb3c9", "#e8806a", "#b48ad0"][i % 4], ["#8a3b2e", "#3c5a80"][i % 2]);
    far.position.set(-30 + i * 10, 0, -46 - (i % 3) * 5); far.rotation.y = (3 - i) * 0.12;
    set.add(far);
  }
  meadow(set, [-15, 15, -14, 12], (x, z) => Math.hypot(x, z) < 3.8 || (Math.abs(x) < 3.2 && z > 1), 1700);
  set.position.x = VALLEY;
  return set;
}

function beach() {
  const set = new THREE.Group(), sea = paint("#22b3cf", { roughness: 0.12, userData: { finish: "none" } });
  add(set, new THREE.PlaneGeometry(300, 60), paint("#f3d79a", { userData: { finish: "sand" } }), [0, 0, 20], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(set, new THREE.PlaneGeometry(300, 220), sea, [0, 0.03, -117], [-Math.PI / 2, 0, 0]).castShadow = false;
  const foam = [0, 1, 2].map((i) => add(set, new THREE.PlaneGeometry(300, 0.5 - i * 0.1), paint("#ffffff", { transparent: true, opacity: 0.85 - i * 0.2 }), [0, 0.05, -7 - i * 2.2], [-Math.PI / 2, 0, 0]));
  const bark = paint("#a8794f"), leaf = paint("#3fae4c", { side: THREE.DoubleSide, userData: { finish: "leaves" } });
  for (const [x, z, tilt] of [[-5.6, -4.5, 0.1], [4.6, -6, 0.16], [-10, 3, 0.1]]) {
    const palm = new THREE.Group();
    for (let i = 0; i < 7; i++) add(palm, new THREE.CylinderGeometry(0.24 - i * 0.015, 0.3 - i * 0.015, 0.95, 10), bark, [i * i * 0.05, 0.45 + i * 0.86, 0], [0, 0, -i * 0.05]);
    for (let i = 0; i < 9; i++) {
      const frond = new THREE.Group();
      for (let k = 0; k < 4; k++) add(frond, block(0.8 - k * 0.14, 0.07, 1.3, 0.03), leaf, [0, -k * k * 0.15, 0.45 + k * 0.78], [[0.05, 0.38, 0.64, 0.82][k], 0, 0]);
      frond.position.set(1.9, 6.3, 0); frond.rotation.y = (i / 9) * Math.PI * 2;
      palm.add(frond);
    }
    palm.position.set(x, 0, z); palm.rotation.z = tilt;
    set.add(palm);
  }
  const shade = new THREE.Group();
  add(shade, new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), paint("#ffffff"), [0, 1.8, 0]);
  for (let i = 0; i < 8; i++) add(shade, new THREE.ConeGeometry(2, 0.9, 4, 1, true, (i * Math.PI) / 4, Math.PI / 4), paint(i % 2 ? "#ffffff" : "#ff8a3c", { side: THREE.DoubleSide, userData: { finish: "none" } }), [0, 3.6, 0]);
  shade.position.set(3.5, 0, -3.6); shade.rotation.z = 0.14;
  set.add(shade);
  add(set, block(1.5, 0.05, 3, 0.02), paint("#8c52ff", { userData: { finish: "cloth" } }), [2.1, 0.05, 1.6], [0, -0.25, 0]);
  // A sandcastle and a bucket by the water.
  const wetSand = paint("#e0b978", { userData: { finish: "sand" } });
  for (const [x, z, h] of [[-0.95, 1.6, 0.6], [-0.3, 1.7, 0.6], [-0.65, 1.2, 0.95]]) {
    add(set, new THREE.CylinderGeometry(0.24, 0.3, h, 16), wetSand, [x, h / 2, z]);
    add(set, new THREE.ConeGeometry(0.28, 0.34, 16), wetSand, [x, h + 0.16, z]);
  }
  add(set, block(0.9, 0.45, 0.5, 0.08), wetSand, [-0.63, 0.2, 1.55]);
  add(set, new THREE.CylinderGeometry(0.24, 0.17, 0.36, 18), paint("#ff5d73"), [0.35, 0.18, 1.9]);
  for (let i = 0; i < 26; i++) add(set, ball(0.1), paint(i % 2 ? "#ffb8a0" : "#fff4e0"), [-7 + ((i * 0.618) % 1) * 14, 0.03, -4 + ((i * 0.377) % 1) * 9]).scale.y = 0.5;
  set.position.x = BEACH;
  return { set, foam };
}

export default function housePicksYou(w: World): Shot[] {
  const field = valley(), shore = beach();
  const one = (look: Look) => person({ bend: true, ...look });
  const kid = one({ skin: "#c98a5a", shirt: "#8c52ff", pants: "#2f4a7a", hair: "#2a1712", style: "messy", outfit: "hoodie", trim: "#ffd23f", size: 0.86 });
  const mayor = one({ skin: "#8a5a3a", shirt: "#26304f", pants: "#26304f", hair: "#1b1210", outfit: "suit" });
  const silk = paint("#17131d", { userData: { finish: "cloth" } });
  add(mayor.head, new THREE.CylinderGeometry(0.66, 0.66, 0.08, 26), silk, [0, 0.96, 0]);
  add(mayor.head, new THREE.CylinderGeometry(0.44, 0.42, 0.72, 26), silk, [0, 1.32, 0]);
  add(mayor.head, new THREE.CylinderGeometry(0.435, 0.435, 0.15, 26), paint("#d8433c"), [0, 1.08, 0]);
  const teacher = one({ skin: "#f3cfa8", shirt: "#3f9e6b", pants: "#3f9e6b", hair: "#b5482c", style: "bun", glasses: true, dress: true });
  const mailman = one({ skin: "#e3b083", shirt: "#3c6fb5", pants: "#2b3f66", hair: "#2b4d80", style: "cap", outfit: "jacket", trim: "#ffffff" });
  const bag = new THREE.Group();
  add(bag, block(0.7, 0.6, 0.3, 0.06), paint("#8a5a38"), [-0.95, 0.95, 0.05]);
  add(bag, block(0.1, 1.5, 0.06, 0.02), paint("#8a5a38"), [-0.2, 1.5, 0.31], [0, 0, -0.75]);
  mailman.add(bag);
  const crowd = [["#e573a5", "#6b3a1c", "long"], ["#4a90d9", "#1b1210", "short"], ["#6fcf6a", "#d98a2b", "spiky"], ["#ff8a3c", "#2a1712", "bun"], ["#ffd23f", "#1b1210", "messy"], ["#e0483f", "#8a3d14", "beanie"]].map(([shirt, hair, style], i) =>
    one({ skin: ["#f3cfa8", "#6f4427", "#d9a066"][i % 3], shirt, pants: "#3a3a54", hair, style: style as "bun", size: 0.95 }));
  const homes = [cottage("#f2b84b", "#8a3b2e", "#e39a2c"), cottage("#5fb3c9", "#3c5a80", "#4796ad"), cottage("#e8806a", "#5c4436", "#cf6550")];
  const keep = castle(), tower = lighthouse(), doug = shack(), quack = duck();
  const mine = suitcase("#8c52ff"), his = suitcase("#58b7b0");
  const pots = ["#c9ced8", "#d8433c", "#ffc83d"].map((color) => {
    const pot = new THREE.Group(), metal = paint(color, { metalness: 0.4, roughness: 0.3 });
    add(pot, new THREE.CylinderGeometry(0.3, 0.26, 0.34, 20), metal, [0, 0, 0]);
    add(pot, block(0.5, 0.07, 0.1, 0.03), paint("#2b2f3a"), [0.5, 0.08, 0]);
    return pot;
  });
  const crate = new THREE.Group(), hammer = new THREE.Group(), plank = paint("#b98a56", { userData: { finish: "wood" } });
  add(crate, block(1.1, 0.64, 0.9, 0.04), plank, [0, 0.32, 0]);
  for (const y of [0.1, 0.54]) add(crate, block(1.16, 0.1, 0.96, 0.02), paint("#7a4a2b"), [0, y, 0]);
  add(hammer, block(0.09, 0.8, 0.09, 0.03), plank, [0, 0.25, 0]);
  add(hammer, block(0.5, 0.2, 0.2, 0.04), paint("#8d93a6", { metalness: 0.5, roughness: 0.3 }), [0, 0.66, 0]);
  hammer.position.set(0, -0.42, 0); hammer.rotation.x = Math.PI / 2;
  kid.elbows[0].add(hammer);
  const bush = new THREE.Group();
  for (const [x, y, z, r] of [[0, 0.7, 0, 1], [-0.9, 0.5, 0.1, 0.75], [0.95, 0.55, 0, 0.8], [0.3, 1.2, -0.2, 0.7]]) add(bush, new THREE.IcosahedronGeometry(r, 2), paint("#3f8f3c", { flatShading: true }), [x, y, z]);
  const peep = new THREE.Group();
  for (const x of [-0.24, 0.24]) add(peep, ball(0.15), glow("#fff8d8"), [x, 0, 0]);
  const swarm = (count: number, geometry: THREE.BufferGeometry, color: string, opacity = 1) => {
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: THREE.DoubleSide, toneMapped: false }), count);
    mesh.frustumCulled = false;
    return mesh;
  };
  const rain = swarm(420, new THREE.BoxGeometry(0.025, 0.9, 0.025), "#bcd6f5", 0.55), mail = swarm(16, new THREE.BoxGeometry(0.42, 0.02, 0.28), "#ffffff"), drops = swarm(60, new THREE.SphereGeometry(0.13, 8, 6), "#d8f6ff");
  const moon = add(new THREE.Group(), ball(5), glow("#fff3cf"), [0, 0, 0]);
  w.cast<THREE.Object3D>(field, shore.set, kid, mayor, teacher, mailman, keep, tower, doug, quack, mine, his, crate, bush, peep, rain, mail, drops, moon, ...homes, ...crowd, ...pots);

  const spot = new THREE.Object3D();
  const fill = (mesh: THREE.InstancedMesh, put: (i: number) => void) => {
    mesh.visible = true;
    for (let i = 0; i < mesh.count; i++) { spot.rotation.set(0, 0, 0); spot.scale.setScalar(1); put(i); spot.updateMatrix(); mesh.setMatrixAt(i, spot.matrix); }
    mesh.instanceMatrix.needsUpdate = true;
  };
  const colors = (top: string, low: string, sun: number) => { w.sky.material.uniforms.top.value.set(top); w.sky.material.uniforms.low.value.set(low); w["sun"].intensity = sun; };
  const inValley = (sky: "day" | "dusk" = "day") => { w.reset(sky, VALLEY); field.visible = true; kid.arms.forEach((arm) => (arm.visible = true)); hammer.visible = false; if (sky === "dusk") colors("#4f6cc9", "#ffc08f", 2.9); w.clouds.visible = false; doug.top.visible = doug.shades.visible = doug.ring.visible = false; doug.bare.visible = true; };
  const V = (x: number) => VALLEY + x;
  const see = (from: Vec, to: Vec, fov: number, shake = 0, t = 0) => w.look([V(from[0]), from[1], from[2]], [V(to[0]), to[1], to[2]], fov, shake, t);
  const watch = (t: number, cheer = false) => crowd.forEach((one, i) => {
    const side = i % 2 ? 1 : -1, row = Math.floor(i / 2);
    one.at(V(side * (4.3 + row * 1.1)), -1.5 - row * 1.4, side * -0.5).mood(cheer ? "laugh" : "happy");
    const b = Math.sin(t * 9 + i * 1.7);
    if (cheer) { one.arms.forEach((arm) => (arm.rotation.x = -2.5 + b * 0.25)); one.elbows.forEach((elbow) => (elbow.rotation.x = -0.5 - b * 0.4)); one.position.y += Math.max(0, b) * 0.25; }
    else one.head.rotation.y = b * 0.1;
  });
  /** Fold the legs so a person sits at a height, feet forward. */
  const sit = (one: Actor) => { one.legs.forEach((leg) => (leg.rotation.x = -1.45)); one.knees.forEach((knee) => (knee.rotation.x = 1.35)); return one; };
  const crouch = (one: Actor, bend: number) => {
    one.legs.forEach((leg) => (leg.rotation.x = -bend)); one.knees.forEach((knee) => (knee.rotation.x = bend * 2));
    one.position.y -= 0.94 * (1 - Math.cos(bend)) * one.scale.y;
  };
  /** Two bars of a silly dance, for anyone with knees and elbows. */
  const groove = (one: Actor, t: number) => {
    const b = t * 2.2, s = Math.cos(b * Math.PI), h = Math.abs(Math.sin(b * Math.PI));
    one.arms.forEach((arm, i) => { const side = i ? 1 : -1; arm.rotation.set(-0.7 - (s * side) * 0.9, 0, side * 0.35); });
    one.elbows.forEach((elbow, i) => (elbow.rotation.x = -1.5 - s * (i ? 1 : -1) * 0.5));
    one.rotation.z = s * 0.1;
    return { s, h };
  };
  const night = () => { inValley("dusk"); colors("#0b1030", "#2c3f7c", 0.9); moon.visible = true; moon.position.set(V(-26), 46, -95); };
  const storm = (t: number, lit: number) => {
    inValley("dusk");
    colors("#0c1020", "#39435e", 0.55 + lit * 5);
    w.sky.material.uniforms.low.value.lerp(new THREE.Color("#dfe8ff"), lit);
    fill(rain, (i) => {
      const fall = (t * (17 + (i % 5) * 2) + i * 1.37) % 15;
      spot.position.set(V(-9 + ((i * 0.618) % 1) * 18) - fall * 0.3 + 2, 14.5 - fall, -9 + ((i * 0.377) % 1) * 12.5);
      spot.rotation.z = -0.3;
    });
  };
  const flash = (p: number, at: number) => Math.max(0, 1 - Math.abs(p - at) * 22);
  const held = (who: Walker, which: number, item: THREE.Object3D, lift = 0) => {
    who.updateMatrixWorld(true);
    item.visible = true;
    who.elbows[which].localToWorld(item.position.set(0, -0.5, 0));
    item.rotation.set(0, who.rotation.y, lift);
  };

  return [
    // In my town, you don't pick your house.
    (t, p) => {
      inValley(); watch(t);
      kid.at(V(0), 0.9, 0, 0.26).mood("happy");
      kid.arms[1].rotation.z = 2.3; kid.elbows[1].rotation.z = 0.35 + Math.sin(t * 11) * 0.45;
      homes.forEach((home, i) => home.place(V((i - 1) * 6.6), -22 + p * 6.5 - Math.abs(i - 1), 0).walk(t * 1.5 + i * 0.4).feel({ y: -0.4 }));
      see([0.6 - p * 0.6, 2.2, 9.4 - p * 1.6], [0, 3.1, -2], 56, t % 0.66 < 0.14 ? 0.05 : 0, t);
    },
    // Your house picks you.
    (t, p) => {
      inValley(); watch(t);
      const near = ease(p, 0, 0.45), bow = ease(p, 0.45, 0.75);
      homes.forEach((home, i) => {
        home.place(V((i - 1) * mix(6.6, 5.4, near)), mix(-15, -6.5, near) + Math.abs(i - 1) * 1.2, (1 - i) * 0.35 * near);
        if (near < 1) home.walk(t * 1.8 + i * 0.5); else home.squat(0.12 + bow * 0.5);
        home.body.rotation.x = bow * 0.34;
        home.feel({ y: -0.8, x: (1 - i) * 0.5, brow: 0.2, shut: clamp(1 - Math.abs(p - 0.88 - i * 0.02) * 30) });
      });
      kid.at(V(0), 1.2, Math.PI, 0.26).mood("scared");
      kid.head.rotation.x = -0.45 * near;
      kid.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.3 * bow));
      see([-1.8 + p * 0.8, 1.5, 7.6], [0, 3.9, -4], 62, p < 0.5 && t % 0.55 < 0.14 ? 0.08 : 0, t);
    },
    // First, they sniff you.
    (t, p) => {
      inValley(); watch(t);
      const down = ease(p, 0.05, 0.4), sniff = p > 0.42 && p < 0.9 ? Math.abs(Math.sin(t * 9)) : 0;
      const home = homes[1].place(V(0), -4.3).squat(0.12 + down * 0.75);
      home.body.rotation.x = down * 0.42 + sniff * 0.03;
      home.nose.scale.setScalar(1 + sniff * 0.35);
      home.feel({ y: -0.9, brow: -0.15, shut: 0.3 + sniff * 0.12 });
      kid.at(V(0), 1.35, 0.35, 0.26).mood(p > 0.9 ? "laugh" : "scared");
      kid.rotation.x = 0; kid.rotation.z = sniff * 0.05; kid.head.rotation.set(0.1, -0.2, down * 0.12 + sniff * 0.06);
      crouch(kid, down * 0.35);
      kid.arms.forEach((arm) => (arm.rotation.x = -0.9 * down)); kid.elbows.forEach((elbow) => (elbow.rotation.x = -1.6 * down));
      see([1.5 - p * 0.5, 2.1, 7.3 - p * 1], [0, 2.7, -0.6], 54);
    },
    // The mayor got a castle.
    (t, p) => {
      inValley(); watch(t, p > 0.5);
      const open = ease(p, 0.35, 0.6), joy = p > 0.6 ? Math.abs(Math.sin(t * 7)) : 0;
      keep.place(V(0), -5.4).squat(0.2 + open * 0.5).feel({ y: -0.7, brow: 0.15, shut: p > 0.7 ? 0.35 : 0 });
      keep.door.rotation.set(open * 1.75, 0, 0);
      keep.body.rotation.z = Math.sin(t * 7) * 0.02 * open;
      mayor.at(V(0), 0.9, 0, 0.26 + joy * 0.4).mood(p > 0.5 ? "laugh" : "happy");
      mayor.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * mix(0.25, 2.3, open)));
      mayor.elbows.forEach((elbow, i) => (elbow.rotation.z = (i ? 1 : -1) * 0.6 * open));
      mayor.knees.forEach((knee) => (knee.rotation.x = joy * 1.1)); mayor.legs.forEach((leg) => (leg.rotation.x = -joy * 0.55));
      see([-1.2 + p * 1.4, 2.1, 10.6], [0, 4.5, -3], 64);
    },
    // My teacher got a lighthouse.
    (t, p) => {
      inValley(); watch(t, p > 0.45);
      const bow = ease(p, 0.3, 0.55), joy = p > 0.55 ? Math.abs(Math.sin(t * 7)) : 0;
      tower.place(V(0.3), -3.8).squat(0.15 + bow * 0.5).feel({ y: -0.8, shut: clamp(1 - Math.abs(p - 0.72) * 16) });
      tower.body.rotation.set(bow * 0.16, t * 0.0, Math.sin(t * 5) * 0.04 * bow);
      teacher.at(V(-0.2), 1, 0.15, 0.26 + joy * 0.25).mood("laugh");
      teacher.arms.forEach((arm) => (arm.rotation.x = -1.5 - joy * 0.3)); teacher.elbows.forEach((elbow, i) => (elbow.rotation.set(-1 + joy * 0.6, 0, (i ? -1 : 1) * 0.5)));
      see([1.4 - p * 1.2, 2, 9.6], [0, 4.3, -2], 62);
    },
    // Nobody picked me.
    (t, p) => {
      inValley("dusk");
      homes.forEach((home, i) => {
        home.place(V(-4 + i * 4.2), -13 - p * 7 - i * 2, Math.PI).walk(t * 1.3 + i * 0.5);
        const friend = crowd[i].at(V(-2.4 + i * 4.2), -12 - p * 7 - i * 2, Math.PI);
        friend.run(t, 7, 0.5);
      });
      sit(kid.at(V(0), 2.2, 0, -0.42)).mood("sad");
      kid.head.rotation.x = 0.28 + Math.sin(t * 1.5) * 0.04;
      kid.arms.forEach((arm) => (arm.rotation.x = -0.75)); kid.elbows.forEach((elbow, i) => elbow.rotation.set(-1.5, 0, (i ? -1 : 1) * 0.3));
      see([0, 1.9, 7.4 + p * 1.6], [0, 2, 0], 54);
    },
    // Then something squeaked.
    (t, p) => {
      inValley("dusk");
      sit(kid.at(V(-1), 2.2, 0.3, -0.42)).mood(p > 0.45 ? "scared" : "sad");
      kid.head.rotation.set(0.05, ease(p, 0.35, 0.5) * 0.95, 0);
      const shake = p > 0.42 ? Math.sin(t * 34) * 0.05 * (p < 0.62 || p > 0.74 ? 1 : 0) : 0;
      bush.visible = true; bush.position.set(V(1.9), 0, 0.2 + 0.8); bush.scale.setScalar(0.95); bush.rotation.z = shake;
      if (p > 0.55) { peep.visible = true; peep.position.set(V(1.72), 1.02, 2.1); peep.scale.set(1, clamp(1 - clamp(1 - Math.abs(p - 0.8) * 30)) + 0.05, 1); }
      see([0.3, 2.1, 10.4 - p * 1.6], [0.35, 1.7, 1], 50);
    },
    // It was small, and crooked, and it had no roof.
    (t, p) => {
      inValley("dusk");
      const jump = 1 - ease(p, 0, 0.12);
      doug.place(V(0), 0.6, ease(p, 0.15, 0.95) * -Math.PI * 2 + 0.2).squat(0.3 + Math.sin(t * 5) * 0.12).feel({ brow: 0.7, y: 0.15, shut: clamp(1 - Math.abs(p - 0.1) * 24) });
      doug.position.y = 0.26 + jump * 0.9;
      doug.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.35));
      see([0.4, 2.6 + ease(p, 0.55, 0.85) * 2.4, 7.4 - p * 0.5], [0, 1.6, 0.6], 47);
    },
    // It sat on my foot.
    (t, p) => {
      inValley("dusk");
      const come = ease(p, 0, 0.45), down = ease(p, 0.48, 0.58);
      doug.place(V(mix(3.4, 0.98, come)), 1.4, mix(-1.2, -0.15, come));
      if (come < 1) doug.walk(t * 4.5, 0.5); else doug.squat(0.15 + down * 1.05);
      doug.position.y = 0.26; doug.body.rotation.z = (come === 1 ? 1 : 0) * Math.sin(t * 6) * 0.03;
      doug.feel({ x: -0.8, y: 0.7, brow: 0.5 * (1 - down), shut: down * 0.35, mouth: down * 0.16 });
      kid.at(V(-0.95), 1.5, 0.2, 0.26).mood(p > 0.55 ? "laugh" : "calm");
      kid.legs[1].rotation.set(-0.1, 0, 0.32); kid.head.rotation.set(0.25, 0.5 * come, 0);
      kid.arms[1].rotation.set(-0.5 - down * 0.6, 0, 0.5 * down); kid.elbows[1].rotation.x = -0.6 * down;
      see([0, 2, 9.4 - p], [0.05, 1.8, 1], 48, down > 0 && down < 1 ? 0.06 : 0, t);
    },
    // So I named him Doug.
    (t, p) => {
      inValley("dusk");
      const hop = p > 0.45 ? Math.abs(Math.sin(t * 7)) : 0;
      doug.place(V(0.95), 1.2, -0.2).squat(0.3 + (1 - hop) * 0.3).feel({ shut: p > 0.45 ? 0.45 : 0, x: -0.7, y: 0.5, mouth: hop * 0.5 });
      doug.position.y = 0.26 + hop * 0.5;
      doug.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * (0.4 + hop * 1.8)));
      kid.at(V(-1.15), 1.5, 0.4, 0.26).mood("happy");
      kid.arms[1].rotation.set(-1.5, 0, 0.3); kid.elbows[1].rotation.x = -0.25 + Math.sin(t * 8) * 0.2; kid.head.rotation.y = 0.35;
      see([0, 2.1, 9.4 - p * 1.2], [0, 1.8, 1], 48);
    },
    // Doug is a terrible house.
    (t, p) => {
      inValley();
      const drop = ease(p, 0.56, 0.64);
      doug.place(V(0), 0.4, 0.1).squat(0.3).feel({ brow: drop * 0.9, x: drop * 0.5, y: -drop * 0.7, shut: clamp(1 - Math.abs(p - 0.75) * 20) });
      doug.door.rotation.set(drop * 1.5, 0, -0.14 * ease(p, 0.25, 0.3));
      doug.position.y = 0.26;
      doug.body.rotation.z = 0.05 * Math.sin(t * 3);
      pots.forEach((pot, i) => { const fall = clamp((p - 0.6 - i * 0.05) * 7); pot.visible = fall > 0; pot.position.set(V(-0.9 + i * 0.9), 0.45 + (1 - fall) * 1.1 + Math.abs(Math.sin(fall * 6)) * (1 - fall) * 0.4, 1.6 + fall * 0.7); pot.rotation.z = fall * (i + 1) * 1.6; });
      kid.at(V(-1.95), 1, 0.7, 0.26).mood(p > 0.6 ? "calm" : "happy");
      kid.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.55)); kid.elbows.forEach((elbow, i) => (elbow.rotation.z = (i ? -1 : 1) * 1.7)); kid.head.rotation.y = 0.3;
      see([-0.5, 2.2, 9.6 - p * 0.7], [-0.6, 1.8, 0.7], 50);
    },
    // I only fit halfway.
    (t, p) => {
      inValley();
      const k = ease(p, 0, 0.25), kick = t * 10;
      doug.place(V(0), 0, 0).squat(1.05).feel({ x: Math.sin(t * 5) * 0.6, y: -0.9, brow: 0.5, mouth: 1.1 });
      doug.scale.setScalar(0.95);
      doug.position.y = 0.26; doug.body.scale.set(1 + Math.abs(Math.sin(t * 8)) * 0.05, 1, 1); doug.body.rotation.z = Math.sin(t * 8) * 0.03;
      // Lying down with only the legs outside.
      kid.at(V(0), 0); kid.arms.forEach((arm) => (arm.visible = false));
      kid.rotation.x = -Math.PI / 2;
      kid.position.set(V(0), 1.16, 2.6 - k * 0.65);
      kid.legs.forEach((leg, i) => (leg.rotation.x = -0.35 + Math.sin(kick + i * Math.PI) * 0.4)); kid.knees.forEach((knee, i) => (knee.rotation.x = 0.8 + Math.cos(kick + i * Math.PI) * 0.6));
      see([1.9 - p * 0.8, 2.2, 8.2], [0.05, 1.6, 0.6], 46);
    },
    // He sneezes when I cook.
    (t, p) => {
      inValley();
      const breathe = ease(p, 0.25, 0.56), out = clamp((p - 0.58) / 0.34), pop = p > 0.58;
      doug.place(V(0), -1.2, 0).squat(0.35 + (pop ? (1 - out) * 0.5 : 0)).feel(pop ? { shut: 1 - out, brow: 0.5, mouth: 1 } : { shut: breathe * 0.75, brow: 0.6, y: 0.7, mouth: 0.25 + breathe * 0.3 });
      doug.position.y = 0.26;
      doug.body.scale.setScalar(pop ? 1 - Math.sin(Math.min(1, out * 3) * Math.PI) * 0.12 : 1 + breathe * 0.2);
      doug.body.rotation.x = pop ? Math.sin(Math.min(1, out * 2.5) * Math.PI) * 0.4 : -breathe * 0.32;
      doug.nose.scale.setScalar(1 + breathe * (pop ? 0.2 : 0.9) + (pop ? 0 : Math.sin(t * 30) * 0.12 * breathe));
      if (!pop) { kid.at(V(-1.9), 0.3, 0.9, 0.26).mood(p > 0.35 ? "scared" : "happy"); kid.arms[1].rotation.x = -1.2; kid.elbows[1].rotation.set(-0.5, Math.sin(t * 8) * 0.4, 0); kid.head.rotation.y = 0.5; }
      else {
        kid.at(V(0.2 + out * 0.7), -0.2 + out * 3.9, 0, 0.7 + Math.sin(out * Math.PI) * 2.6).mood("scared");
        kid.rotation.set(out * Math.PI * 2, 0.2, 0);
        kid.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 1.9)); kid.legs.forEach((leg, i) => (leg.rotation.z = (i ? 1 : -1) * 0.5)); kid.knees.forEach((knee) => (knee.rotation.x = 0.8));
        w.puff((p - 0.58) * 3.4, V(0), 0.8, 0.9);
      }
      pots.forEach((pot, i) => {
        pot.visible = true;
        if (!pop) pot.position.set(V(-1.05), 0.55 + i * 0.3, 1.3); else pot.position.set(V(-1 + (i - 1.2) * out * 2.4), 0.6 + Math.sin(out * Math.PI) * (2.2 + i * 0.7), 1.2 + out * 2.4);
        pot.rotation.set(0, 0, pop ? out * 9 * (i % 2 ? 1 : -1) : 0);
      });
      see([0.6, 2.2, 8.4 + out * 0.8], [-0.1, 2.1, 0], 56, pop ? 0.16 * (1 - out) : 0, t);
    },
    // And he chases the mailman.
    (t, p) => {
      w.reset("day");
      doug.top.visible = doug.shades.visible = doug.ring.visible = false; doug.bare.visible = true;
      const go = -24 + t * 6.6, gap = 4.4 - ease(p, 0.3, 0.9) * 1.7, weave = 0.75 + Math.sin(t * 1.9) * 0.6;
      mailman.at(weave, go + gap, 0.25 * Math.cos(t * 1.9), 0.08).mood("scared").run(t, 17, 1);
      mailman.arms.forEach((arm, i) => (arm.rotation.x = -2.7 + Math.sin(t * 20 + i * 2) * 0.4));
      doug.place(-0.95 + Math.sin(t * 1.9 - 0.5) * 0.6, go, 0.25 * Math.cos(t * 1.9 - 0.5)).walk(t * 5.5, 0.85);
      doug.position.y = 0.08 + Math.abs(Math.sin(t * 5.5 * Math.PI)) * 0.3;
      doug.feel({ shut: 0.15, y: 0.1, mouth: 1 }); doug.tongue.visible = true; doug.tongue.rotation.set(0.3 + Math.sin(t * 16) * 0.35, Math.sin(t * 9) * 0.25, 0);
      doug.arms.forEach((arm, i) => (arm.rotation.x = -1.5 + Math.sin(t * 14 + i * 3) * 0.3));
      fill(mail, (i) => {
        const age = (t * 0.9 + i / 16) % 1, born = t - age / 0.9;
        spot.position.set(Math.sin(born * 1.9) * 1.1 + Math.sin(i * 9) * age * 2.4, 1.3 + Math.sin(age * Math.PI) * 1.6, -24 + born * 6.6 + 4 - age * 1.2);
        spot.rotation.set(age * 9 + i, i, age * 6);
        if (born < 0.4) spot.scale.setScalar(0);
      });
      w.look([1.3 - p * 2.6, 2.5, go + 13.2], [0, 2.1, go + 1.5], 46, 0.03, t);
    },
    // Then one night, a storm came.
    (t, p) => {
      storm(t, flash(p, 0.62) + flash(p, 0.72) * 0.6);
      homes.forEach((home, i) => home.place(V((i - 1) * 5.6), -7.5 + Math.abs(i - 1)).squat(0.3 + p * 0.25).feel({ y: 0.9, brow: 0.9 * p }).body.rotation.set(-0.06, 0, Math.sin(t * 20 + i) * 0.015));
      kid.at(V(-1.1), 1.2, 0.1, 0.26).mood("scared"); kid.head.rotation.x = -0.35;
      kid.arms.forEach((arm) => (arm.rotation.x = -1)); kid.elbows.forEach((elbow, i) => elbow.rotation.set(-1.9, 0, (i ? -1 : 1) * 0.5));
      doug.place(V(1.1), 1, -0.1).squat(0.45).feel({ y: 0.9, brow: 0.9 }).position.y = 0.26;
      see([0, 1.7, 9.8 - p], [0, 3.5, -2], 58, 0.03, t);
    },
    // All the big houses ran away.
    (t, p) => {
      storm(t, flash(p, 0.5));
      kid.at(V(0), 1.3, 0, 0.26).mood("scared"); crouch(kid, 0.5);
      kid.arms.forEach((arm, i) => arm.rotation.set(-2.6, 0, (i ? -1 : 1) * 0.25)); kid.elbows.forEach((elbow) => (elbow.rotation.x = -1.3));
      kid.head.rotation.y = Math.sin(t * 3) * 0.6;
      homes.forEach((home, i) => {
        const side = i === 1 ? -1 : 1;
        home.place(V(side * (-13 + clamp(p * 1.35 - i * 0.18) * 30)), -5.2 - i * 1.6, side * Math.PI / 2).walk(t * 3.4 + i * 0.5, 0.9).feel({ brow: 1, x: 0.4 });
      });
      keep.place(V(14 - p * 24), -13, -Math.PI / 2).walk(t * 2.6, 0.8).feel({ brow: 1 });
      keep.door.rotation.set(0.5 + Math.sin(t * 12) * 0.3, 0, 0);
      see([0, 1.8, 9], [0, 3, -2], 62, 0.1, t);
    },
    // Doug didn't.
    (t, p) => {
      storm(t, flash(p, 0.75));
      const land = ease(p, 0, 0.16);
      doug.place(V(0.15), 1.7, 0.15).squat(0.6 - land * 0.15).feel({ brow: -0.9, shut: 0.25 });
      doug.position.y = 0.26 + (1 - land) * 1.4;
      doug.body.rotation.z = -0.12 + Math.sin(t * 17) * 0.02;
      doug.arms.forEach((arm, i) => arm.rotation.set(0, 0, (i ? 1 : -1) * 1.35)); doug.elbows.forEach((elbow, i) => (elbow.rotation.z = (i ? -1 : 1) * 0.3));
      kid.at(V(-0.2), -0.7, 0.1, 0.26).mood("scared"); kid.position.x = V(-1.25); kid.head.rotation.z = 0.2;
      see([0.3, 1.3, 8.8 - ease(p, 0.1, 1) * 1.3], [-0.2, 1.75, 1], 50, land < 1 ? 0.14 : 0.03, t);
    },
    // He held on to me all night.
    (t, p) => {
      storm(t, flash(p, 0.45));
      const calm = ease(p, 0.45, 1);
      doug.place(V(0.8), 1.1, -0.12).squat(1).feel({ x: -0.6, y: 0.1, shut: 0.35 + calm * 0.6, brow: 0.3 });
      doug.position.y = 0.26; doug.body.rotation.z = 0.1 * calm + Math.sin(t * 2) * 0.02;
      // Side by side, with Doug's long arm round the child's shoulders.
      doug.arms[0].scale.set(1.25, 1.9, 1.25); doug.arms[0].rotation.set(0, 0, -1.35); doug.elbows[0].rotation.set(-0.7, 0, 0.15);
      sit(kid.at(V(-0.95), 1.45, 0.1, -0.42)).mood(p > 0.5 ? "happy" : "scared");
      kid.rotation.z = -0.1 * calm; kid.head.rotation.z = -0.2 * calm;
      kid.arms.forEach((arm) => (arm.rotation.x = -0.7)); kid.elbows.forEach((elbow, i) => elbow.rotation.set(-1.4, 0, (i ? -1 : 1) * 0.6));
      see([0.3, 2, 9.2 - p * 1.3], [0, 1.6, 1], 47, 0.015, t);
    },
    // In the morning, the castle wanted me.
    (t, p) => {
      inValley();
      const open = ease(p, 0.45, 0.75);
      keep.place(V(1), -6).squat(0.2 + open * 0.55).feel({ x: -0.3, y: -0.8, shut: open * 0.25, brow: 0.2 });
      keep.door.rotation.set(open * 1.75, 0, 0);
      kid.at(V(0.4), 1.3, 2.7, 0.26).mood("calm"); kid.head.rotation.x = -0.3;
      doug.place(V(-2.1), 1.9, 0.7).squat(0.5).feel({ x: 0.9, y: 0.3, brow: open }).position.y = 0.1;
      see([-1.6 + p * 1.2, 2.2, 10.6], [0, 4.2, -3], 62);
    },
    // I said no.
    (t, p) => {
      inValley();
      keep.place(V(3.6), -8, -0.2).squat(0.2).feel({ brow: 0.9 * ease(p, 0.4, 0.6), y: -0.5, x: -0.5, shut: 0.1 }); keep.door.rotation.set(1.75 * (1 - ease(p, 0.5, 0.62)), 0, 0);
      const glad = p > 0.55 ? Math.abs(Math.sin(t * 8)) : 0;
      kid.at(V(-0.75), 1.5, 0.35, 0.26).mood("happy");
      kid.arms[1].rotation.set(-0.5, 0, 1.15); kid.arms[0].rotation.z = -0.5; kid.elbows[0].rotation.z = 1.6;
      kid.head.rotation.y = p < 0.6 ? Math.sin(t * 9) * 0.4 : 0.4;
      doug.place(V(1.15), 1.1, -0.15).squat(0.3 + (1 - glad) * 0.3).feel({ x: -0.8, y: 0.5, shut: p > 0.55 ? 0.4 : 0, brow: p < 0.55 ? 0.7 : 0, mouth: glad * 0.4 });
      doug.position.y = 0.26 + glad * 0.3;
      see([0.1, 2, 9.9 - p * 0.9], [0.2, 2.1, 0.6], 50);
    },
    // I built Doug a roof.
    (t, p) => {
      inValley();
      const done = p > 0.35, party = ease(p, 0.38, 0.46);
      doug.top.visible = done; doug.bare.visible = !done;
      doug.top.scale.setScalar(1 + Math.max(0, 0.42 - p) * 3 * (done ? 1 : 0));
      if (!done) {
        doug.place(V(0.5), 0.9, 0).squat(0.9).feel({ y: 1, x: -0.3, shut: Math.abs(Math.sin(t * 8)) * 0.4 }).position.y = 0.26;
        kid.at(V(-1.55), 0.9, 1.25, 0.9).mood("happy"); // Up on a crate, hammering.
        kid.arms[0].rotation.x = -0.7 - Math.abs(Math.sin(t * 8)) * 1.1; kid.elbows[0].rotation.x = -0.9 * Math.abs(Math.sin(t * 8));
        hammer.visible = crate.visible = true; crate.position.set(V(-1.55), 0.26, 0.9);
        see([-0.5, 2.7, 9.2], [-0.4, 2.1, 0.7], 50, Math.abs(Math.sin(t * 8)) < 0.1 ? 0.04 : 0, t);
        return;
      }
      doug.place(V(1.1), 0.9, -0.1);
      const d = groove(doug, t); doug.squat(0.25 + d.h * 0.55).feel({ shut: 0.45, mouth: d.h * 0.7 }).body.rotation.z = d.s * 0.12;
      doug.position.y = 0.26 + (1 - d.h) * 0.25 * party;
      kid.at(V(-1.35), 1.3, 0.15 + Math.sin(t * 3) * 0.3, 0.26).mood("laugh");
      const k = groove(kid, t); crouch(kid, k.h * 0.6); kid.head.rotation.z = k.s * 0.15;
      watch(t, true);
      see([Math.sin(t * 1.3) * 0.9, 2, 9.9 - p * 0.7], [0, 2, 0.6], 50, done && p < 0.4 ? 0.06 : 0, t);
    },
    // But last night, Doug packed his bags.
    (t, p) => {
      night(); doug.top.visible = true; doug.bare.visible = false;
      doug.place(V(0.9), 1, -0.35).squat(0.3).feel({ x: p > 0.5 ? -0.9 : 0.6, y: 0.1, brow: 0.4, shut: clamp(1 - Math.abs(p - 0.5) * 20) });
      if (p < 0.5) doug.walk(t * 2.6, 0.35);
      doug.position.set(V(2.8 - ease(p, 0, 0.5) * 1.7), 0.26, 1);
      held(doug, 1, his);
      kid.at(V(-1.3), 1.4, 0.55, 0.26).mood(p > 0.62 ? "scared" : "calm");
      if (p > 0.62) { kid.arms.forEach((arm) => (arm.rotation.x = -1.5)); kid.elbows.forEach((elbow, i) => elbow.rotation.set(-2, 0, (i ? -1 : 1) * 0.35)); }
      kid.head.rotation.y = 0.45;
      see([0.4, 2, 10.8 - p * 1.1], [0.35, 1.8, 0.8], 49);
    },
    // He packed mine, too.
    (t, p) => {
      night(); doug.top.visible = true; doug.bare.visible = false;
      const lift = ease(p, 0.2, 0.45), glad = p > 0.55 ? Math.abs(Math.sin(t * 8)) : 0;
      doug.place(V(1), 1, -0.25).squat(0.35 + glad * 0.2).feel({ x: -0.8, y: 0.3, shut: p > 0.55 ? 0.4 : 0, mouth: 0.3 * lift });
      doug.position.y = 0.26 + glad * 0.25;
      doug.arms[0].rotation.set(-1.2 * lift, 0, -0.5 * lift);
      held(doug, 1, his); held(doug, 0, mine, Math.sin(t * 6) * 0.1);
      kid.at(V(-1.35), 1.3, 0.55, 0.26 + glad * 0.3).mood(p > 0.5 ? "laugh" : "scared"); kid.head.rotation.y = 0.4;
      if (p > 0.5) { kid.arms.forEach((arm, i) => arm.rotation.set(0, 0, (i ? 1 : -1) * 2.4)); kid.elbows.forEach((elbow, i) => (elbow.rotation.z = (i ? 1 : -1) * 0.5)); }
      see([0.4, 2, 10 - p * 0.6], [0.4, 1.8, 0.9], 50);
    },
    // We're going to the beach!
    (t, p) => {
      w.reset("day", BEACH); hammer.visible = false; shore.set.visible = true; w.clouds.visible = false;
      shore.foam.forEach((line, i) => (line.position.z = -7 - i * 2.2 + Math.sin(t * 1.3 + i) * 0.5));
      doug.top.visible = doug.shades.visible = doug.ring.visible = true; doug.bare.visible = false;
      const leap = clamp((p - 0.42) / 0.25), B = BEACH, wet = clamp((p - 0.67) / 0.3);
      if (p < 0.42) {
        doug.place(B + 1, -1.5, 0); const d = groove(doug, t); doug.squat(0.25 + d.h * 0.4).feel({ mouth: d.h * 0.6 }).body.rotation.z = d.s * 0.1;
        kid.at(B - 1.4, 0, 0.2).mood("laugh"); const k = groove(kid, t); crouch(kid, k.h * 0.5);
      } else {
        doug.place(B + mix(1, 0.4, leap), mix(-1.5, -9.5, leap), Math.PI * 2 * leap).squat(0.9).feel({ mouth: 0.6 });
        doug.position.y = Math.sin(leap * Math.PI) * 4 - (leap === 1 ? 0.55 - Math.sin(t * 4) * 0.12 : 0);
        doug.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 2.2));
        kid.at(B - 1.5, -2.2, leap === 1 ? 0 : 2.9).mood("laugh");
        kid.arms.forEach((arm, i) => arm.rotation.set(0, 0, (i ? 1 : -1) * 2.3)); kid.elbows.forEach((elbow, i) => (elbow.rotation.z = (i ? 1 : -1) * (0.4 + Math.sin(t * 10) * 0.3)));
        kid.position.y += leap === 1 ? Math.abs(Math.sin(t * 8)) * 0.3 : 0;
        if (leap === 1) fill(drops, (i) => {
          const a = i * 2.399, far = (1 + (i % 4) * 0.5) * (0.6 + wet * 3);
          spot.position.set(B + 0.4 + Math.cos(a) * far, Math.sin(Math.min(1, wet * 1.15) * Math.PI) * (2 + (i % 5)) - 0.1, -9.5 + Math.sin(a) * far * 0.8);
          spot.scale.setScalar(1.6 - wet);
        });
      }
      if (leap === 1) { quack.at(B + 2.9, -9, -0.6, -0.1 + Math.sin(t * 4) * 0.08); }
      w.look([B + 0.5 - p, 2.3, 8.6 - p * 1.2], [B, 2.4, -3], 54, leap === 1 && wet < 0.3 ? 0.08 : 0, t);
    },
  ];
}
