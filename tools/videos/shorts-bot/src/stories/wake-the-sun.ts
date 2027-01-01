// "My job is to wake up the sun": one function per scene in the script, in the same order.
import * as THREE from "three";
import { World, add, ball, block, glow, paint, person, picture, type Shot, type Vec } from "../world";

const clamp = (p: number) => Math.min(1, Math.max(0, p));
const mix = (a: number, b: number, p: number) => a + (b - a) * clamp(p);
const ease = (p: number) => 1 - (1 - clamp(p)) ** 3;
const X = 600; // Both sets stand here, one shown at a time.

/** A baby star: a glowing ball with stubby points and two dot eyes. */
function spark(color = "#ffd23f") {
  const group = new THREE.Group(), skin = glow(color);
  add(group, ball(0.3), skin, [0, 0, 0]).castShadow = false;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    add(group, new THREE.ConeGeometry(0.09, 0.24, 6), glow("#ff9a2e"), [Math.sin(a) * 0.36, Math.cos(a) * 0.36, -0.05], [0, 0, -a]).castShadow = false;
  }
  for (const side of [-1, 1]) add(group, ball(0.055), glow("#2a1408"), [side * 0.11, 0.05, 0.27]).castShadow = false;
  add(group, new THREE.TorusGeometry(0.07, 0.018, 6, 12, Math.PI), glow("#2a1408"), [0, -0.05, 0.285], [0, 0, Math.PI]).castShadow = false;
  const halo = add(group, ball(0.52), new THREE.MeshBasicMaterial({ color: "#ffc94a", transparent: true, opacity: 0.22, depthWrite: false }), [0, 0, 0]);
  halo.castShadow = false;
  return { group, skin, halo };
}

/** The sun itself, one unit across the middle, so its scale is its radius. */
function star() {
  const group = new THREE.Group(), skin = new THREE.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false, fog: false });
  const flat = (mesh: THREE.Mesh) => ((mesh.castShadow = mesh.receiveShadow = false), mesh);
  flat(add(group, new THREE.SphereGeometry(1, 48, 32), skin, [0, 0, 0]));
  const rim = new THREE.MeshBasicMaterial({ color: "#fff", side: THREE.BackSide, toneMapped: false, fog: false });
  flat(add(group, new THREE.SphereGeometry(1.035, 48, 32), rim, [0, 0, 0]));
  const halos = [1.14, 1.3].map((r) => {
    const haze = new THREE.MeshBasicMaterial({ color: "#ffb02e", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.BackSide, fog: false, toneMapped: false });
    flat(add(group, new THREE.SphereGeometry(r, 40, 24), haze, [0, 0, 0]));
    return haze;
  });
  const ink = new THREE.MeshBasicMaterial({ color: "#5a2408", fog: false });
  const blush = new THREE.MeshBasicMaterial({ color: "#ff8a3a", transparent: true, opacity: 0.55, fog: false });
  const open: THREE.Group[] = [], shut: THREE.Mesh[] = [], pupils: THREE.Group[] = [], brows: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    flat(add(eye, ball(0.21), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), [0, 0, 0])).scale.z = 0.5;
    const pupil = new THREE.Group();
    flat(add(pupil, ball(0.105), new THREE.MeshBasicMaterial({ color: "#1b1020", fog: false }), [0, 0, 0])).scale.z = 0.5;
    flat(add(pupil, ball(0.032), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), [0.04, 0.045, 0.05]));
    eye.add(pupil);
    eye.position.set(side * 0.33, 0.2, 0.92);
    group.add(eye);
    open.push(eye);
    pupils.push(pupil);
    shut.push(flat(add(group, new THREE.TorusGeometry(0.17, 0.028, 8, 24, Math.PI), ink, [side * 0.33, 0.22, 0.97], [0, side * 0.3, Math.PI])));
    brows.push(flat(add(group, block(0.3, 0.06, 0.06, 0.025), ink, [side * 0.33, 0.5, 0.88])));
    flat(add(group, ball(0.12), blush, [side * 0.56, -0.06, 0.8])).scale.z = 0.4;
  }
  const mouth = flat(add(group, ball(0.2), new THREE.MeshBasicMaterial({ color: "#7a1f10", fog: false }), [0, -0.28, 0.93]));
  const tongue = flat(add(group, ball(0.11), new THREE.MeshBasicMaterial({ color: "#ff6f7a", fog: false }), [0, -0.36, 1.0]));
  const smile = flat(add(group, new THREE.TorusGeometry(0.27, 0.045, 8, 28, Math.PI * 0.8), ink, [0, -0.1, 0.96], [0.12, 0, Math.PI * 1.1]));
  return { group, skin, rim, halos, open, shut, pupils, brows, mouth, tongue, ink, blush, smile };
}

function toast() {
  const group = new THREE.Group(), crust = paint("#c98a3f"), crumb = paint("#f3d08a");
  add(group, block(0.9, 0.16, 0.8, 0.08), crust, [0, 0, 0]);
  add(group, block(1, 0.16, 0.36, 0.08), crust, [0, 0, -0.3]);
  add(group, block(0.76, 0.17, 0.72, 0.07), crumb, [0, 0.02, -0.02]);
  return { group, crust, crumb };
}

export default function wakeTheSun(w: World): Shot[] {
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

  const girl = put(person({ skin: "#f0c090", shirt: "#f4f6fb", pants: "#dfe5f2", hair: "#1b1210", trim: "#ff8a2a", size: 0.95 }));
  for (const side of [-1, 1]) {
    add(girl.head, ball(0.25), paint("#1b1210", { roughness: 0.4 }), [side * 0.66, 0.62, -0.12]).scale.y = 1.35;
    add(girl.head, new THREE.TorusGeometry(0.12, 0.05, 8, 16), paint("#ff5a8a"), [side * 0.5, 0.72, -0.1], [0, Math.PI / 2, 0]);
  }
  const badge = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.12 : 0.27; badge[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); }
  add(girl, new THREE.ExtrudeGeometry(badge, { depth: 0.04, bevelEnabled: false }), glow("#ffc21f"), [0, 1.55, 0.27]);
  const metal = paint("#b8c4d4", { metalness: 0.45, roughness: 0.3 });
  const makePot = () => {
    const pot = new THREE.Group();
    add(pot, new THREE.CylinderGeometry(0.52, 0.46, 0.6, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#e8463f", roughness: 0.3, side: THREE.DoubleSide }), [0, 0, 0]);
    add(pot, new THREE.CylinderGeometry(0.46, 0.46, 0.06, 24), paint("#c93a34"), [0, -0.3, 0]);
    add(pot, new THREE.TorusGeometry(0.52, 0.045, 8, 28), metal, [0, 0.3, 0], [Math.PI / 2, 0, 0]);
    add(pot, block(0.16, 0.1, 0.75, 0.04), paint("#2a2a38"), [0, 0.15, -0.85]);
    return pot;
  };
  const held = makePot(), second = makePot(), loose = put(makePot()), spoon = new THREE.Group();
  held.position.set(0.1, -1.1, 0.35);
  held.rotation.x = 0.3;
  second.position.set(-0.1, -1.1, 0.35);
  second.rotation.x = 0.3;
  add(spoon, block(0.1, 1.05, 0.08, 0.03), paint("#d9a25a"), [0, 0, 0]);
  add(spoon, ball(0.19), paint("#d9a25a"), [0, -0.6, 0]).scale.z = 0.5;
  spoon.position.set(0, -1.25, 0.1);
  girl.arms[0].add(held);
  girl.arms[1].add(second, spoon);
  /** Puts the girl on stage and says what is in her hands. */
  const hero = (x: number, z: number, turn = 0, y = 0, hands: "" | "spoon" | "pots" = "") => {
    girl.at(x, z, turn, y);
    held.visible = hands !== "";
    spoon.visible = hands === "spoon";
    second.visible = hands === "pots";
    return girl;
  };
  const bang = (t: number, speed = 14) => {
    const hit = Math.sin(t * speed);
    girl.reach(1.1 + hit * 0.06, 1.2 + hit * 0.35);
    girl.arms[0].rotation.z = 0.45;
    girl.arms[1].rotation.z = -0.55 - hit * 0.2;
  };

  const dad = put(person({ skin: "#e0a878", shirt: "#eef2fa", pants: "#cfd8ea", hair: "#4a2a18", trim: "#2f7fe0", size: 1.3 }));
  for (const side of [-1, 1]) add(dad.head, block(0.3, 0.14, 0.14, 0.05), paint("#4a2a18"), [side * 0.14, 0.24, 0.46], [0, 0, side * -0.22]);
  add(dad, block(0.5, 0.3, 0.1, 0.04), paint("#2f7fe0"), [0, 1.6, 0.3]);
  for (const x of [-0.12, 0.12]) add(dad, ball(0.06), glow(x < 0 ? "#ff5a4e" : "#5aff8a"), [x, 1.6, 0.36]);
  add(dad, block(0.9, 1, 0.4, 0.1), paint("#aeb9cc"), [0, 1.5, -0.45]);
  const helmet = add(dad.head, ball(0.86), new THREE.MeshStandardMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.24, roughness: 0.05, depthWrite: false }), [0, 0.45, 0]);
  helmet.castShadow = false;
  add(dad.head, new THREE.TorusGeometry(0.6, 0.1, 10, 28), paint("#ffffff"), [0, -0.12, 0], [Math.PI / 2, 0, 0]);

  // Space: a dome of stars, the sun, and a few toy planets.
  const stars = put(new THREE.Group());
  for (const [count, size, color] of [[420, 2.2, "#c9d4ff"], [160, 3.6, "#ffffff"], [60, 5, "#ffe9b0"]] as [number, number, string][]) {
    const spots: number[] = [];
    for (let i = 0; i < count; i++) {
      const y = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996 * (size + 1), r = Math.sqrt(1 - y * y);
      spots.push(Math.cos(a) * r * 330, y * 330, Math.sin(a) * r * 330);
    }
    const cloud = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(spots, 3)), new THREE.PointsMaterial({ size, color, sizeAttenuation: false, fog: false }));
    cloud.frustumCulled = false;
    stars.add(cloud);
  }
  const sun = star();
  put(sun.group);
  type Sun = { lid?: number; mouth?: [number, number]; light?: number; gaze?: [number, number]; worry?: number };
  const awake = new THREE.Color("#ffd42e"), sleepy = new THREE.Color("#e8862a"), out = new THREE.Color("#1b153f");
  /** lid 0 shut to 1 open. light 0 burnt out, 0.5 asleep, 1 blazing. */
  const shine = (x: number, y: number, z: number, size: number, { lid = 1, mouth = [0.5, 0.25], light = 1, gaze = [0, 0], worry = 0 }: Sun = {}) => {
    lay(sun.group, [x, y, z], [0, 0, 0], size);
    sun.skin.color.copy(light < 0.5 ? out : sleepy).lerp(light < 0.5 ? sleepy : awake, light < 0.5 ? Math.max(0, light * 4 - 1) : light * 2 - 1);
    sun.blush.opacity = light < 0.3 ? 0 : 0.55;
    sun.rim.color.set("#5a52b0").lerp(new THREE.Color("#fff0a0"), light);
    sun.halos.forEach((haze, i) => (haze.opacity = (i ? 0.16 : 0.3) * light));
    sun.ink.color.set(light < 0.3 ? "#a49cff" : "#5a2408");
    sun.open.forEach((eye) => { eye.visible = lid > 0.08; eye.scale.set(1, Math.max(0.05, lid), 1); });
    sun.shut.forEach((line) => (line.visible = lid <= 0.08));
    sun.pupils.forEach((pupil) => pupil.position.set(gaze[0] * 0.09, gaze[1] * 0.09, 0.085));
    sun.brows.forEach((brow, i) => { brow.visible = worry > 0; brow.rotation.z = (i ? -1 : 1) * 0.42 * worry; });
    sun.smile.visible = light > 0.8 && !worry && mouth[1] < 1;
    sun.mouth.visible = mouth[0] > 0.02 && !sun.smile.visible;
    sun.mouth.scale.set(mouth[0], mouth[1], 0.35);
    sun.tongue.visible = mouth[1] > 0.7;
  };
  const planets = [["#ff6f91", 1], ["#3fc9b8", 1], ["#8f7ae0", 1], ["#ff9f43", 1], ["#4fa8ff", 1]].map(([color], i) => {
    const planet = put(new THREE.Group());
    const map = picture(256, (c) => {
      c.fillStyle = color as string; c.fillRect(0, 0, 256, 256);
      c.globalAlpha = 0.35; c.fillStyle = i % 2 ? "#ffffff" : "#5a1f6a";
      if (i % 2) for (let y = 20; y < 256; y += 52) c.fillRect(0, y, 256, 20);
      else for (let k = 0; k < 14; k++) { c.beginPath(); c.arc((k * 83) % 256, (k * 47) % 256, 9 + (k % 4) * 5, 0, 7); c.fill(); }
    });
    add(planet, new THREE.SphereGeometry(1, 32, 20), new THREE.MeshStandardMaterial({ map, roughness: 0.8 }), [0, 0, 0]);
    if (i === 1 || i === 3) add(planet, new THREE.TorusGeometry(1.6, 0.16, 6, 48), paint(i === 1 ? "#ffe08a" : "#ffd9e8"), [0, 0, 0], [1.25, 0.25, 0]).scale.z = 0.3;
    return planet;
  });
  const moon = put(new THREE.Group());
  add(moon, new THREE.IcosahedronGeometry(1, 3), paint("#b9bfca", { flatShading: true }), [0, 0, 0]);
  for (const [x, y, r] of [[-0.4, 0.3, 0.26], [0.35, -0.2, 0.32], [0.2, 0.55, 0.16], [-0.3, -0.45, 0.2]]) add(moon, new THREE.CylinderGeometry(r, r, 0.08, 20), paint("#8d94a3"), [x, y, Math.sqrt(1 - x * x - y * y) - 0.02], [Math.PI / 2 - y, 0, -x]);

  // The space station, seen from outside. Its roof is the ground, at height 0.
  const station = put(new THREE.Group()), hull = paint("#e8edf7", { roughness: 0.4 }), trim = paint("#ff8a2a");
  add(station, new THREE.CylinderGeometry(4, 4, 0.5, 32), hull, [0, -0.25, 0]);
  add(station, new THREE.TorusGeometry(4, 0.2, 10, 40), trim, [0, -0.1, 0], [Math.PI / 2, 0, 0]);
  add(station, new THREE.CylinderGeometry(3.7, 3.7, 5, 32), paint("#cfd8ea"), [0, -2.9, 0]);
  add(station, new THREE.TorusGeometry(3.75, 0.28, 10, 40), trim, [0, -5.2, 0], [Math.PI / 2, 0, 0]);
  add(station, new THREE.ConeGeometry(3.4, 2.6, 32), hull, [0, -6.6, 0], [Math.PI, 0, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    add(station, new THREE.CylinderGeometry(0.7, 0.7, 0.2, 20), glow("#ffe08a"), [Math.sin(a) * 3.72, -2.8, Math.cos(a) * 3.72], [Math.PI / 2, 0, -a]);
  }
  for (const side of [-1, 1]) {
    add(station, block(3.4, 0.2, 0.2, 0.05), hull, [side * 5, -2.8, 0]);
    add(station, block(4.6, 0.12, 2.8, 0.04), new THREE.MeshStandardMaterial({ color: "#2f5fd0", roughness: 0.2, metalness: 0.2 }), [side * 8.6, -2.8, 0], [0.5, 0, 0]);
    for (const x of [7.4, 8.6, 9.8]) add(station, block(0.08, 0.16, 2.8, 0.02), hull, [side * x, -2.78, 0], [0.5, 0, 0]);
  }
  add(station, new THREE.CylinderGeometry(0.07, 0.1, 3, 8), metal, [-2.9, 1.5, -1.4]);
  add(station, ball(0.2), glow("#ff4a4a"), [-2.9, 3.1, -1.4]);
  add(station, block(1.4, 0.5, 1.1, 0.12), trim, [2.7, 0.2, -1.7]);

  // One round room.
  const room = put(new THREE.Group()), front = new THREE.Shape([new THREE.Vector2(-7, 0), new THREE.Vector2(7, 0), new THREE.Vector2(7, 9), new THREE.Vector2(-7, 9)]);
  const hole = new THREE.Path();
  hole.absarc(0, 4.6, 2.3, 0, Math.PI * 2, true);
  front.holes.push(hole);
  add(room, new THREE.ExtrudeGeometry(front, { depth: 0.3, bevelEnabled: false, curveSegments: 40 }), paint("#7fb2e8"), [0, 0, -4.3]);
  add(room, new THREE.TorusGeometry(2.35, 0.22, 12, 48), paint("#ffffff"), [0, 4.6, -3.95]);
  add(room, new THREE.CylinderGeometry(9, 9, 0.2, 40), paint("#e8c79a"), [0, -0.1, 0]);
  add(room, new THREE.CylinderGeometry(2.6, 2.6, 0.06, 40), paint("#5a6fd0"), [0, 0.03, 0.3]);
  for (const x of [-6.6, 6.6]) add(room, new THREE.BoxGeometry(0.3, 9, 12), paint("#6a9fd8"), [x, 4.5, 1.5]);
  add(room, new THREE.BoxGeometry(14, 0.5, 0.2), paint("#ffb52e"), [0, 1.2, -3.95]);
  const door = new THREE.Group();
  add(door, block(2.4, 4.4, 0.2, 0.3), paint("#ffffff"), [0, 2.2, 0]);
  add(door, block(2, 4, 0.3, 0.25), paint("#ff8a2a"), [0, 2.1, 0.05]);
  add(door, new THREE.TorusGeometry(0.42, 0.09, 10, 24), metal, [0, 2.3, 0.28]);
  door.position.set(4.6, 0, -3.95);
  room.add(door);
  for (let i = 0; i < 8; i++) add(room, ball(0.13), glow(["#ff5a4e", "#ffd23f", "#5aff8a", "#5ac8ff"][i % 4]), [-5.8 + (i % 4) * 0.5, 3.6 + Math.floor(i / 4) * 0.5, -3.9]);
  add(room, block(2.4, 1.6, 0.2, 0.1), paint("#33415c"), [-5.1, 3.85, -4.02]);
  const table = put(new THREE.Group());
  add(table, new THREE.CylinderGeometry(1.9, 1.9, 0.18, 36), paint("#ffffff", { roughness: 0.3 }), [0, 1.5, 0]);
  add(table, new THREE.CylinderGeometry(0.25, 0.7, 1.5, 20), paint("#ff8a2a"), [0, 0.75, 0]);
  const toaster = put(new THREE.Group());
  add(toaster, block(1.15, 0.8, 0.65, 0.2), paint("#ff5a8a", { roughness: 0.25 }), [0, 0.4, 0]);
  add(toaster, block(0.85, 0.06, 0.16, 0.02), paint("#2a2a38"), [0, 0.8, 0]);
  add(toaster, block(0.16, 0.12, 0.12, 0.03), paint("#ffffff"), [0.62, 0.5, 0]);
  const plate = put(new THREE.Group());
  add(plate, new THREE.CylinderGeometry(0.72, 0.5, 0.1, 28), paint("#5ac8ff", { roughness: 0.25 }), [0, 0.05, 0]);
  const slice = toast();
  put(slice.group);
  const burn = (q: number) => {
    slice.crust.color.set("#c98a3f").lerp(new THREE.Color("#120d0c"), q);
    slice.crumb.color.set("#f3d08a").lerp(new THREE.Color("#2a1f1c"), q);
  };
  const bed = put(new THREE.Group());
  add(bed, block(2.6, 0.7, 4.4, 0.15), paint("#ffffff"), [0, 0.45, 0]);
  add(bed, block(2.4, 0.35, 4.2, 0.14), paint("#ffe9c9"), [0, 0.9, 0]);
  add(bed, block(2.7, 2, 0.3, 0.2), paint("#ff8a2a"), [0, 1.1, -2.25]);
  add(bed, block(1.9, 0.4, 0.9, 0.18), paint("#ffffff"), [0, 1.2, -1.55]);
  const quilt = put(new THREE.Group());
  add(quilt, block(2.55, 0.75, 2.8, 0.3), new THREE.MeshStandardMaterial({ map: picture(256, (c) => {
    for (let i = 0; i < 16; i++) { c.fillStyle = ["#5a6fd0", "#ff6f91", "#ffc93f", "#3fc9b8"][(i + Math.floor(i / 4)) % 4]; c.fillRect((i % 4) * 64, Math.floor(i / 4) * 64, 64, 64); }
  }) }), [0, 0, 0]);

  const jar = put(new THREE.Group()), lidOff = new THREE.Group();
  add(jar, new THREE.CylinderGeometry(0.62, 0.62, 1.25, 28), new THREE.MeshStandardMaterial({ color: "#d8f3ff", transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }), [0, 0.63, 0]).castShadow = false;
  add(jar, new THREE.TorusGeometry(0.62, 0.035, 8, 28), paint("#d8f3ff"), [0, 0.03, 0], [Math.PI / 2, 0, 0]);
  add(jar, new THREE.TorusGeometry(0.62, 0.035, 8, 28), paint("#d8f3ff"), [0, 1.22, 0], [Math.PI / 2, 0, 0]);
  add(lidOff, new THREE.CylinderGeometry(0.68, 0.68, 0.22, 28), paint("#ff5a4e"), [0, 0, 0]);
  jar.add(lidOff);
  const button = spark();
  put(button.group);
  const lantern = put(new THREE.PointLight("#ffc46b", 20, 22, 1.5));
  /** The jar with Button hopping inside it. heat 0-1 makes him brighter and jumpier. */
  const jarAt = (x: number, y: number, z: number, t: number, size = 1, heat = 0, lamp = 0) => {
    lay(jar, [x, y, z], [0, 0, heat * Math.sin(t * 30) * 0.06], size);
    lidOff.position.set(0, 1.35, 0);
    lidOff.rotation.set(0, 0, 0);
    const hop = Math.abs(Math.sin(t * (6 + heat * 8)));
    lay(button.group, [x + Math.sin(t * 5) * 0.14 * size, y + (0.36 + hop * (0.35 + heat * 0.15)) * size, z], [0, Math.sin(t * 3) * 0.4, Math.sin(t * 7) * 0.2], size * (0.85 + heat * 0.2));
    button.skin.color.set("#ffd23f").lerp(new THREE.Color("#fffbe0"), heat);
    if (lamp) {
      lantern.visible = true;
      lantern.intensity = lamp;
      lantern.position.set(x, y + size * 0.9, z + 1.3 * size);
    }
  };
  const loneSpark = (at: Vec, size: number, spin = 0) => {
    lay(button.group, at, [0, 0, spin], size);
    button.skin.color.set("#ffd23f");
  };
  const kids = Array.from({ length: 12 }, (_, i) => put(spark(["#fff6c2", "#ff8f2e", "#ffe98a"][i % 3]).group));

  const tub = put(new THREE.Group()), china = paint("#ffffff", { roughness: 0.2 });
  for (const z of [-0.95, 0.95]) add(tub, block(4.4, 1.3, 0.3, 0.14), china, [0, 0.65, z]);
  for (const x of [-2.1, 2.1]) add(tub, block(0.3, 1.3, 2, 0.14), china, [x, 0.65, 0]);
  add(tub, block(4.2, 0.3, 1.9, 0.1), china, [0, 0.15, 0]);
  add(tub, new THREE.TorusGeometry(1, 0.1, 8, 40), china, [0, 1.3, 0], [Math.PI / 2, 0, 0]).scale.set(2.2, 1.06, 1);
  for (const x of [-1.6, 1.6]) for (const z of [-0.8, 0.8]) add(tub, ball(0.24), paint("#e0a92e", { metalness: 0.5, roughness: 0.3 }), [x, -0.08, z]);
  add(tub, new THREE.TorusGeometry(0.3, 0.09, 8, 16, Math.PI), metal, [2.1, 1.55, 0]);

  const rocket = put(new THREE.Group());
  add(rocket, new THREE.CylinderGeometry(1.1, 1.3, 4.2, 24), paint("#ff5a4e"), [0, 2.6, 0]);
  add(rocket, new THREE.ConeGeometry(1.1, 1.8, 24), paint("#ffffff"), [0, 5.6, 0]);
  add(rocket, new THREE.CylinderGeometry(0.5, 0.5, 0.2, 20), glow("#8fd3f4"), [0, 3.4, 1.12], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++) add(rocket, block(0.2, 1.6, 1.3, 0.08), paint("#ffd23f"), [Math.sin(i * 2.09) * 1.4, 0.9, Math.cos(i * 2.09) * 1.4], [0, i * 2.09, 0]);

  const frost = new THREE.MeshStandardMaterial({ color: "#a8e6ff", roughness: 0.12, transparent: true, opacity: 0.86, emissive: "#3f8fd0", emissiveIntensity: 0.35, flatShading: true });
  /** A cluster of crystals; grow it with ice(). */
  const crystals = (count: number, wide: number, tall: number, ring = false) => {
    const group = put(new THREE.Group());
    for (let i = 0; i < count; i++) {
      const a = i * 2.4, far = ring ? 0.75 + (i % 4) * 0.09 : Math.sqrt((i + 0.5) / count);
      add(group, new THREE.OctahedronGeometry(0.42 + (i % 4) * 0.14, 0), frost, [Math.cos(a) * far * wide, Math.sin(a) * far * tall, (i % 3) * 0.08], [a, i, 0]).scale.set(0.6, 1.5, 0.45);
    }
    return group;
  };
  const iceWindow = crystals(44, 2.6, 2.6), iceDoor = crystals(26, 1.2, 2.2), iceToast = crystals(12, 0.55, 0.35), iceRocket = crystals(34, 1.3, 2.6);
  const ice = (group: THREE.Group, at: Vec, q: number, turn: Vec = [0, 0, 0]) => {
    lay(group, at, turn);
    group.visible = q > 0.01;
    group.children.forEach((one, i) => {
      const s = ease(q * 2.2 - (i / group.children.length) * 1.1);
      one.scale.set(0.6 * s + 0.001, 1.5 * s + 0.001, 0.45 * s + 0.001);
    });
  };

  const asleep = picture(256, (c) => {
    c.strokeStyle = "#1b1420"; c.lineCap = "round"; c.lineWidth = 12;
    for (const x of [78, 178]) { c.beginPath(); c.arc(x, 96, 28, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }
    c.fillStyle = "#5b1220"; c.beginPath(); c.ellipse(128, 186, 14, 17, 0, 0, 7); c.fill();
  });
  const flash = put(new THREE.Mesh(ball(1), new THREE.MeshBasicMaterial({ color: "#fff6c8", transparent: true, depthWrite: false, toneMapped: false, fog: false })));
  const step = put(new THREE.Group());
  add(step, block(1.5, 0.55, 1.3, 0.1), paint("#ff8a2a"), [-1.15, 0.27, 0.2]);

  /** Outside. bright 0 is the dark morning, 1 full sunshine. */
  const space = (bright: number) => {
    w.reset("red", X);
    const { top, low } = w.sky.material.uniforms;
    top.value.set("#050414").lerp(new THREE.Color("#2a2f8a"), bright);
    low.value.set("#0a0820").lerp(new THREE.Color("#7a4fb8"), bright);
    w["sun"].color.set("#9fb0ff").lerp(new THREE.Color("#fff0c8"), bright);
    w["sun"].intensity = mix(0.75, 2.8, bright);
    w["sun"].position.set(X + 9, 14, 18);
    w["fill"].intensity = mix(0.55, 1.4, bright);
    w.scene.fog = new THREE.Fog("#0a0820", 300, 900);
    stars.visible = true;
  };
  const inside = (bright: number) => {
    space(bright);
    room.visible = true;
    w["sun"].position.set(X + 4, 12, 14);
  };
  const smoke = (t: number, x: number, z: number, size = 1) => w.puff(t, x + X, z, size);
  const sit = (who: typeof girl) => who.legs.forEach((leg) => (leg.rotation.x = -1.5));
  /** The tub with both of them in it, and Button's jar as the headlamp. */
  const voyage = (x: number, y: number, z: number, t: number, rock = 0, heat = 0, lamp = 22) => {
    const tilt = Math.sin(t * 1.7) * 0.05 + rock;
    lay(tub, [x, y, z], [0, 0, tilt]);
    dad.at(x - 1, z - 0.15, 0.1, y - 0.35 - tilt).mood("scared").reach(0.9 + Math.sin(t * 3) * 0.4, 0.2);
    hero(x + 0.6, z + 0.2, -0.05, y - 0.05 + tilt * 0.5).mood("scared").reach(1.1);
    sit(dad);
    sit(girl);
    jarAt(x + 1.62, y + 1.38 + tilt * 1.6, z + 0.35, t, 0.78, heat, lamp);
    lantern.position.set(x + 1.2, y + 2.6, z + 2.6);
  };

  return [
    // My job is to wake up the sun.
    (t, p) => {
      space(0.55);
      station.visible = true;
      shine(0, 14 + Math.sin(t * 2) * 0.3, -40, 12 + Math.sin(t * 2.4) * 0.25, { lid: 0, light: 0.55, mouth: [0.4, 0.3 + Math.sin(t * 2.4) * 0.1] });
      hero(0, 0.6, 0.15, 0, "spoon").mood("happy").reach(1.5, 2.5 + Math.sin(t * 7) * 0.2);
      planets.slice(0, 2).forEach((one, i) => lay(one, [i ? 21 : -20, i ? 32 : 30, -60], [0.2, t * 0.4, 0], 3.2));
      look([mix(2.4, 0.4, p), 2.2, mix(9.4, 11.4, p)], [0, 3.4, 0], 56);
    },
    // I live in space. I have one very loud pot.
    (t, p) => {
      inside(0.75);
      const shake = Math.sin(t * 15);
      lay(table, [-3.6, 0, -1.2]);
      lay(toaster, [-3.6, 1.6, -1.2], [0, 0.4, 0]);
      dad.at(mix(-3.6, 3.6, p), -7.4, 0.25, 3.3).mood("happy").reach(0.4, 2.5 + Math.sin(t * 6) * 0.4);
      dad.rotation.z = -0.9 + Math.sin(t * 2) * 0.1;
      lay(planets[4], [-7, 11, -30], [0.2, t * 0.3, 0], 3.4);
      hero(0.1, 0.3, 0, 0, "spoon").mood(p > 0.5 ? "laugh" : "happy");
      if (p > 0.5) bang(t);
      else girl.reach(2.1, 2.1 + shake * 0.1);
      if (p < 0.5) look([0.4, 2.9, 10 - t * 0.3], [0, 3, 0], 50);
      else look([0.2, 2.6, 6.8 - p * 0.4], [0, 2.2, 0], 50, 0.03, t);
    },
    // Bang, bang, bang. The sun yawns. Good morning.
    (t, p) => {
      if (p < 0.38) {
        space(0.45);
        station.visible = true;
        shine(-3, 13, -36, 11, { lid: p > 0.27 ? 0.25 : 0, light: 0.55, mouth: [0.5, 0.3] });
        hero(0.7, 0, 0.35, 0, "spoon").mood("laugh");
        bang(t, 18);
        look([1.6, 2.2, 8.6], [0.1, 3, 0], 54, 0.05, t);
      } else if (p < 0.74) {
        const q = (p - 0.38) / 0.36, wide = Math.sin(clamp(q * 1.1) * Math.PI);
        space(mix(0.5, 1, q));
        shine(0, 0, -30, 11, { lid: mix(0.25, 0.75, q) - wide * 0.45, light: mix(0.6, 1, q), mouth: [0.6 + wide * 0.9, 0.3 + wide * 1.7] });
        look([0, 1, 9 - q * 2], [0, -3, -30], 52);
      } else {
        space(1);
        station.visible = true;
        shine(0, 14, -40, 12, { lid: 1, light: 1, mouth: [1, 0.5] });
        hero(0, 0.6, 0, Math.abs(Math.sin(t * 9)) * 0.3, "spoon").mood("laugh").reach(2.6, 2.8);
        look([0.3, 1.8, 10.8], [0, 3.6, 0], 56);
      }
    },
    // Little sparks fly out. Then they fly back in.
    (t, p) => {
      space(1);
      const home = Math.sin(p * Math.PI);
      shine(0, 4, -30, 10, { lid: 1, light: 1, mouth: [0.9, 1.1], gaze: [Math.sin(t * 3), 0.2] });
      kids.forEach((one, i) => {
        const a = (i / 12) * Math.PI * 2 + p * 4, far = home * (6.5 + (i % 3) * 2.4);
        lay(one, [Math.cos(a) * far, 1.2 + Math.sin(a) * far * 1.15 + home, -20 + home * (4 + (i % 4) * 2.4)], [0, 0, Math.sin(t * 6 + i) * 0.4], 0.6 + home * 2.6);
      });
      station.visible = true;
      station.position.y = 0;
      hero(0, 1.4, Math.PI, 0).mood("happy").reach(2.5 + Math.sin(t * 8) * 0.3);
      look([mix(-1, 1, p), 3.2, 11], [0, 3.6, 0], 58);
    },
    // I kept one. I named him Button.
    (t, p) => {
      inside(0.7);
      hero(0, 0, 0).mood(p > 0.45 ? "laugh" : "happy").reach(1);
      girl.arms[0].rotation.z = 0.3;
      girl.arms[1].rotation.z = -0.3;
      girl.head.rotation.set(0.12, 0, Math.sin(t * 3) * 0.1);
      jarAt(0, 0.62, 1.1, t, 0.85, 0, 6);
      look([mix(-0.7, 0.4, p), 2.7, mix(7, 5.6, ease(p))], [0, 1.45, 0.4], 46);
    },
    // He only eats burnt toast.
    (t, p) => {
      inside(0.75);
      lay(table, [0, 0, 0]);
      lay(toaster, [-1.05, 1.6, -0.5], [0, 0.35, 0], 0.9);
      lay(plate, [0.3, 1.6, 0.4], [0, 0, 0], 1.1);
      lay(slice.group, [0.3, 1.82, 0.4], [0.25, 0, 0], 1);
      const black = clamp((p - 0.35) * 6);
      burn(black);
      loneSpark([0.3, 2.35 + (p < 0.35 ? (0.35 - p) * 5 : Math.abs(Math.sin((p - 0.35) * 14)) * 0.55), 0.5], 1.05, Math.sin(t * 10) * 0.25);
      if (p > 0.35) smoke((p - 0.35) * 1.4, 0.3, 0.1, 0.35);
      hero(1.1, -2.1, -0.2).mood("happy");
      look([0.3, 3.5 - p * 0.3, 5.2 - t * 0.3], [0.2, 2, 0], 46);
    },
    // But the next morning, the sun didn't come.
    (t, p) => {
      space(0.05);
      station.visible = true;
      shine(0, 14, -40, 12.5, { lid: 0, light: 0, mouth: [0.01, 0.01] });
      sun.shut.forEach((line) => (line.visible = false));
      hero(0.2, 0.4, p < 0.55 ? Math.PI - 0.7 : Math.PI * (1 - ease((p - 0.55) * 4)), 0, "spoon").mood("scared");
      if (p < 0.55) bang(t, 15);
      lantern.visible = true;
      lantern.intensity = 26;
      lantern.position.set(2.4, 3.5, 4);
      look([mix(1.8, 0.5, p), 2.3, 10.4 - t * 0.4], [0, 3.3, 0], 55);
    },
    // I banged two pots. I banged Dad's helmet. Dad was in it.
    (t, p) => {
      space(0.1);
      station.visible = true;
      lantern.visible = true;
      lantern.intensity = 34;
      lantern.position.set(1.5, 4, 5);
      shine(0, 14, -40, 12.5, { lid: 0, light: 0, mouth: [0.01, 0.01] });
      sun.shut.forEach((line) => (line.visible = false));
      if (p < 0.34) {
        const hit = Math.sin(t * 15);
        hero(0, 0, 0, 0, "pots").mood("angry").reach(1.05);
        girl.arms[0].rotation.z = 0.35 + hit * 0.25;
        girl.arms[1].rotation.z = -0.35 - hit * 0.25;
        look([0.3, 2.3, 7], [0, 1.9, 0], 50, 0.04, t);
      } else {
        const hit = Math.max(0, Math.sin(t * 9)), end = p > 0.72;
        dad.at(0.75, -0.2, -0.1).mood("scared");
        dad.head.rotation.z = Math.sin(t * 18) * (end ? 0.1 : 0.22);
        dad.rotation.z = Math.sin(t * 9) * 0.05;
        hero(-1.15, 0.2, 0.75, 0.55, "spoon").mood(end ? "happy" : "angry").reach(0.4, end ? 0.5 : 2.2 + hit * 0.5);
        held.visible = false;
        step.visible = true;
        look(end ? [0.6, 3.2, 6.2] : [0.1, 3, 8], [end ? 0.4 : -0.1, end ? 2.7 : 2.3, 0], 48);
      }
    },
    // It stayed dark.
    (t, p) => {
      space(0.04);
      station.visible = true;
      const far = ease(p * 1.1);
      shine(5, 16, -40, 19, { lid: 0, light: 0.02, mouth: [0.01, 0.01] });
      sun.shut.forEach((line) => (line.visible = false));
      hero(0, 0.4, 0, 0, "spoon").mood("sad");
      lantern.visible = true;
      lantern.intensity = 30;
      lantern.position.set(1.5, 3.5, 4);
      look([mix(1, 3, far), mix(3, 5, far), mix(12, 46, far)], [mix(0, 2, far), mix(2.4, 5, far), -5], 54);
    },
    // Ice grew over the window. Then the door. Then the toast.
    (t, p) => {
      inside(0.32);
      lantern.visible = true;
      lantern.intensity = 24;
      lantern.position.set(1.5, 4.5, 3);
      ice(iceWindow, [0, 4.6, -3.7], p * 2.8);
      ice(iceDoor, [4.6, 2.2, -3.6], (p - 0.4) * 3.6);
      if (p < 0.4) look([0.2, 3.6, 5.4 - t * 0.6], [0, 3.8, -4], 52);
      else if (p < 0.68) look([3.2, 3, 4 - t * 0.3], [4.5, 1.8, -4], 50);
      else {
        lay(table, [0, 0, 0]);
        lay(plate, [0, 1.6, 0.4], [0, 0, 0], 1.2);
        lay(slice.group, [0, 1.84, 0.4], [0.3, 0, 0], 1.1);
        burn(1);
        ice(iceToast, [0, 1.9, 0.75], (p - 0.7) * 5);
        iceToast.scale.setScalar(0.62);
        hero(-0.1, -1.9, 0).mood("sad");
        look([0.4, 4, 5.4], [0, 1.9, 0], 46);
      }
    },
    // Our rocket was frozen. So we took the bathtub.
    (t, p) => {
      space(0.2);
      if (p < 0.42) {
        station.visible = true;
        lay(rocket, [-0.4, 0, -1], [0, 0.2, 0], 0.95);
        ice(iceRocket, [-0.4, 3, 0.35], 1);
        hero(1.35, 1.4, -0.6).mood("sad").reach(0.3, 1.9 + Math.sin(t * 14) * 0.3);
        lantern.visible = true;
        lantern.intensity = 40;
        lantern.position.set(2, 4.5, 5);
        look([0.8, 2.6, 10 - t * 0.5], [0, 2.7, 0], 52);
      } else {
        const q = ease((p - 0.42) * 2);
        station.visible = true;
        voyage(mix(-3, 0.2, q), mix(0.4, 2.2, q), mix(1, 6, q), t, mix(0.2, 0, q), 0, 36);
        look([0.4, 3.8, 15], [0, 3, 3], 48);
      }
    },
    // It was so dark, Button was our only light.
    (t, p) => {
      space(0);
      w["sun"].intensity = 0.25;
      w["fill"].intensity = 0.3;
      voyage(0, Math.sin(t * 1.4) * 0.2, 0, t, 0, 0.2, 34);
      look([mix(1.6, 0, p), 2.7, mix(7.4, 10.8, ease(p))], [0, 1.5, 0], 50);
    },
    // Then something huge moved.
    (t, p) => {
      space(0);
      w["sun"].intensity = 0.4;
      shine(mix(-44, -2, ease(p * 1.1)), 13, -46, 21, { lid: 0, light: 0.03, mouth: [0.01, 0.01] });
      sun.shut.forEach((line) => (line.visible = false));
      voyage(0, 0, 0, t, Math.sin(t * 9) * 0.2 * clamp(p * 3), 0.3, 34);
      dad.head.rotation.y = -0.7;
      girl.head.rotation.y = -0.6;
      look([0.6, 1.9, 11.5], [0, 3.6, 0], 56, 0.05, t);
    },
    // It was the sun. And it was wide awake.
    (t, p) => {
      space(0.03);
      const open = ease((p - 0.2) * 5) - (p > 0.72 && p < 0.77 ? 0.95 : 0);
      shine(0, 6, -40, 15, { lid: open, light: 0.06, mouth: [0.55, 0.35], worry: 1, gaze: [Math.sin(t * 4) * 0.7, -0.1] });
      sun.shut.forEach((line) => (line.visible = false));
      sun.brows.forEach((brow) => (brow.visible = p > 0.25));
      sun.mouth.visible = p > 0.25;
      voyage(0, -7, -13, t, 0, 0.4, 40);
      look([mix(-1.5, 0.5, p), 1, mix(10, 4, p)], [0, 3, -40], 54, p > 0.2 && p < 0.4 ? 0.12 : 0, t);
    },
    // It was looking for something. Behind every planet.
    (t, p) => {
      space(0.32);
      const first = p < 0.5, q = first ? p * 2 : p * 2 - 1, peek = Math.sin(clamp(q * 1.15) * Math.PI);
      const planet = planets[first ? 3 : 1];
      lay(planet, [first ? -5 : 5, 2, -24], [0.2, t * 0.4, 0], 8);
      lay(planets[first ? 0 : 2], [first ? 10 : -10, 21, -60], [0, 0, 0], 4);
      shine(first ? mix(-6, 7.5, peek) : mix(6, -7.5, peek), 4, -40, 10, { lid: 1, light: 0.12, worry: 1, mouth: [0.4, 0.4], gaze: [first ? -0.9 : 0.9, -0.2] });
      sun.mouth.visible = true;
      look([first ? 1 : -1, 2, 8], [0, 0.5, -24], 54);
    },
    // It even looked under a moon.
    (t, p) => {
      space(0.35);
      const up = p < 0.68 ? ease(p * 3) : 1 - ease((p - 0.68) * 7);
      shine(0, -1, -34, 10, { lid: 1, light: 0.14, worry: 1, mouth: [0.4, 0.4], gaze: [Math.sin(t * 9) * 0.6, 0.7 * up - 0.4] });
      sun.mouth.visible = true;
      lay(moon, [0, mix(3.6, 13.4, up), -22], [0, 0, up * 0.5 + Math.sin(t * 5) * 0.06], 4.4);
      lay(planets[4], [-14, 20, -70], [0, 0, 0], 4);
      look([0.8, 3, 9], [0, 1, -30], 54, p > 0.8 && p < 0.9 ? 0.15 : 0, t);
    },
    // Then my jar got hot. Button was jumping up and down.
    (t, p) => {
      space(0.05);
      if (p < 0.5) {
        voyage(-1, 0, 0, t, 0, 0.4 + p, 30);
        look([0.4, 3, 7.4 - t * 0.4], [0.1, 1.8, 0], 48);
      } else {
        hero(0, -0.9, 0).mood("scared").reach(0.95);
        jarAt(Math.sin(t * 44) * 0.04, 0.45, 0.4, t, 1, 1, 14);
        lidOff.position.y = 1.35 + Math.max(0, Math.sin(t * 14)) * 0.12;
        look([0.1, 2.8, 6 - p * 0.4], [0, 1.4, 0], 46, 0.03, t);
      }
    },
    // The sparks weren't just sparks. They were the sun's children.
    (t, p) => {
      space(0.15);
      shine(0, 5, -34, 10, { lid: 1, light: 0.2, worry: 1, mouth: [0.5, 0.3], gaze: [Math.sin(t * 2.4) * 0.8, -0.5] });
      sun.mouth.visible = true;
      kids.forEach((one, i) => {
        const a = (i / 12) * Math.PI * 2 + t * 0.35, in_ = ease(p * 1.8 - i * 0.05);
        lay(one, [Math.cos(a) * mix(20, 9.4, in_), 2.8 + Math.sin(a) * mix(22, 9.2, in_), -21], [0, 0, Math.sin(t * 5 + i) * 0.3], 3);
      });
      look([mix(1.5, 0, p), 3, mix(12, 7, ease(p))], [0, 1.5, -30], 54);
    },
    // And I had one in a jar.
    (t, p) => {
      space(0.1);
      const turn = ease((p - 0.15) * 2.4);
      shine(0, 13, -36, 11.5, { lid: 1, light: 0.15, worry: 1, mouth: [0.45, 0.5], gaze: [mix(1, 0, turn), mix(0.4, -1, turn)] });
      sun.mouth.visible = true;
      hero(0, 0, 0).mood("scared").reach(0.95);
      girl.arms[0].rotation.z = 0.4;
      girl.arms[1].rotation.z = -0.4;
      lay(tub, [0, -0.75, 0]);
      jarAt(0, 0.62, 0.95, t, 0.75, 0.8, 14);
      look([0.3, 2.1, 9 - p * 0.7], [0, 3.5, 0], 56);
    },
    // I opened the lid. "Sorry," I whispered. "He likes toast."
    (t, p) => {
      if (p < 0.72) {
        space(0.12);
        hero(0, -0.4, 0).mood(p > 0.3 ? "sad" : "calm").reach(1);
        girl.head.rotation.x = p > 0.3 ? -0.15 : 0.15;
        jarAt(0, 0.7, 0.95, t, 0.85, 0.6, 14);
        const up = ease((p - 0.1) * 4);
        lidOff.position.set(up * 0.9, 1.35 + up * 0.55, 0);
        lidOff.rotation.z = -up * 1;
        lay(tub, [0, -0.75, -0.3]);
        lay(button.group, [-mix(0, 0.95, ease((p - 0.3) * 2)), mix(1.2, 2.6, ease((p - 0.3) * 2)) + Math.sin(t * 5) * 0.08, 1.1], [0, 0, Math.sin(t * 4) * 0.2], 0.9);
        look([mix(-0.8, 0.3, p), 2.6, 6.4 - p * 0.8], [0, 2, 0], 47);
      } else {
        const q = (p - 0.72) / 0.28;
        space(0.12);
        shine(0, 8, -40, 13, { lid: 1, light: 0.18, worry: 1, mouth: [0.6, 0.8], gaze: [0, -0.6] });
        sun.mouth.visible = true;
        const fly = (k: number): Vec => [Math.sin(k * 5) * 1.6 * (1 - k), mix(1, 6, k), mix(2, -26, k)];
        loneSpark(fly(q * q), 1.3, t * 9);
        kids.slice(0, 7).forEach((one, i) => { const k = q * q - (i + 1) * 0.035; lay(one, fly(Math.max(0, k)), [0, 0, i], 0.75 - i * 0.09); one.visible = k > 0; });
        hero(0, 3.4, Math.PI, -1.4).reach(2.6);
        look([0, 2.4, 11], [0, 3.4, -8], 56);
      }
    },
    // Whoosh. It was morning everywhere.
    (t, p) => {
      const q = ease((p - 0.12) * 2.4);
      space(q);
      shine(0, 7, -40, 10 + q * 2.4 + Math.sin(clamp(p * 3) * Math.PI) * 2, { lid: 1, light: mix(0.2, 1, q), mouth: [1.1, 0.4 + q * 0.7] });
      sun.mouth.visible = true;
      flash.visible = q > 0 && q < 0.995;
      flash.position.set(0, 7, -40);
      flash.scale.setScalar(12 + q * 70);
      (flash.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - q);
      planets.forEach((one, i) => lay(one, [[-13, 13, -14, 14, -4][i], [22, 20, -7, -5, -10][i], -34 - (i % 2) * 8], [0.2, t * 0.6, 0], [3.4, 3, 3.6, 3, 2.6][i]));
      kids.slice(0, 8).forEach((one, i) => { const a = (i / 8) * Math.PI * 2 + t; lay(one, [Math.cos(a) * 15 * q, 7 + Math.sin(a) * 16 * q, -26], [0, 0, 0], 2.4); });
      look([0, 2, mix(4, 14, q)], [0, 3.6, -40], 58, q > 0 && q < 0.7 ? 0.3 : 0, t);
    },
    // Now Button comes over for breakfast every day.
    (t, p) => {
      inside(1);
      shine(0, 9, -40, 9, { lid: 1, light: 1, mouth: [1, 0.5] });
      lay(table, [0, 0, 0.4]);
      const hop = Math.abs(Math.sin(t * 7)) * 0.25;
      loneSpark([-0.95, 2.45 + hop, -0.9], 2.7, Math.sin(t * 5) * 0.12);
      dad.at(1.05, -1.1, -0.2, -0.2).mood("laugh").reach(1.4 + Math.sin(t * 8) * 0.2, 0.7);
      lay(plate, [-0.7, 1.6, 0.9], [0, 0, 0], 0.95);
      lay(slice.group, [-0.7, 1.8 + (p > 0.5 ? hop * 0.8 : 0), 0.9], [0.3, 0, 0], 0.85);
      burn(1);
      lay(toaster, [0.75, 1.6, 0.8], [0, -0.3, 0], 0.8);
      look([mix(-0.8, 0.6, p), 3.4, 8.2 - t * 0.35], [0, 2.4, 0], 48);
    },
    // But I don't wake up the sun anymore.
    (t, p) => {
      inside(mix(0.25, 0.85, p));
      shine(0, mix(-5, 7, ease(p)), -40, 9, { lid: 0.9, light: 1, mouth: [0.9, 0.4] });
      lay(bed, [0, 0, -0.2]);
      lay(quilt, [0, 1.45 + Math.sin(t * 3) * 0.04, 0.55]);
      hero(0, 0.95, 0, 1.0).mood("calm");
      girl.rotation.x = -1.1;
      girl.head.rotation.z = 0.15;
      girl.face!.map = asleep;

      look([mix(1.2, 0.3, p), 5, 6.6 - p * 0.5], [0, 2.3, -1.4], 50);
    },
    // Because this morning, bang, bang, bang. Button did it.
    (t, p) => {
      inside(0.9);
      shine(0, 8, -40, 9, { lid: 1, light: 1, mouth: [1.1, 0.7] });
      lay(bed, [-0.6, 0, -0.2]);
      const hop = Math.abs(Math.sin(t * 10)), awake2 = p > 0.36;
      lay(table, [1.75, 0, 0.9], [0, 0, 0], 0.62);
      table.scale.y = 0.8;
      lay(loose, [1.75, 1.7, 0.9], [Math.PI, 2.4, Math.sin(t * 20) * 0.05], 1);
      loneSpark([1.75, 2.42 + hop * 0.65, 0.95], 1.5, Math.sin(t * 10) * 0.3);
      lay(quilt, [-0.6, 1.4, 0.85]);
      hero(-0.6, awake2 ? -0.5 : 0.95, awake2 ? 0.45 : 0, awake2 ? 0.45 + Math.max(0, 0.12 - (p - 0.36)) * 3 : 1).mood(awake2 ? "scared" : "calm");
      girl.legs.forEach((leg) => (leg.rotation.x = awake2 ? -1.5 : 0));
      if (awake2) girl.reach(p > 0.7 ? 1.2 : 2.6);
      else {
        girl.rotation.x = -1.1;
        girl.face!.map = asleep;
      }
      if (p < 0.36) look([1, 4.7, 8], [0.65, 2, -0.4], 50, 0.04, t);
      else look([0.8, 3.2, mix(9.2, 7.8, (p - 0.36) * 1.6)], [0.65, 2, 0], 50, 0.04, t);
    },
  ];
}
