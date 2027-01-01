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
  const texture = picture(tiles ? 1024 : 512, (c) => {
    c.scale(tiles ? 4 : 2, tiles ? 4 : 2);
    c.fillStyle = base;
    c.fillRect(0, 0, 256, 256);
    if (tiles) {
      for (let y = 0; y < 8; y++)
        for (let x = -1; x < 8; x++) {
          const left = x * 32 + (y % 2) * 16 + 1.5, top = y * 32 + 1.5, edge = () => { c.beginPath(); c.roundRect(left, top, 29, 29, 8); };
          c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.roundRect(left + 0.6, top + 1.4, 29.6, 29.6, 8); c.fill();
          c.fillStyle = tones[Math.floor(random() * tones.length)]; edge(); c.fill();
          const round = c.createLinearGradient(left, top, left + 6, top + 29);
          round.addColorStop(0, "rgba(255,255,255,0.28)"); round.addColorStop(0.35, "rgba(255,255,255,0)"); round.addColorStop(0.65, "rgba(0,0,0,0)"); round.addColorStop(1, "rgba(30,20,40,0.34)");
          c.fillStyle = round; edge(); c.fill();
          c.save(); edge(); c.clip();
          for (let i = 0; i < 26; i++) { c.fillStyle = random() < 0.6 ? "rgba(0,0,0,0.09)" : "rgba(255,255,255,0.13)"; c.beginPath(); c.arc(left + random() * 29, top + random() * 29, 0.3 + random() * 1.7, 0, 7); c.fill(); }
          c.restore();
        }
      return;
    }
    for (let i = 0; i < 5200; i++) {
      c.fillStyle = tones[Math.floor(random() * tones.length)];
      c.fillRect(random() * 256, random() * 256, 0.8 + random() * 2, 1 + random() * 4);
    }
  }, repeat);
  // Graphics Bot swaps this drawing for a real surface of the same colour.
  const mean = tones.reduce((sum, tone) => sum.add(new THREE.Color(tone)), new THREE.Color(0)).multiplyScalar(1 / tones.length);
  texture.userData = { base: `#${mean.getHexString()}`, tiles };
  return texture;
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
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(x + (x < 128 ? 11 : 1), 97, mood === "scared" ? 4 : 6, 0, Math.PI * 2);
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
  /** Only figures made with bend have these. Elbows fold with minus x, knees with plus x. */
  elbows: THREE.Group[] = [];
  knees: THREE.Group[] = [];
  face?: THREE.MeshBasicMaterial;

  at(x: number, z: number, turn = 0, y = 0) {
    this.visible = true;
    this.position.set(x, y, z);
    this.rotation.set(0, turn, 0);
    this.scale.setScalar(this.userData.size ?? 1);
    this.head.rotation.set(0, 0, 0);
    for (const limb of [...this.arms, ...this.legs, ...this.elbows, ...this.knees]) limb.rotation.set(0, 0, 0);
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
    this.knees.forEach((knee, i) => (knee.rotation.x = 0.15 + Math.max(0, Math.cos(t * speed + (i % 2) * Math.PI)) * reach * 1.5));
    this.elbows.forEach((elbow) => (elbow.rotation.x = -1.5 * Math.min(1, reach)));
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
export type Look = { skin: string; shirt: string; pants: string; hair?: string; style?: Hair; outfit?: Outfit; trim?: string; size?: number; glasses?: boolean; beard?: boolean; letter?: string; dress?: boolean; backpack?: string; bend?: boolean };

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

const plastic = (color: string, finish = "none") => paint(color, { roughness: finish === "none" ? 0.42 : 0.7, userData: { finish } });

/** A block figure: square torso, one-piece arms and legs, a barrel head and moulded hair. */
export function person(look: Look) {
  const actor = new Actor();
  actor.userData.size = look.size ?? 1;
  const skin = plastic(look.skin), shirt = plastic(look.shirt, "cloth"), pants = plastic(look.pants, "cloth"), hair = plastic(look.hair ?? "#3a2418", "hair");
  add(actor, block(1.06, 1.04, 0.54, 0.035), shirt, [0, 1.46, 0]);
  for (const side of [1, -1]) {
    const cloth = new THREE.MeshStandardMaterial({ map: clothes(look, side < 0), roughness: 0.7, userData: { finish: "cloth" } });
    add(actor, new THREE.PlaneGeometry(1.02, 1), cloth, [0, 1.46, side * 0.273], [0, side < 0 ? Math.PI : 0, 0]).castShadow = false;
  }
  if (look.dress || look.outfit === "robe") add(actor, new THREE.CylinderGeometry(0.56, 0.8, look.outfit === "robe" ? 0.95 : 0.6, 4, 1), shirt, [0, look.outfit === "robe" ? 0.55 : 0.75, 0], [0, Math.PI / 4, 0]).scale.set(1, 1, 0.7);
  for (const side of [-1, 1]) {
    if (look.bend) {
      const arm = limb(actor, actor.arms, [side * 0.79, 1.86, 0], block(0.5, 0.6, 0.52, 0.06), shirt, 0.16), elbow = new THREE.Group();
      elbow.position.y = -0.42;
      add(elbow, block(0.48, 0.3, 0.5, 0.06), shirt, [0, -0.08, 0]);
      add(elbow, block(0.46, 0.38, 0.48, 0.1), skin, [0, -0.35, 0]);
      arm.add(elbow);
      actor.elbows.push(elbow);
      const leg = limb(actor, actor.legs, [side * 0.268, 0.95, 0], block(0.52, 0.56, 0.53, 0.06), pants, 0.22), knee = new THREE.Group();
      knee.position.y = -0.46;
      add(knee, block(0.5, 0.4, 0.51, 0.06), pants, [0, -0.08, 0]);
      add(knee, block(0.535, 0.24, 0.66, 0.06), plastic("#f4f1ea"), [0, -0.36, 0.06]);
      add(knee, block(0.515, 0.1, 0.53, 0.03), plastic(look.trim ?? "#2a2030"), [0, -0.25, 0.01]);
      leg.add(knee);
      actor.knees.push(knee);
      continue;
    }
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

const foliage = (color: string) => paint(color, { roughness: 0.9, userData: { finish: "leaves" } });
/** A ball pushed in and out, so bushes and treetops are not perfect spheres. */
function bumpy(r: number, turn = 0) {
  const shape = new THREE.IcosahedronGeometry(r, 3), at = shape.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) {
    v.fromBufferAttribute(at, i);
    const q = 7 / r;
    v.multiplyScalar(1 + 0.1 * Math.sin(v.x * q + turn) * Math.sin(v.y * q + turn * 2) + 0.07 * Math.sin(v.z * q * 1.6 + turn) * Math.cos(v.y * q * 1.4));
    at.setXYZ(i, v.x, v.y, v.z);
  }
  // Point the light outward from the middle: the shape has split corners, so its own normals would show every facet.
  for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i).normalize(); shape.attributes.normal.setXYZ(i, v.x, v.y, v.z); }
  return shape;
}

/** Many copies of one thing in a single draw: [x, y, z, size, turn]. */
function scatter(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: Material, spots: number[][]) {
  const many = new THREE.InstancedMesh(geometry, material, spots.length), one = new THREE.Object3D();
  spots.forEach(([x, y, z, size = 1, turn = 0], i) => {
    one.position.set(x, y, z); one.scale.setScalar(size); one.rotation.y = turn; one.updateMatrix();
    many.setMatrixAt(i, one.matrix);
  });
  many.castShadow = many.receiveShadow = true;
  parent.add(many);
  return many;
}

/** Grass, flowers and stones over a piece of ground, left out wherever `bare` says so. */
export function meadow(parent: THREE.Object3D, [left, right, back, front]: number[], bare: (x: number, z: number) => boolean = () => false, many = 1400) {
  const grass = [...Array(many).keys()].map((i) => [left + ((i * 0.618034) % 1) * (right - left), back + ((i * 0.754878) % 1) * (front - back), i]).filter(([x, z]) => !bare(x, z));
  const plain = (color: string) => paint(color, { userData: { finish: "none" } });
  ["#4f9f3a", "#7ccb52"].forEach((color, c) => scatter(parent, new THREE.ConeGeometry(0.07, 0.36, 4), plain(color), grass.filter(([, , i]) => i % 2 === c).map(([x, z, i]) => [x, 0.14, z, 0.7 + (i % 5) * 0.16, i])).castShadow = false);
  ["#ff5d73", "#ffd23f", "#c98bff", "#ffffff"].forEach((color, c) => {
    const spots = grass.filter(([, , i]) => i % 28 === c * 7).map(([x, z, i]) => [x + 0.12, 0.3, z, 0.8 + (i % 3) * 0.2, i]);
    scatter(parent, bumpy(0.1, 1), paint(color), spots);
    scatter(parent, new THREE.CylinderGeometry(0.018, 0.018, 0.3, 5), plain("#3a8a30"), spots.map(([x, , z]) => [x, 0.15, z]));
  });
  scatter(parent, bumpy(0.2, 1), paint("#9a9a94"), grass.filter(([, , i]) => i % 45 === 3).map(([x, z, i]) => [x, 0.05, z, 0.5 + (i % 4) * 0.35, i]));
  scatter(parent, bumpy(0.55, 1), foliage("#3f8f3c"), grass.filter(([, , i]) => i % 110 === 5).map(([x, z, i]) => [x, 0.3, z, 0.7 + (i % 3) * 0.25, i]));
}

function car(color: string) {
  const group = new THREE.Group(), body = paint(color, { roughness: 0.3 }), black = paint("#22222a"), glass = paint("#9fd8f0", { roughness: 0.15 });
  add(group, block(1.9, 0.62, 4, 0.18), body, [0, 0.72, 0]);
  add(group, block(1.66, 0.66, 2, 0.16), body, [0, 1.3, -0.15]);
  add(group, block(1.5, 0.46, 2.06, 0.06), glass, [0, 1.3, -0.15]);
  add(group, block(1.72, 0.42, 1.5, 0.06), glass, [0, 1.3, -0.15]);
  for (const x of [-0.9, 0.9]) for (const z of [-1.2, 1.25]) {
    add(group, new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20), black, [x, 0.42, z], [0, 0, Math.PI / 2]);
    add(group, new THREE.CylinderGeometry(0.2, 0.2, 0.33, 14), paint("#d8d8de"), [x, 0.42, z], [0, 0, Math.PI / 2]);
  }
  for (const x of [-0.62, 0.62]) { add(group, block(0.36, 0.24, 0.1, 0.05), glow("#fff3c4"), [x, 0.8, 2]); add(group, block(0.36, 0.2, 0.1, 0.05), paint("#c8202c"), [x, 0.8, -2]); }
  for (const z of [-2, 2]) add(group, block(1.86, 0.18, 0.16, 0.05), paint("#c9c9d2"), [0, 0.5, z]);
  return group;
}

function lamp() {
  const group = new THREE.Group(), iron = paint("#2b2f3a");
  add(group, new THREE.CylinderGeometry(0.16, 0.22, 0.4, 10), iron, [0, 0.4, 0]);
  add(group, new THREE.CylinderGeometry(0.06, 0.08, 3.5, 10), iron, [0, 2, 0]);
  add(group, new THREE.CylinderGeometry(0.2, 0.13, 0.5, 6), glow("#ffe9a8"), [0, 4, 0]);
  add(group, new THREE.ConeGeometry(0.32, 0.3, 6), iron, [0, 4.38, 0]);
  add(group, block(0.7, 0.05, 0.05, 0.01), iron, [0, 3.45, 0]);
  return group;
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
  // Trim that makes it look lived in: stone base, corner posts, shutters, flower boxes, a porch and a lamp.
  const white = paint(trim), wood = paint(roof), stone = paint("#a39c92", { userData: { finish: "stone" } });
  add(home, block(5.16, 0.7, 5.16, 0.04), stone, [0, 0.35, 0]);
  for (const x of [-2.5, 2.5]) for (const z of [-2.5, 2.5]) add(home, block(0.24, 4.5, 0.24, 0.03), white, [x, 2.35, z]);
  add(home, block(5.3, 0.16, 0.2, 0.03), white, [0, 4.5, 2.56]);
  for (const x of [-1.6, 1.6]) {
    for (const y of [1.6, 3.5]) for (const side of [-1, 1]) add(home, block(0.3, 1.2, 0.1, 0.03), wood, [x + side * 0.76, y, 2.54]);
    add(home, block(1.2, 0.24, 0.34, 0.04), wood, [x, 0.95, 2.72]);
    add(home, new THREE.IcosahedronGeometry(0.2, 1), foliage("#3f8f3c"), [x - 0.3, 1.13, 2.74]).scale.x = 1.6;
    add(home, new THREE.IcosahedronGeometry(0.2, 1), foliage("#3f8f3c"), [x + 0.3, 1.13, 2.74]).scale.x = 1.6;
    for (let i = 0; i < 5; i++) add(home, ball(0.085), paint(i % 2 ? "#ffd23f" : "#ff5d73"), [x - 0.48 + i * 0.24, 1.26 + (i % 2) * 0.06, 2.8]);
  }
  for (const side of [-1, 1]) add(home, block(0.16, 2.4, 0.24, 0.03), white, [side * 0.68, 1.2, 2.56]);
  add(home, block(1.9, 0.16, 1, 0.04), wood, [0, 2.52, 2.9], [0.22, 0, 0]);
  add(home, block(1.8, 0.16, 0.9, 0.04), stone, [0, 0.08, 2.95]);
  for (const y of [0.65, 1.5]) for (const side of [-1, 1]) add(home, block(0.38, 0.62, 0.06, 0.03), paint("#6b4130"), [side * 0.27, y, 2.6]);
  add(home, block(0.18, 0.28, 0.18, 0.04), glow("#ffe9a8"), [0.95, 1.95, 2.66]);
  add(home, block(0.9, 0.16, 0.9, 0.04), stone, [1.5, 7.15, -1]);
  return home;
}

export function tree(size = 1) {
  const group = new THREE.Group();
  add(group, new THREE.CylinderGeometry(0.2, 0.3, 1.8, 8), paint("#7a4a2b"), [0, 0.9, 0]);
  const greens = ["#4fae4a", "#419a44", "#62bb4c"].map(foliage);
  [[0, 2.7, 0, 1.15], [0.7, 2.3, 0.3, 0.75], [-0.7, 2.35, -0.2, 0.8], [0, 3.5, 0, 0.75], [0.55, 3.1, -0.4, 0.7], [-0.5, 3.05, 0.45, 0.66], [0.1, 2.25, 0.75, 0.6], [0.1, 2.2, -0.7, 0.62]]
    .forEach(([x, y, z, r], i) => add(group, bumpy(r, i), greens[i % 3], [x, y, z]));
  for (const [x, turn] of [[0.28, -0.7], [-0.28, 0.75]]) add(group, new THREE.CylinderGeometry(0.06, 0.1, 1.1, 6), paint("#7a4a2b"), [x, 1.75, 0.05], [0, 0, turn]);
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
  const cream = paint("#fff4e0"), glass = paint("#7fb9da", { roughness: 0.12, metalness: 0.3 });
  for (const x of [-7, -5.6, -4.2, -2.8, 2.8, 4.2, 5.6, 7]) for (const y of [1.35, 3.25, 5.15]) {
    add(group, block(0.98, 1.36, 0.14, 0.03), cream, [x, y, 2.5]);
    add(group, block(0.8, 1.16, 0.16, 0.02), glass, [x, y, 2.52]);
    add(group, block(0.06, 1.16, 0.2, 0.01), cream, [x, y, 2.52]);
    add(group, block(0.8, 0.06, 0.2, 0.01), cream, [x, y + 0.1, 2.52]);
    add(group, block(1.14, 0.12, 0.3, 0.03), cream, [x, y - 0.72, 2.56]);
  }
  for (const y of [2.3, 4.2]) add(group, block(16.14, 0.16, 5.14, 0.03), cream, [0, y, 0]);
  add(group, block(16.3, 0.6, 5.3, 0.05), paint("#a39c92", { userData: { finish: "stone" } }), [0, 0.3, 0]);
  for (const x of [-1, 1]) for (const y of [7.2]) {
    add(group, block(0.9, 1.5, 0.14, 0.03), cream, [x, y, 3.12]);
    add(group, block(0.72, 1.3, 0.16, 0.02), glass, [x, y, 3.14]);
  }
  for (const y of [6.3, 10.9]) add(group, block(4.3, 0.24, 4.7, 0.05), cream, [0, y, 0.9]);
  for (let i = 0; i < 12; i++) add(group, block(0.06, i % 3 ? 0.14 : 0.26, 0.06, 0.01), paint("#1b1420"), [Math.sin((i / 12) * Math.PI * 2) * 1.02, 8.9 + Math.cos((i / 12) * Math.PI * 2) * 1.02, 3.27], [0, 0, (-i / 12) * Math.PI * 2]);
  for (const side of [-1, 1]) add(group, new THREE.CylinderGeometry(0.16, 0.18, 3.2, 14), cream, [side * 1.35, 1.8, 4.1]);
  add(group, block(3.6, 0.36, 1.7, 0.05), cream, [0, 3.5, 3.8]);
  for (let i = 0; i < 3; i++) add(group, block(4.4 - i * 0.5, 0.18, 2.4 - i * 0.55, 0.03), paint("#c9c1b4", { userData: { finish: "stone" } }), [0, 0.09 + i * 0.17, 4.2 - i * 0.25]);
  return group;
}

const skies = {
  day: { top: "#1f8fe0", low: "#bfe9ff", sun: "#ffedc4", power: 3.4, fill: 1.1, fog: "#b5dcf2", from: [17, 21, 14] as Vec },
  dusk: { top: "#241448", low: "#f0714f", sun: "#ffb27a", power: 2.6, fill: 1.5, fog: "#8a4a68", from: [-12, 14, 16] as Vec },
  red: { top: "#1c0713", low: "#b3202c", sun: "#ff9a7c", power: 2.9, fill: 1.5, fog: "#6a1524", from: [-8, 16, 14] as Vec },
  room: { top: "#2a1a24", low: "#5a3a34", sun: "#ffd9a0", power: 2.2, fill: 0.9, fog: "#5a3a34", from: [3, 9, 8] as Vec },
};

/** Places: the street runs along z with the school at the far end; the door and kitchen are far to each side. */
export const DOOR = 200, KITCHEN = -200;

export class World {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 600);
  /** How far away the thing this shot is about stands. */
  focus = 10;
  doorway = new THREE.Group();
  sandwich = new THREE.Group();
  private sun = new THREE.DirectionalLight("#fff", 3);
  private fill = new THREE.HemisphereLight("#dff1ff", "#8a7a66", 1);
  private ember = new THREE.PointLight("#ff3b20", 0, 40, 1.4);
  private inside = glow("#ff4a24");
  sky: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private puffs: THREE.Mesh[] = [];
  private actors: THREE.Object3D[] = [];
  clouds = new THREE.Group();

  constructor() {
    const { scene, sun } = this;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, cloudy: { value: 1 } },
      vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      // Soft drifting clouds, and stars once the top of the sky is dark.
      fragmentShader: `varying vec3 p; uniform vec3 top, low; uniform float cloudy;
float dice(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float mist(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(dice(i), dice(i + vec2(1., 0.)), f.x), mix(dice(i + vec2(0., 1.)), dice(i + 1.), f.x), f.y); }
float puffs(vec2 q) { return mist(q) * .5 + mist(q * 2.1 + 3.) * .27 + mist(q * 4.3 + 7.) * .15 + mist(q * 8.9 + 1.) * .07 + mist(q * 18.3 + 5.) * .045 + mist(q * 37.) * .025 - .03; }
void main() {
  vec3 d = normalize(p);
  vec3 c = mix(low, top, smoothstep(0., .5, d.y));
  float high = smoothstep(.02, .16, d.y), dark = 1. - smoothstep(.02, .2, dot(top, vec3(.33)));
  vec2 q = d.xz / (d.y + .22) * 2.3;
  float thick = smoothstep(.5, .74, puffs(q)) * high * cloudy, lit = clamp((puffs(q) - puffs(q + vec2(.12, .16))) * 3.2 + .62, 0., 1.);
  vec2 cell = floor(d.xz / (d.y + .3) * 90.);
  c += dark * high * step(.9965, dice(cell)) * smoothstep(.3, .05, length(fract(d.xz / (d.y + .3) * 90.) - .5)) * (1. - thick) * (.35 + .65 * dice(cell + 4.));
  vec3 white = mix(mix(low, vec3(1.), .25) * .82, mix(low, vec3(1.), .86), lit);
  c = mix(c, mix(white, mix(top, low, .5) * (.7 + lit * .5), dark), thick * .92);
  gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}`,
    }));
    scene.add(this.sky, sun, sun.target, this.fill, this.ember, this.clouds);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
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
    this.fill.intensity = s.fill * 0.45; // The sky itself lights the rest.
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
    this.focus = Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]);
    this.camera.lookAt(...to);
    this.camera.updateProjectionMatrix();
  }

  private town() {
    const { scene } = this;
    const ground = add(scene, new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ map: speckles("#6cc04a", ["#62b542", "#78cc55", "#59a83c", "#6ab848"], [60, 60]), roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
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
    // A second row of homes behind the first, so the town goes on past the street.
    const plain = (wall: string, roof: string) => {
      const home = new THREE.Group(), cover = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-3.4, 0), new THREE.Vector2(3.4, 0), new THREE.Vector2(0, 3)]), { depth: 6.4, bevelEnabled: false });
      add(home, block(5.6, 6.6, 5.6, 0.05), paint(wall), [0, 3.3, 0]);
      add(home, cover, paint(roof), [0, 6.5, -3.2]);
      add(home, block(0.8, 2, 0.8, 0.05), paint("#9a5340"), [-1.6, 8.6, 0.8]);
      const frame = paint("#fff4e0"), pane = paint("#7fb9da", { roughness: 0.12, metalness: 0.3 });
      for (const x of [-1.5, 1.5]) for (const y of [3.2, 5.3]) { add(home, block(1.1, 1.3, 0.12, 0.03), frame, [x, y, 2.8]); add(home, block(0.9, 1.1, 0.16, 0.02), pane, [x, y, 2.8]); }
      return home;
    };
    for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
      const home = plain(walls[(i * 5 + (side > 0 ? 1 : 4)) % walls.length], roofs[(i * 2 + (side > 0 ? 1 : 0)) % 3]);
      home.position.set(side * (18 + (i % 2) * 1.6), 0, -30.5 + i * 8.6); home.rotation.y = (-side * Math.PI) / 2;
      scene.add(home);
      const green = tree(1.25 + (i % 3) * 0.2);
      green.position.set(side * (14.4 + (i % 2)), 0, -26 + i * 8.6);
      scene.add(green);
    }
    const hall = school();
    hall.position.set(0, 0, -44);
    scene.add(hall);
    this.street();
    // One jagged range all the way round, with snow on its high sides, and dark forest at its feet.
    const around = 420, up = 34, range = new THREE.PlaneGeometry(1, 1, around, up), at = range.attributes.position;
    const shades = new Float32Array(at.count * 3), tone = new THREE.Color(), snow = new THREE.Color("#f4f8ff"), wall = new THREE.Color("#66788f"), woods = new THREE.Color("#2c4f42");
    const ridge = (a: number, k: number, p: number) => 1 - Math.abs(Math.sin(a * k + p + Math.sin(a * k * 0.63 + p) * 1.3));
    const tall = (a: number, t: number) => {
      const peaks = 20 + 26 * ridge(a, 4, 0.6) ** 1.5 + 13 * ridge(a + t * 0.05, 11, 2);
      return peaks * t ** 1.25 + t * (1.15 - t) * (11 * ridge(a + t * 0.12, 23, 1 + t * 5) + 6 * ridge(a - t * 0.1, 47, t * 11)) - 3;
    };
    for (let k = 0; k < at.count; k++) {
      const t = Math.floor(k / (around + 1)) / up, a = ((k % (around + 1)) / around) * Math.PI * 2, far = 96 + t * 46 + 5 * ridge(a, 17, t * 6) * t;
      const y = tall(a, t);
      at.setXYZ(k, Math.sin(a) * far, y, Math.cos(a) * far);
      const steep = Math.abs(tall(a + 0.012, t) - tall(a - 0.012, t)) / 2.6, white = THREE.MathUtils.smoothstep(y - steep * 7 + 4 * ridge(a, 31, t * 9), 17, 23);
      tone.copy(woods).lerp(wall, THREE.MathUtils.smoothstep(y, 4, 12)).lerp(snow, white).toArray(shades, k * 3);
    }
    range.setAttribute("color", new THREE.BufferAttribute(shades, 3));
    range.computeVertexNormals();
    add(scene, range, paint("#ffffff", { vertexColors: true, fog: false, side: THREE.DoubleSide, flatShading: true, roughness: 1, userData: { finish: "rock", width: 26 } }), [0, 0, 0]).castShadow = false;
    const pines = Array.from({ length: 620 }, (_, i) => { const a = i * 2.399, far = 62 + ((i * 37) % 34); return [Math.sin(a) * far, 0, Math.cos(a) * far, 0.8 + ((i * 13) % 9) / 9, i]; });
    for (const [y, r, tall] of [[2, 2, 3.4], [3.8, 1.55, 3], [5.4, 1.05, 2.6]])
      scatter(scene, new THREE.ConeGeometry(r, tall, 9).translate(0, y, 0), foliage("#24533a"), pines).castShadow = false;
  }

  /** Everything people leave along a street. */
  private street() {
    const { scene } = this, sides = [-1, 1], rows = [0, 1, 2, 3, 4, 5].map((i) => -26 + i * 8.6);
    const white = paint("#fbf7ee"), bush = foliage("#3f8f3c"), wood = paint("#8a5a38"), iron = paint("#2b2f3a");
    scatter(scene, block(0.13, 0.78, 0.07, 0.03), white, rows.flatMap((z) => sides.flatMap((s) => [-1, 1].flatMap((d) => Array.from({ length: 11 }, (_, i) => [s * 6.35, 0.45, z + d * (1.25 + i * 0.29), 1, Math.PI / 2])))));
    for (const y of [0.32, 0.64]) scatter(scene, block(0.05, 0.08, 3, 0.02), white, rows.flatMap((z) => sides.flatMap((s) => [-1, 1].map((d) => [s * 6.4, y, z + d * 2.7]))));
    scatter(scene, bumpy(0.42, 1), bush, rows.flatMap((z) => sides.flatMap((s) => [-2.3, -1.6, 1.6, 2.3].map((d, i) => [s * 7.3, 0.34, z + d, 0.9 + (i % 2) * 0.25, d]))));
    const blooms = ["#ff5d73", "#ffd23f", "#c98bff", "#ffffff"];
    blooms.forEach((color, c) => scatter(scene, ball(0.08), paint(color), Array.from({ length: 70 }, (_, i) => [(i % 2 ? 1 : -1) * (6.5 + ((i * 7 + c * 3) % 10) * 0.09), 0.2 + (i % 3) * 0.04, -29 + ((i * 5.3 + c * 1.7) % 50)])));
    const tufts = new THREE.ConeGeometry(0.07, 0.34, 4);
    scatter(scene, tufts, paint("#4f9f3a", { userData: { finish: "none" } }), Array.from({ length: 700 }, (_, i) => [(i % 2 ? 1 : -1) * (6.15 + ((i * 0.618) % 1) * 9), 0.13, -32 + ((i * 1.37) % 60), 0.7 + (i % 5) * 0.15, i]));
    rows.forEach((z, i) => sides.forEach((s) => {
      const light = lamp();
      light.position.set(s * 5.75, 0, z + (s > 0 ? 2.2 : -2.2));
      scene.add(light);
      if ((i + (s > 0 ? 1 : 0)) % 2) {
        const bench = new THREE.Group();
        for (const [x, y] of [[-0.2, 0.62], [0, 0.62], [0.2, 0.62], [0.33, 0.86], [0.38, 1.08]]) add(bench, block(0.17, 0.07, 1.7, 0.02), wood, [x, y, 0]);
        for (const q of [-0.7, 0.7]) add(bench, block(0.6, 0.4, 0.08, 0.02), iron, [0.05, 0.4, q]);
        bench.position.set(s * 5.6, 0.1, z - s * 0.2); bench.rotation.y = s > 0 ? 0 : Math.PI;
        scene.add(bench);
      } else {
        const post = new THREE.Group();
        add(post, block(0.1, 0.9, 0.1, 0.02), wood, [0, 0.6, 0]);
        add(post, block(0.3, 0.3, 0.5, 0.12), paint(s > 0 ? "#3c6fb5" : "#c8443a"), [0, 1.15, 0]);
        add(post, new THREE.CylinderGeometry(0.28, 0.24, 0.85, 14), paint("#4a6b5a"), [0, 0.6, 1.1]);
        add(post, new THREE.CylinderGeometry(0.31, 0.31, 0.1, 14), iron, [0, 1.07, 1.1]);
        post.position.set(s * 5.95, 0, z + 1.3);
        scene.add(post);
      }
    }));
    // Flags over the street, parked cars and a fountain by the school.
    const colors = ["#ff5d73", "#ffd23f", "#4fb3e8", "#6fcf6a", "#c98bff"];
    [-9, -17.6, -26.2].forEach((z) => {
      const rope = (i: number) => [-5.7 + (i / 18) * 11.4, 5.1 - Math.sin((i / 18) * Math.PI) * 0.9] as const;
      for (let i = 0; i < 18; i++) {
        const [x, y] = rope(i), [nx, ny] = rope(i + 1);
        add(scene, new THREE.CylinderGeometry(0.02, 0.02, Math.hypot(nx - x, ny - y), 4), iron, [(x + nx) / 2, (y + ny) / 2, z], [0, 0, Math.atan2(ny - y, nx - x) + Math.PI / 2]);
        if (i % 2 === 0) add(scene, new THREE.ConeGeometry(0.3, 0.62, 3), paint(colors[(i / 2) % 5]), [(x + nx) / 2, (y + ny) / 2 - 0.33, z], [Math.PI, 0, 0]).scale.z = 0.1;
      }
    });
    for (const [x, z, color] of [[-3.45, -14, "#e5533d"], [3.45, -20.5, "#3f8fd0"], [-3.45, -24, "#f2b430"]] as const) {
      const one = car(color);
      one.position.set(x, 0.05, z); one.rotation.y = x > 0 ? Math.PI : 0;
      scene.add(one);
    }
    const stone = paint("#b9b2a6", { userData: { finish: "stone" } }), water = paint("#6fd0ee", { roughness: 0.1 });
    add(scene, new THREE.CylinderGeometry(2.3, 2.5, 0.8, 28), stone, [0, 0.4, -34]);
    add(scene, new THREE.CylinderGeometry(2.05, 2.05, 0.1, 28), water, [0, 0.79, -34]);
    add(scene, new THREE.CylinderGeometry(0.28, 0.4, 2, 14), stone, [0, 1.5, -34]);
    add(scene, new THREE.CylinderGeometry(1, 0.4, 0.4, 20), stone, [0, 2.5, -34]);
  }

  private hill() {
    const set = new THREE.Group(), stone = paint("#6a6078", { roughness: 1, userData: { finish: "stone" } });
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
    // A broken fence, old stones, lanterns, toadstools and a worn path up to the door.
    const old = paint("#5a4636"), rocky = paint("#7d7689", { userData: { finish: "stone" } }), cap = paint("#c8344a");
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
      add(set, block(0.2, 1.5, 0.16, 0.04), old, [side * 5.4, 0.7, 3 + i * 1.5], [0, 0, Math.sin(i * 7.3) * 0.16]);
      if (i % 4 !== 2) add(set, block(0.1, 0.16, 1.6, 0.03), old, [side * 5.4, 0.95, 3.75 + i * 1.5], [Math.sin(i * 3.1) * 0.12, 0, 0]);
    }
    scatter(set, bumpy(0.5, 2), rocky, Array.from({ length: 46 }, (_, i) => [(i % 2 ? 1 : -1) * (2.7 + ((i * 0.618) % 1) * 11), 0.06, -1 + ((i * 2.37) % 19), 0.35 + ((i * 7) % 9) / 8, i]));
    for (let i = 0; i < 8; i++) {
      const side = i % 2 ? 1 : -1;
      add(set, block(1, 1.5 + (i % 3) * 0.3, 0.26, 0.2), rocky, [side * (6.9 + (i % 3) * 1.5), 0.65, 2 + i * 1.7], [Math.sin(i) * 0.1, side * -0.2, Math.sin(i * 5) * 0.16]);
    }
    for (let i = 0; i < 11; i++) add(set, new THREE.CylinderGeometry(0.72, 0.78, 0.12, 9), rocky, [Math.sin(i * 1.7) * 0.5, 0.04, 2 + i * 1.35], [0, i, 0]).scale.x = 1.35;
    scatter(set, new THREE.ConeGeometry(0.08, 0.5, 4), paint("#5d7a4a", { userData: { finish: "none" } }), Array.from({ length: 420 }, (_, i) => [(i % 2 ? 1 : -1) * (1.5 + ((i * 0.618) % 1) * 13), 0.18, 0.5 + ((i * 1.37) % 19), 0.7 + (i % 5) * 0.2, i]));
    for (let i = 0; i < 9; i++) {
      const at: Vec = [(i % 2 ? 1 : -1) * (4.4 + (i % 3) * 0.35), 0.16, 2.4 + i * 1.3];
      add(set, new THREE.CylinderGeometry(0.06, 0.08, 0.32, 8), paint("#f0e6d8"), at);
      add(set, new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), cap, [at[0], 0.28, at[2]]);
    }
    for (const side of [-1, 1]) {
      add(set, block(0.14, 0.14, 1, 0.03), iron, [side * 3.85, 6.1, 1.4]);
      add(set, block(0.5, 0.7, 0.5, 0.08), glow("#ffb04a"), [side * 3.85, 5.55, 1.75]);
      for (const y of [5.15, 5.95]) add(set, block(0.62, 0.1, 0.62, 0.03), iron, [side * 3.85, y, 1.75]);
      const shine = new THREE.PointLight("#ffa048", 26, 13, 1.6);
      shine.position.set(side * 3.6, 5.4, 2.6);
      set.add(shine);
      for (let i = 0; i < 5; i++) add(set, block(0.34, 0.06, 0.06, 0.02), glow("#9a5cff"), [side * 3.85 + Math.sin(i * 9) * 0.25, 1.5 + i * 0.75, 1.01], [0, 0, i * 1.1]);
    }
    this.scene.add(set);
  }

  private kitchen() {
    const set = new THREE.Group();
    set.position.x = KITCHEN;
    add(set, new THREE.BoxGeometry(14, 0.2, 14), paint("#a06b43", { userData: { finish: "wood" } }), [0, 0, 0]);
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
    const cupboard = paint("#5f9ea0"), steel = paint("#dfe4ea", { roughness: 0.3 }), plank = paint("#8a5a38");
    for (const side of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        add(set, block(1.5, 1.7, 1, 0.05), cupboard, [side * (2.9 + i * 1.55), 0.95, -3.7]);
        add(set, block(0.62, 1.3, 0.06, 0.04), paint("#74b3b5"), [side * (2.9 + i * 1.55) - 0.35, 0.95, -3.17]);
        add(set, block(0.62, 1.3, 0.06, 0.04), paint("#74b3b5"), [side * (2.9 + i * 1.55) + 0.35, 0.95, -3.17]);
        for (const x of [-0.1, 0.1]) add(set, ball(0.05), paint("#ffd23f"), [side * (2.9 + i * 1.55) + x, 1.1, -3.12]);
      }
      add(set, block(3.2, 0.14, 1.15, 0.04), plank, [side * 3.68, 1.86, -3.68]);
      add(set, block(2.4, 0.12, 0.6, 0.03), plank, [side * 3.75, 4.3, -4.05]);
      for (let i = 0; i < 5; i++) add(set, new THREE.CylinderGeometry(0.15, 0.13, 0.36 + (i % 2) * 0.16, 14), paint(["#e8674f", "#ffd23f", "#6fcf6a", "#4fb3e8", "#fdfdfd"][i]), [side * 3.75 - 0.9 + i * 0.45, 4.58, -4.05]);
      add(set, block(0.9, 1.1, 0.08, 0.02), plank, [side * 4, 6, -4.3]);
      add(set, block(0.72, 0.92, 0.1, 0.02), paint(side > 0 ? "#8fd3f4" : "#f7b2c4"), [side * 4, 6, -4.29]);
    }
    add(set, new THREE.CylinderGeometry(0.36, 0.3, 0.42, 20), steel, [-3.1, 2.14, -3.6]);
    add(set, new THREE.CylinderGeometry(0.13, 0.1, 0.5, 12), paint("#c8443a"), [3, 2.18, -3.6]);
    add(set, bumpy(0.32, 3), foliage("#4fae4a"), [3, 2.6, -3.6]);
    add(set, new THREE.CylinderGeometry(3, 3, 0.05, 40), paint("#c8566a", { userData: { finish: "cloth" } }), [0, 0.13, 0.4]);
    add(set, new THREE.CylinderGeometry(2.5, 2.5, 0.06, 40), paint("#f4e3c4", { userData: { finish: "cloth" } }), [0, 0.135, 0.4]);
    add(set, new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), plank, [0, 7.3, 0]);
    add(set, new THREE.ConeGeometry(0.75, 0.55, 24, 1, true), paint("#e8674f", { side: THREE.DoubleSide }), [0, 6.3, 0]);
    add(set, ball(0.2), glow("#fff1c4"), [0, 6.1, 0]);
    this.scene.add(set);
  }
}
