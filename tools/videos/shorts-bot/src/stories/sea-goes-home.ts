// "The sea goes home at bedtime": one function per scene in the script, in the same order.
import * as THREE from "three";
import { Actor, World, add, ball, block, glow, paint, person, picture, speckles, type Shot, type Vec } from "../world";

const clamp = (p: number) => Math.min(1, Math.max(0, p));
const mix = (a: number, b: number, p: number) => a + (b - a) * clamp(p);
const ease = (p: number) => 1 - (1 - clamp(p)) ** 3;
const X = 600; // Every set stands here, one shown at a time.

function welly() {
  const group = new THREE.Group(), rubber = paint("#ffd21f", { roughness: 0.3 });
  add(group, block(0.6, 0.7, 0.62, 0.12), rubber, [0, 0.45, 0]);
  add(group, block(0.62, 0.34, 0.86, 0.15), rubber, [0, 0.17, 0.14]);
  add(group, block(0.65, 0.09, 0.9, 0.03), paint("#e8862a"), [0, 0.03, 0.14]);
  add(group, block(0.65, 0.12, 0.67, 0.05), paint("#e8862a"), [0, 0.76, 0]);
  return group;
}

/** Small, red and grumpy. The boot on his back is not up for discussion. */
function crab() {
  const actor = new Actor(), shell = paint("#e8382c", { roughness: 0.4 }), dark = paint("#c22a22", { roughness: 0.4 });
  actor.userData.size = 0.75;
  add(actor, ball(0.8), shell, [0, 0.75, 0]).scale.set(1.2, 0.68, 0.85);
  add(actor, ball(0.6), paint("#ff9a7a"), [0, 0.6, 0.3]).scale.set(1.15, 0.6, 0.75);
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1, leg = new THREE.Group();
    leg.position.set(side * 0.75, 0.55, 0.35 - Math.floor(i / 2) * 0.35);
    add(leg, block(0.55, 0.13, 0.13, 0.05), dark, [side * 0.25, 0.05, 0], [0, 0, side * 0.35]);
    add(leg, block(0.13, 0.62, 0.13, 0.05), dark, [side * 0.52, -0.22, 0], [0, 0, side * 0.15]);
    actor.add(leg);
    actor.legs.push(leg);
  }
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.85, 0.85, 0.3);
    add(arm, block(0.2, 0.7, 0.2, 0.08), dark, [side * 0.12, -0.2, 0.05], [0, 0, side * 0.3]);
    add(arm, ball(0.36), shell, [side * 0.25, -0.62, 0.15]).scale.set(1, 1.15, 0.65);
    for (const s of [-1, 1]) add(arm, new THREE.ConeGeometry(0.16, 0.5, 8), shell, [side * 0.25 + s * 0.17, -1.05, 0.15], [Math.PI, 0, s * 0.2]);
    actor.add(arm);
    actor.arms.push(arm);
  }
  actor.head.position.set(0, 1.05, 0.45);
  actor.add(actor.head);
  for (const side of [-1, 1]) {
    add(actor.head, new THREE.CylinderGeometry(0.06, 0.07, 0.45, 8), shell, [side * 0.25, 0.15, 0]);
    add(actor.head, ball(0.23), paint("#ffffff", { roughness: 0.2 }), [side * 0.25, 0.45, 0]);
    add(actor.head, ball(0.1), glow("#1b1420"), [side * 0.22, 0.43, 0.17]);
    add(actor.head, block(0.44, 0.13, 0.32, 0.05), dark, [side * 0.26, 0.61, 0.05], [0.2, 0, side * 0.42]);
  }
  add(actor.head, new THREE.TorusGeometry(0.17, 0.035, 6, 14, Math.PI), glow("#4a0f12"), [0, -0.33, 0.26]);
  const boot = welly();
  boot.position.set(0, 1.0, -0.25);
  boot.rotation.set(0.12, 0, 0);
  boot.scale.setScalar(1.25);
  actor.add(boot);
  return { actor, boot };
}

export default function seaGoesHome(w: World): Shot[] {
  const stage = new THREE.Group();
  stage.position.x = X;
  w.scene.add(stage);
  const put = <T extends THREE.Object3D>(thing: T) => (w.cast(thing), stage.add(thing), thing);
  const look = (from: Vec, to: Vec, fov = 50, shake = 0, t = 0) => w.look([from[0] + X, from[1], from[2]], [to[0] + X, to[1], to[2]], fov, shake, t);
  const lay = (thing: THREE.Object3D, at: Vec, turn: Vec = [0, 0, 0], size = 1) => {
    thing.visible = true;
    thing.position.set(...at);
    thing.rotation.set(...turn);
    thing.scale.setScalar(size);
  };

  const girl = put(person({ skin: "#f6d3b0", shirt: "#ffd21f", pants: "#3f6fb8", hair: "#ffe07a", style: "short", outfit: "hoodie", trim: "#e8862a", dress: true, size: 0.92 }));
  for (const side of [-1, 1]) add(girl.head, block(0.2, 0.5, 0.6, 0.09), paint("#ffe07a", { roughness: 0.42 }), [side * 0.45, 0.42, -0.1]);
  const wellies: THREE.Group[] = [], toes: THREE.Mesh[] = [];
  girl.legs.forEach((leg) => {
    const one = welly();
    one.position.y = -0.96;
    leg.add(one);
    wellies.push(one);
    toes.push(add(leg, block(0.56, 0.42, 0.66, 0.1), paint("#f6d3b0", { roughness: 0.45 }), [0, -0.77, 0.05]));
  });
  /** Both boots at first; the crab takes the left one. */
  const hero = (x: number, z: number, turn = 0, y = 0, both = false) => {
    [true, both].forEach((on, i) => { wellies[i].visible = on; toes[i].visible = !on; });
    return girl.at(x, z, turn, y);
  };
  const dad = put(person({ skin: "#dba67a", shirt: "#2f4f8f", pants: "#33415c", hair: "#2f6fd0", style: "cap", outfit: "jacket", trim: "#f4f1ea", size: 1.22 }));
  for (const [y, wide] of [[0.04, 0.66], [-0.13, 0.5], [-0.28, 0.28]]) add(dad.head, block(wide, 0.23, 0.32, 0.09), paint("#a9b0ba"), [0, y, 0.34]);
  for (const side of [-1, 1]) add(dad.head, block(0.16, 0.5, 0.5, 0.07), paint("#a9b0ba"), [side * 0.45, 0.3, -0.05]);
  const { actor: crabby, boot: shell } = crab();
  put(crabby);
  const pinch = (x: number, z: number, turn = 0, y = 0, booted = true) => {
    shell.visible = booted;
    return crabby.at(x, z, turn, y);
  };
  const scuttle = (t: number) => crabby.legs.forEach((leg, i) => (leg.rotation.z = Math.sin(t * 26 + i * 2) * 0.35));
  const still = () => crabby.legs.forEach((leg) => (leg.rotation.z = 0));

  // The beach. Land is towards us, the sea is away from us.
  const beach = put(new THREE.Group());
  // Wet sand fades into dry sand, with no line between them.
  const wet = picture(256, (c) => {
    const fade = c.createLinearGradient(0, 256, 0, 232);
    fade.addColorStop(0, "#000"); fade.addColorStop(1, "#fff");
    c.fillStyle = fade; c.fillRect(0, 0, 256, 256);
  });
  add(beach, new THREE.PlaneGeometry(420, 420), new THREE.MeshStandardMaterial({ map: speckles("#f2d79a", ["#ecce8c", "#f8e2ae", "#e6c680"], [70, 70]), roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(beach, new THREE.PlaneGeometry(420, 190), new THREE.MeshStandardMaterial({ map: speckles("#d9b478", ["#cfa968", "#e2c08a", "#c79f60"], [70, 32]), roughness: 0.55, transparent: true, alphaMap: wet, userData: { finish: "sand" } }), [0, 0.02, -103], [-Math.PI / 2, 0, 0]).castShadow = false;
  const stone = paint("#8b8fa3", { flatShading: true });
  for (const [x, z, r] of [[-6, -14, 1.6], [6.5, -18, 2.1], [-4.5, -27, 1.4], [9, -30, 2.4], [-12, -36, 3], [4, -40, 1.7], [-8, 3, 0.9]]) add(beach, new THREE.IcosahedronGeometry(r, 0), stone, [x, r * 0.4, z], [r, r * 2, 0]);
  for (let i = 0; i < 9; i++) {
    const fish = new THREE.Group(), skin = paint(["#ff7a4a", "#ff5a8a", "#b46ae0"][i % 3]);
    for (let k = 0; k < 5; k++) add(fish, block(0.24, 0.16, 0.62, 0.07), skin, [Math.sin(k * 1.257) * 0.32, 0, Math.cos(k * 1.257) * 0.32], [0, k * 1.257, 0]);
    fish.position.set(((i * 3.7) % 12) - 6, 0.12, -11 - ((i * 5.3) % 22));
    beach.add(fish);
  }
  for (let i = 0; i < 14; i++) for (let k = 0; k < 3; k++) add(beach, block(0.16, 1.1 + k * 0.35, 0.09, 0.04), paint(k % 2 ? "#3fae7a" : "#2f9468"), [(i % 2 ? 1 : -1) * (3.4 + ((i * 1.9) % 6)) + k * 0.2, 0.6, -10 - i * 2.2], [0.15 * k, k, (k - 1) * 0.22]);
  const dock = put(new THREE.Group()), plank = [paint("#a8744a"), paint("#b98458")];
  for (let i = 0; i < 16; i++) add(dock, block(3, 0.18, 0.86, 0.04), plank[i % 2], [0, 1.25, -i * 0.9]);
  for (let i = 0; i < 5; i++) for (const x of [-1.35, 1.35]) add(dock, new THREE.CylinderGeometry(0.16, 0.18, 2.2, 10), paint("#7a4f30"), [x, 0.75, -i * 3.3]);
  const makeBoat = (color: string, trim: string) => {
    const boat = new THREE.Group(), wood = paint(color, { roughness: 0.45, side: THREE.DoubleSide });
    add(boat, block(1.9, 0.2, 3.6, 0.1), paint("#c98a4a"), [0, 0.2, 0]);
    for (const x of [-1, 1]) add(boat, block(0.18, 0.85, 3.7, 0.07), wood, [x, 0.55, 0], [0, 0, x * -0.22]);
    for (const side of [-1, 1]) add(boat, block(0.18, 0.85, 1.5, 0.07), wood, [side * 0.52, 0.55, 2.35], [0, side * -0.75, 0]);
    add(boat, block(2.1, 0.85, 0.18, 0.07), wood, [0, 0.55, -1.85]);
    for (const x of [-1.1, 1.1]) add(boat, block(0.2, 0.12, 3.8, 0.04), paint(trim), [x, 0.98, 0]);
    add(boat, block(1.9, 0.14, 0.5, 0.05), paint(trim), [0, 0.68, -0.4]);
    return put(boat);
  };
  const boats = [makeBoat("#e8463f", "#ffffff"), makeBoat("#2fa8a0", "#ffe08a")];
  const bell = put(new THREE.Group()), gold = paint("#f0b52a", { metalness: 0.5, roughness: 0.3 });
  add(bell, new THREE.CylinderGeometry(0.34, 0.72, 0.95, 24), gold, [0, 0.55, 0]);
  add(bell, new THREE.SphereGeometry(0.34, 20, 10, 0, 7, 0, Math.PI / 2), gold, [0, 1.02, 0]);
  add(bell, new THREE.TorusGeometry(0.72, 0.09, 8, 28), gold, [0, 0.08, 0], [Math.PI / 2, 0, 0]);
  add(bell, new THREE.TorusGeometry(0.17, 0.05, 8, 18), gold, [0, 1.45, 0]);
  const spoon = put(new THREE.Group()), silver = paint("#d5dde8", { metalness: 0.55, roughness: 0.25 });
  add(spoon, block(0.13, 0.08, 1.2, 0.03), silver, [0, 0.08, 0]);
  add(spoon, ball(0.26), silver, [0, 0.1, 0.8]).scale.set(1, 0.4, 1.35);
  const rod = put(new THREE.Group());
  add(rod, new THREE.CylinderGeometry(0.035, 0.06, 3.6, 8), paint("#7a4a2b"), [0, 1.8, 0]);
  add(rod, new THREE.CylinderGeometry(0.012, 0.012, 4.4, 5), glow("#ffffff"), [0, 1.5, 0.55], [-0.13, 0, 0]);
  add(rod, new THREE.CylinderGeometry(0.15, 0.15, 0.16, 14), silver, [0, 0.45, 0.12], [0, 0, Math.PI / 2]);

  // The sea lying down.
  const ripples = picture(256, (c) => {
    c.fillStyle = "#2a9be0"; c.fillRect(0, 0, 256, 256);
    c.lineWidth = 7; c.lineCap = "round";
    for (let i = 0; i < 12; i++) { c.strokeStyle = i % 3 ? "#4db8f0" : "#a5e2ff"; const x = (i * 97) % 220, y = 12 + i * 20; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 22, y - 9, x + 44, y); c.stroke(); }
  }, [34, 18]);
  const sea = put(new THREE.Group()), water = new THREE.MeshStandardMaterial({ map: ripples, roughness: 0.25, emissive: "#0a4a80", emissiveIntensity: 0.25 });
  add(sea, new THREE.PlaneGeometry(420, 220), water, [0, 0.42, -110], [-Math.PI / 2, 0, 0]).castShadow = false;
  const froth = paint("#ffffff", { emissive: "#bfe6ff", emissiveIntensity: 0.3 }), edge: THREE.Mesh[] = [];
  for (let i = 0; i < 44; i++) { const one = add(sea, ball(1), froth, [(i - 21.5) * 1.15, 0.2, 0]); edge.push(one); }
  /** The water's front edge at this z. */
  const tide = (front: number, t: number) => {
    lay(sea, [0, 0, front]);
    edge.forEach((one, i) => { one.position.z = Math.sin(i * 0.8 + t * 2) * 0.35 + Math.sin(i * 0.31) * 0.6 - 0.2; one.scale.set(0.85, 0.32 + (i % 3) * 0.06, 0.55); });
  };

  // The sea standing up: a wall of water, with a face it only shows when it has to.
  const wall = put(new THREE.Group()), bands = ["#1557a8", "#1a66ba", "#1f76cb", "#2688da", "#309be6", "#45aef0", "#66c3f7", "#8fd8fd"];
  bands.forEach((color, i) => {
    const lean = i > 4 ? (i - 4) ** 2 * 0.42 : 0;
    add(wall, new THREE.CylinderGeometry(2.1, 2.1, 90, 12), paint(color, { roughness: 0.18, emissive: color, emissiveIntensity: 0.22 }), [0, 1 + i * 3, lean], [0, 0, Math.PI / 2]).scale.set(1, 1, 1.5);
  });
  add(wall, new THREE.BoxGeometry(90, 23, 6), paint("#1a66ba", { roughness: 0.2 }), [0, 11.5, -2.6]);
  const streaks = paint("#a5e2ff", { roughness: 0.2, emissive: "#5fc0f5", emissiveIntensity: 0.4 });
  for (let i = 0; i < 26; i++) add(wall, block(0.35, 3 + (i % 4) * 1.6, 0.3, 0.15), streaks, [(i - 12.5) * 2.1 + Math.sin(i * 3) * 0.6, 5 + ((i * 5) % 11), 3.05]);
  const crest: THREE.Mesh[] = [];
  for (let i = 0; i < 40; i++) crest.push(add(wall, ball(1.35 + (i % 3) * 0.3), froth, [(i - 19.5) * 1.55, 23 + (i % 2) * 0.7, 5.2 + (i % 3) * 0.6]));
  const gaze: { eye: THREE.Group; pupil: THREE.Group; shut: THREE.Mesh; brow: THREE.Mesh }[] = [-1, 1].map((side) => {
    const eye = new THREE.Group(), pupil = new THREE.Group();
    add(eye, ball(2.5), new THREE.MeshBasicMaterial({ color: "#ffffff" }), [0, 0, 0]).scale.z = 0.45;
    add(pupil, ball(1.15), glow("#10203f"), [0, 0, 0]).scale.z = 0.4;
    add(pupil, ball(0.4), glow("#ffffff"), [0.4, 0.5, 0.38]);
    eye.add(pupil);
    eye.position.set(side * 3.6, 14.6, 3.6);
    wall.add(eye);
    const shut = add(wall, new THREE.TorusGeometry(2, 0.27, 8, 24, Math.PI), glow("#0d3a78"), [side * 3.6, 15, 4], [0, 0, Math.PI]);
    const brow = add(wall, block(3.4, 0.6, 0.6, 0.25), glow("#0d3a78"), [side * 3.6, 18.3, 4.6]);
    return { eye, pupil, shut, brow };
  });
  const lips = add(wall, new THREE.TorusGeometry(1.1, 0.25, 8, 20, Math.PI), glow("#0d3a78"), [0, 9.6, 3.9]);
  const beads = put(new THREE.InstancedMesh(ball(1), paint("#8fdcff", { roughness: 0.1, emissive: "#2f8fd0", emissiveIntensity: 0.4 }), 70));
  beads.frustumCulled = false;
  const dot = new THREE.Matrix4();
  type Wave = { face?: number; look?: [number, number]; fear?: number; high?: number; happy?: boolean };
  /** face: 0 none, 0.01 to 1 how far the eyes open, -1 fast asleep. fear shakes it. */
  const rear = (z: number, t: number, { face = 0, look: at = [0, 0], fear = 1, high = 1, happy = false }: Wave = {}) => {
    lay(wall, [Math.sin(t * 38) * 0.07 * fear, 0, z]);
    wall.scale.set(1, high, 1);
    crest.forEach((one, i) => (one.position.y = 23 + (i % 2) * 0.7 + Math.sin(t * 30 + i * 2) * 0.3 * fear));
    gaze.forEach(({ eye, pupil, shut, brow }, i) => {
      eye.visible = face > 0.03;
      eye.scale.set(1, Math.max(0.05, face), 1);
      pupil.position.set(at[0] * 0.9, at[1] * 0.9, 0.95);
      shut.visible = face < 0;
      brow.visible = face > 0.2 && fear > 0;
      brow.rotation.z = (i ? -1 : 1) * 0.35;
    });
    lips.visible = face !== 0;
    lips.rotation.z = happy ? Math.PI : 0;
    beads.visible = fear > 0;
    for (let i = 0; i < 70; i++) {
      const s = (t * 0.55 + i * 0.6180339) % 1, r = 0.26 * fear * (1 - s * 0.5);
      beads.setMatrixAt(i, dot.makeScale(r, r * 1.3, r).setPosition(((i * 7.31) % 34) - 17, (22 - s * s * 22) * high, z + 7.4 + (i % 4) * 0.5));
    }
    beads.instanceMatrix.needsUpdate = true;
  };

  // The lighthouse, from outside.
  const tower = put(new THREE.Group());
  add(tower, new THREE.SphereGeometry(9, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), paint("#6cc04a"), [0, -0.1, 0]).scale.set(1.2, 0.42, 1);
  for (let i = 0; i < 6; i++) add(tower, new THREE.CylinderGeometry(2.1 - i * 0.14, 2.24 - i * 0.14, 2.4, 28), paint(i % 2 ? "#e8382c" : "#fffaf2"), [0, 4.4 + i * 2.4, 0]);
  add(tower, block(1.3, 2.2, 0.4, 0.15), paint("#2f4f8f"), [0, 4.6, 2.1]);
  for (const y of [9.4, 14]) add(tower, new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18), glow("#ffe9a0"), [0, y, 1.85 - (y - 9) * 0.05], [Math.PI / 2, 0, 0]);
  add(tower, new THREE.CylinderGeometry(2.1, 1.7, 0.5, 28), paint("#33415c"), [0, 17.9, 0]);
  for (let i = 0; i < 10; i++) add(tower, new THREE.CylinderGeometry(0.06, 0.06, 1, 6), paint("#33415c"), [Math.sin(i * 0.628) * 1.95, 18.6, Math.cos(i * 0.628) * 1.95]);
  add(tower, new THREE.TorusGeometry(1.95, 0.07, 6, 32), paint("#33415c"), [0, 19.1, 0], [Math.PI / 2, 0, 0]);
  const bulbSkin = new THREE.MeshBasicMaterial({ color: "#ffe36a", toneMapped: false }), panes = new THREE.MeshBasicMaterial({ color: "#fff2b0", transparent: true, opacity: 0.4, toneMapped: false, depthWrite: false });
  add(tower, new THREE.CylinderGeometry(1.25, 1.25, 2, 12), panes, [0, 19.2, 0]).castShadow = false;
  add(tower, ball(0.75), bulbSkin, [0, 19.2, 0]);
  for (let i = 0; i < 6; i++) add(tower, block(0.1, 2.1, 0.1, 0.02), paint("#33415c"), [Math.sin(i * 1.047) * 1.27, 19.2, Math.cos(i * 1.047) * 1.27]);
  add(tower, new THREE.ConeGeometry(1.75, 1.5, 28), paint("#e8382c"), [0, 20.9, 0]);
  add(tower, ball(0.22), gold, [0, 21.8, 0]);
  const beam = new THREE.Group();
  for (const [r, o] of [[5, 0.13], [3.2, 0.2]]) {
    const cone = new THREE.CylinderGeometry(r, 0.35, 62, 24, 1, true).rotateX(Math.PI / 2).translate(0, 0, 31);
    add(beam, cone, new THREE.MeshBasicMaterial({ color: "#ffe88a", transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }), [0, 0, 0]).castShadow = false;
  }
  beam.position.y = 19.2;
  tower.add(beam);
  /** on: 0 dark, 1 shining. swing: which way the beam points. */
  const lighthouse = (at: Vec, on: number, swing = 0, tip = 0.12, size = 1) => {
    lay(tower, at, [0, 0, 0], size);
    bulbSkin.color.set("#3a4258").lerp(new THREE.Color("#fff0a0"), on);
    panes.opacity = 0.15 + on * 0.4;
    beam.visible = on > 0.05;
    beam.rotation.set(0, swing, 0);
    beam.children.forEach((cone) => (cone.rotation.x = tip));
    beam.scale.set(on, on, 1);
  };

  // The lamp room at the top.
  const loft = put(new THREE.Group());
  add(loft, new THREE.CylinderGeometry(6, 6, 0.2, 36), new THREE.MeshStandardMaterial({ map: speckles("#a86b40", ["#b97a4c", "#c48658", "#ad7044"], [4, 4], true) }), [0, -0.1, 0]);
  add(loft, new THREE.CylinderGeometry(5.8, 5.8, 1.6, 36, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: "#e8382c", side: THREE.DoubleSide }), [0, 0.8, 0]);
  for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + (i / 8) * Math.PI; add(loft, block(0.28, 7, 0.28, 0.06), paint("#fffaf2"), [Math.sin(a) * 5.7, 3.5, Math.cos(a) * 5.7]); }
  add(loft, new THREE.TorusGeometry(5.75, 0.22, 8, 40, Math.PI), paint("#fffaf2"), [0, 1.7, 0], [-Math.PI / 2, 0, 0]);
  add(loft, new THREE.TorusGeometry(5.75, 0.3, 8, 40), paint("#fffaf2"), [0, 7, 0], [Math.PI / 2, 0, 0]);
  add(loft, new THREE.ConeGeometry(6.2, 2.4, 36, 1, true), new THREE.MeshStandardMaterial({ color: "#33415c", side: THREE.DoubleSide }), [0, 8.3, 0]);
  add(loft, new THREE.CylinderGeometry(1.1, 1.4, 1.3, 24), paint("#33415c"), [-0.9, 0.65, -2.2]);
  const lensSkin = new THREE.MeshBasicMaterial({ color: "#ffe36a", toneMapped: false });
  add(loft, ball(1.25), lensSkin, [-0.9, 2.9, -2.2]);
  for (const y of [1.9, 2.4, 2.9, 3.4, 3.9]) add(loft, new THREE.TorusGeometry(1.32 * Math.sqrt(1 - ((y - 2.9) / 1.9) ** 2) + 0.06, 0.08, 8, 32), gold, [-0.9, y, -2.2], [Math.PI / 2, 0, 0]);
  add(loft, block(1, 1.2, 0.8, 0.1), paint("#4a5a7c"), [1.7, 0.6, 0]);
  add(loft, block(0.24, 0.2, 0.85, 0.05), paint("#14181f"), [1.7, 1.18, 0]);
  const lever = new THREE.Group();
  lever.position.set(1.7, 1.1, 0);
  add(lever, block(0.18, 2, 0.18, 0.05), silver, [0, 1, 0]);
  add(lever, ball(0.32), paint("#ff3b30", { roughness: 0.3 }), [0, 2.05, 0]);
  loft.add(lever);
  const lampLight = put(new THREE.PointLight("#ffdf8a", 60, 40, 1.3));

  // Her bedroom, for one quick look.
  const nook = put(new THREE.Group());
  add(nook, new THREE.BoxGeometry(14, 0.2, 10), paint("#7a5a8a"), [0, -0.1, 0]);
  add(nook, new THREE.BoxGeometry(14, 9, 0.3), new THREE.MeshStandardMaterial({ map: picture(256, (c) => { c.fillStyle = "#5a7fc0"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#7fa4de"; for (const [x, y] of [[60, 60], [190, 190]]) { c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); } }, [6, 4]) }), [0, 4.5, -3.4]);
  add(nook, block(2.7, 0.7, 4.4, 0.15), paint("#fffaf2"), [-0.4, 0.45, 0]);
  add(nook, block(2.5, 0.4, 4.2, 0.15), paint("#ffe9c9"), [-0.4, 0.9, 0]);
  add(nook, block(2.8, 2.1, 0.3, 0.2), paint("#e8862a"), [-0.4, 1.1, -2.25]);
  add(nook, block(1.9, 0.4, 0.9, 0.18), paint("#ffffff"), [-0.4, 1.25, -1.5]);
  add(nook, block(1.1, 1.3, 1, 0.1), paint("#a86b34"), [1.75, 0.65, -1.4]);
  add(nook, new THREE.CylinderGeometry(0.12, 0.3, 0.5, 14), paint("#e8382c"), [1.75, 1.55, -1.4]);
  const shade = new THREE.MeshBasicMaterial({ color: "#2c3350" });
  add(nook, new THREE.CylinderGeometry(0.28, 0.52, 0.7, 18), shade, [1.75, 2.1, -1.4]);
  const quilt = put(new THREE.Mesh(block(2.7, 1, 3, 0.35), new THREE.MeshStandardMaterial({ map: picture(256, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = ["#2a9be0", "#ffd21f", "#ff7a4a", "#fff4e0"][(i + Math.floor(i / 4)) % 4]; c.fillRect((i % 4) * 64, Math.floor(i / 4) * 64, 64, 64); } }) })));

  const prints = [0, 1].map((k) => {
    const print = put(new THREE.Group()), damp = new THREE.MeshStandardMaterial({ color: "#5f4526", roughness: 0.12 });
    const flat = (r: number, x: number, z: number, sx: number, sz: number, y: number) => { const m = add(print, new THREE.CircleGeometry(r, 28), damp, [x, y, z], [-Math.PI / 2, 0, 0]); m.scale.set(sx, sz, 1); m.castShadow = false; };
    flat(2.6, 0, 0, 1, 1.35, 0.05);
    for (const i of [-1, 0, 1]) flat(1, i * 2.1, 4.2 - Math.abs(i) * 0.7, 0.9, 1.5, 0.06);
    for (let i = 0; i < 16; i++) add(print, ball(0.42), paint("#e8c98a"), [Math.sin(i * 0.393) * 3.4 * (k ? 1 : 1.02), 0.05, Math.cos(i * 0.393) * 4.3 + 0.8]).scale.y = 0.55;
    return print;
  });

  const cottages = put(new THREE.Group());
  for (const [x, z, color, roof] of [[-5.4, -3, "#ff9f6b", "#7a3b5e"], [5, -4, "#ffe08a", "#8a3b2e"], [-7.5, 5, "#8fd07a", "#3c5a80"], [7.4, 4, "#ff9ec2", "#5a6fd0"]] as [number, number, string, string][]) {
    add(cottages, block(3.6, 3, 3.2, 0.1), paint(color), [x, 1.5, z]);
    add(cottages, new THREE.ConeGeometry(3, 2, 4), paint(roof), [x, 4, z], [0, Math.PI / 4, 0]);
    for (const k of [-0.9, 0.9]) add(cottages, block(0.8, 0.9, 0.1, 0.04), glow("#ffe08a"), [x + k, 1.8, z + 1.62]);
  }
  const glare = put(new THREE.PointLight("#ffe08a", 0, 60, 1.6));
  const stars = put(new THREE.Group());
  for (let i = 0; i < 60; i++) add(stars, ball(0.3 + (i % 3) * 0.15), glow("#fff6d0"), [((i * 37.7) % 180) - 90, 34 + ((i * 23.3) % 38), -150]).castShadow = false;

  type Mood = "pink" | "day" | "night" | "lit";
  const tones: Record<Mood, [top: string, low: string, sun: string, power: number, fill: number, near: number]> = {
    pink: ["#7a5fc0", "#ffb8a0", "#ffc49a", 2.4, 1.2, 60], day: ["#3fa4f0", "#d2f0ff", "#fff2d0", 2.8, 1.35, 90],
    night: ["#0f1a4a", "#35539a", "#b9ccff", 1.8, 1.25, 60], lit: ["#141f5a", "#5a6ab0", "#ffe2a0", 1.9, 1.1, 70],
  };
  const sky = (mood: Mood) => {
    const [top, low, sun, power, fill, near] = tones[mood];
    w.reset("day", X);
    w.clouds.visible = false;
    w.sky.material.uniforms.top.value.set(top);
    w.sky.material.uniforms.low.value.set(low);
    w["sun"].color.set(sun);
    w["sun"].intensity = power;
    w["fill"].intensity = fill;
    w.scene.fog = new THREE.Fog(low, near, 260);
  };
  const shore = (mood: Mood) => {
    sky(mood);
    beach.visible = true;
  };
  const pier = (x = -3.6, z = 3) => lay(dock, [x, 0, z]);
  const lampRoom = (on: number, pull: number) => {
    sky("night");
    loft.visible = true;
    lever.rotation.x = mix(-0.55, 0.95, pull);
    lensSkin.color.set("#3f4a66").lerp(new THREE.Color("#fff0a0"), on);
    lampLight.visible = true;
    lampLight.position.set(-0.3, 4, 0.6);
    lampLight.intensity = 6 + on * 20;
    w["fill"].intensity = mix(0.9, 1, on);
    w["sun"].intensity = mix(1.2, 1.4, on);
  };

  return [
    // The sea goes home at bedtime, just like me.
    (t, p) => {
      shore("pink");
      tide(mix(-1.5, -34, ease(p * 0.9) * 0.55 + p * 0.45), t);
      pier();
      lay(boats[0], [3.4, 0.25 * (1 - p), -5], [0, 0.4, 0.16 * p]);
      const turn = ease((p - 0.62) * 4);
      hero(0, 2.4, Math.PI * (1 - turn) + 0.15, 0, true).mood("happy").reach(0.1, 2.7);
      girl.arms[1].rotation.z = Math.sin(t * 10) * 0.35;
      look([mix(1.6, 0.4, p), 2.6, 9.6 - t * 0.3], [0, 2.4, -2], 52);
    },
    // Then I get to walk on the bottom.
    (t) => {
      shore("pink");
      const z = -20 + t * 1.6;
      hero(0, z, 0.1, 0, true).mood("happy").run(t, 9, 0.65);
      girl.head.rotation.y = Math.sin(t * 3) * 0.45;
      look([1.2, 2.1, z + 8], [0, 1.8, z], 52);
    },
    // I found a bell, and one grumpy crab.
    (t, p) => {
      shore("pink");
      const pop = clamp((p - 0.42) * 7);
      lay(bell, [-1.15, 0, -12], [0, 0, p < 0.35 ? Math.sin(t * 16) * 0.14 : 0]);
      lay(spoon, [1.3, 0, -11.7], [0, 0.6, 0]);
      hero(0, -14.6, 0, 0, true).mood(p > 0.45 ? "scared" : "happy").reach(p > 0.45 ? 1.6 : 0.4);
      girl.rotation.x = 0.1;
      if (p > 0.42) { pinch(0, -11.4, 0, Math.sin(pop * Math.PI) * 0.7 - (1 - pop) * 0.8, false).reach(0.5 + Math.sin(t * 14) * 0.2); still(); }
      look([mix(-0.7, 0.3, p), 2.5, -4.6 - p * 0.9], [0, 1.45, -12], 48);
    },
    // He took my left boot. He won't talk about it.
    (t, p) => {
      shore("pink");
      if (p < 0.55) {
        const x = mix(-1.4, 1.5, p * 1.7), hop = Math.abs(Math.sin(t * 9));
        pinch(x, -9.4, 0.25, Math.abs(Math.sin(t * 13)) * 0.08).reach(0.9);
        scuttle(t);
        hero(x - 1.7, -11.6, 0.7, hop * 0.55).mood("angry").reach(1.7);
        girl.legs[1].rotation.x = 1.1;
        look([x * 0.4 - 0.2, 2.2, -2.6], [x * 0.5 - 0.5, 1.5, -10], 50);
      } else {
        pinch(0, -9.4, mix(0, -0.7, ease((p - 0.72) * 5)));
        still();
        crabby.arms.forEach((arm, i) => arm.rotation.set(-0.7, 0, (i ? 1 : -1) * -0.7));
        crabby.head.rotation.y = p > 0.72 ? -0.4 : 0;
        look([0.2, 1.5, -5 - p * 0.4], [0, 1, -9.4], 46);
      }
    },
    // And every morning, the sea comes back.
    (t, p) => {
      shore("day");
      const front = mix(-26, 0.6, ease(p * 1.15)), afloat = clamp((front + 9) / 6);
      tide(front, t);
      pier();
      lay(boats[0], [0.7, afloat * 0.35 + Math.sin(t * 4) * 0.08 * afloat, -4], [Math.sin(t * 3) * 0.05 * afloat, 0.3, (1 - afloat) * 0.2 + Math.sin(t * 3.4) * 0.07 * afloat]);
      lay(boats[1], [3.6, afloat * 0.35 + Math.sin(t * 4 + 1) * 0.08 * afloat, -8], [0, -0.3, (1 - afloat) * -0.2 + Math.sin(t * 3 + 2) * 0.07 * afloat]);
      hero(-3.4, 1.4, 2.6, 1.35).mood("happy").reach(2.6 + Math.sin(t * 9) * 0.2, 0.2);
      look([mix(0.6, -0.2, p), 4.4, 11.5], [-0.4, 1.3, -4], 50);
    },
    // Then Dad switched off our lighthouse for good. "No more ships," he said.
    (t, p) => {
      const pull = ease((p - 0.25) * 4), off = p > 0.36 ? (p < 0.44 && Math.sin(t * 60) > 0 ? 0.6 : 0) : 1;
      lampRoom(off, pull);
      dad.at(0.55, 0.35, p > 0.55 ? -0.1 : 0.75).mood(p > 0.55 ? "sad" : "calm");
      if (p < 0.55) dad.reach(0.3, mix(1.95, 1.2, pull));
      else dad.reach(0.2);
      dad.head.rotation.y = p > 0.6 ? Math.sin(t * 5) * 0.2 : 0;
      if (p > 0.5) hero(-1.5, 1, 0.7).mood("sad");
      look([mix(0.5, -0.1, p), 2.9, mix(8, 7, p)], [mix(0.4, -0.2, p), 2.4, 0], 50);
    },
    // The next morning, the sea didn't come back.
    (t, p) => {
      shore("day");
      pier(-0.3, 4);
      lay(boats[0], [3.4, 0, -6], [0, 0.4, 0.28]);
      lay(boats[1], [-5, 0, -14], [0, -0.5, -0.28]);
      hero(-0.3, 0.8, Math.PI, 1.35).mood("scared").reach(0.1);
      girl.head.rotation.y = Math.sin(t * 2.6) * 0.5;
      look([mix(1.4, 0.3, p), 4.9, mix(6.6, 9.4, ease(p))], [0, 3, -8], 54);
    },
    // Dad was still fishing. In the sand.
    (t, p) => {
      shore("day");
      lay(boats[0], [0, 0.12, -8], [0, 0.35, 0.2]);
      dad.at(-0.15, -8.3, 0.35, 0.05).mood("calm").reach(1.15, 1.25 + Math.sin(t * 3) * 0.08);
      dad.rotation.z = 0.12;
      dad.legs.forEach((leg) => (leg.rotation.x = -1.45));
      lay(rod, [0.35, 1.5, -6.9], [0.75 + Math.sin(t * 3) * 0.05, 0.35, 0]);
      if (p > 0.5) { pinch(mix(3.2, 1.7, (p - 0.5) * 2), -5, -0.4); scuttle(t); }
      look([mix(-1.6, -0.2, p), 2.4, 0.6 - t * 0.2], [0.1, 1.6, -7.6], 50);
    },
    // Then, far, far away, I saw a wave.
    (t, p) => {
      shore("day");
      rear(-150, t, { fear: 0.3, high: 0.5 });
      beads.visible = false;
      wall.scale.x = 3;
      const near = ease((p - 0.2) * 1.3);
      hero(-0.9, 1.6, Math.PI + 0.1).mood("calm").reach(0.1, 2.5);
      girl.arms[1].rotation.z = -0.5;
      look([0.4, mix(2.6, 3.4, near), mix(8, 4, near)], [0, mix(2.4, 4.6, near), -60], mix(52, 24, near));
    },
    // It was taller than a mountain. And it wasn't moving.
    (t, p) => {
      shore("day");
      rear(-34, t, { fear: 0.12 });
      hero(0.4, -10, Math.PI).mood("scared").reach(0.1);
      look([mix(-3, 1.4, p), mix(1.2, 2, p), mix(-3, 3, ease(p))], [0, mix(12, 9.5, p), -34], 64);
    },
    // It just stood there, shaking, all day long.
    (t, p) => {
      shore(p < 0.6 ? "day" : "pink");
      rear(-24, t, { fear: 1.5 });
      if (p < 0.6) look([mix(-2, 2, p), 17, 6], [0, 20.5, -20], 52, 0.04, t);
      else { hero(0, -2, Math.PI + 0.2).mood("calm"); girl.head.rotation.z = 0.25; look([0.6, 2.4, 6], [0, 6, -14], 58); }
    },
    // That night, it came closer. And closer.
    (t, p) => {
      shore("night");
      const jump = p < 0.35 ? 0 : p < 0.62 ? ease((p - 0.35) * 8) : p < 0.84 ? 1 + ease((p - 0.62) * 8) : 2 + ease((p - 0.84) * 8) * 0.6;
      rear(-54 + jump * 14, t, { fear: 1 });
      cottages.visible = true;
      const hit = [0.35, 0.62, 0.84].some((at) => p > at && p < at + 0.08);
      look([mix(-1.6, 1, p), 5.4, 19], [0, 7.6, -14], 58, hit ? 0.25 : 0.02, t);
    },
    // "Run!" shouted Dad. Everybody ran.
    (t) => {
      shore("night");
      const z = -8 + t * 5;
      dad.at(0.95, z - 0.3, 0).mood("scared").run(t, 16, 1);
      dad.arms[1].rotation.x = -2.5 + Math.sin(t * 16) * 0.3;
      hero(-0.95, z + 0.5, 0).mood("scared").run(t + 0.1, 18, 1.1);
      rear(z - 17, t, { fear: 1 });
      look([0.3, 1.4, z + 8.4], [0, 4.2, z - 4], 60, 0.07, t);
    },
    // Everybody except the one grumpy crab.
    (t, p) => {
      shore("night");
      rear(-17, t, { fear: 0.9 });
      pinch(0, 0, 0).reach(0.4);
      still();
      crabby.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.35));
      look([mix(1.2, 0.2, p), mix(0.8, 1, p), mix(4.4, 6.6, ease(p))], [0, mix(1.1, 3, ease(p)), -2], 56, 0.02, t);
    },
    // He pointed one claw at the lighthouse.
    (t, p) => {
      shore("night");
      lighthouse([7.5, 0, -26], 0, 0, 0, 1);
      pinch(-0.7, 0, 0.55).reach(0.2, mix(0.3, 2.75, ease(p * 4)) + Math.sin(t * 16) * 0.06);
      crabby.arms[1].rotation.z = -0.35;
      still();
      const q = ease((p - 0.35) * 1.7);
      look([mix(-0.3, 0.4, q), mix(1.4, 1.8, q), mix(5, 7, q)], [mix(-0.1, 4.6, q), mix(1.2, 9.2, q), mix(0, -20, q)], mix(50, 60, q));
    },
    // Then I understood. The sea wasn't angry. It was scared.
    (t, p) => {
      shore("night");
      const open = ease((p - 0.45) * 4);
      rear(-24, t, { fear: 1.4, face: open, look: [Math.sin(t * 5) * 0.4, -0.7] });
      hero(0, 2.6, mix(0, Math.PI, ease(p * 4))).mood("scared");
      look([0.8, 1.9, 9.6 - p * 1.2], [0, mix(3.4, 6.4, ease(p * 2)), -8], 60, 0.02, t);
    },
    // I shake like that too. When my night-light is off.
    (t, p) => {
      sky("night");
      nook.visible = true;
      shade.color.set("#2c3350");
      const shiver = Math.sin(t * 42) * 0.035;
      hero(-0.4 + shiver, 0.75, 0, 1.0).mood("scared").reach(1.1);
      girl.rotation.x = -0.95;
      lay(quilt, [-0.4 + shiver, 1.5 + Math.abs(shiver), 0.75], [0, shiver, 0]);
      if (p < 0.55) look([0.5, 4.4, 6.2 - t * 0.3], [0, 2, -0.8], 48);
      else look([1.5, 3.3, 5.4 - p * 0.6], [0.65, 2.15, -1.2], 46);
    },
    // So I ran up, and pulled the big switch.
    (t, p) => {
      const pull = clamp((p - 0.62) * 4);
      lampRoom(p > 0.88 ? 1 : 0, 1 - ease(pull));
      lever.rotation.x = mix(0.95, -0.55, ease(pull));
      if (p < 0.42) {
        const q = p / 0.42;
        hero(mix(-3.4, 0.7, q), mix(3, 0.9, q), 1.9).mood("scared").run(t, 17, 1.1);
        look([-0.3, 2.6, 9.4], [0, 2.1, 0], 50, 0.03, t);
      } else {
        const swing = Math.sin(t * 15) * 0.15 * (1 - pull);
        hero(1, 0.45, 0.85, (1 - ease(pull)) * 0.55).mood("angry").reach(2.35 - pull * 1.1);
        girl.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 17 + i * 3) * 0.8 * (1 - pull)));
        girl.rotation.z = swing;
        look([0.5, 2.6, 6.8 - p * 0.6], [0.7, 2, 0], 48, p > 0.86 ? 0.1 : 0, t);
      }
    },
    // The light came on. The giant wave sighed.
    (t, p) => {
      shore(p < 0.15 ? "night" : "lit");
      const on = ease((p - 0.08) * 6), calm = ease((p - 0.45) * 1.8);
      const sigh = Math.sin(clamp((p - 0.45) * 2) * Math.PI) * 0.06;
      rear(-24, t, { fear: 1 - calm, face: mix(1, 0.3, calm), look: [mix(0.9, 0, calm), mix(-0.2, -0.3, calm)], high: 1 + sigh, happy: calm > 0.5 });
      if (p > 0.92) { gaze.forEach(({ eye, shut }) => { eye.visible = false; shut.visible = true; }); }
      lighthouse([6.2, 0, -3], on, mix(Math.PI + 1.1, Math.PI + 0.32, ease(p * 1.3)), 0.13, 0.62);
      glare.visible = true;
      glare.position.set(mix(-20, -1.5, ease(p * 1.3)), 12, -17);
      glare.intensity = on * 260;
      look([mix(-1.4, -0.4, p), 3.2, 15.5], [0.2, 8.2, -14], 60);
    },
    // Then it lay down, very softly, and went to sleep.
    (t, p) => {
      shore("lit");
      const q = ease(p * 1.25), high = mix(1, 0.05, q);
      rear(-24, t, { fear: 0, face: -1, high, happy: true });
      if (p > 0.5) tide(mix(-26, -7, ease((p - 0.5) * 2)), t * 0.5);
      wall.visible = p < 0.72;
      hero(-1.7, 0.4, Math.PI + 0.15).mood("happy").reach(0.1, 1.8 + Math.sin(t * 5) * 0.15);
      dad.at(1.8, 0, Math.PI - 0.1).mood("happy");
      look([0.2, 4.6, 9.8], [0, mix(6.4, 2.2, q), -10], 58);
    },
    // The lighthouse was never for ships. It was the sea's night-light.
    (t, p) => {
      sky("lit");
      beach.visible = true;
      tide(-6, t * 0.5);
      lighthouse([0, 0, 2], 1, Math.PI + Math.sin(t * 0.9 - 1.2) * 0.75, 0.24, 1);
      stars.visible = true;

      look([mix(-5, 4, p), mix(33, 27, p), mix(40, 33, p)], [0, mix(12, 13, p), -10], 54);
    },
    // Now we leave it on every night. The crab still has my boot.
    (t, p) => {
      lampRoom(1, 0);
      dad.at(1.2, -0.9, -0.2, -0.15).mood("happy").reach(0.3);
      hero(-0.75, 0.1, 0.12, -0.35).mood(p > 0.6 ? "angry" : "happy").reach(0.4);
      girl.legs.forEach((leg) => (leg.rotation.x = -1.45));
      if (p < 0.5) {
        girl.head.rotation.y = 0.35;
        dad.head.rotation.y = -0.3;
        look([mix(-0.8, 0.2, p), 2.8, 7.6 - t * 0.25], [0, 2.1, 0], 50);
      } else {
        const x = mix(-2.6, 1.9, (p - 0.5) * 2);
        pinch(x, 2.3, 0.5, Math.abs(Math.sin(t * 13)) * 0.07).reach(0.7);
        scuttle(t);
        girl.head.rotation.y = clamp((x + 2) / 4) * 1.1 - 0.5;
        look([0.2, 2.4, 8.2], [0, 1.6, 0.6], 48);
      }
    },
    // But last night, with the light on, the sea came running back.
    (t, p) => {
      shore("lit");
      const q = ease((p - 0.18) * 1.7);
      lighthouse([5.7, -0.6, -2], 1, Math.PI - 0.3 + Math.sin(t) * 0.2, 0.1, 0.62);
      rear(mix(-90, -15, q), t, { fear: 1.4, face: 1, look: [q > 0.8 ? Math.sin(t * 7) * 0.9 : 0.4, q > 0.8 ? 0.35 : -0.4], high: mix(0.45, 0.62, q) });
      wall.position.x -= 1;
      tide(mix(-60, 3, q), t * 3);
      hero(-1.6, 4.6, Math.PI + 0.15).mood("scared").reach(2.4);
      look([mix(-0.8, 0.2, p), 3.4, 17], [0, 5.4, -8], 58, q > 0.1 && q < 0.95 ? 0.12 : 0.02, t);
    },
    // Something very big had followed it home.
    (t, p) => {
      shore("night");
      const first = clamp((p - 0.16) * 14), second = clamp((p - 0.55) * 14);
      if (first > 0) { lay(prints[0], [-3.2, 0, -26], [0, 0.12, 0]); prints[0].scale.setScalar(0.6 + first * 0.4); }
      if (second > 0) { lay(prints[1], [2.4, 0, -14.5], [0, -0.12, 0]); prints[1].scale.setScalar(0.6 + second * 0.4); }
      const hit = (p > 0.16 && p < 0.26) || (p > 0.55 && p < 0.65);
      if (p > 0.16 && p < 0.5) w.puff((p - 0.16) * 2.2, X - 3.2, -26, 2.4);
      if (p > 0.55) w.puff((p - 0.55) * 2.2, X + 2.4, -14.5, 2.4);
      look([mix(-0.6, 0.4, p), 13.5, mix(4, 6, p)], [0, 0, -17], 56, hit ? 0.4 : 0, t);
    },
  ];
}
