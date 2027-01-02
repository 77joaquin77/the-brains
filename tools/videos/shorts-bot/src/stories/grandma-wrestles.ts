// "My grandma wrestles monsters": she is undefeated until Big Gary, who turns out to be hungry.
import * as THREE from "three";
import { Actor, World, add, ball, block, glow, house, meadow, paint, person, picture, tree, type Look, type Shot, type Vec } from "../world";

const ARENA = 1200, YARD = -1200, MAT = 1.3;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 0 before a, 1 after b, smooth between. */
const ease = (x: number, a: number, b: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const plain = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => paint(color, { roughness: 0.45, userData: { finish: "none" }, ...extra });
const cloth = (color: string) => paint(color, { userData: { finish: "cloth" } });

type Feel = { shut?: number; brow?: number; x?: number; y?: number; mouth?: number; smile?: number };
/** Big toy eyes with lids and brows, and a mouth that opens. One unit wide. */
class Mug extends THREE.Group {
  private pupils: THREE.Group[] = [];
  private lids: THREE.Mesh[] = [];
  private brows: THREE.Mesh[] = [];
  private gape = new THREE.Group();
  private line: THREE.Mesh;
  constructor(skin: string, brow: string, r = 0.3, apart = 0.34) {
    super();
    for (const side of [-1, 1]) {
      const eye = new THREE.Group(), pupil = new THREE.Group();
      add(eye, ball(r), plain("#ffffff", { roughness: 0.2 }), [0, 0, 0]).scale.z = 0.7;
      add(pupil, ball(r * 0.5), plain("#1a1420", { roughness: 0.15 }), [0, 0, 0]).scale.z = 0.35;
      add(pupil, ball(r * 0.17), glow("#ffffff"), [r * 0.16, r * 0.2, r * 0.18]);
      eye.add(pupil);
      const lid = add(eye, new THREE.SphereGeometry(r * 1.07, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), plain(skin), [0, 0, 0]);
      lid.scale.z = 0.74;
      eye.position.set(side * apart, 0.34, 0);
      this.add(eye);
      pupil.userData.r = r;
      this.pupils.push(pupil);
      this.lids.push(lid);
      this.brows.push(add(this, block(r * 1.7, r * 0.36, r * 0.45, r * 0.15), plain(brow), [side * apart, 0.34 + r * 1.35, r * 0.5]));
    }
    add(this.gape, ball(0.36), plain("#3a0f1c"), [0, 0, 0]).scale.z = 0.4;
    add(this.gape, ball(0.2), plain("#ff6b85"), [0, -0.17, 0.09]).scale.z = 0.35;
    for (const x of [-0.17, 0.17]) add(this.gape, new THREE.ConeGeometry(0.075, 0.19, 8), plain("#fffbe8"), [x, 0.22, 0.13], [Math.PI, 0, 0]);
    this.gape.position.set(0, -0.3, 0.02);
    this.line = add(this, new THREE.TorusGeometry(0.24, 0.045, 8, 20, Math.PI), plain("#3a0f1c"), [0, -0.3, 0.1]);
    this.add(this.gape);
  }
  /** shut 0-1, brow above 0 sad and below 0 cross, x and y where it looks, mouth 0-1, smile -1 to 1. */
  feel({ shut = 0, brow = 0, x = 0, y = 0, mouth = 0, smile = 1 }: Feel = {}) {
    this.pupils.forEach((pupil) => pupil.position.set(x * pupil.userData.r * 0.42, y * pupil.userData.r * 0.42, pupil.userData.r * 0.6));
    this.lids.forEach((lid) => (lid.rotation.x = -1.25 + shut * 2.7));
    this.brows.forEach((one, i) => (one.rotation.z = (i ? -1 : 1) * brow * 0.45));
    this.gape.visible = mouth > 0.08;
    this.gape.scale.set(0.75 + mouth * 0.35, Math.max(0.05, mouth), 1);
    this.line.visible = !this.gape.visible;
    this.line.rotation.z = smile > 0 ? Math.PI : 0;
    this.line.scale.y = Math.max(0.12, Math.abs(smile) * 0.6);
    return this;
  }
}

type Build = { skin: string; belly: string; brow: string; size: number; heads?: number; horns?: string; shorts?: string; slim?: number };
/** A monster on short bending legs with long bending arms. Its face is on its body, unless it has more than one head. */
class Brute extends Actor {
  mugs: Mug[] = [];
  necks: THREE.Group[] = [];
  belly: THREE.Mesh;
  constructor(build: Build) {
    super();
    this.userData.size = build.size;
    const skin = paint(build.skin, { userData: { finish: "grain" } }), nail = plain("#fff4d8"), slim = build.slim ?? 1;
    add(this, block(1.9 * slim, 2, 1.35 * slim, 0.55), skin, [0, 1.65, 0]);
    this.belly = add(this, ball(0.78 * slim), paint(build.belly, { userData: { finish: "grain" } }), [0, 1.2, 0.3 * slim]);
    this.belly.scale.z = 0.72;
    if (build.shorts) add(this, block(1.96 * slim, 0.62, 1.42 * slim, 0.25), cloth(build.shorts), [0, 0.82, 0]);
    for (const side of [-1, 1]) {
      const arm = new THREE.Group(), elbow = new THREE.Group(), leg = new THREE.Group(), knee = new THREE.Group();
      arm.position.set(side * 0.98 * slim, 2.1, 0.05);
      add(arm, block(0.46, 0.84, 0.46, 0.2), skin, [side * 0.06, -0.3, 0]);
      elbow.position.set(side * 0.06, -0.66, 0);
      add(elbow, block(0.44, 0.8, 0.44, 0.19), skin, [0, -0.28, 0]);
      add(elbow, ball(0.32), skin, [0, -0.68, 0.02]);
      for (const x of [-0.15, 0, 0.15]) add(elbow, new THREE.ConeGeometry(0.06, 0.2, 7), nail, [x, -0.92, 0.14], [Math.PI - 0.35, 0, 0]);
      arm.add(elbow); this.add(arm); this.arms.push(arm); this.elbows.push(elbow);
      leg.position.set(side * 0.48 * slim, 0.78, 0);
      add(leg, block(0.56, 0.5, 0.56, 0.2), skin, [0, -0.12, 0]);
      knee.position.y = -0.34;
      add(knee, block(0.52, 0.46, 0.52, 0.18), skin, [0, -0.16, 0]);
      add(knee, block(0.64, 0.24, 0.86, 0.11), skin, [0, -0.32, 0.14]);
      for (const x of [-0.18, 0, 0.18]) add(knee, new THREE.ConeGeometry(0.07, 0.18, 7), nail, [x, -0.36, 0.62], [Math.PI / 2, 0, 0]);
      leg.add(knee); this.add(leg); this.legs.push(leg); this.knees.push(knee);
    }
    const heads = build.heads ?? 1;
    for (let i = 0; i < heads; i++) {
      const neck = new THREE.Group(), mug = new Mug(build.skin, build.brow);
      if (heads > 1) {
        neck.position.set((i - (heads - 1) / 2) * 1.05, 2.45, 0);
        add(neck, new THREE.CylinderGeometry(0.24, 0.32, 0.6, 16), skin, [0, 0.2, 0]);
        add(neck, block(0.98, 1.12, 0.9, 0.36), i ? paint("#e8743a", { userData: { finish: "grain" } }) : skin, [0, 0.95, 0]);
        mug.position.set(0, 0.98, 0.44); mug.scale.setScalar(0.72);
      } else mug.position.set(0, 2.05, 0.66 * slim);
      neck.add(mug);
      if (build.horns) for (const side of [-1, 1]) add(neck, new THREE.ConeGeometry(0.17, 0.62, 12), plain(build.horns), heads > 1 ? [side * 0.34, 1.68, 0] : [side * 0.6, 2.85, 0], [0, 0, -side * 0.35]);
      this.add(neck); this.necks.push(neck); this.mugs.push(mug);
    }
  }
  place(x: number, z: number, turn = 0, y = MAT) {
    this.at(x, z, turn, y);
    this.belly.scale.set(1, 1, 0.72);
    this.necks.forEach((neck) => neck.rotation.set(0, 0, 0));
    return this.feel();
  }
  feel(feel?: Feel) { this.mugs.forEach((mug) => mug.feel(feel)); return this; }
  /** steps counts paces; whole numbers put a foot down. */
  walk(steps: number) {
    this.legs.forEach((leg, i) => { const a = (steps + i) * Math.PI; leg.rotation.x = Math.sin(a) * 0.6; this.knees[i].rotation.x = Math.max(0, Math.cos(a)) * 0.9; });
    this.arms.forEach((arm, i) => (arm.rotation.x = Math.sin((steps + i + 1) * Math.PI) * 0.5));
    this.elbows.forEach((elbow) => (elbow.rotation.x = -0.5));
    this.position.y += Math.abs(Math.sin(steps * Math.PI)) * 0.12 * this.scale.y;
    this.rotation.z = Math.cos(steps * Math.PI) * 0.07;
    return this;
  }
}

const words = (text: string, back: string, ink: string, size = 92) => picture(1024, (c) => {
  c.fillStyle = back; c.fillRect(0, 0, 1024, 1024);
  c.fillStyle = ink; c.font = `900 ${size * 1.6}px Inter, Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 512, 512);
});

const spot = new THREE.Object3D();
function swarm(count: number, geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  return mesh;
}
function fill(mesh: THREE.InstancedMesh, put: (i: number) => void) {
  mesh.visible = true;
  for (let i = 0; i < mesh.count; i++) { spot.rotation.set(0, 0, 0); spot.scale.setScalar(1); put(i); spot.updateMatrix(); mesh.setMatrixAt(i, spot.matrix); }
  mesh.instanceMatrix.needsUpdate = true;
}

function hall() {
  const set = new THREE.Group(), navy = plain("#2a2358", { roughness: 0.9 }), step = plain("#3b3278", { roughness: 0.9 }), white = plain("#fbf7ee"), gold = plain("#ffc83d", { roughness: 0.3 });
  add(set, new THREE.PlaneGeometry(80, 80), plain("#241d4a", { roughness: 0.6 }), [0, 0, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  for (const [x, z, turn] of [[0, -27, 0], [-27, 0, Math.PI / 2], [27, 0, -Math.PI / 2]]) add(set, new THREE.PlaneGeometry(56, 44), navy, [x, 20, z], [0, turn, 0]).castShadow = false;
  add(set, new THREE.PlaneGeometry(56, 56), plain("#15112e"), [0, 27, 0], [Math.PI / 2, 0, 0]).castShadow = false;
  // Stands on three sides, one step per row.
  for (let row = 0; row < 7; row++) {
    const y = 0.9 + row * 1.15, far = 11.5 + row * 1.9;
    add(set, block(50, 1.2, 1.9, 0.03), row % 2 ? navy : step, [0, y - 0.6, -far]);
    for (const side of [-1, 1]) add(set, block(1.9, 1.2, 46, 0.03), row % 2 ? navy : step, [side * far, y - 0.6, 0]);
  }
  // The ring.
  add(set, block(11, 1.2, 11, 0.06), plain("#d8433c"), [0, 0.62, 0]);
  add(set, block(11.2, 0.16, 11.2, 0.06), gold, [0, 1.1, 0]);
  add(set, block(10.8, 0.16, 10.8, 0.05), cloth("#e9eef7"), [0, MAT - 0.08, 0]);
  add(set, new THREE.CylinderGeometry(2.5, 2.5, 0.03, 48), cloth("#4f86e0"), [0, MAT, 0]);
  add(set, new THREE.CylinderGeometry(2.1, 2.1, 0.03, 48), cloth("#e9eef7"), [0, MAT + 0.006, 0]);
  const star = new THREE.Shape(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(Math.sin((i * Math.PI) / 5) * (i % 2 ? 0.75 : 1.8), Math.cos((i * Math.PI) / 5) * (i % 2 ? 0.75 : 1.8))));
  add(set, new THREE.ShapeGeometry(star), cloth("#ffc83d"), [0, MAT + 0.03, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  const corner = ["#4f86e0", "#d8433c", "#d8433c", "#4f86e0"];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z], i) => {
    add(set, new THREE.CylinderGeometry(0.14, 0.14, 2.9, 14), gold, [x * 5.1, MAT + 1.3, z * 5.1]);
    for (const y of [0.85, 1.6, 2.35]) add(set, block(0.6, 0.5, 0.6, 0.15), plain(corner[i]), [x * 4.95, MAT + y, z * 4.95], [0, Math.PI / 4, 0]);
  });
  const ropes = ["#ffffff", "#d8433c", "#4f86e0"];
  ropes.forEach((color, i) => {
    const y = MAT + 0.85 + i * 0.75;
    for (const side of [-1, 1]) add(set, new THREE.CylinderGeometry(0.055, 0.055, 9.8, 10), plain(color), [side * 4.95, y, 0], [Math.PI / 2, 0, 0]);
    add(set, new THREE.CylinderGeometry(0.055, 0.055, 9.8, 10), plain(color), [0, y, -4.95], [0, 0, Math.PI / 2]);
  });
  // The front ropes are only as high as the apron, so the camera sees in.
  const sign = words("SUNDAY SMASH", "#d8433c", "#ffffff", 74);
  sign.repeat.set(1, 0.24); sign.offset.set(0, 0.38);
  add(set, block(11.4, 3.1, 0.5, 0.1), gold, [0, 15.2, -12]);
  add(set, new THREE.PlaneGeometry(10.9, 2.6), new THREE.MeshBasicMaterial({ map: sign }), [0, 15.2, -11.7]);
  for (let i = 0; i < 15; i++) for (const y of [13.75, 16.65]) add(set, ball(0.11), glow("#fff3b8"), [-5.3 + i * 0.757, y, -11.65]);
  for (const x of [-4, 4]) add(set, new THREE.CylinderGeometry(0.05, 0.05, 10, 6), white, [x, 21.5, -12]);
  // Spotlights and their beams.
  const beam = new THREE.MeshBasicMaterial({ color: "#cfd8ff", transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const beams = new THREE.Group();
  for (const [x, tilt] of [[-9, 0.4], [-3.4, 0.14], [3.4, -0.14], [9, -0.4]]) {
    add(set, new THREE.CylinderGeometry(0.5, 0.75, 1, 18), plain("#17131d"), [x, 19.5, -8], [0, 0, tilt]);
    add(beams, new THREE.ConeGeometry(3, 18, 28, 1, true), beam, [x + Math.sin(tilt) * 9, 19.3 - Math.cos(tilt) * 9, -8], [0, 0, tilt]).castShadow = false;
    add(beams, ball(0.5), glow("#fffbe0"), [x, 19.1, -8]);
  }
  set.add(beams);
  // Bell on a stand beside the ring.
  const bell = new THREE.Group();
  add(bell, block(0.14, 2, 0.14, 0.03), plain("#5a3524"), [0, 1, 0]);
  add(bell, block(0.7, 0.14, 0.14, 0.03), plain("#5a3524"), [0.25, 2, 0]);
  const dome = add(bell, new THREE.SphereGeometry(0.46, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), plain("#ffc83d", { roughness: 0.2, side: THREE.DoubleSide }), [0.45, 1.45, 0]);
  set.position.x = ARENA;
  return { set, beams, bell, dome };
}

function yard() {
  const set = new THREE.Group(), white = plain("#fbf7ee"), wood = paint("#9a6b43", { userData: { finish: "wood" } });
  add(set, new THREE.PlaneGeometry(260, 260), paint("#62b548", { userData: { finish: "grass" } }), [0, 0, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  const home = house("#f0a9b8", "#7a4a8a");
  home.position.set(-5.2, 0, -11); home.rotation.y = 0.25;
  set.add(home);
  for (let i = 0; i < 30; i++) add(set, block(0.62, 1.9, 0.12, 0.05), white, [-14 + i * 0.97, 0.9, -14.5]);
  for (const y of [0.55, 1.35]) add(set, block(29, 0.16, 0.1, 0.03), white, [0, y, -14.58]);
  for (let i = 0; i < 22; i++) { const green = tree(1 + ((i * 3) % 5) * 0.2); green.position.set(-26 + i * 2.5, 0, -19 - ((i * 7) % 4) * 3); set.add(green); }
  for (const [x, z, r] of [[-30, -66, 26], [22, -76, 36], [60, -50, 22]]) add(set, new THREE.SphereGeometry(r, 28, 14), paint("#58a945", { userData: { finish: "grass" } }), [x, -r * 0.5, z]);
  // A washing line, and bulbs on strings.
  for (const x of [3.4, 9.4]) add(set, new THREE.CylinderGeometry(0.09, 0.09, 3.6, 10), wood, [x, 1.8, -9]);
  add(set, new THREE.CylinderGeometry(0.02, 0.02, 6, 5), white, [6.4, 3.4, -9], [0, 0, Math.PI / 2]);
  ["#d8433c", "#4f86e0", "#ffc83d", "#8c52ff"].forEach((color, i) => add(set, block(0.95, 1.2 + (i % 2) * 0.4, 0.06, 0.02), cloth(color), [4.2 + i * 1.4, 2.7 - (i % 2) * 0.2, -9]));
  const bulbs = new THREE.Group();
  for (let line = 0; line < 2; line++) for (let i = 0; i <= 16; i++) add(bulbs, ball(0.11), glow(["#ffe28a", "#ff9d8a", "#9be8ff"][i % 3]), [-6.4 + i * 0.8, 6.6 - Math.sin((i / 16) * Math.PI) * 1.1, -4.4 + line * 3.2]);
  for (const x of [-6.5, 6.5]) for (const z of [-4.4, -1.2]) add(bulbs, new THREE.CylinderGeometry(0.07, 0.09, 6.7, 8), wood, [x, 3.3, z]);
  set.add(bulbs);
  meadow(set, [-13, 13, -13, 9], (x, z) => Math.hypot(x + 5, z + 11) < 5 || (Math.abs(x) < 4.5 && Math.abs(z) < 3.5), 1300);
  set.position.x = YARD;
  return { set, bulbs };
}

/** A heap of noodles on a plate, with meatballs. */
function pasta(size: number) {
  const dish = new THREE.Group(), noodle = plain("#f6cf6a", { roughness: 0.35 }), sauce = plain("#d23a25", { roughness: 0.3 }), meat = paint("#7a3f22", { userData: { finish: "grain" } });
  add(dish, new THREE.CylinderGeometry(1, 0.7, 0.16, 32), plain("#ffffff", { roughness: 0.25 }), [0, 0.08, 0]);
  const heap = new THREE.Group();
  for (let i = 0; i < 26; i++) { const a = i * 2.399, up = i / 26; add(heap, new THREE.TorusGeometry(0.66 * (1 - up * 0.75), 0.07, 8, 22), noodle, [Math.cos(a) * 0.1, 0.2 + up * 0.62, Math.sin(a) * 0.1], [Math.PI / 2 + Math.sin(i * 1.7) * 0.28, Math.cos(i * 2.1) * 0.28, 0]); }
  add(heap, ball(0.36), sauce, [0, 0.86, 0]).scale.y = 0.42;
  for (let i = 0; i < 4; i++) add(heap, ball(0.17), meat, [Math.cos(i * 1.6) * 0.34, 0.88 - (i % 2) * 0.1, Math.sin(i * 1.6) * 0.34]);
  dish.add(heap);
  dish.scale.setScalar(size);
  return { dish, heap };
}

export default function grandmaWrestles(w: World): Shot[] {
  const arena = hall(), garden = yard();
  const one = (look: Look) => person({ bend: true, ...look });
  const gran = one({ skin: "#dca678", shirt: "#8c3fc0", pants: "#8c3fc0", hair: "#dcd6e4", style: "bun", trim: "#ffc83d", size: 0.84 });
  const glasses = new THREE.Group(), wire = plain("#ff5d8f", { roughness: 0.25 }), loose = new THREE.Group();
  for (const into of [glasses, loose]) {
    for (const x of [-0.19, 0.19]) add(into, new THREE.TorusGeometry(0.17, 0.032, 10, 26), wire, [x, 0, 0]);
    add(into, block(0.1, 0.045, 0.04, 0.01), wire, [0, 0.02, 0]);
  }
  for (const x of [-0.19, 0.19]) for (const turn of [0.5, -0.7]) add(loose, block(0.2, 0.014, 0.01, 0.004), plain("#ffffff"), [x, 0, 0.01], [0, 0, turn]);
  glasses.position.set(0, 0.49, 0.47);
  gran.head.add(glasses);
  const cape = new THREE.Group();
  add(cape, block(1.15, 1.7, 0.07, 0.03), cloth("#ffc83d"), [0, -0.8, 0]);
  add(cape, block(0.95, 1.5, 0.07, 0.03), cloth("#d8433c"), [0, -0.78, -0.02]);
  cape.position.set(0, 1.98, -0.3);
  gran.add(cape);
  const belt = new THREE.Group(), shine = plain("#ffc83d", { roughness: 0.2 });
  add(belt, block(1.12, 0.24, 0.6, 0.04), plain("#17131d"), [0, 1.02, 0]);
  add(belt, new THREE.CylinderGeometry(0.25, 0.25, 0.08, 24), shine, [0, 1.03, 0.32], [Math.PI / 2, 0, 0]);
  add(belt, ball(0.09), plain("#d8433c", { roughness: 0.2 }), [0, 1.03, 0.37]);
  gran.add(belt);
  const squint = picture(256, (c) => {
    c.strokeStyle = "#1b1420"; c.lineCap = "round"; c.lineWidth = 13;
    for (const [a, b] of [[46, 112], [144, 210]]) { c.beginPath(); c.moveTo(a, 104); c.quadraticCurveTo((a + b) / 2, 92, b, 104); c.stroke(); }
    c.beginPath(); c.arc(128, 208, 24, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
  });

  const kid = one({ skin: "#dca678", shirt: "#2fb6a8", pants: "#31406e", hair: "#3a1f14", style: "spiky", outfit: "hoodie", trim: "#ffffff", size: 0.68 });
  const ref = one({ skin: "#8a5a3a", shirt: "#ffffff", pants: "#22202c", hair: "#1b1210", outfit: "stripes", trim: "#17131d" });
  const gramps = one({ skin: "#f0c39a", shirt: "#4a8f6a", pants: "#6b5138", hair: "#eeeaf2", style: "cap", size: 0.84, beard: true });
  const fans = [["#e573a5", "#6b3a1c", "long"], ["#4a90d9", "#1b1210", "short"], ["#6fcf6a", "#d98a2b", "spiky"], ["#ff8a3c", "#2a1712", "bun"]].map(([shirt, hair, style], i) =>
    one({ skin: ["#f3cfa8", "#6f4427", "#d9a066"][i % 3], shirt, pants: "#3a3a54", hair, style: style as "bun", size: 0.92 }));

  const twin = new Brute({ skin: "#d9503f", belly: "#ffc9a0", brow: "#4a1a14", size: 1.15, heads: 2, horns: "#fff0c8" });
  const gary = new Brute({ skin: "#4a7fd6", belly: "#a9d2ff", brow: "#1d2f66", size: 2.5, horns: "#ffe9b0", shorts: "#ffb02e" });
  const fuzz = new Brute({ skin: "#ff9fb6", belly: "#ffd0dc", brow: "#a8405e", size: 1.35, slim: 0.62, shorts: "#ffffff" });
  // Its coat: shaggy locks over the whole body, in one piece that comes off.
  const coat = new THREE.Group(), lock = new THREE.ConeGeometry(0.17, 0.8, 5), tuft = plain("#a8642f", { roughness: 0.85 }), under = plain("#7a431c", { roughness: 0.9 });
  const locks = swarm(640, lock, tuft);
  fill(locks, (i) => {
    const up = i / 640, a = i * 2.399, wide = 0.28 + Math.sin(0.35 + up * 2.7) * 0.86, flare = 0.45 + up * 1.1 + (i % 7) * 0.05;
    spot.position.set(Math.cos(a) * wide, 0.5 + up * 2.6, Math.sin(a) * wide * 0.85 - 0.1);
    // Hang down and a little out, flaring more towards the top.
    spot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a) * flare, up > 0.9 ? 0.9 : -1, Math.sin(a) * flare).normalize());
    // Leave the face clear.
    if (Math.sin(a) > 0.35 && up > 0.44 && up < 0.84) spot.scale.setScalar(0);
  });
  add(coat, ball(1), under, [0, 1.75, -0.25]).scale.set(1.02, 1.3, 0.84);
  coat.add(locks);
  fuzz.add(coat);

  const slime = new THREE.Group(), goo = plain("#59d84a", { roughness: 0.12 }), ooze = new Mug("#43bb38", "#1f6a1a", 0.34, 0.38);
  add(slime, new THREE.SphereGeometry(1.5, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2), goo, [0, 0, 0]);
  for (let i = 0; i < 9; i++) add(slime, ball(0.55), goo, [Math.cos(i * 0.7) * 1.35, 0.06, Math.sin(i * 0.7) * 1.3]).scale.y = 0.45;
  for (const [x, y, z] of [[-0.7, 1.15, 0.4], [0.8, 0.9, 0.5], [0.2, 1.42, 0]]) add(slime, ball(0.15), plain("#a8f59a", { roughness: 0.1 }), [x, y, z]);
  ooze.position.set(0, 0.75, 1.34); ooze.rotation.x = -0.3;
  slime.add(ooze);

  const mop = new THREE.Group();
  add(mop, new THREE.CylinderGeometry(0.045, 0.045, 2.5, 10), paint("#b98a56"), [0, 0.25, 0]);
  for (let i = 0; i < 14; i++) add(mop, block(0.1, 0.62, 0.1, 0.04), cloth("#f4f1ea"), [Math.cos(i * 0.9) * 0.19, -1.2, Math.sin(i * 0.9) * 0.19], [Math.sin(i * 0.9) * -0.4, 0, Math.cos(i * 0.9) * 0.4]);
  const bucket = new THREE.Group();
  add(bucket, new THREE.CylinderGeometry(0.62, 0.48, 0.95, 28, 1, true), plain("#4f86e0", { side: THREE.DoubleSide }), [0, 0.48, 0]);
  add(bucket, new THREE.TorusGeometry(0.62, 0.05, 8, 28), plain("#ffffff"), [0, 0.95, 0], [Math.PI / 2, 0, 0]);
  const brim = new THREE.Group(), peek = new Mug("#43bb38", "#1f6a1a", 0.17, 0.2);
  add(brim, ball(0.56), goo, [0, 0, 0]).scale.y = 0.6; peek.position.set(0, 0.12, 0.44); brim.add(peek); brim.position.y = 0.95;
  bucket.add(brim);
  const snips = new THREE.Group(), blades = [-1, 1].map((side) => {
    const half = new THREE.Group();
    add(half, block(0.13, 1.1, 0.05, 0.02), plain("#dfe5ee", { roughness: 0.2 }), [0, 0.55, side * 0.03]);
    add(half, new THREE.TorusGeometry(0.19, 0.055, 8, 20), plain("#ff8a3c"), [side * 0.12, -0.28, 0]);
    snips.add(half); return half;
  });
  const sofa = new THREE.Group(), plush = cloth("#e0703a");
  add(sofa, block(3.3, 0.6, 1.3, 0.16), plush, [0, 0.5, 0]);
  add(sofa, block(3.3, 1.15, 0.42, 0.18), plush, [0, 1, -0.6]);
  for (const x of [-1.6, 1.6]) add(sofa, block(0.42, 0.95, 1.35, 0.18), plush, [x, 0.75, 0]);
  for (const x of [-1.4, 1.4]) for (const z of [-0.45, 0.45]) add(sofa, block(0.14, 0.24, 0.14, 0.03), paint("#5a3524"), [x, 0.1, z]);
  const snooze = ["Z", "z", "z"].map((text, i) => {
    const sleepy = picture(128, (c) => { c.font = "900 110px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 14; c.strokeStyle = "#2a2358"; c.strokeText(text, 64, 64); c.fillStyle = "#ffffff"; c.fillText(text, 64, 64); });
    return add(new THREE.Group(), new THREE.PlaneGeometry(0.7 - i * 0.12, 0.7 - i * 0.12), new THREE.MeshBasicMaterial({ map: sleepy, transparent: true }), [0, 0, 0]);
  });
  snooze.forEach((z) => (z.castShadow = false));

  const big = pasta(1.5), feast = [pasta(0.62), pasta(0.62), pasta(0.62), pasta(0.62)], noodles = [0, 1, 2].map((i) => plain("#f6cf6a", { roughness: 0.35 })).map((m) => add(new THREE.Group(), new THREE.CylinderGeometry(0.055, 0.055, 1, 8), m, [0, 0, 0]));
  const table = new THREE.Group(), check = picture(256, (c) => { for (let i = 0; i < 64; i++) { c.fillStyle = (i + (i >> 3)) % 2 ? "#ffffff" : "#e0483f"; c.fillRect((i % 8) * 32, (i >> 3) * 32, 32, 32); } }, [5, 2]);
  add(table, block(7.4, 0.14, 2.5, 0.05), new THREE.MeshStandardMaterial({ map: check, roughness: 0.8, userData: { finish: "cloth" } }), [0, 1.35, 0]);
  add(table, block(7.5, 0.5, 0.04, 0.02), cloth("#ffffff"), [0, 1.1, 1.26]);
  for (const x of [-3.3, 3.3]) for (const z of [-0.9, 0.9]) add(table, block(0.18, 1.3, 0.18, 0.04), paint("#7a4a2b"), [x, 0.65, z]);
  const prize = new THREE.Group(), fork = new THREE.Group();
  add(prize, ball(0.27), paint("#7a3f22", { userData: { finish: "grain" } }), [0, 0.27, 0]);
  add(prize, ball(0.2), plain("#d23a25", { roughness: 0.25 }), [0, 0.43, 0]).scale.y = 0.5;
  add(fork, block(0.07, 0.9, 0.05, 0.02), plain("#dfe5ee", { roughness: 0.2 }), [0, -0.45, 0]);
  add(fork, block(0.3, 0.07, 0.05, 0.02), plain("#dfe5ee", { roughness: 0.2 }), [0, 0.03, 0]);
  for (const x of [-0.11, 0, 0.11]) add(fork, block(0.045, 0.3, 0.04, 0.015), plain("#dfe5ee", { roughness: 0.2 }), [x, 0.18, 0]);
  const plate = new THREE.Group();
  add(plate, new THREE.CylinderGeometry(0.62, 0.42, 0.1, 28), plain("#ffffff", { roughness: 0.25 }), [0, 0.05, 0]);

  const confetti = swarm(150, new THREE.BoxGeometry(0.16, 0.02, 0.1), glow("#ffffff")), hairs = swarm(90, new THREE.ConeGeometry(0.12, 0.6, 5), tuft), tears = swarm(16, new THREE.SphereGeometry(0.2, 10, 8), plain("#8fdcff", { roughness: 0.1 }));
  const party = ["#ff5d73", "#ffd23f", "#4fb3e8", "#6fcf6a", "#c98bff"].map((color) => new THREE.Color(color));
  for (let i = 0; i < confetti.count; i++) confetti.setColorAt(i, party[i % 5]);
  // The crowd: three banks of block people in six shirt colours.
  const seats: [number, number, number, number][] = [];
  for (let row = 0; row < 6; row++) {
    const y = 0.9 + row * 1.15, far = 11.3 + row * 1.9;
    for (let i = 0; i < 24; i++) seats.push([-15 + i * 1.3 + (row % 2) * 0.5, y, -far, 0]);
    for (const side of [-1, 1]) for (let i = 0; i < 11; i++) seats.push([side * far, y, -9 + i * 1.5 + (row % 2) * 0.6, -side * Math.PI / 2]);
  }
  const shirts = ["#ff6b81", "#ffc83d", "#4fb3e8", "#6fcf6a", "#b98bff", "#ff9a4a"], tones = ["#f3cfa8", "#8a5a3a", "#d9a066", "#5f3a22"], tops = ["#2a1712", "#8a4a20", "#1b1210", "#d98a2b"];
  const pick = (k: number, of: number) => seats.filter((_, i) => (i * 7 + (i >> 2)) % of === k);
  const bodies = shirts.map((color, k) => ({ sit: pick(k, 6), mesh: swarm(pick(k, 6).length, block(0.85, 0.95, 0.5, 0.06), cloth(color)) }));
  const arms = shirts.map((color, k) => ({ sit: pick(k, 6), mesh: swarm(pick(k, 6).length * 2, block(0.24, 0.8, 0.26, 0.06), cloth(color)) }));
  const skulls = tones.map((color, k) => ({ sit: pick(k, 4), mesh: swarm(pick(k, 4).length, block(0.66, 0.62, 0.6, 0.2), plain(color)) }));
  const hats = tops.map((color, k) => ({ sit: pick(k, 4), mesh: swarm(pick(k, 4).length, block(0.72, 0.28, 0.68, 0.12), plain(color)) }));
  const eyesAll = swarm(seats.length * 2, new THREE.SphereGeometry(0.075, 8, 6), plain("#1a1420"));
  const everyone = [...bodies, ...arms, ...skulls, ...hats].map((part) => part.mesh);
  everyone.forEach((mesh) => (mesh.castShadow = false));

  w.cast<THREE.Object3D>(arena.set, arena.bell, garden.set, gran, kid, ref, gramps, twin, gary, fuzz, slime, mop, bucket, snips, sofa, loose, table, big.dish, prize, fork, plate, confetti, hairs, tears, eyesAll, ...everyone, ...fans, ...snooze, ...feast.map((one) => one.dish), ...noodles);

  const A = (x: number) => ARENA + x, Y = (x: number) => YARD + x;
  const colors = (top: string, low: string, sun: number) => { w.sky.material.uniforms.top.value.set(top); w.sky.material.uniforms.low.value.set(low); w["sun"].intensity = sun; };
  const fresh = () => {
    gran.at(0, 0); kid.at(0, 0); gran.visible = kid.visible = false;
    glasses.visible = belt.visible = cape.visible = true; cape.rotation.set(0.1, 0, 0);
    coat.visible = true; coat.scale.setScalar(1);
    w.clouds.visible = false;
  };
  /** Cheer: 0 sitting still, 1 jumping with arms up. */
  const people = (t: number, cheer: number, gone = false) => {
    if (gone) return;
    const bob = (s: [number, number, number, number]) => Math.max(0, Math.sin(t * 9 + s[0] * 1.9 + s[2])) * 0.38 * cheer;
    const put = (s: [number, number, number, number], up: number, side = 0, front = 0) => {
      spot.rotation.y = s[3];
      spot.position.set(A(s[0]) + Math.cos(s[3]) * side + Math.sin(s[3]) * front, s[1] + up + bob(s), s[2] - Math.sin(s[3]) * side + Math.cos(s[3]) * front);
    };
    bodies.forEach(({ sit, mesh }) => fill(mesh, (i) => put(sit[i], 0.5)));
    skulls.forEach(({ sit, mesh }) => fill(mesh, (i) => put(sit[i], 1.3)));
    hats.forEach(({ sit, mesh }) => fill(mesh, (i) => put(sit[i], 1.64, 0, -0.03)));
    arms.forEach(({ sit, mesh }) => fill(mesh, (i) => { const s = sit[i >> 1], side = i % 2 ? 1 : -1; put(s, mix(0.5, 1.25, cheer), side * 0.56); spot.rotation.z = -side * 0.3 * cheer; }));
    fill(eyesAll, (i) => put(seats[i >> 1], 1.34, i % 2 ? 0.15 : -0.15, 0.31));
  };
  const inRing = (t: number, cheer = 0, dark = 0) => {
    w.reset("dusk", ARENA); fresh();
    colors("#3a3170", "#8f83d6", mix(3.1, 0.5, dark));
    w["sun"].color.set("#fff4e0"); w["sun"].position.set(A(5), 26, 16);
    if (dark) colors("#141033", "#3a3470", 0.9);
    arena.set.visible = arena.bell.visible = true; arena.dome.visible = true; arena.beams.visible = !dark;
    arena.bell.position.set(A(4.2), MAT, 4.1); arena.bell.rotation.set(0, 0, 0);
    people(t, cheer, dark > 0.9);
  };
  const inYard = (evening = false) => {
    w.reset("day", YARD); fresh(); garden.set.visible = true; garden.bulbs.visible = evening;
    if (evening) { colors("#5a68c8", "#ffb98a", 2.6); w["sun"].color.set("#ffd9a8"); }
  };
  const see = (from: Vec, to: Vec, fov: number, shake = 0, t = 0, base = ARENA) => w.look([base + from[0], from[1], from[2]], [base + to[0], to[1], to[2]], fov, shake, t);
  const crouch = (one: Actor, bend: number, leg = 0.94) => {
    one.legs.forEach((hip) => (hip.rotation.x = -bend)); one.knees.forEach((knee) => (knee.rotation.x = bend * 2));
    one.position.y -= leg * (1 - Math.cos(bend)) * one.scale.y;
  };
  const sit = (one: Actor) => { one.legs.forEach((leg) => (leg.rotation.x = -1.45)); one.knees.forEach((knee) => (knee.rotation.x = 1.35)); return one; };
  /** Fists up, bouncing. */
  const guard = (one: Actor, t: number) => {
    one.arms.forEach((arm, i) => arm.rotation.set(-0.95 + Math.sin(t * 9 + i * 3) * 0.12, 0, (i ? -1 : 1) * 0.12)); one.elbows.forEach((elbow) => (elbow.rotation.x = -1.55));
    crouch(one, 0.28 + Math.sin(t * 9) * 0.1);
  };
  const claws = (one: Brute, t: number, high = 0.9) => {
    one.arms.forEach((arm, i) => arm.rotation.set(-high, 0, (i ? 1 : -1) * 0.75)); one.elbows.forEach((elbow, i) => elbow.rotation.set(-1 + Math.sin(t * 8 + i) * 0.15, 0, 0));
  };
  /** Put an item in a hand. */
  const held = (who: Actor, which: number, item: THREE.Object3D, turn: Vec = [0, 0, 0], drop = 0.45) => {
    who.updateMatrixWorld(true);
    item.visible = true;
    who.elbows[which].localToWorld(item.position.set(0, -drop, 0));
    item.rotation.set(...turn);
  };
  const shower = (t: number) => fill(confetti, (i) => {
    const fall = (t * (2.2 + (i % 5) * 0.4) + i * 0.73) % 11;
    spot.position.set(A(-6 + ((i * 0.618) % 1) * 12) + Math.sin(t * 2 + i) * 0.3, MAT + 10.5 - fall, -5 + ((i * 0.377) % 1) * 9);
    spot.rotation.set(t * 5 + i, i, t * 3 + i);
  });
  const blob = (x: number, z: number, size: number, wobble: number) => { slime.visible = true; slime.position.set(A(x), MAT, z); slime.rotation.set(0, 0, 0); slime.scale.set(size * (1 + wobble * 0.14), size * (1 - wobble * 0.18), size * (1 + wobble * 0.14)); };
  const between = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    mesh.visible = true; mesh.position.lerpVectors(a, b, 0.5); mesh.scale.set(1, Math.max(0.01, a.distanceTo(b)), 1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  };

  return [
    // My grandma wrestles monsters.
    (t, p) => {
      inRing(t, 1);
      twin.place(A(1.75), -0.4, -0.75); claws(twin, t, 1.3); crouch(twin, 0.25 + Math.sin(t * 7) * 0.08, 0.72);
      twin.mugs.forEach((mug, i) => mug.feel({ brow: -0.9, x: -0.6, y: -0.5, mouth: 0.6 + Math.sin(t * 11 + i * 2) * 0.35 }));
      twin.necks.forEach((neck, i) => (neck.rotation.z = Math.sin(t * 5 + i * 2) * 0.1));
      gran.at(A(-1.5), 1, 0.7, MAT).mood("angry"); guard(gran, t); cape.rotation.x = 0.35 + Math.sin(t * 7) * 0.1;
      see([-0.4 + p * 0.5, 2.9, 11.6 - p * 1.6], [0.1, 3.5, 0], 52, p > 0.66 && p < 0.8 ? 0.08 : 0, t);
    },
    // She is eighty-one.
    (t, p) => {
      inYard();
      const lift = ease(p, 0.38, 0.62), shake = Math.sin(t * 24) * 0.03 * lift * (1 - ease(p, 0.75, 0.85));
      gran.at(Y(0), 1, 0).mood(p > 0.7 ? "laugh" : "angry"); belt.visible = cape.visible = false;
      crouch(gran, 0.85 * (1 - lift));
      gran.arms.forEach((arm, i) => arm.rotation.set(mix(-1.1, -3, lift), 0, (i ? 1 : -1) * 0.1)); gran.elbows.forEach((elbow) => (elbow.rotation.x = -0.4 * (1 - lift)));
      sofa.visible = true; sofa.position.set(Y(shake), mix(0.35, 2.28, lift), mix(1.95, 1, lift)); sofa.rotation.set(0, 0, shake * 0.8);
      // Grandpa sleeps through it.
      gramps.at(Y(0.95), 1, 0); gramps.rotation.set(-Math.PI / 2, 0, Math.PI / 2, "XYZ"); gramps.rotation.set(0, 0, Math.PI / 2);
      gramps.position.set(sofa.position.x + 1.15, sofa.position.y + 1.2, sofa.position.z + 0.12);
      gramps.face!.map = squint;
      snooze.forEach((z, i) => { const up = (t * 0.55 + i / 3) % 1; z.visible = true; z.position.set(sofa.position.x - 1.4 - up * 0.8, sofa.position.y + 1.7 + up * 1.9, sofa.position.z + 0.5); z.rotation.z = Math.sin(t * 2 + i) * 0.25; z.scale.setScalar(0.5 + up * 0.7); });
      see([0.7 - p * 0.9, 2, 9.8], [0, 2.4, 0], 50, 0, t, YARD);
    },
    // And she has never lost.
    (t, p) => {
      inRing(t, 1); shower(t);
      const up = ease(p, 0.1, 0.35);
      gran.at(A(-0.5), 1, 0, MAT + Math.abs(Math.sin(t * 7)) * 0.16 * up).mood("laugh");
      gran.arms[1].rotation.z = 2.75 * up; gran.arms[0].rotation.z = -0.55; gran.elbows[0].rotation.z = 1.7;
      ref.at(A(1.05), 0.9, -0.2, MAT).mood("happy"); ref.arms[0].rotation.z = -2.2 * up; ref.elbows[0].rotation.z = -0.5 * up;
      cape.rotation.x = 0.3 + Math.sin(t * 6) * 0.12;
      see([-0.3, 2.4, 9 - p * 1.5], [0, 3.1, 0], 50);
    },
    // First came the slime.
    (t, p) => {
      inRing(t, 0.3);
      const hop = Math.abs(Math.sin(t * 4));
      blob(0.2, mix(-3.4, -0.9, ease(p, 0, 0.8)), 1.25, Math.cos(t * 8) * 0.8); slime.position.y += hop * 0.5;
      ooze.feel({ brow: -0.8, mouth: 0.55 + Math.sin(t * 9) * 0.3, y: -0.2 });
      ref.at(A(3.4), 1.6, -0.9, MAT).mood("scared"); ref.arms.forEach((arm) => (arm.rotation.x = -1.3)); ref.elbows.forEach((elbow) => (elbow.rotation.x = -1.7));
      see([0.6 - p, 2.3, 8.8], [0.3, 2.5, 0], 50, 0.02, t);
    },
    // She brought a mop.
    (t, p) => {
      inRing(t, p > 0.8 ? 1 : 0.3);
      const wipe = ease(p, 0.28, 0.78), sweep = Math.sin(t * 9) * (wipe > 0 && wipe < 1 ? 1 : 0);
      bucket.visible = true; bucket.position.set(A(1.75), MAT, 1.6); bucket.rotation.set(0, 0, 0);
      brim.visible = p > 0.3; brim.scale.setScalar(Math.max(0.05, wipe)); brim.position.y = 0.55 + wipe * 0.45 + (p > 0.8 ? Math.sin(t * 8) * 0.04 : 0);
      peek.feel({ brow: 0.9, mouth: 0, smile: -1, x: -0.8, y: 0.5 });
      if (wipe < 0.97) { blob(mix(0.9, 1.4, wipe), 0.2, 1.1 * (1 - wipe) + 0.02, Math.cos(t * 14) * 0.9); ooze.feel({ brow: 0.9, mouth: 0.7, x: -0.6 }); }
      gran.at(A(-1.15 + wipe * 0.7), 0.9, p > 0.82 ? 0.1 : 0.9, MAT).mood(p > 0.8 ? "laugh" : "angry");
      gran.arms.forEach((arm, i) => arm.rotation.set(-1 + sweep * 0.3, 0, (i ? -1 : 1) * 0.3)); gran.elbows.forEach((elbow) => (elbow.rotation.x = -0.6 - sweep * 0.2));
      crouch(gran, 0.3 + Math.abs(sweep) * 0.12);
      held(gran, 1, mop, p > 0.82 ? [0, 0, -0.1] : [-0.5 + sweep * 0.25, 0, 0.55 + sweep * 0.3]);
      if (p <= 0.82) mop.position.y -= 0.1;
      see([0.2, 2.6, 9.2 - p], [0.1, 2.3, 0.5], 50);
    },
    // Next, the one with two heads.
    (t, p) => {
      inRing(t, 0.3);
      const drop = ease(p, 0, 0.18);
      twin.place(A(0), -0.8, 0, MAT + (1 - drop) * 3); crouch(twin, 0.55 - ease(p, 0.15, 0.35) * 0.4, 0.72); claws(twin, t, 1.5);
      twin.mugs.forEach((mug, i) => mug.feel({ brow: -0.9, y: -0.2, mouth: p > 0.35 ? 0.7 + Math.sin(t * 13 + i) * 0.3 : 0, smile: -1 }));
      twin.necks.forEach((neck, i) => (neck.rotation.z = Math.sin(t * 6 + i * 2.5) * 0.14));
      see([0.5 - p * 0.8, 2, 9 - p * 1.3], [0, 3.6, 0], 50, p > 0.14 && p < 0.28 ? 0.16 : 0, t);
    },
    // She made them argue.
    (t, p) => {
      inRing(t, p > 0.84 ? 1 : 0.2);
      const bonk = ease(p, 0.58, 0.64) * (1 - ease(p, 0.7, 0.78) * 0.5), fall = ease(p, 0.72, 0.86);
      twin.place(A(0.9), -1, -0.1); twin.rotation.x = -fall * 1.45; twin.position.y += fall * 0.55;
      const turn = p < 0.58 ? Math.sin(t * 10) : 0;
      twin.necks[0].rotation.set(0, 0.95 * (1 - fall), -bonk * 0.42 + Math.max(0, turn) * -0.1);
      twin.necks[1].rotation.set(0, -0.95 * (1 - fall), bonk * 0.42 + Math.max(0, -turn) * 0.1);
      twin.mugs.forEach((mug, i) => mug.feel(p > 0.64 ? { shut: 0.65, brow: 0.6, smile: -1 } : { brow: -1, mouth: Math.max(0.1, (i ? turn : -turn) * 0.95), x: i ? -0.4 : 0.4 }));
      twin.arms.forEach((arm, i) => arm.rotation.set(-1.1 - (p < 0.6 ? Math.max(0, i ? turn : -turn) * 0.5 : -1), 0, (i ? 1 : -1) * 0.3)); twin.elbows.forEach((elbow) => (elbow.rotation.x = -0.9));
      // Grandma whispers, then just waits.
      gran.at(A(-1.75), 1.2, p < 0.3 ? 0.9 : 0.35, MAT).mood(p > 0.3 ? "laugh" : "happy");
      if (p < 0.3) { gran.arms[1].rotation.set(-2, 0, -0.2); gran.elbows[1].rotation.x = -1.3; }
      else { gran.arms.forEach((arm, i) => arm.rotation.set(-0.7, 0, (i ? -1 : 1) * 0.35)); gran.elbows.forEach((elbow, i) => elbow.rotation.set(-1.3, 0, (i ? -1 : 1) * 0.7)); }
      see([0, 2.5, 10.2], [0, 3.2, 0], 50, p > 0.84 && p < 0.92 ? 0.14 : p > 0.62 && p < 0.67 ? 0.1 : 0, t);
    },
    // And the hairy one?
    (t, p) => {
      inRing(t, 0.3);
      fuzz.place(A(0), -0.6 + p * 0.8, 0).walk(t * 2.2); claws(fuzz, t, 1.9);
      fuzz.feel({ brow: -0.9, mouth: 0.75 + Math.sin(t * 12) * 0.25 });
      coat.scale.setScalar(1.06 + Math.sin(t * 9) * 0.02); fuzz.mugs[0].position.z = 0.78;
      see([-0.5 + p, 2, 8.8 - p * 0.8], [0, 3, 0], 50, 0.03, t);
    },
    // Haircut.
    (t, p) => {
      inRing(t, p > 0.72 ? 1 : 0.2);
      const cut = p > 0.66, busy = p > 0.14 && !cut;
      fuzz.place(A(0.7), -0.2, 0);
      fuzz.mugs[0].position.z = cut ? 0.41 : 0.78; coat.visible = !cut; coat.scale.setScalar(1.06 - ease(p, 0.14, 0.64) * 0.12);
      fuzz.feel(cut ? { brow: 1, x: Math.sin(t * 5) * 0.7, y: -0.7, smile: -1 } : { brow: 0.8, mouth: 0.4, x: Math.sin(t * 15) * 0.8 });
      if (cut) { fuzz.arms.forEach((arm, i) => arm.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.5)); fuzz.elbows.forEach((elbow, i) => elbow.rotation.set(-0.9, 0, (i ? -1 : 1) * 0.9)); fuzz.scale.setScalar(0.95); fuzz.position.x += Math.sin(t * 30) * 0.025; }
      else fuzz.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 1.3));
      // She runs rings around it.
      const a = t * 7.5;
      if (busy) gran.at(A(0.7 + Math.cos(a) * 2), -0.2 + Math.sin(a) * 1.9, -a, MAT).mood("angry").run(t, 20, 1);
      else gran.at(A(-1.5), 1, cut ? 0.25 : 0.8, MAT).mood(cut ? "laugh" : "happy");
      gran.arms[1].rotation.set(-1.9, 0, 0.1); gran.elbows[1].rotation.x = -0.5;
      const snip = busy || p <= 0.14 ? Math.abs(Math.sin(t * 16)) * 0.45 : 0.12; blades.forEach((half, i) => (half.rotation.z = (i ? -1 : 1) * snip));
      held(gran, 1, snips, [0.2, 0, 0], 0.5); snips.position.y += 0.3;
      if (p > 0.14) fill(hairs, (i) => {
        const born = 0.14 + (i / 90) * 0.52, age = (p - born) * 4.4;
        if (age < 0) { spot.scale.setScalar(0); return; }
        const b = i * 2.399, far = 0.9 + Math.min(1, age) * (1 + (i % 4) * 0.4);
        spot.position.set(A(0.7) + Math.cos(b) * far, Math.max(MAT + 0.08, MAT + 2.2 + age * 2 - age * age * 4), -0.2 + Math.sin(b) * far);
        spot.rotation.set(Math.PI / 2 + Math.sin(i) * 0.3, age < 1.2 ? age * 5 : i, i);
      });
      if (p > 0.64) w.puff((p - 0.64) * 3.2, A(0.7), 0.6, 0.8);
      see([0, 2.5, 9.6 - p], [0.1, 2.9, 0], 50);
    },
    // Then one Sunday, the lights went out.
    (t, p) => {
      const out = p > 0.5 && !(p > 0.56 && p < 0.6);
      inRing(t, out ? 0 : 1, out ? 0.8 : 0);
      gran.at(A(-0.6), 1, 0, MAT).mood(p > 0.5 ? "scared" : "laugh");
      if (p < 0.5) gran.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * (2.5 + Math.sin(t * 9) * 0.2)));
      gran.head.rotation.set(p > 0.5 ? -0.25 : 0, p > 0.6 ? Math.sin(t * 3) * 0.5 : 0, 0);
      kid.at(A(3.1), 6.6, -2.7).mood(p > 0.5 ? "scared" : "laugh"); kid.visible = true;
      see([0.4, 2.6, 10.4 - p], [0, 3.9, 0], 54);
    },
    // Everybody ran.
    (t, p) => {
      inRing(t, 0, 1);
      const all = [fans[0], ref, fans[1], fans[2], fans[3]];
      all.forEach((one, i) => {
        const go = p * 1.5 - i * 0.14, side = i % 2 ? 1 : -1;
        one.at(A(side * -7 + side * go * 15), 7.3 + (i % 3) * 0.7, side * Math.PI / 2).mood("scared").run(t, 18, 1);
        one.arms.forEach((arm, k) => (arm.rotation.x = -2.8 + Math.sin(t * 20 + k * 2) * 0.3));
      });
      gran.at(A(0), 0.6, 0, MAT).mood("calm"); gran.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.6)); gran.elbows.forEach((elbow, i) => (elbow.rotation.z = (i ? -1 : 1) * 1.8));
      gran.head.rotation.y = Math.sin(t * 2.4) * 0.5;
      see([0, 2.6, 13.4], [0, 3.1, 0], 52, 0.03, t);
    },
    // It was Big Gary.
    (t, p) => {
      inRing(t, 0, 1);
      const come = ease(p, 0, 0.6);
      gary.place(A(0.3), mix(-9.5, -2.6, come), 0, mix(0.2, MAT, ease(p, 0.3, 0.5)));
      if (come < 1) gary.walk(p * 6.4); else claws(gary, t, 0.5);
      gary.feel({ brow: -0.8, y: -0.7, shut: 0.15, mouth: p > 0.65 ? 0.35 : 0, smile: -1 });
      gran.at(A(-0.4), 2, Math.PI - 0.1, MAT).mood("calm"); gran.head.rotation.x = -0.5 * come; gran.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.35));
      const stomp = Math.abs(Math.sin(p * 6.4 * Math.PI)) < 0.25 && come < 1 ? 0.18 : 0;
      see([-0.9 + p * 0.5, 2.1, 11.4], [0.1, 5.1, -1], 62, stomp, t);
    },
    // Gary ate the bell.
    (t, p) => {
      inRing(t, 0, 0.6);
      const take = ease(p, 0.05, 0.24), up = ease(p, 0.26, 0.44), eaten = p > 0.5;
      gary.place(A(0), -1.4, 0.12);
      gary.arms[1].rotation.set(mix(0, -1.1, take) - up * 1.25, 0, mix(0.6, -0.15, up)); gary.elbows[1].rotation.set(-0.3 - up * 1.5, 0, 0);
      gary.feel({ mouth: eaten ? Math.abs(Math.sin(t * 13)) * 0.5 : up, y: eaten ? 0.3 : -0.4, x: eaten ? 0 : 0.5 * (1 - up), brow: eaten ? 0.3 : -0.3, shut: eaten ? 0.35 : 0 });
      arena.bell.visible = !eaten;
      if (p > 0.2 && !eaten) { held(gary, 1, arena.bell, [0, 0, 0.3], 0.75); arena.bell.position.y -= 1; arena.bell.position.z += 0.5; }
      const gulp = eaten ? 1 + Math.max(0, Math.sin((p - 0.62) * 22)) * 0.1 * (p > 0.62 && p < 0.78 ? 1 : 0) : 1; gary.belly.scale.set(gulp, gulp, 0.72 * gulp);
      see([0.6, 3, 11.8 - p], [0.1, 5, -0.5], 58, p > 0.49 && p < 0.55 ? 0.12 : 0, t);
    },
    // Grandma jumped!
    (t, p) => {
      inRing(t, 0, 0.6);
      const fly = clamp((p - 0.28) / 0.72);
      gary.place(A(1.3), -2.9, -0.15).feel({ y: 0.2 + fly * 0.4, x: -0.5, mouth: 0.35, brow: 0.5 * fly });
      if (p < 0.28) { gran.at(A(-2.3 + p * 1.4), 3.4 - p * 2.5, 2.7, MAT).mood("angry").run(t, 20, 1); }
      else {
        gran.at(A(-1.9 + fly * 1.7), 2.7 - fly * 2.6, 2.55, MAT + 0.3 + Math.sin(fly * 1.75) * 4.1).mood("angry");
        gran.rotation.set(0, 0.55 + fly * 0.3, 0.1); // Turned to the camera enough to see her face.
        gran.arms.forEach((arm, i) => arm.rotation.set(-2.7, 0, (i ? 1 : -1) * 0.25)); gran.legs[0].rotation.x = -1.3; gran.knees[0].rotation.x = 1.6; gran.legs[1].rotation.x = 0.6; gran.knees[1].rotation.x = 0.7;
        cape.rotation.x = 1.1 + Math.sin(t * 16) * 0.16;
      }
      see([-1.6 + p * 0.9, 2.3, 11.2 - fly], [-0.1, 4.4, -1], 60, 0.03, t);
    },
    // He caught her with one finger.
    (t, p) => {
      inRing(t, 0, 0.6);
      gary.place(A(1.5), -2.6, -0.1); gary.arms[0].rotation.set(-1.85, 0, 0.1); gary.elbows[0].rotation.x = -0.25;
      gary.feel({ x: -0.6, y: 0.15, shut: 0.3, smile: -0.2, brow: -0.1 });
      const swing = Math.sin(t * 4) * 0.14;
      held(gary, 0, gran, [0, 0, 0], 0.95); gran.mood("angry"); gran.visible = true;
      gran.position.y -= 1.75; gran.position.z += 0.25; gran.rotation.set(0, 0.15, swing);
      gran.arms.forEach((arm, i) => (arm.rotation.x = -1.4 + Math.sin(t * 19 + i * 3) * 0.9)); gran.elbows.forEach((elbow) => (elbow.rotation.x = -0.5)); gran.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 17 + i * 3) * 0.8)); gran.knees.forEach((knee) => (knee.rotation.x = 0.7));
      cape.rotation.x = 0.1;
      see([-0.4, 4, 11.6 - p], [-0.1, 4.9, -0.5], 62);
    },
    // Her glasses fell off.
    (t, p) => {
      inRing(t, 0, 0.6);
      const fall = clamp((p - 0.1) / 0.34), step = ease(p, 0.62, 0.7);
      glasses.visible = false; loose.visible = true;
      const bounce = p > 0.44 ? Math.abs(Math.sin((p - 0.44) * 17)) * Math.max(0, 0.62 - p) * 2 : 0;
      loose.position.set(A(0), MAT + 0.08 + (1 - fall * fall) * 3.4 + bounce, 2.3); loose.scale.set(2, step > 0.9 ? 1.6 : 2, 2); loose.rotation.set(-0.5 - (1 - fall) * 6, 0, 0.12 + step * 0.1);
      // A big blue foot comes down right next to them. Too close.
      gary.place(A(1.8 - 1.2), mix(0.2, 0.75, step), 0); gary.legs[0].rotation.x = -(1 - step) * 1; gary.knees[0].rotation.x = (1 - step) * 0.6;
      see([0.25, 4.6, 6.6 - p * 0.4], [0.05, 1.35, 1.9], 36, p > 0.69 && p < 0.77 ? 0.14 : 0, t);
    },
    // She can't see without them.
    (t, p) => {
      inRing(t, 0, 0.5); glasses.visible = false;
      // She has the corner post in a headlock.
      const hit = Math.max(0, Math.sin(t * 9));
      ref.at(A(2.2), 1.8, -0.5, MAT).mood(p > 0.4 ? "scared" : "calm"); ref.rotation.z = Math.sin(t * 18) * 0.06 * (p > 0.3 ? 1 : 0);
      gran.at(A(0.95), 1.9, 1.1, MAT); gran.face!.map = squint;
      gran.arms[0].rotation.set(-1.6, 0, 0.3); gran.elbows[0].rotation.x = -0.9 * (1 - hit); gran.arms[1].rotation.set(-1.5 - hit * 0.2, 0, -0.35); gran.elbows[1].rotation.x = -1.3;
      crouch(gran, 0.2 + hit * 0.15); gran.head.rotation.y = -0.6;
      ref.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * (1.3 + Math.sin(t * 15) * 0.3)));
      gary.place(A(-2.1), -2.9, 0.35).feel({ x: 0.9, y: -0.6, smile: -0.1, brow: 0.5, shut: clamp(1 - Math.abs(p - 0.62) * 22) });
      gary.arms[1].rotation.set(-0.4, 0, 0.9); gary.elbows[1].rotation.set(-2, 0, -0.9);
      see([0.3, 2.8, 11], [0.1, 4.3, 0], 56);
    },
    // So I climbed in.
    (t, p) => {
      inRing(t, 0, 0.5);
      const over = ease(p, 0.1, 0.5), run = p > 0.5 ? (p - 0.5) * 2 : 0;
      kid.at(A(-2 + run * 1.6), 5.6 - over * 1.3, mix(Math.PI * 0.8, 0.5, over), mix(0.3, MAT, over) + Math.sin(over * Math.PI) * 0.7).mood("scared"); kid.visible = true;
      if (run) kid.run(t, 12, 0.45); else { kid.arms.forEach((arm) => (arm.rotation.x = -2.4 + over * 1.6)); kid.legs[0].rotation.x = -1.4 * Math.sin(over * Math.PI); kid.knees[0].rotation.x = 1.6 * Math.sin(over * Math.PI); }
      glasses.visible = false; gran.at(A(2.6), 1, -0.3, MAT); gran.face!.map = squint; gran.arms.forEach((arm, i) => (arm.rotation.x = -1.5 + Math.sin(t * 3 + i) * 0.2));
      gary.place(A(0.3), -3, -0.1).feel({ x: -0.5, y: -0.9, brow: -0.3, smile: -0.5 });
      see([-0.6, 2.5, 12.2], [0, 4, 0], 56);
    },
    // My legs were shaking.
    (t, p) => {
      inRing(t, 0, 0.5);
      const lean = ease(p, 0.25, 0.8);
      kid.at(A(0), 2.9, 0, MAT).mood("scared"); kid.visible = true;
      kid.legs.forEach((leg, i) => { leg.rotation.z = Math.sin(t * 32 + i * 3) * 0.11; kid.knees[i].rotation.z = -leg.rotation.z * 1.6; });
      kid.arms.forEach((arm) => (arm.rotation.x = -1)); kid.elbows.forEach((elbow, i) => elbow.rotation.set(-1.9, 0, (i ? -1 : 1) * 0.4)); kid.head.rotation.x = -0.12;
      gary.place(A(0), -2.3 + lean * 0.3, 0); gary.rotation.x = lean * 0.3; gary.feel({ y: -1, brow: -0.4, smile: -0.6 });
      gary.arms.forEach((arm, i) => arm.rotation.set(-0.2, 0, (i ? 1 : -1) * 0.5));
      see([0.2, 2.2, 10.2 - p], [0, 3.6, 1], 54);
    },
    // Then Gary's tummy growled.
    (t, p) => {
      inRing(t, 0, 0.4);
      const rumble = ease(p, 0.38, 0.46) * (1 - ease(p, 0.84, 0.95)), jig = Math.sin(t * 27) * rumble;
      gary.place(A(0), -1.6, 0); gary.belly.scale.set(1 + jig * 0.09, 1 - jig * 0.09, 0.72 + jig * 0.06); gary.position.x += jig * 0.03;
      gary.feel({ y: p > 0.45 ? -1 : 0, brow: p > 0.45 ? 0.9 : -0.3, smile: -0.7 });
      const hug = ease(p, 0.72, 0.9); gary.arms.forEach((arm, i) => arm.rotation.set(-0.75 * hug, 0, (i ? 1 : -1) * mix(0.35, -0.1, hug))); gary.elbows.forEach((elbow, i) => elbow.rotation.set(-1 * hug, 0, (i ? -1 : 1) * 1 * hug));
      kid.at(A(-1.7), 2.6, 0.9 + Math.PI / 2, MAT).mood(p > 0.45 ? "calm" : "scared"); kid.visible = true;
      see([0.5, 2.8, 11 - p * 1.6], [0, 4.3, 0], 54, rumble * 0.05, t);
    },
    // Grandma stopped. "Did you eat?"
    (t, p) => {
      inRing(t, 0, 0.3);
      kid.at(A(-1.35), 1.7, 0.55, MAT).mood("calm"); kid.visible = true;
      gran.at(A(0.4), 1.9, mix(-0.9, 0.3, ease(p, 0.05, 0.22)), MAT).mood(p > 0.45 ? "happy" : "calm"); // The child has put her glasses back.
      gran.head.rotation.x = -0.22; gran.arms[0].rotation.z = -0.55; gran.elbows[0].rotation.z = 1.7;
      gran.arms[1].rotation.set(-1.7, 0, 0.1); gran.elbows[1].rotation.x = -0.35 - Math.max(0, Math.sin(t * 9)) * 0.35 * (p > 0.4 ? 1 : 0);
      gary.place(A(1.4), -3.2, -0.15).feel({ x: -0.3, y: -0.9, brow: 0.9, smile: -0.2 });
      see([-0.3, 2.3, 8.9 - p * 1.1], [0.1, 3, 0], 52);
    },
    // Gary started to cry.
    (t, p) => {
      inRing(t, 0, 0.3);
      const sob = Math.abs(Math.sin(t * 6));
      gary.place(A(0), -1.6, 0); crouch(gary, 0.35, 0.72); gary.rotation.z = Math.sin(t * 3) * 0.04; gary.position.y += sob * 0.08;
      gary.feel({ brow: 1, shut: 0.45, y: -0.6, mouth: 0.35 + sob * 0.45 });
      gary.arms.forEach((arm, i) => arm.rotation.set(-0.5, 0, (i ? 1 : -1) * 0.2)); gary.elbows.forEach((elbow) => (elbow.rotation.x = -1.3));
      if (p > 0.25) fill(tears, (i) => {
        const age = (t * 1.1 + i / 16) % 1, side = i % 2 ? 1 : -1;
        spot.position.set(A(side * (1.05 + age * 0.9)), 7.3 + Math.sin(age * 2.2) * 0.7 - age * age * 6, 0.45 + age * 1.3); spot.scale.set(1, 1.4, 1);
      });
      gran.at(A(-1.6), 2.3, 2.5, MAT); gran.arms[0].rotation.x = -2.1 + Math.sin(t * 7) * 0.2; // There, there.
      kid.at(A(1.9), 2.6, -2.5, MAT); kid.visible = true;
      see([0, 3, 11.6 - p], [0, 4.6, 0], 54);
    },
    // So she made spaghetti.
    (t, p) => {
      inYard();
      const slurp = ease(p, 0.42, 0.8);
      big.dish.visible = true; big.dish.scale.setScalar(2.1); big.dish.position.set(Y(0), 0, 2.2); big.heap.scale.setScalar(Math.max(0.04, 1 - slurp));
      sit(gary.place(Y(0.4), -1.4, 0, -1.1)); gary.feel({ y: p < 0.4 ? -1 : 0.2, brow: 0.5, mouth: p < 0.8 ? 0.5 + ease(p, 0.3, 0.42) * 0.3 : Math.abs(Math.sin(t * 12)) * 0.4, shut: slurp * 0.3 });
      gary.arms.forEach((arm, i) => arm.rotation.set(-0.9, 0, (i ? 1 : -1) * 0.25)); gary.elbows.forEach((elbow) => (elbow.rotation.x = -0.8));
      const gulp = ease(p, 0.8, 0.9); gary.belly.scale.set(1 + gulp * 0.25, 1 + gulp * 0.2, 0.72 + gulp * 0.3);
      if (p > 0.38 && p < 0.8) {
        gary.updateMatrixWorld(true);
        noodles.forEach((one, i) => { const from = new THREE.Vector3(Y((i - 1) * 0.5) + Math.sin(t * 21 + i * 2) * 0.16, 1, 2.2), to = gary.mugs[0].localToWorld(new THREE.Vector3((i - 1) * 0.13, -0.3, 0.16)); between(one, from, to); one.scale.x = one.scale.z = 2; });
      }
      gran.at(Y(-2.9), 2.2, 0.8).mood("laugh"); cape.visible = belt.visible = false; gran.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.55)); gran.elbows.forEach((elbow, i) => (elbow.rotation.z = (i ? -1 : 1) * 1.7));
      see([0, 3, 12.4 - p * 1.2], [-0.2, 3, 0], 54, 0, t, YARD);
    },
    // Now the monsters come every Sunday.
    (t, p) => {
      inYard(true); supper(t, true);
      see([1.4 - p * 2.6, 3.3, 13.4 - p], [0, 2.9, -0.5], 54, 0, t, YARD);
    },
    // They still fight.
    (t, p) => {
      inYard(true); supper(t, false); plate.visible = prize.visible = true; plate.position.set(Y(0), 1.43, 0.4); prize.position.set(Y(0), 1.5, 0.4);
      const mad = ease(p, 0.1, 0.4); gary.feel({ brow: -mad, y: -0.7, x: 0, smile: -1 }); twin.mugs.forEach((mug) => mug.feel({ brow: -mad, x: 0.7, y: -0.4, smile: -1 })); fuzz.feel({ brow: -mad, x: -0.8, y: -0.4, smile: -1 }); ooze.feel({ brow: -mad, smile: -1 });
      [twin, fuzz].forEach((one) => { one.arms.forEach((arm) => (arm.rotation.x = -1.2 * mad)); one.elbows.forEach((elbow) => (elbow.rotation.x = -0.6)); });
      see([0, 3.2, 10.6 - p * 1.6], [0, 2.9, -0.5], 50, p > 0.68 && p < 0.78 ? 0.08 : 0, t, YARD);
    },
    // But only over the last meatball.
    (t, p) => {
      inYard(true); supper(t, false); plate.visible = prize.visible = true; plate.position.set(Y(0), 1.43, 0.4); prize.position.set(Y(Math.sin(t * 14) * 0.03 * p), 1.5, 0.4); prize.scale.setScalar(1.25);
      const reach = ease(p, 0.2, 0.75);
      gary.feel({ brow: -0.8, y: -1, mouth: 0.25 }); twin.mugs.forEach((mug) => mug.feel({ brow: -0.9, x: 0.8, y: -0.7, mouth: 0.3 })); fuzz.feel({ brow: -0.9, x: -0.9, y: -0.7, mouth: 0.3 }); ooze.feel({ brow: -0.8, mouth: 0.4 });
      twin.arms[1].rotation.set(-1.5 * reach, 0, 0); twin.elbows[1].rotation.x = -0.4; fuzz.arms[0].rotation.set(-1.5 * reach, 0, 0); fuzz.elbows[0].rotation.x = -0.4;
      twin.rotation.y = 0.5 + reach * 0.3; fuzz.rotation.y = -0.5 - reach * 0.3; gary.arms.forEach((arm, i) => arm.rotation.set(-1.15 * reach, 0, (i ? -1 : 1) * 0.2));
      see([0, 3, 7.4 - p * 1.2], [0, 2.25, 0], 50, 0.015, t, YARD);
    },
    // Grandma always wins.
    (t, p) => {
      inYard(true); supper(t, false); plate.visible = true; plate.position.set(Y(0), 1.43, 0.4);
      const up = ease(p, 0.08, 0.3), eaten = p > 0.44;
      gary.feel({ brow: 0.9, y: -0.8, mouth: 0.4 }); twin.mugs.forEach((mug) => mug.feel({ brow: 0.9, x: 0.8, mouth: 0.4 })); fuzz.feel({ brow: 0.9, x: -0.9, mouth: 0.4 }); ooze.feel({ brow: 0.9, mouth: 0.4 });
      gran.at(Y(-0.55), 2.6, 0).mood(eaten ? "laugh" : "happy"); belt.visible = cape.visible = true; cape.rotation.x = 0.25 + Math.sin(t * 5) * 0.08;
      gran.arms[1].rotation.set(-1.4 - up * 0.7, 0, -0.25); gran.elbows[1].rotation.x = -0.5 - up * 1; if (eaten) { gran.arms[1].rotation.set(0, 0, 2.7); gran.elbows[1].rotation.x = 0; }
      held(gran, 1, fork, eaten ? [0, 0, -0.1] : [0.3, 0, 0], 0.45); fork.position.y += 0.35; fork.position.z += eaten ? 0 : 0.2;
      if (!eaten) { prize.visible = true; prize.scale.setScalar(0.9); prize.position.copy(fork.position); prize.position.y += 0.1; }
      kid.at(Y(1.1), 2.7, -0.25).mood("laugh"); kid.visible = true; kid.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * (2.3 + Math.sin(t * 10) * 0.25)));
      see([0.1, 2.5, 9.2 - p], [0, 2.5, 0], 50, 0, t, YARD);
    },
  ];
  /** Everyone at the long table. */
  function supper(t: number, eating: boolean) {
    table.visible = true; table.position.set(Y(0), 0, 0); table.rotation.set(0, 0, 0);
    prize.scale.setScalar(1); prize.rotation.set(0, 0, 0); plate.rotation.set(0, 0, 0);
    sit(gary.place(Y(0), -3.9, 0, -0.9)); gary.scale.setScalar(2);
    twin.place(Y(-2.6), -1.7, 0.5, 0); fuzz.place(Y(2.5), -1.7, -0.5, 0); fuzz.mugs[0].position.z = 0.41; coat.visible = false; fuzz.scale.setScalar(1.25);
    slime.visible = true; slime.position.set(Y(0.05), 1.2, -1.85); slime.rotation.set(0, 0, 0); slime.scale.setScalar(0.62);
    const chew = Math.abs(Math.sin(t * 8)); [gary, fuzz].forEach((one) => one.feel({ mouth: eating ? chew * 0.5 : 0, brow: 0.3, y: -0.4 })); twin.mugs.forEach((mug, i) => mug.feel({ mouth: eating ? Math.abs(Math.sin(t * 8 + i * 1.5)) * 0.5 : 0, brow: 0.3, y: -0.3 })); ooze.feel({ mouth: eating ? chew * 0.6 : 0 });
    if (!eating) return;
    [-2.5, -0.85, 0.85, 2.5].forEach((x, i) => { feast[i].dish.visible = true; feast[i].dish.position.set(Y(x), 1.42, 0.1); });
    [twin, fuzz].forEach((one) => { one.arms.forEach((arm, i) => (arm.rotation.x = -1 - Math.sin(t * 8 + i * 3) * 0.25)); one.elbows.forEach((elbow) => (elbow.rotation.x = -0.8)); });
    gran.at(Y(-1.5), 2.3, 0.35).mood("laugh"); gran.arms.forEach((arm) => (arm.rotation.x = -1.2)); gran.elbows.forEach((elbow) => (elbow.rotation.x = -0.5));
    big.dish.visible = true; big.heap.scale.setScalar(1); big.dish.scale.setScalar(0.75); big.dish.position.set(Y(-1.2), 1.1, 3.05);
    kid.at(Y(1.6), 2.5, -0.25).mood("laugh"); kid.visible = true; kid.arms[1].rotation.z = 2.4 + Math.sin(t * 9) * 0.3;
  }
}
