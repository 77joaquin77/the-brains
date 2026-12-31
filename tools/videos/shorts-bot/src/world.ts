// A small 3D toy town for story videos. Everything is built from code, so no models are loaded.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Mood = "happy" | "sad" | "scared" | "angry" | "laugh" | "calm";
export type Vec = [number, number, number];
/** Draws one scene: t is seconds into it, p goes 0 to 1 through it. */
export type Shot = (t: number, p: number) => void;
type Material = THREE.Material;

let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

export function picture(size: number, paint: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat);
  }
  return texture;
}

export function speckles(base: string, tones: string[], repeat: [number, number], tiles = false) {
  return picture(256, (c) => {
    c.fillStyle = base;
    c.fillRect(0, 0, 256, 256);
    if (tiles) {
      for (let y = 0; y < 8; y++)
        for (let x = -1; x < 8; x++) {
          c.fillStyle = tones[Math.floor(random() * tones.length)];
          c.beginPath();
          c.roundRect(x * 32 + (y % 2) * 16 + 2, y * 32 + 2, 28, 28, 8);
          c.fill();
        }
      return;
    }
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = tones[Math.floor(random() * tones.length)];
      c.fillRect(random() * 256, random() * 256, 2 + random() * 5, 2 + random() * 5);
    }
  }, repeat);
}

export const paint = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });
export const glow = (color: string) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

export function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: Material, at: Vec, turn: Vec = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.rotation.set(...turn);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
export const block = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const ball = (r: number) => new THREE.SphereGeometry(r, 24, 16);

const faces = {} as Record<Mood, THREE.Texture>;
function face(mood: Mood) {
  return (faces[mood] ??= picture(256, (c) => {
    const wide = mood === "scared" ? 40 : 33;
    for (const x of [78, 178]) {
      c.fillStyle = "#fff";
      c.strokeStyle = "#1b1420";
      c.lineWidth = 7;
      c.beginPath();
      if (mood === "laugh") {
        c.arc(x, 108, 26, Math.PI, 0);
        c.lineWidth = 12;
        c.stroke();
        continue;
      }
      c.ellipse(x, 100, wide, wide + 6, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = "#1b1420";
      c.beginPath();
      c.arc(x + (x < 128 ? 5 : -5), 104, mood === "scared" ? 11 : 18, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = "#1b1420";
    c.lineCap = "round";
    c.lineWidth = 11;
    if (mood === "angry" || mood === "sad") {
      const slope = mood === "angry" ? 16 : -14;
      c.beginPath();
      c.moveTo(42, 46 - slope); c.lineTo(108, 46 + slope);
      c.moveTo(214, 46 - slope); c.lineTo(148, 46 + slope);
      c.stroke();
    }
    c.beginPath();
    if (mood === "happy") c.arc(128, 162, 34, 0.15 * Math.PI, 0.85 * Math.PI);
    if (mood === "sad") c.arc(128, 214, 30, 1.2 * Math.PI, 1.8 * Math.PI);
    if (mood === "calm") { c.moveTo(106, 186); c.lineTo(150, 186); }
    c.stroke();
    if (mood === "scared" || mood === "angry" || mood === "laugh") {
      c.fillStyle = "#5b1220";
      c.beginPath();
      if (mood === "laugh") c.arc(128, 160, 44, 0, Math.PI);
      else c.ellipse(128, 196, mood === "angry" ? 34 : 22, 28, 0, 0, Math.PI * 2);
      c.fill();
    }
  }));
}

export class Actor extends THREE.Group {
  head = new THREE.Group();
  arms: THREE.Group[] = [];
  legs: THREE.Group[] = [];
  face?: THREE.MeshBasicMaterial;

  at(x: number, z: number, turn = 0, y = 0) {
    this.visible = true;
    this.position.set(x, y, z);
    this.rotation.set(0, turn, 0);
    this.scale.setScalar(this.userData.size ?? 1);
    this.head.rotation.set(0, 0, 0);
    for (const limb of [...this.arms, ...this.legs]) limb.rotation.set(0, 0, 0);
    this.mood("calm");
    return this;
  }
  mood(mood: Mood) {
    if (this.face) this.face.map = face(mood);
    return this;
  }
  run(t: number, speed = 13, reach = 0.9) {
    this.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * speed + (i % 2) * Math.PI + (i > 1 ? 1.2 : 0)) * reach));
    this.arms.forEach((arm, i) => (arm.rotation.x = Math.sin(t * speed + (i ? 0 : Math.PI)) * reach));
    this.position.y += Math.abs(Math.sin(t * speed)) * 0.12;
    return this;
  }
  /** Raise the arms: 0 down, 1.6 straight ahead, 3 up. */
  reach(left: number, right = left) {
    this.arms[0].rotation.x = -left;
    this.arms[1].rotation.x = -right;
    return this;
  }
}

function limb(actor: Actor, list: THREE.Group[], at: Vec, geometry: THREE.BufferGeometry, material: Material, drop: number) {
  const joint = new THREE.Group();
  joint.position.set(...at);
  add(joint, geometry, material, [0, -drop, 0]);
  actor.add(joint);
  list.push(joint);
  return joint;
}

type Outfit = "tee" | "hoodie" | "jacket" | "plaid" | "stripes" | "overalls" | "suit" | "robe";
type Hair = "short" | "messy" | "bun" | "long" | "spiky" | "cap" | "hood" | "bald" | "beanie" | "straw";
export type Look = { skin: string; shirt: string; pants: string; hair?: string; style?: Hair; outfit?: Outfit; trim?: string; size?: number; glasses?: boolean; beard?: boolean; letter?: string; dress?: boolean; backpack?: string };

/** Clothes are painted on flat, the way toy figures have them. */
function clothes(look: Look, back = false) {
  const trim = look.trim ?? "#ffffff", outfit = look.outfit ?? "tee";
  return picture(256, (c) => {
    c.fillStyle = look.shirt;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = trim;
    c.strokeStyle = trim;
    if (outfit === "stripes") for (let y = 34; y < 256; y += 58) c.fillRect(0, y, 256, 26);
    if (outfit === "plaid") {
      c.globalAlpha = 0.55;
      for (let i = 14; i < 256; i += 64) { c.fillRect(i, 0, 22, 256); c.fillRect(0, i, 256, 22); }
      c.globalAlpha = 1;
    }
    if (outfit === "overalls") {
      c.fillStyle = look.pants;
      c.fillRect(40, 96, 176, 160); c.fillRect(48, 0, 34, 110); c.fillRect(174, 0, 34, 110);
      c.fillStyle = "#ffd23f";
      for (const x of [65, 191]) { c.beginPath(); c.arc(x, 112, 12, 0, 7); c.fill(); }
    }
    if (!back) {
      if (outfit === "hoodie") {
        c.lineWidth = 9; c.lineCap = "round";
        c.beginPath(); c.moveTo(96, 10); c.lineTo(100, 84); c.moveTo(160, 10); c.lineTo(156, 84); c.stroke();
        c.globalAlpha = 0.18; c.fillStyle = "#000"; c.beginPath(); c.roundRect(58, 158, 140, 74, 22); c.fill(); c.globalAlpha = 1;
      }
      if (outfit === "jacket" || outfit === "suit") {
        c.beginPath(); c.moveTo(82, 0); c.lineTo(174, 0); c.lineTo(outfit === "suit" ? 134 : 160, 256); c.lineTo(outfit === "suit" ? 122 : 96, 256); c.fill();
        if (outfit === "suit") { c.fillStyle = "#b3202c"; c.beginPath(); c.moveTo(114, 0); c.lineTo(142, 0); c.lineTo(136, 30); c.lineTo(150, 130); c.lineTo(128, 160); c.lineTo(106, 130); c.lineTo(120, 30); c.fill(); }
      }
      if (outfit === "robe") { c.fillRect(110, 0, 36, 256); }
      if (outfit === "tee") { c.globalAlpha = 0.2; c.fillStyle = "#000"; c.beginPath(); c.arc(128, -14, 52, 0, 7); c.fill(); c.globalAlpha = 1; }
    }
    if (look.letter) {
      c.font = `900 ${back ? 150 : 120}px Inter, Arial`;
      c.textAlign = "center";
      c.lineWidth = 12;
      c.strokeStyle = "#1b1420";
      c.strokeText(look.letter, back ? 128 : 178, back ? 190 : 142);
      c.fillStyle = "#ffd23f";
      c.fillText(look.letter, back ? 128 : 178, back ? 190 : 142);
    }
    c.fillStyle = "#1b1420"; c.fillRect(0, 236, 256, 20); // belt
  });
}

const plastic = (color: string) => paint(color, { roughness: 0.42 });

/** A block figure: square torso, one-piece arms and legs, a barrel head and moulded hair. */
export function person(look: Look) {
  const actor = new Actor();
  actor.userData.size = look.size ?? 1;
  const skin = plastic(look.skin), shirt = plastic(look.shirt), pants = plastic(look.pants), hair = plastic(look.hair ?? "#3a2418");
  add(actor, block(1.06, 1.04, 0.54, 0.035), shirt, [0, 1.46, 0]);
  for (const side of [1, -1]) {
    const cloth = new THREE.MeshStandardMaterial({ map: clothes(look, side < 0), roughness: 0.5 });
    add(actor, new THREE.PlaneGeometry(1.02, 1), cloth, [0, 1.46, side * 0.273], [0, side < 0 ? Math.PI : 0, 0]).castShadow = false;
  }
  if (look.dress || look.outfit === "robe") add(actor, new THREE.CylinderGeometry(0.56, 0.8, look.outfit === "robe" ? 0.95 : 0.6, 4, 1), shirt, [0, look.outfit === "robe" ? 0.55 : 0.75, 0], [0, Math.PI / 4, 0]).scale.set(1, 1, 0.7);
  for (const side of [-1, 1]) {
    const arm = limb(actor, actor.arms, [side * 0.79, 1.86, 0], block(0.5, 0.66, 0.52, 0.035), shirt, 0.21);
    add(arm, block(0.49, 0.42, 0.51, 0.035), skin, [0, -0.73, 0]);
    if (look.outfit === "stripes" || look.outfit === "jacket") add(arm, block(0.52, 0.09, 0.54, 0.02), plastic(look.trim ?? "#fff"), [0, -0.46, 0]);
    const leg = limb(actor, actor.legs, [side * 0.268, 0.95, 0], block(0.52, 0.72, 0.53, 0.035), pants, 0.35);
    add(leg, block(0.535, 0.24, 0.56, 0.05), plastic("#f4f1ea"), [0, -0.82, 0.02]);
    add(leg, block(0.525, 0.14, 0.55, 0.04), plastic(look.trim ?? "#2a2030"), [0, -0.7, 0.012]);
  }
  if (look.backpack) {
    add(actor, block(0.8, 0.9, 0.36, 0.1), plastic(look.backpack), [0, 1.45, -0.46]);
    add(actor, block(0.56, 0.4, 0.16, 0.06), plastic(look.backpack), [0, 1.28, -0.68]);
  }
  actor.head.position.set(0, 1.98, 0);
  actor.add(actor.head);
  add(actor.head, block(0.9, 0.84, 0.84, 0.3), skin, [0, 0.42, 0]);
  add(actor.head, new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16), skin, [0, 0.01, 0]);
  actor.face = new THREE.MeshBasicMaterial({ map: face("calm"), transparent: true });
  add(actor.head, new THREE.PlaneGeometry(0.74, 0.74), actor.face, [0, 0.4, 0.427]).castShadow = false;
  if (look.glasses) {
    const wire = paint("#caa33a", { metalness: 0.6, roughness: 0.3 });
    for (const x of [-0.147, 0.147]) add(actor.head, new THREE.TorusGeometry(0.155, 0.024, 8, 24), wire, [x, 0.475, 0.47]);
    add(actor.head, block(0.1, 0.03, 0.03, 0.01), wire, [0, 0.49, 0.48]);
  }
  if (look.beard) for (const [x, y, w] of [[0, 0.02, 0.62], [0, -0.14, 0.46], [0, -0.28, 0.26]]) add(actor.head, block(w, 0.22, 0.3, 0.09), hair, [x, y, 0.34]);
  const clump = (x: number, y: number, z: number, r: number, squash = 0.7) => (add(actor.head, ball(r), hair, [x, y, z]).scale.y = squash);
  const style = look.style ?? "short";
  if (style !== "bald" && style !== "hood" && style !== "cap" && style !== "beanie" && style !== "straw") {
    add(actor.head, block(0.98, 0.3, 0.92, 0.14), hair, [0, 0.8, -0.04]);
    add(actor.head, block(0.98, 0.66, 0.3, 0.13), hair, [0, 0.56, -0.34]);
    for (const side of [-1, 1]) add(actor.head, block(0.13, 0.36, 0.5, 0.05), hair, [side * 0.46, 0.66, -0.08]);
    for (let i = 0; i < 4; i++) clump(-0.33 + i * 0.22, 0.79 - (i % 2) * 0.035, 0.37, 0.15, 0.62); // fringe
  }
  if (style === "messy") for (let i = 0; i < 9; i++) clump(Math.sin(i * 2.4) * 0.34, 0.95 + (i % 3) * 0.05, Math.cos(i * 2.4) * 0.3, 0.2, 0.75);
  if (style === "bun") clump(0, 1.12, -0.12, 0.27, 0.9);
  if (style === "long") for (const x of [-0.36, 0, 0.36]) add(actor.head, block(0.36, 1.15, 0.24, 0.11), hair, [x, 0.2, -0.4]);
  if (style === "spiky") for (let i = 0; i < 12; i++) add(actor.head, new THREE.ConeGeometry(0.17, 0.46, 5), hair, [-0.33 + (i % 4) * 0.22, 1.03, -0.3 + Math.floor(i / 4) * 0.28], [0.35, i, (1.5 - (i % 4)) * 0.3]);
  if (style === "cap" || style === "beanie") {
    add(actor.head, block(0.98, 0.34, 0.94, 0.16), hair, [0, 0.8, 0]);
    if (style === "cap") add(actor.head, block(0.78, 0.07, 0.46, 0.03), hair, [0, 0.7, 0.6]);
    else { add(actor.head, block(1.02, 0.18, 0.98, 0.08), plastic(look.trim ?? "#fff"), [0, 0.69, 0]); clump(0, 1.06, 0, 0.15, 1); }
  }
  if (style === "straw") {
    add(actor.head, new THREE.CylinderGeometry(0.92, 0.96, 0.07, 28), hair, [0, 0.74, 0]);
    add(actor.head, new THREE.CylinderGeometry(0.42, 0.5, 0.36, 24), hair, [0, 0.92, 0]);
    add(actor.head, new THREE.CylinderGeometry(0.505, 0.515, 0.1, 24), plastic(look.trim ?? "#b3202c"), [0, 0.81, 0]);
  }
  if (style === "hood") {
    // The hood leaves the face open: top, back and sides only.
    add(actor.head, block(1.08, 0.24, 1.02, 0.11), shirt, [0, 0.9, -0.03]);
    add(actor.head, block(1.08, 1.0, 0.28, 0.12), shirt, [0, 0.48, -0.42]);
    for (const side of [-1, 1]) add(actor.head, block(0.15, 0.94, 0.9, 0.06), shirt, [side * 0.475, 0.47, -0.05]);
    add(actor.head, block(0.95, 0.16, 0.3, 0.06), shirt, [0, 0.0, 0.3]);
    for (let i = 0; i < 4; i++) clump(-0.27 + i * 0.18, 0.76, 0.4, 0.13, 0.6);
  }
  return actor;
}

const dark = () => paint("#100a1c", { emissive: "#24104a", emissiveIntensity: 0.55, roughness: 0.5 });
export function eyes(head: THREE.Object3D, x: number, y: number, z: number, r: number, color = "#e9d8ff") {
  for (const side of [-1, 1]) add(head, ball(r), glow(color), [side * x, y, z]).castShadow = false;
}

/** A living shadow on four legs. */
export function beast(kind: "wolf" | "bear" | "cat") {
  const actor = new Actor(), skin = dark();
  const bear = kind === "bear";
  actor.userData.size = { wolf: 1.35, bear: 1.75, cat: 0.6 }[kind];
  add(actor, bear ? ball(0.82) : block(0.72, 0.72, 1.5, 0.3), skin, [0, 1.05, 0]).scale.set(1, 1, bear ? 1.3 : 1);
  if (kind === "wolf") for (let i = 0; i < 5; i++) add(actor, new THREE.ConeGeometry(0.16, 0.5, 6), skin, [0, 1.45, 0.5 - i * 0.26], [-0.5, 0, 0]);
  for (const z of [0.5, -0.5]) for (const side of [-1, 1]) limb(actor, actor.legs, [side * 0.27, 0.8, z], block(bear ? 0.42 : 0.24, 0.85, bear ? 0.42 : 0.26, 0.1), skin, 0.38);
  actor.head.position.set(0, 1.5, 0.85);
  actor.add(actor.head);
  add(actor.head, bear ? ball(0.52) : block(0.66, 0.6, 0.6, 0.18), skin, [0, 0.1, 0]);
  add(actor.head, block(0.34, 0.28, bear ? 0.36 : 0.56, 0.1), skin, [0, -0.06, 0.46]);
  for (const side of [-1, 1]) add(actor.head, bear ? ball(0.17) : new THREE.ConeGeometry(0.15, 0.42, 6), skin, [side * (bear ? 0.36 : 0.22), 0.52, -0.05]);
  eyes(actor.head, 0.19, 0.17, bear ? 0.47 : 0.31, 0.085);
  if (!bear) for (let i = 0; i < 4; i++) for (const y of [-0.21]) add(actor.head, new THREE.ConeGeometry(0.035, 0.12, 5), glow("#f3eaff"), [-0.12 + i * 0.08, y, 0.68], [Math.PI, 0, 0]);
  add(actor, new THREE.ConeGeometry(0.15, bear ? 0.3 : 0.95, 8), skin, [0, 1.35, bear ? -1.1 : -1.05], [-2, 0, 0]);
  return actor;
}

export function duck() {
  const actor = new Actor(), skin = dark();
  actor.userData.size = 0.62;
  add(actor, ball(0.55), skin, [0, 0.72, 0]).scale.set(0.9, 0.85, 1.25);
  add(actor, new THREE.ConeGeometry(0.2, 0.45, 8), skin, [0, 1, -0.72], [-0.9, 0, 0]);
  for (const side of [-1, 1]) limb(actor, actor.legs, [side * 0.2, 0.35, 0], block(0.12, 0.35, 0.3, 0.05), paint("#ff9d2e"), 0.17);
  actor.head.position.set(0, 1.25, 0.4);
  actor.add(actor.head);
  add(actor.head, ball(0.36), skin, [0, 0.12, 0]);
  add(actor.head, block(0.34, 0.12, 0.34, 0.05), paint("#ff9d2e"), [0, 0.04, 0.42]);
  eyes(actor.head, 0.15, 0.2, 0.3, 0.075);
  return actor;
}

/** The hero's shadow: the hero's own outline, as big as a building. */
export function giant() {
  const actor = person({ skin: "#100a1c", shirt: "#100a1c", pants: "#100a1c", style: "hood", size: 9.5 });
  const skin = dark();
  actor.traverse((part) => part instanceof THREE.Mesh && part.material !== actor.face && (part.material = skin));
  actor.face!.visible = false;
  actor.face = undefined;
  eyes(actor.head, 0.21, 0.5, 0.45, 0.115, "#ffffff");
  return actor;
}

export function monster() {
  const actor = new Actor();
  actor.userData.size = 2.3;
  const skin = paint("#6e0f1a", { emissive: "#7a0d10", emissiveIntensity: 0.5, roughness: 0.4 });
  const bone = paint("#fff0d6");
  add(actor, ball(1), skin, [0, 1.5, -0.4]).scale.set(1.15, 0.95, 1.3);
  for (let i = 0; i < 12; i++) add(actor, new THREE.ConeGeometry(0.16, 0.7, 6), bone, [Math.sin(i * 2.4) * 0.75, 2.25 + Math.cos(i * 1.7) * 0.15, -0.9 + (i % 4) * 0.4], [-0.6, 0, -Math.sin(i * 2.4) * 0.7]);
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const leg = limb(actor, actor.legs, [side * 0.85, 1.4, 0.5 - Math.floor(i / 2) * 0.75], block(0.2, 1.1, 0.24, 0.08), skin, 0.25);
    leg.children[0].rotation.z = side * 0.9;
    leg.children[0].position.x = side * 0.35;
    add(leg, block(0.18, 1.25, 0.2, 0.08), skin, [side * 0.85, -0.78, 0], [0, 0, side * -0.12]);
    add(leg, new THREE.ConeGeometry(0.13, 0.42, 6), bone, [side * 0.8, -1.35, 0.12], [2.6, 0, 0]);
  }
  actor.head.position.set(0, 1.45, 0.75);
  actor.add(actor.head);
  add(actor.head, ball(0.72), skin, [0, 0, 0]);
  add(actor.head, ball(0.5), paint("#22040a"), [0, -0.25, 0.36]).scale.set(1.1, 0.75, 0.8);
  for (let i = 0; i < 7; i++) {
    const a = -0.9 + i * 0.3;
    add(actor.head, new THREE.ConeGeometry(0.075, 0.3, 5), bone, [Math.sin(a) * 0.5, 0.05, 0.3 + Math.cos(a) * 0.44], [Math.PI, 0, 0]);
    add(actor.head, new THREE.ConeGeometry(0.065, 0.24, 5), bone, [Math.sin(a) * 0.44, -0.54, 0.3 + Math.cos(a) * 0.4]);
  }
  eyes(actor.head, 0.3, 0.32, 0.56, 0.15, "#ffc22e");
  eyes(actor.head, 0.12, 0.54, 0.46, 0.08, "#ffc22e");
  return actor;
}

export function house(color: string, roof: string, trim = "#fff4e0") {
  const home = new THREE.Group();
  add(home, block(5, 4.6, 5, 0.06), paint(color), [0, 2.3, 0]);
  const cover = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-3.1, 0), new THREE.Vector2(3.1, 0), new THREE.Vector2(0, 2.5)]), { depth: 5.8, bevelEnabled: false });
  add(home, cover, paint(roof), [0, 4.55, -2.9]);
  add(home, block(0.7, 1.7, 0.7, 0.05), paint("#9a5340"), [1.5, 6.3, -1]);
  add(home, block(1.2, 2.2, 0.16, 0.06), paint("#5a3524"), [0, 1.1, 2.52]);
  add(home, ball(0.08), paint("#ffd23f"), [0.4, 1.1, 2.66]);
  for (const x of [-1.6, 1.6]) for (const y of [1.6, 3.5]) {
    add(home, block(1.15, 1.15, 0.12, 0.04), paint(trim), [x, y, 2.5]);
    add(home, block(0.92, 0.92, 0.14, 0.02), paint("#8fd3f4", { emissive: "#2a5d7a", emissiveIntensity: 0.4, roughness: 0.2 }), [x, y, 2.52]);
    add(home, block(0.07, 0.95, 0.18, 0.01), paint(trim), [x, y, 2.52]);
    add(home, block(0.95, 0.07, 0.18, 0.01), paint(trim), [x, y, 2.52]);
  }
  return home;
}

export function tree(size = 1) {
  const group = new THREE.Group();
  add(group, new THREE.CylinderGeometry(0.2, 0.3, 1.8, 8), paint("#7a4a2b"), [0, 0.9, 0]);
  for (const [x, y, z, r] of [[0, 2.7, 0, 1.15], [0.7, 2.3, 0.3, 0.75], [-0.7, 2.35, -0.2, 0.8], [0, 3.5, 0, 0.75]]) add(group, new THREE.IcosahedronGeometry(r, 1), paint("#4fae4a", { flatShading: true }), [x, y, z]);
  group.scale.setScalar(size);
  return group;
}

function school() {
  const group = new THREE.Group(), brick = paint("#c4523f");
  add(group, block(16, 6.4, 5, 0.06), brick, [0, 3.2, 0]);
  add(group, block(16.6, 0.5, 5.6, 0.1), paint("#fff4e0"), [0, 6.5, 0]);
  add(group, block(4, 11, 4.4, 0.06), brick, [0, 5.5, 0.9]);
  add(group, new THREE.ConeGeometry(3.3, 3.6, 4), paint("#2f6b4f"), [0, 12.7, 0.9], [0, Math.PI / 4, 0]);
  add(group, new THREE.CylinderGeometry(1.25, 1.25, 0.2, 32), paint("#fffaf0"), [0, 8.9, 3.15], [Math.PI / 2, 0, 0]);
  add(group, block(0.14, 0.95, 0.08, 0.02), paint("#1b1420"), [0, 9.3, 3.3]);
  add(group, block(0.7, 0.14, 0.08, 0.02), paint("#1b1420"), [0.3, 8.9, 3.3]);
  add(group, block(1.9, 2.8, 0.2, 0.05), paint("#5a3524"), [0, 1.4, 3.15]);
  const sign = picture(256, (c) => {
    c.fillStyle = "#fff4e0"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#1b1420"; c.font = "900 62px Inter, Arial"; c.textAlign = "center"; c.fillText("SCHOOL", 128, 150);
  });
  add(group, new THREE.PlaneGeometry(3.2, 1.1), new THREE.MeshStandardMaterial({ map: sign }), [0, 5.4, 3.14]);
  sign.repeat.set(1, 0.36); sign.offset.set(0, 0.32);
  for (const x of [-6.4, -3.8, 3.8, 6.4]) for (const y of [1.8, 4.6]) {
    add(group, block(1.6, 1.7, 0.14, 0.04), paint("#fff4e0"), [x, y, 2.5]);
    add(group, block(1.3, 1.4, 0.16, 0.03), paint("#8fd3f4", { emissive: "#2a5d7a", emissiveIntensity: 0.4 }), [x, y, 2.52]);
  }
  return group;
}

const skies = {
  day: { top: "#1f8fe0", low: "#bfe9ff", sun: "#fff1d0", power: 2.9, fill: 1.35, fog: "#bfe3f5", from: [14, 24, 16] as Vec },
  dusk: { top: "#241448", low: "#f0714f", sun: "#ffb27a", power: 2.0, fill: 0.95, fog: "#8a4a68", from: [-12, 14, 16] as Vec },
  red: { top: "#1c0713", low: "#b3202c", sun: "#ff8a70", power: 2.1, fill: 0.8, fog: "#6a1524", from: [-8, 16, 14] as Vec },
  room: { top: "#2a1a24", low: "#5a3a34", sun: "#ffd9a0", power: 2.2, fill: 0.9, fog: "#5a3a34", from: [3, 9, 8] as Vec },
};

/** Places: the street runs along z with the school at the far end; the door and kitchen are far to each side. */
export const DOOR = 200, KITCHEN = -200;

export class World {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 600);
  doorway = new THREE.Group();
  sandwich = new THREE.Group();
  private sun = new THREE.DirectionalLight("#fff", 3);
  private fill = new THREE.HemisphereLight("#dff1ff", "#8a7a66", 1);
  private ember = new THREE.PointLight("#ff3b20", 0, 40, 1.4);
  private inside = glow("#ff4a24");
  private sky: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private puffs: THREE.Mesh[] = [];
  private actors: THREE.Object3D[] = [];
  private clouds = new THREE.Group();

  constructor() {
    const { scene, sun } = this;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
      vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "varying vec3 p; uniform vec3 top; uniform vec3 low; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(0., .5, normalize(p).y)), 1.);\n#include <colorspace_fragment>\n}",
    }));
    scene.add(this.sky, sun, sun.target, this.fill, this.ember, this.clouds);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
    this.town();
    this.hill();
    this.kitchen();
    for (let i = 0; i < 14; i++) {
      const puff = add(scene, ball(1), new THREE.MeshStandardMaterial({ color: "#cdbfae", transparent: true, roughness: 1 }), [0, 0, 0]);
      puff.castShadow = false;
      this.puffs.push(puff);
    }
    add(this.sandwich, block(0.6, 0.12, 0.5, 0.05), paint("#e8b56d"), [0, 0.12, 0]);
    add(this.sandwich, block(0.64, 0.07, 0.54, 0.03), paint("#63c04f"), [0, 0.03, 0]);
    add(this.sandwich, block(0.6, 0.07, 0.5, 0.03), paint("#ff6b57"), [0, -0.03, 0]);
    add(this.sandwich, block(0.6, 0.12, 0.5, 0.05), paint("#e8b56d"), [0, -0.12, 0]);
    this.cast(this.sandwich);
  }

  cast<T extends THREE.Object3D>(...actors: T[]) {
    this.actors.push(...actors);
    this.scene.add(...actors);
  }

  /** Clear the stage. Every shot starts here, so a frame looks the same whichever frame came before it. */
  reset(sky: keyof typeof skies, x = 0, z = 0) {
    const s = skies[sky];
    for (const actor of this.actors) actor.visible = false;
    for (const puff of this.puffs) puff.visible = false;
    this.sky.material.uniforms.top.value.set(s.top);
    this.sky.material.uniforms.low.value.set(s.low);
    this.sky.position.set(x, -20, z);
    this.sun.color.set(s.sun);
    this.sun.intensity = s.power;
    this.sun.position.set(x + s.from[0], s.from[1], z + s.from[2]);
    this.sun.target.position.set(x, 0, z);
    this.fill.intensity = s.fill;
    this.scene.fog = new THREE.Fog(s.fog, 45, 170);
    this.clouds.visible = sky === "day";
    this.open(0);
  }

  /** Swing the black door: 0 shut, 1 wide open. */
  open(amount: number, rattle = 0) {
    this.doorway.rotation.y = -amount * 1.9 + rattle;
    this.inside.color.set("#ff4a24").multiplyScalar(Math.min(1, amount * 3));
    this.ember.position.set(DOOR, 4, 1.5);
    this.ember.intensity = amount * 260;
  }

  puff(t: number, x: number, z: number, size = 1) {
    this.puffs.forEach((puff, i) => {
      const a = (i / this.puffs.length) * Math.PI * 2, far = (0.6 + t * 4) * size * (0.7 + (i % 3) * 0.25);
      puff.visible = t < 1.2;
      puff.position.set(x + Math.cos(a) * far, 0.4 + t * 1.2 * size + (i % 4) * 0.3 * size, z + Math.sin(a) * far * 0.6);
      puff.scale.setScalar(size * (0.35 + t * 0.8));
      (puff.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 0.85 - t * 0.75);
    });
  }

  look(from: Vec, to: Vec, fov = 50, shake = 0, t = 0) {
    this.camera.position.set(from[0] + Math.sin(t * 61) * shake, from[1] + Math.sin(t * 47 + 1) * shake, from[2]);
    this.camera.fov = fov;
    this.camera.lookAt(...to);
    this.camera.updateProjectionMatrix();
  }

  private town() {
    const { scene } = this;
    const ground = add(scene, new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ map: speckles("#6cc04a", ["#62b542", "#78cc55", "#59a83c"], [50, 50]), roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
    ground.castShadow = false;
    add(scene, new THREE.BoxGeometry(9, 0.1, 90), new THREE.MeshStandardMaterial({ map: speckles("#8f8577", ["#b9ad9b", "#aca08e", "#c4b8a6", "#a69a88"], [3, 30], true), roughness: 0.95 }), [0, 0.02, 0]);
    for (const x of [-5.3, 5.3]) add(scene, new THREE.BoxGeometry(1.6, 0.28, 90), paint("#d9d0c0"), [x, 0.08, 0]);
    const walls = ["#f2b84b", "#5fb3c9", "#e8806a", "#9cc76b", "#b48ad0", "#f0d9a8"], roofs = ["#8a3b2e", "#3c5a80", "#5c4436"];
    for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
      const home = house(walls[(i * 2 + (side > 0 ? 3 : 0)) % walls.length], roofs[(i + (side > 0 ? 1 : 0)) % 3]);
      home.position.set(side * 10.2, 0, -26 + i * 8.6);
      home.rotation.y = (-side * Math.PI) / 2;
      scene.add(home);
      const green = tree(0.75 + (i % 3) * 0.12);
      green.position.set(side * 6.9, 0, -21.7 + i * 8.6);
      scene.add(green);
    }
    const hall = school();
    hall.position.set(0, 0, -44);
    scene.add(hall);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, tall = 26 + ((i * 7) % 5) * 7;
      const hill = add(scene, new THREE.ConeGeometry(24, tall, 5), paint("#6f8fb0", { flatShading: true }), [Math.sin(a) * 125, tall / 2 - 3, Math.cos(a) * 125], [0, i, 0]);
      hill.castShadow = false;
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      for (let k = 0; k < 4; k++) add(this.clouds, ball(4 + (k % 2) * 2), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), [Math.sin(a) * 110 + k * 5, 46 + (i % 3) * 9 + (k % 2) * 1.5, Math.cos(a) * 110]).castShadow = false;
    }
  }

  private hill() {
    const set = new THREE.Group(), stone = new THREE.MeshStandardMaterial({ map: speckles("#3b3444", ["#5b5268", "#665c74", "#4f475c"], [1, 3], true), roughness: 1 });
    set.position.x = DOOR;
    add(set, new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ map: speckles("#4b6b45", ["#42613d", "#55784e", "#39553a"], [36, 36]), roughness: 1 }), [0, 0.01, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
    add(set, new THREE.IcosahedronGeometry(26, 3), paint("#4d6b4a", { flatShading: true }), [0, -8, -26.5]);
    for (const side of [-1, 1]) add(set, block(1.7, 9.5, 2, 0.15), stone, [side * 3.85, 4.7, 0]);
    add(set, block(10.4, 1.9, 2.3, 0.15), stone, [0, 10, 0]);
    add(set, new THREE.BoxGeometry(6, 9.1, 0.1), this.inside, [0, 4.5, -0.9]).castShadow = false;
    this.doorway.position.set(-3, 0, 0.1);
    const wood = paint("#17131d", { roughness: 0.45 }), iron = paint("#7d7488", { metalness: 0.8, roughness: 0.35 });
    for (let i = 0; i < 5; i++) add(this.doorway, block(1.17, 9, 0.5, 0.06), wood, [0.6 + i * 1.2, 4.55, 0]);
    for (const y of [1.5, 4.6, 7.7]) {
      add(this.doorway, block(5.8, 0.55, 0.66, 0.06), iron, [3, y, 0]);
      for (let i = 0; i < 6; i++) add(this.doorway, ball(0.13), iron, [0.5 + i, y, 0.36]);
    }
    add(this.doorway, new THREE.TorusGeometry(0.55, 0.12, 10, 28), iron, [5, 3.4, 0.45]);
    set.add(this.doorway);
    for (const [x, z, size] of [[-9, 2, 1], [9.5, 1, 1.15], [-12, 9, 0.9], [12, 10, 1], [-7.4, -2, 1.3]]) {
      const bare = new THREE.Group();
      add(bare, new THREE.CylinderGeometry(0.14, 0.32, 4.6, 7), paint("#2c2230"), [0, 2.3, 0]);
      for (let i = 0; i < 5; i++) add(bare, new THREE.CylinderGeometry(0.04, 0.11, 2.1, 5), paint("#2c2230"), [Math.sin(i * 2.3) * 0.7, 3.1 + i * 0.35, Math.cos(i * 2.3) * 0.6], [Math.cos(i * 2.3) * 0.8, 0, -Math.sin(i * 2.3) * 0.9]);
      bare.position.set(x, 0, z);
      bare.scale.setScalar(size);
      set.add(bare);
    }
    this.scene.add(set);
  }

  private kitchen() {
    const set = new THREE.Group();
    set.position.x = KITCHEN;
    add(set, new THREE.BoxGeometry(14, 0.2, 14), new THREE.MeshStandardMaterial({ map: speckles("#8a5a38", ["#a06b43", "#b0784d", "#96633d"], [3, 3], true) }), [0, 0, 0]);
    add(set, new THREE.BoxGeometry(14, 9, 0.3), paint("#e9c98f"), [0, 4.5, -4.5]);
    add(set, new THREE.BoxGeometry(14, 1.4, 0.4), paint("#7a9c7e"), [0, 0.7, -4.4]);
    for (const x of [-6, 6]) add(set, new THREE.BoxGeometry(0.3, 9, 14), paint("#dcb87c"), [x, 4.5, 0]);
    add(set, block(3.1, 2.8, 0.2, 0.05), paint("#fff4e0"), [0, 4.7, -4.3]);
    add(set, block(2.7, 2.4, 0.24, 0.02), glow("#1d1a4a"), [0, 4.7, -4.3]);
    add(set, ball(0.36), glow("#fff6d0"), [0.7, 5.3, -4.15]).scale.z = 0.2;
    add(set, block(0.1, 2.4, 0.3, 0.01), paint("#fff4e0"), [0, 4.7, -4.28]);
    for (const x of [-1.75, 1.75]) add(set, block(0.6, 3, 0.3, 0.12), paint("#d7443e"), [x, 4.7, -4.15]);
    add(set, block(4.6, 0.22, 2.2, 0.08), paint("#9a5f38"), [0, 1.5, 0]);
    for (const x of [-2, 2]) for (const z of [-0.85, 0.85]) add(set, block(0.22, 1.4, 0.22, 0.04), paint("#7a4a2b"), [x, 0.75, z]);
    for (const x of [-1.5, 0, 1.5]) {
      add(set, new THREE.CylinderGeometry(0.5, 0.38, 0.09, 28), paint("#fdfdfd", { roughness: 0.25 }), [x, 1.66, 0.2]);
      add(set, ball(0.27), paint(x ? "#e58a3c" : "#f0c04a"), [x, 1.76, 0.2]).scale.y = 0.55;
    }
    this.scene.add(set);
  }
}
