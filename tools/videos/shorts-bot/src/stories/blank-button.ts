// "Never press the button with no number": one function per scene in the script, in the same order.
import * as THREE from "three";
import { World, add, ball, block, glow, paint, person, picture, type Shot, type Vec } from "../world";

const clamp = (p: number) => Math.min(1, Math.max(0, p));
const mix = (a: number, b: number, p: number) => a + (b - a) * clamp(p);
const ease = (p: number) => 1 - (1 - clamp(p)) ** 3;
const X = 600; // Every set stands here, one shown at a time.

/** The same pattern on a smaller piece of wall, so it isn't squashed. */
const fewer = (map: THREE.Texture, across: number, up: number) => { const copy = map.clone(); copy.repeat.set(across, up); return copy; };
const tiles = (a: string, b: string, line: string, repeat: [number, number]) => picture(256, (c) => {
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    c.fillStyle = (x + y) % 2 ? a : b;
    c.fillRect(x * 128, y * 128, 128, 128);
    c.strokeStyle = line; c.lineWidth = 5; c.strokeRect(x * 128, y * 128, 128, 128);
  }
}, repeat);
const label = (text: string, back: string, ink: string, size = 120) => new THREE.MeshStandardMaterial({
  map: picture(256, (c) => {
    c.fillStyle = back; c.fillRect(0, 0, 256, 256);
    c.fillStyle = ink; c.font = `900 ${size}px Inter, Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 128, 134);
  }),
});

function towels(count: number) {
  const group = new THREE.Group();
  for (let i = 0; i < count; i++) {
    add(group, block(1.25, 0.2, 0.85, 0.09), paint(["#ffffff", "#ffe3ee", "#fff7e0"][i % 3]), [Math.sin(i * 2.1) * 0.05, 0.1 + i * 0.2, Math.cos(i * 1.7) * 0.04], [0, Math.sin(i * 3.3) * 0.08, 0]);
    add(group, block(0.18, 0.205, 0.87, 0.05), paint("#7a5ae0"), [0.35 + Math.sin(i * 2.1) * 0.05, 0.1 + i * 0.2, Math.cos(i * 1.7) * 0.04]);
  }
  return group;
}

function phone(color: string) {
  const group = new THREE.Group();
  add(group, block(0.95, 0.34, 0.75, 0.12), paint(color, { roughness: 0.35 }), [0, 0.17, 0]);
  add(group, new THREE.CylinderGeometry(0.22, 0.24, 0.1, 20), paint("#fff4e0"), [0, 0.38, 0.08]);
  const handset = new THREE.Group();
  add(handset, block(1.15, 0.18, 0.24, 0.08), paint(color, { roughness: 0.35 }), [0, 0.1, 0]);
  for (const x of [-0.46, 0.46]) add(handset, block(0.28, 0.26, 0.3, 0.1), paint(color, { roughness: 0.35 }), [x, 0, 0]);
  handset.position.set(0, 0.5, -0.12);
  group.add(handset);
  return { group, handset };
}

/** Purple, polite, and as big as a bus. Its eight arms are bent each frame by a curve. */
function octopus() {
  const group = new THREE.Group(), top = new THREE.Group(), skin = paint("#9a4fe0", { roughness: 0.35 });
  group.add(top);
  add(top, ball(2.6), skin, [0, 2.2, 0]).scale.set(1, 1.1, 0.95);
  add(top, ball(2.1), skin, [0, 0.4, 0]).scale.set(1.15, 0.8, 1.05);
  for (const [x, y, r] of [[-1.7, 3.3, 0.35], [1.9, 2.9, 0.28], [-2.1, 2, 0.24], [1.6, 0.5, 0.3]]) add(top, ball(r), paint("#c08af5"), [x, y, 1.45]).scale.z = 0.6;
  const lids: THREE.Mesh[] = [], pupils: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    add(top, ball(0.78), paint("#ffffff", { roughness: 0.2 }), [side * 0.95, 1.75, 2]);
    pupils.push(add(top, ball(0.36), glow("#1b1020"), [side * 0.9, 1.75, 2.55]));
    add(top, ball(0.11), glow("#ffffff"), [side * 0.9 + 0.13, 1.9, 2.9]);
    lids.push(add(top, new THREE.SphereGeometry(0.86, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), paint("#8440c8", { roughness: 0.4 }), [side * 0.95, 1.75, 2]));
    add(top, ball(0.3), paint("#ff8fc8"), [side * 1.7, 0.85, 1.75]).scale.z = 0.4;
  }
  const mouth = add(top, new THREE.TorusGeometry(0.42, 0.1, 8, 20, Math.PI), paint("#4a1470"), [0, 0.75, 2.35]);
  const cap = new THREE.Group(), pink = paint("#ff7fbf", { roughness: 0.3 });
  add(cap, new THREE.SphereGeometry(2.75, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), pink, [0, 0, 0]).scale.y = 0.95;
  for (let i = 0; i < 20; i++) add(cap, ball(0.42), i % 2 ? pink : paint("#ffb3da"), [Math.sin((i / 20) * Math.PI * 2) * 2.68, 0, Math.cos((i / 20) * Math.PI * 2) * 2.68]);
  for (let i = 0; i < 9; i++) add(cap, ball(0.26), paint("#fff0f8"), [Math.sin(i * 2.4) * 1.8, 1.85 + (i % 3) * 0.12, Math.cos(i * 2.4) * 1.8]);
  cap.position.set(0, 3, 0);
  top.add(cap);
  const beads = 22, arms = new THREE.InstancedMesh(ball(1), skin, 8 * beads);
  arms.frustumCulled = false;
  arms.castShadow = true;
  group.add(arms);
  const spot = new THREE.Matrix4();
  /** Where bead s (0 body, 1 tip) of arm i sits. */
  const bend = (curve: (i: number, s: number) => Vec, count = 8, thick = 0.62) => {
    for (let i = 0; i < 8; i++) for (let k = 0; k < beads; k++) {
      const s = k / (beads - 1), [x, y, z] = curve(i, s), r = i < count ? thick * (1 - s * 0.68) : 0;
      arms.setMatrixAt(i * beads + k, spot.makeScale(r, r, r).setPosition(x, y, z));
    }
    arms.instanceMatrix.needsUpdate = true;
  };
  /** shut: 0 eyes wide open, 1 closed. smile: 1 happy, -1 sad. */
  const feel = (shut: number, smile: number, side = 0) => {
    lids.forEach((lid) => (lid.rotation.x = mix(-1.25, 0.95, shut)));
    pupils.forEach((pupil, i) => (pupil.position.x = (i ? 0.95 : -0.95) + side * 0.3));
    mouth.rotation.z = smile > 0 ? Math.PI : 0;
    mouth.position.y = smile > 0 ? 0.9 : 0.6;
    mouth.scale.set(1, Math.max(0.15, Math.abs(smile)), 1);
  };
  return { group, top, cap, bend, feel };
}

export default function blankButton(w: World): Shot[] {
  const stage = new THREE.Group();
  stage.position.x = X;
  w.scene.add(stage);
  const put = <T extends THREE.Object3D>(thing: T) => (w.cast(thing), stage.add(thing), thing);
  const look = (from: Vec, to: Vec, fov = 50, shake = 0, t = 0) => w.look([from[0] + X, from[1], from[2]], [to[0] + X, to[1], to[2]], fov, shake, t);
  const lay = <T extends THREE.Object3D>(thing: T, at: Vec, turn: Vec = [0, 0, 0], size = 1) => {
    thing.visible = true;
    thing.position.set(...at);
    thing.rotation.set(...turn);
    thing.scale.setScalar(size);
    return thing;
  };

  const girl = put(person({ skin: "#f3cfa8", shirt: "#d8232f", pants: "#2b2f55", hair: "#1b1210", outfit: "jacket", trim: "#ffd23f", size: 0.95 }));
  add(girl.head, new THREE.CylinderGeometry(0.4, 0.4, 0.34, 24), paint("#d8232f"), [0.08, 1.08, 0], [0, 0, -0.12]);
  add(girl.head, new THREE.CylinderGeometry(0.415, 0.415, 0.09, 24), paint("#ffd23f"), [0.07, 0.96, 0], [0, 0, -0.12]);
  const mom = put(person({ skin: "#e0ad80", shirt: "#1f8f57", pants: "#1c5e3e", hair: "#8a3d14", style: "bun", outfit: "suit", trim: "#f7f3e8", glasses: true, size: 1.1 }));
  const plum = put(person({ skin: "#f0c090", shirt: "#7d3fc0", pants: "#e8d8f8", style: "bald", outfit: "robe", trim: "#d9b8ff", hair: "#cfc8d8", size: 0.82 }));
  for (const side of [-1, 1]) add(plum.head, block(0.2, 0.3, 0.4, 0.1), paint("#d8d2e0"), [side * 0.45, 0.45, -0.12]);
  add(plum.head, block(0.42, 0.12, 0.12, 0.05), paint("#d8d2e0"), [0, 0.24, 0.45]);

  // The lift doors, with the row of floor lamps above them. The same doors serve every floor.
  const lift = put(new THREE.Group()), brass = paint("#e0a92e", { metalness: 0.5, roughness: 0.3 });
  const panels = [-1, 1].map((side) => {
    const panel = new THREE.Group();
    add(panel, block(1.5, 4, 0.16, 0.03), paint("#c9d2dc", { metalness: 0.35, roughness: 0.35 }), [0, 2, 0]);
    add(panel, block(1.1, 3.4, 0.2, 0.04), paint("#aebac8", { metalness: 0.35, roughness: 0.35 }), [0, 2, 0]);
    panel.position.x = side * 0.75;
    lift.add(panel);
    return panel;
  });
  for (const side of [-1, 1]) add(lift, block(0.45, 4.6, 0.6, 0.06), brass, [side * 1.72, 2.3, 0.05]);
  add(lift, block(4.4, 1.15, 0.6, 0.08), brass, [0, 4.6, 0.05]);
  const lamps = Array.from({ length: 10 }, (_, i) => {
    const x = -1.71 + i * 0.38;
    add(lift, new THREE.PlaneGeometry(0.33, 0.33), label(String(i + 1), "#3a2418", "#ffe9a8", 150), [x, 4.42, 0.37]);
    return add(lift, new THREE.CylinderGeometry(0.13, 0.13, 0.08, 16), new THREE.MeshBasicMaterial({ color: "#5a3a1a" }), [x, 4.82, 0.38], [Math.PI / 2, 0, 0]);
  });
  const cabin = new THREE.Group();
  add(cabin, new THREE.BoxGeometry(3.4, 4.2, 0.1), paint("#e88a5a"), [0, 2.1, -2.6]);
  add(cabin, new THREE.BoxGeometry(3.4, 0.1, 2.6), paint("#7a2a3a"), [0, 0.02, -1.3]);
  for (const x of [-1.65, 1.65]) add(cabin, new THREE.BoxGeometry(0.1, 4.2, 2.6), paint("#d6784a"), [x, 2.1, -1.3]);
  add(cabin, new THREE.BoxGeometry(3.4, 0.1, 2.6), glow("#fff0c8"), [0, 4.2, -1.3]);
  lift.add(cabin);
  const redLight = put(new THREE.PointLight("#ff2a2a", 60, 14, 1.4));
  /** open 0-1, lit: which lamps glow. */
  const doors = (x: number, z: number, open: number, lit: number[] = [1], shake = 0) => {
    lift.visible = true;
    lift.position.set(x, 0, z);
    cabin.visible = true;
    panels.forEach((panel, i) => panel.position.set((i ? 1 : -1) * (0.75 + open * 1.42), 0, shake * (i ? 1 : -1)));
    lamps.forEach((lamp, i) => (lamp.material as THREE.MeshBasicMaterial).color.set(lit.includes(i + 1) ? "#ffe23f" : "#5a3a1a"));
  };

  // Inside the lift: walls around whoever stands before the doors.
  const box = put(new THREE.Group()), sides = put(new THREE.Group());
  for (const x of [-3.1, 3.1]) add(box, new THREE.BoxGeometry(0.2, 7, 10), paint("#d6784a"), [x, 3.5, 3]);
  for (const x of [-2.6, 2.6]) add(box, new THREE.BoxGeometry(1.4, 7, 0.2), paint("#e88a5a"), [x, 3.5, -1.4]);
  add(box, new THREE.BoxGeometry(6.4, 2.4, 0.2), paint("#e88a5a"), [0, 6.2, -1.45]);
  add(box, new THREE.BoxGeometry(6.4, 0.2, 10), paint("#7a2a3a"), [0, -0.1, 3]);
  for (const x of [-3, 3]) add(box, block(0.14, 0.14, 9, 0.05), brass, [x * 0.97, 1.7, 3]);
  for (const x of [-4.6, 4.6]) add(sides, new THREE.BoxGeometry(5.6, 9, 0.2), paint("#e88a5a"), [x, 4.5, 17]);
  add(sides, new THREE.BoxGeometry(6.4, 4, 0.2), paint("#e88a5a"), [0, 7, 16.95]);
  add(sides, new THREE.BoxGeometry(8, 0.1, 8), paint("#7a2a3a"), [0, 0.04, 21]);

  // A wall of buttons, big enough to fill the picture, and one careful finger.
  const plate = put(new THREE.Group());
  add(plate, new THREE.BoxGeometry(16, 16, 0.2), paint("#e88a5a"), [0, 3, -0.4]);
  for (let i = -4; i < 5; i++) add(plate, new THREE.BoxGeometry(0.08, 16, 0.1), paint("#c9683c"), [i * 1.7, 3, -0.28]);
  add(plate, block(3.7, 7.6, 0.4, 0.2), paint("#d5dbe3", { metalness: 0.3, roughness: 0.35 }), [0, 3.1, -0.1]);
  for (let i = 0; i < 10; i++) {
    const at: Vec = [i % 2 ? 0.8 : -0.8, 3 + Math.floor(i / 2) * 0.82, 0.14];
    add(plate, new THREE.CylinderGeometry(0.36, 0.36, 0.2, 28), paint("#fffaf0"), at, [Math.PI / 2, 0, 0]);
    add(plate, new THREE.CircleGeometry(0.29, 24), label(String(i + 1), "#fffaf0", "#2a2030", i > 8 ? 110 : 140), [at[0], at[1], 0.25]).castShadow = false;
  }
  const blank = [2, 0.75].map((y) => {
    const ring = add(plate, new THREE.TorusGeometry(0.52, 0.09, 10, 32), brass, [0, y, 0.12]);
    const knob = add(plate, new THREE.CylinderGeometry(0.45, 0.47, 0.3, 32), new THREE.MeshBasicMaterial({ color: "#fff" }), [0, y, 0.18], [Math.PI / 2, 0, 0]);
    return { ring, knob };
  });
  const finger = put(new THREE.Group());
  add(finger, block(0.75, 0.75, 1.9, 0.16), paint("#d8232f"), [0, 0, 2.3]);
  add(finger, block(0.8, 0.8, 0.25, 0.08), paint("#ffd23f"), [0, 0, 1.4]);
  add(finger, block(0.7, 0.62, 0.7, 0.18), paint("#f3cfa8"), [0, 0, 1.05]);
  add(finger, block(0.24, 0.24, 0.75, 0.1), paint("#f3cfa8"), [-0.18, 0.12, 0.42]);
  const buttons = (first: string, second: string | null, press = 0) => {
    w.reset("room", X);
    w["fill"].intensity = 1.5;
    plate.visible = true;
    (blank[0].knob.material as THREE.MeshBasicMaterial).color.set(first);
    blank[0].knob.position.z = 0.18 - press * 0.14;
    blank[1].ring.visible = blank[1].knob.visible = second !== null;
    if (second) (blank[1].knob.material as THREE.MeshBasicMaterial).color.set(second);
  };

  // The lobby.
  const lobby = put(new THREE.Group());
  add(lobby, new THREE.BoxGeometry(18, 0.2, 20), new THREE.MeshStandardMaterial({ map: tiles("#fff1d6", "#e0705a", "#c98a6a", [9, 10]), roughness: 0.4 }), [0, -0.1, 2]);
  const stripes = picture(256, (c) => { c.fillStyle = "#2f8f9f"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#38a0b0"; c.fillRect(0, 0, 128, 256); }, [10, 1]);
  for (const [wide, x] of [[7.3, -5.35], [9.2, 6.4]]) add(lobby, new THREE.BoxGeometry(wide, 9, 0.3), new THREE.MeshStandardMaterial({ map: stripes }), [x, 4.5, -5]);
  add(lobby, new THREE.BoxGeometry(3.6, 4.2, 0.3), new THREE.MeshStandardMaterial({ map: fewer(stripes, 5, 1) }), [0, 7, -5]);
  for (const x of [-9, 9]) add(lobby, new THREE.BoxGeometry(0.3, 9, 20), paint("#2a8292"), [x, 4.5, 2]);
  add(lobby, new THREE.BoxGeometry(18, 0.3, 20), paint("#f7e6c8"), [0, 9, 2]);
  add(lobby, new THREE.CylinderGeometry(2.6, 2.6, 0.05, 40), paint("#7a2a5a"), [0, 0.03, 0]);
  add(lobby, new THREE.CylinderGeometry(2.1, 2.1, 0.06, 40), paint("#c0457a"), [0, 0.035, 0]);
  for (let i = 0; i < 9; i++) add(lobby, block(3.4, 0.5, 0.9, 0.05), paint(i % 2 ? "#c98a5a" : "#b8794a"), [-6.6, 0.25 + i * 0.5, -0.4 - i * 0.55]);
  for (const x of [-4.85]) for (let i = 0; i < 5; i++) add(lobby, block(0.16, 1.5, 0.16, 0.05), brass, [x, 1.2 + i, -0.4 - i * 1.1]);
  add(lobby, block(0.2, 0.2, 6.6, 0.08), brass, [-4.85, 3.95, -2.6], [0.735, 0, 0]);
  add(lobby, new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), brass, [0, 8.2, 1]);
  for (let i = 0; i < 6; i++) add(lobby, ball(0.26), glow("#fff0b8"), [Math.sin(i * 1.05) * 1, 7.3, 1 + Math.cos(i * 1.05) * 1]);
  add(lobby, new THREE.TorusGeometry(1, 0.07, 8, 28), brass, [0, 7.15, 1], [Math.PI / 2, 0, 0]);
  const desk = put(new THREE.Group());
  add(desk, block(4.4, 1.5, 1.2, 0.1), paint("#8a4a2b"), [0, 0.75, 0]);
  add(desk, block(4.8, 0.18, 1.5, 0.06), paint("#5a2e1a"), [0, 1.58, 0]);
  for (const x of [-1.4, 0, 1.4]) add(desk, block(1.1, 0.9, 0.1, 0.05), paint("#b0643a"), [x, 0.75, 0.6]);
  add(desk, new THREE.CylinderGeometry(0.2, 0.26, 0.12, 20), brass, [1.8, 1.73, 0.3]);
  add(desk, new THREE.SphereGeometry(0.2, 20, 10, 0, 7, 0, Math.PI / 2), paint("#ffe08a", { metalness: 0.6, roughness: 0.2 }), [1.8, 1.79, 0.3]);
  const plant = put(new THREE.Group());
  add(plant, new THREE.CylinderGeometry(0.55, 0.4, 0.9, 16), paint("#ffc145"), [0, 0.45, 0]);
  for (let i = 0; i < 9; i++) add(plant, block(0.3, 1.7, 0.09, 0.04), paint(i % 2 ? "#3fae5a" : "#57c76e"), [Math.sin(i * 2.4) * 0.35, 1.6, Math.cos(i * 2.4) * 0.35], [Math.cos(i * 2.4) * 0.45, i, -Math.sin(i * 2.4) * 0.45]);
  const couch = put(new THREE.Group());
  add(couch, block(3.6, 0.7, 1.5, 0.18), paint("#ffb52e"), [0, 0.55, 0]);
  add(couch, block(3.6, 1.3, 0.45, 0.18), paint("#f59a1f"), [0, 1.2, -0.62]);
  for (const x of [-1.75, 1.75]) add(couch, block(0.45, 1.05, 1.55, 0.18), paint("#f59a1f"), [x, 0.8, 0]);
  const flood = put(new THREE.Group());
  const wet = new THREE.MeshStandardMaterial({ color: "#39a9e8", transparent: true, opacity: 0.8, roughness: 0.12 });
  add(flood, new THREE.BoxGeometry(17.6, 0.3, 19.6), wet, [0, -0.15, 2]).castShadow = false;
  for (let i = 0; i < 16; i++) add(flood, new THREE.TorusGeometry(0.5 + (i % 3) * 0.25, 0.05, 6, 24), glow("#d8f3ff"), [((i * 3.7) % 13) - 6.5, 0.03, ((i * 2.9) % 12) - 3], [Math.PI / 2, 0, 0]).castShadow = false;
  const drops = new THREE.InstancedMesh(ball(1), new THREE.MeshStandardMaterial({ color: "#6fcaf7", roughness: 0.1, emissive: "#1c6fa8", emissiveIntensity: 0.35 }), 260);
  drops.frustumCulled = false;
  put(drops);
  const dot = new THREE.Matrix4();
  /** Many round drops at once; a zero radius hides one. */
  const spray = (where: (i: number) => [number, number, number, number], count = 260) => {
    drops.visible = true;
    for (let i = 0; i < 260; i++) {
      const [x, y, z, r] = i < count ? where(i) : [0, 0, 0, 0];
      drops.setMatrixAt(i, dot.makeScale(r, r, r).setPosition(x, y, z));
    }
    drops.instanceMatrix.needsUpdate = true;
  };
  const stairs = (t: number, strength = 1) => spray((i) => {
    const s = (t * 0.85 + i * 0.0387) % 1, k = s * 9;
    return [-6.6 + Math.sin(i * 7.3) * 1.6, 4.9 - k * 0.52 + Math.abs(Math.sin(k * Math.PI)) * 0.3, -4.9 + k * 0.56 + Math.cos(i * 3.1) * 0.25, (0.16 + (i % 5) * 0.06) * strength];
  });
  const reception = (water = 0, open = 0, lit = [1]) => {
    w.reset("day", X);
    w.clouds.visible = false;
    w.sky.material.uniforms.top.value.set("#1c5f6d");
    w.sky.material.uniforms.low.value.set("#2a8292");
    w["sun"].position.set(X + 5, 16, 18);
    w["sun"].intensity = 2.3;
    w["fill"].intensity = 1.55;
    lobby.visible = true;
    lobby.children[lobbyRoof].visible = false;
    doors(0, -5, open, lit);
    if (water) lay(flood, [0, water, 0]);
  };
  const lobbyRoof = 6;

  // The seventh floor, where Mister Plum lives.
  const corridor = put(new THREE.Group());
  const runner = picture(256, (c) => { c.fillStyle = "#a8264a"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#ffcf5a"; for (const [x, y] of [[64, 64], [192, 192]]) { c.beginPath(); c.moveTo(x, y - 34); c.lineTo(x + 34, y); c.lineTo(x, y + 34); c.lineTo(x - 34, y); c.fill(); } }, [16, 2]);
  add(corridor, new THREE.BoxGeometry(44, 0.2, 9), new THREE.MeshStandardMaterial({ map: runner }), [0, -0.1, 1]);
  const paper = picture(256, (c) => { c.fillStyle = "#f7c66a"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#f2b44a"; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(32 + i * 64, 32 + k * 64 , 14, 0, 7); c.fill(); } }, [9, 2]);
  for (const x of [-11.75, 11.75]) add(corridor, new THREE.BoxGeometry(21.5, 7, 0.3), new THREE.MeshStandardMaterial({ map: paper }), [x, 3.5, -2]);
  add(corridor, new THREE.BoxGeometry(2.2, 3.4, 0.3), new THREE.MeshStandardMaterial({ map: fewer(paper, 1, 1) }), [0, 5.3, -2]);
  add(corridor, new THREE.BoxGeometry(44, 1.1, 0.4), paint("#8a4a2b"), [0, 0.55, -2.2]);
  for (const x of [-15, -10, -5, 5, 10]) {
    add(corridor, block(2.2, 3.6, 0.3, 0.06), paint("#5a2e1a"), [x, 1.8, -1.85]);
    add(corridor, block(1.8, 3.3, 0.4, 0.05), paint("#2f8f9f"), [x, 1.7, -1.8]);
    add(corridor, ball(0.12), brass, [x + 0.65, 1.7, -1.52]);
  }
  for (const x of [-12.5, -7.5, -2.5, 2.5, 7.5]) add(corridor, new THREE.CylinderGeometry(0.22, 0.38, 0.6, 16), glow("#fff0b8"), [x, 4.1, -1.6]);
  for (const x of [-1.15, 1.15]) add(corridor, block(0.3, 3.8, 0.5, 0.05), paint("#5a2e1a"), [x, 1.9, -1.9]);
  add(corridor, block(2.6, 0.3, 0.5, 0.05), paint("#5a2e1a"), [0, 3.75, -1.9]);
  add(corridor, new THREE.BoxGeometry(5, 5, 0.1), paint("#5a2f8a", { emissive: "#5a2f8a", emissiveIntensity: 0.5 }), [0, 2.4, -4.4]);
  const hinge = new THREE.Group();
  hinge.position.set(-1, 0, -1.85);
  add(hinge, block(2, 3.6, 0.2, 0.05), paint("#7d3fc0"), [1, 1.8, 0]);
  add(hinge, ball(0.13), brass, [1.7, 1.75, 0.18]);
  add(hinge, new THREE.PlaneGeometry(0.7, 0.7), label("7", "#ffd23f", "#5a2f8a", 190), [1, 2.7, 0.12]);
  corridor.add(hinge);
  const upstairs = (ajar: number) => {
    w.reset("room", X);
    w["sun"].intensity = 2.4;
    w["fill"].intensity = 1.35;
    corridor.visible = true;
    hinge.rotation.y = ajar * 1.5;
  };

  // The floor between nine and ten.
  const hall = put(new THREE.Group());
  add(hall, new THREE.BoxGeometry(44, 0.2, 50), new THREE.MeshStandardMaterial({ map: tiles("#c8f3ee", "#8fdcd6", "#ffffff", [16, 18]), roughness: 0.25 }), [0, -0.1, 0]);
  add(hall, new THREE.BoxGeometry(44, 22, 0.4), new THREE.MeshStandardMaterial({ map: tiles("#4fc3c9", "#5fd0d3", "#d8fbf8", [14, 7]), roughness: 0.4 }), [0, 11, -14]);
  for (const x of [-16, 16]) add(hall, new THREE.BoxGeometry(0.4, 22, 50), new THREE.MeshStandardMaterial({ map: tiles("#46b5bd", "#55c5ca", "#d8fbf8", [16, 7]) }), [x, 11, 0]);
  for (const x of [-11, 11]) for (const z of [-10, 6]) add(hall, new THREE.CylinderGeometry(0.9, 0.9, 22, 20), paint("#ffe9a8"), [x, 11, z]);
  for (const x of [-6, 0, 6]) add(hall, new THREE.CircleGeometry(1.7, 32), glow("#fff6d0"), [x, 13.5, -13.7]);
  const tub = paint("#ffffff", { roughness: 0.18 });
  add(hall, block(17, 2.9, 1, 0.45), tub, [0, 1.75, 4.2]);
  add(hall, block(17, 2.9, 1, 0.45), tub, [0, 1.75, -7.2]);
  for (const x of [-8.3, 8.3]) add(hall, block(1, 2.9, 12.3, 0.45), tub, [x, 1.75, -1.5]);
  add(hall, block(16.4, 0.5, 11.4, 0.2), tub, [0, 0.55, -1.5]);
  for (const x of [-7, 7]) add(hall, ball(0.7), brass, [x, 0.3, 4.2]);
  add(hall, new THREE.CylinderGeometry(0.45, 0.45, 5, 16), brass, [-6.2, 5, -7.6]);
  add(hall, new THREE.TorusGeometry(1.2, 0.42, 12, 20, Math.PI), brass, [-6.2, 7.5, -6.4], [0, Math.PI / 2, 0]);
  for (const x of [-7.6, -4.8]) add(hall, ball(0.6), paint(x < -7 ? "#ff5a4e" : "#3f8fe8"), [x, 4.6, -7.2]);
  const bath = put(new THREE.Group());
  const whirl = new THREE.MeshStandardMaterial({ roughness: 0.15, map: picture(512, (c) => {
    c.fillStyle = "#38b6ea"; c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "#b9ecff"; c.lineWidth = 16; c.lineCap = "round";
    for (let arm = 0; arm < 4; arm++) { c.beginPath(); for (let i = 0; i < 60; i++) { const a = arm * 1.57 + i * 0.1, r = 14 + i * 4.2; c.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } c.stroke(); }
  }) });
  const pool = add(bath, new THREE.CircleGeometry(9.8, 48), whirl, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  add(bath, new THREE.BoxGeometry(15.8, 0.05, 10.6), paint("#38b6ea", { roughness: 0.15 }), [0, -0.06, 0]);
  pool.scale.set(0.52, 0.52, 1);
  const foam = put(new THREE.InstancedMesh(ball(1), paint("#ffffff", { roughness: 0.4, emissive: "#b8d8ff", emissiveIntensity: 0.25 }), 90));
  foam.frustumCulled = false;
  const steam = [0, 1, 2, 3, 4, 5].map(() => {
    const cloud = put(new THREE.Mesh(ball(1.5), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.2, depthWrite: false })));
    return cloud;
  });
  const wall = put(new THREE.Group()), piles = [7, 10, 13].map((n) => towels(n));
  for (let i = 0; i < 20; i++) {
    const one = piles[(i * 2) % 3].clone();
    one.position.set((i % 2) * 0.35, 0, -i * 1.05);
    one.rotation.y = Math.PI / 2 + Math.sin(i * 5) * 0.2;
    one.scale.set(1, 1.15, 1.4);
    wall.add(one);
  }
  const crack = put(new THREE.Group());
  for (let i = 0; i < 7; i++) add(crack, new THREE.BoxGeometry(0.75, 0.03, 0.26 - Math.abs(i - 3) * 0.05), glow("#14304a"), [-1.9 + i * 0.62, 0.02, (i % 2 ? 1 : -1) * 0.14], [0, i % 2 ? 0.55 : -0.55, 0]).castShadow = false;
  const rag = put(towels(2));
  const octo = octopus();
  put(octo.group);
  const plug = put(new THREE.Group());
  add(plug, new THREE.CylinderGeometry(1, 0.8, 0.7, 24), paint("#2a2a38"), [0, 0, 0]);
  add(plug, new THREE.TorusGeometry(0.4, 0.1, 8, 20), brass, [0, 0.6, 0]);
  for (let i = 0; i < 8; i++) add(plug, new THREE.TorusGeometry(0.2, 0.06, 6, 14), brass, [0.1 * Math.sin(i), -0.6 - i * 0.32, 0], [0, i * 1.57, 0]);
  const phones = ["#e8322f", "#ffd23f", "#2fae4f", "#2f7fe0", "#ff8a2a", "#ff7fbf", "#35c4c0", "#f4f1ea"].map((color) => phone(color));
  for (const one of phones) put(one.group);

  const bathroom = (t: number, level = 2.75, bubbles = 1) => {
    w.reset("day", X);
    w.clouds.visible = false;
    w.sky.material.uniforms.top.value.set("#5fd0d3");
    w.sky.material.uniforms.low.value.set("#d8fbf8");
    w["sun"].position.set(X + 8, 22, 20);
    w["sun"].intensity = 2.2;
    w["fill"].intensity = 1.6;
    w.scene.fog = new THREE.Fog("#d8fbf8", 34, 90);
    hall.visible = true;
    lay(bath, [0, level, -1.5]);
    pool.rotation.z = t * 0.4;
    pool.visible = false;
    foam.visible = bubbles > 0;
    for (let i = 0; i < 90; i++) {
      const r = bubbles * (0.4 + ((i * 7) % 5) * 0.16);
      foam.setMatrixAt(i, dot.makeScale(r, r * 0.8, r).setPosition(((i * 4.37) % 15) - 7.5, level + 0.1 + Math.sin(t * 2 + i) * 0.08, ((i * 2.71) % 10) - 6.4));
    }
    foam.instanceMatrix.needsUpdate = true;
    steam.forEach((cloud, i) => lay(cloud, [-6 + i * 2.5 + Math.sin(t + i), 4.5 + ((t * 0.9 + i * 1.7) % 6), -4], [0, 0, 0], 1 + (i % 3) * 0.3));
  };
  /** Arms resting over the tub edge, tips waving. */
  const lounge = (t: number, energy = 1) => (i: number, s: number): Vec => {
    const side = i < 4 ? -1 : 1, k = i % 4;
    return [side * (1.2 + s * (1.8 + k * 1.15)), -0.4 + Math.sin(s * Math.PI) * (1.2 + k * 0.7) + s * s * (k * 0.9) + Math.sin(t * 3 * energy + i * 1.3 + s * 4) * 0.45 * s * energy, 1.4 - k * 0.9 + s * (1.6 - k * 0.7)];
  };
  const swim = (x: number, y: number, z: number, turn = 0, size = 1) => {
    lay(octo.group, [x, y, z], [0, turn, 0], size);
    octo.top.rotation.set(0, 0, 0);
    octo.top.position.set(0, 0, 0);
    octo.cap.rotation.set(-0.12, 0, 0);
  };
  const bubble = put(new THREE.Mesh(ball(0.5), new THREE.MeshStandardMaterial({ color: "#d8f3ff", transparent: true, opacity: 0.5, roughness: 0.05, emissive: "#8fd3ff", emissiveIntensity: 0.4 })));
  add(bubble, ball(0.09), glow("#ffffff"), [0.2, 0.22, 0.36]);
  const front = put(new THREE.Group());
  for (const x of [-2.3, 2.3]) add(front, block(0.7, 5, 0.7, 0.08), brass, [x, 2.5, 0]);
  add(front, block(5.4, 1.3, 0.8, 0.1), paint("#d8232f"), [0, 5.4, 0]);
  const hotel = picture(512, (c) => { c.fillStyle = "#d8232f"; c.fillRect(0, 0, 512, 512); c.fillStyle = "#ffe9a8"; c.font = "900 120px Inter, Arial"; c.textAlign = "center"; c.fillText("HOTEL", 256, 296); });
  hotel.repeat.set(1, 0.26); hotel.offset.set(0, 0.37);
  add(front, new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshStandardMaterial({ map: hotel }), [0, 5.4, 0.42]);
  add(front, new THREE.BoxGeometry(20, 0.1, 8), paint("#8d93a8"), [0, 0.02, 4.4]);
  add(front, new THREE.BoxGeometry(3.4, 0.12, 8), paint("#c0457a"), [0, 0.04, 4.4]);
  const carried = put(towels(16)), stacks = [5, 8, 11].map((n) => put(towels(n)));
  const cross = (who: typeof mom) => {
    who.reach(1.15);
    who.arms[0].rotation.z = 0.95;
    who.arms[1].rotation.z = -0.95;
  };
  const hips = (who: typeof mom) => {
    who.reach(-0.35);
    who.arms[0].rotation.z = -0.55;
    who.arms[1].rotation.z = 0.55;
  };

  return [
    // Never press the elevator button with no number.
    (t, p) => {
      const pulse = 0.75 + Math.sin(t * 6) * 0.25;
      buttons("#ffffff", null);
      (blank[0].knob.material as THREE.MeshBasicMaterial).color.setRGB(1, 0.62 + pulse * 0.3, pulse * 0.35);
      const off = mix(2.6, 0.5, ease(p * 2.6)) + Math.sin(t * 30) * 0.02 * (p > 0.4 ? 1 : 0);
      lay(finger, [0.05 + off * 0.7, 2 - off * 0.3, 0.3 + off * 0.6], [0.45, 0.85, 0], 0.9);
      look([mix(-1.4, -0.5, p), mix(2.8, 2.5, p), mix(8.6, 6.6, p)], [0.1, 1.9, 0], 46);
    },
    // That's Mom's only rule.
    (t) => {
      reception();
      mom.at(1.05, -1.4, -0.15).mood("angry");
      cross(mom);
      mom.head.rotation.x = 0.1;
      girl.at(-1, -0.6, 0.45).mood("happy");
      girl.head.rotation.x = Math.sin(t * 17) * 0.22;
      lay(plant, [3.2, 0, -4]);
      look([0.2, 2.2, 7.6 - t * 0.6], [0, 1.95, -1], 48);
    },
    // I carry towels at our hotel. All of them go to Mister Plum.
    (t) => {
      upstairs(0);
      const x = -6 + t * 1.7;
      girl.at(x, 0.9, 0.75).mood("scared").run(t, 10, 0.6).reach(1.35);
      lay(carried, [x + 0.62, 1.5 + Math.abs(Math.sin(t * 10)) * 0.08, 1.55], [Math.sin(t * 5) * 0.03, 0.75, Math.sin(t * 5) * 0.07], 0.95);
      girl.head.rotation.set(0, -0.55, 0.12);
      look([x + 0.7, 2.6, 9.8], [x + 0.35, 2.4, 0], 48);
    },
    // "More towels," he says. Every hour.
    (t, p) => {
      const ajar = p < 0.2 ? ease(p * 6) : 1 - ease((p - 0.72) * 6), grab = ease((p - 0.4) * 5), back = ease((p - 0.55) * 4);
      upstairs(ajar);
      plum.at(0.15, mix(-1.7, -3.2, back), 0).mood(p < 0.45 ? "angry" : "happy").reach(p < 0.3 ? 0.5 : 1.5);
      plum.head.rotation.x = p < 0.4 ? Math.sin(t * 20) * 0.1 : 0;
      girl.at(1.6, 0.6, -2.3 + p * 1.6).mood(p > 0.6 ? "sad" : "calm").reach(p < 0.45 ? 1.4 : 0.2);
      lay(carried, [mix(0.95, 0.15, grab), 1.25, mix(-0.3, -0.95, grab) - back * 1.5], [0, 0.2, Math.sin(t * 9) * 0.03], 0.78);
      look([mix(-0.4, 0.4, p), 2.5, 8.4 - t * 0.3], [0.6, 1.9, -1], 48, p > 0.86 && p < 0.95 ? 0.1 : 0, t);
    },
    // Ten towels. Fifty towels. Nobody is that wet.
    (t, p) => {
      upstairs(0.95);
      stacks.forEach((stack, i) => {
        const q = p * 4.2 - i * 0.85;
        if (q > 0 && q < 1.15) lay(stack, [mix(4.4, 0, q * 1.4), 0.1 + Math.abs(Math.sin(q * 9)) * 0.25, mix(0.6, -3.4, (q - 0.55) * 2)], [0, 0, Math.sin(q * 9) * 0.06], 1);
      });
      const done = p > 0.6;
      if (done) lay(carried, [1.6, 0, 0.1], [0, 0.2, 0], 0.9);
      girl.at(done ? 0.1 : -1.6, 0.9, done ? 0.25 : 0.9).mood(done ? "calm" : "scared").reach(done ? 0.9 : 1.6);
      if (done) girl.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.7));
      girl.head.rotation.z = done ? 0.18 : 0;
      look(done ? [0.4, 2.3, 7 - p] : [0.4, 2.7, 9.4 - t * 0.3], [0.35, 1.8, 0], 48);
    },
    // Then our lobby ceiling started to drip.
    (t, p) => {
      reception();
      lay(desk, [0, 0, 1.4]);
      lay(phones[0].group, [-1.4, 1.67, 1.5], [0, 0.2, 0]);
      phones[0].handset.position.y = 0.5;
      phones[0].handset.rotation.set(0, 0, 0);
      const hit = p > 0.55;
      girl.at(0, 0).mood(hit ? "scared" : "calm");
      girl.head.rotation.x = hit ? -0.35 : 0.12;
      const fall = clamp((p - 0.2) / 0.35);
      spray((i) => {
        if (i === 0) return hit ? [0, 0, 0, 0] : [0, mix(6.4, 2.45, fall * fall), 0.5, 0.15];
        const q = (p - 0.55) * 3, a = i * 0.8;
        return hit && q < 0.8 ? [Math.cos(a) * q * 0.9, 2.5 + Math.sin(q * 4) * 0.4 - q * 0.4, 0.55 + Math.sin(a) * q * 0.3, 0.05] : [0, 0, 0, 0];
      }, 9);
      look([0.2, mix(4, 2.8, p * 2), mix(8, 6, p)], [0, mix(3.1, 2.2, p * 2), 0], 48);
    },
    // It tasted like soap.
    (t, p) => {
      reception();
      girl.at(0, 0).mood(p < 0.3 ? "calm" : p < 0.7 ? "scared" : "angry");
      girl.head.rotation.x = p < 0.3 ? Math.sin(t * 14) * 0.08 : 0;
      const q = clamp((p - 0.3) / 0.35);
      if (p > 0.3) lay(bubble, [mix(0, 0.5, (p - 0.6) * 2.4), 2.15 + Math.max(0, p - 0.6) * 1.9, 0.62 + q * 0.3], [0, 0, 0], 0.1 + q * 0.8);
      lay(plant, [2.7, 0, -3.6]);
      look([0.1, 2.35, 4.4 - t * 0.2], [0, 2.1, 0], 46);
    },
    // "More towels! Hurry!"
    (t, p) => {
      reception();
      lay(desk, [0, 0, 1.4]);
      const hop = p < 0.45 ? Math.abs(Math.sin(t * 16)) * 0.45 : 0, up = ease((p - 0.45) * 5);
      lay(phones[0].group, [0, 1.67 + hop, 1.6], [0, Math.sin(t * 40) * 0.12 * (hop ? 1 : 0), Math.sin(t * 33) * 0.15 * (hop ? 1 : 0)], 1.35);
      phones[0].handset.position.set(0, mix(0.5, 1.15, up) + (up > 0.9 ? Math.abs(Math.sin(t * 25)) * 0.06 : 0), mix(-0.12, -0.35, up));
      phones[0].handset.rotation.set(0, 0, up * 0.25);
      girl.at(0, 0).mood("scared").reach(p < 0.45 ? 2.4 : 1.55);
      if (p > 0.45) girl.arms.forEach((arm, i) => (arm.rotation.z = (i ? -1 : 1) * 0.55));
      spray((i) => [Math.sin(i * 5) * 3.2, 7 - ((t * 7 + i * 1.3) % 6), -1.6 + (i % 3) * 0.6, 0.08], 18);
      look([mix(0.9, 0.2, p), 2.8, 6.6 - t * 0.4], [0, 2.2, 0.4], 48, p < 0.45 ? 0.05 : 0, t);
    },
    // The drip became a waterfall.
    (t, p) => {
      reception(mix(0.05, 0.7, p));
      stairs(t);
      const q = ease(p * 1.3);
      lay(plant, [mix(-5.6, -1.6, q), mix(0.1, 0.65, p), mix(1.2, 3, q)], [Math.sin(t * 4) * 0.25, t, 0.5 + Math.sin(t * 5) * 0.2]);
      girl.at(-2.9, 0, -0.7).mood("scared").reach(2.5 + Math.sin(t * 16) * 0.3);
      look([mix(-0.6, -2.4, p), 3.6, mix(11.5, 9.5, p)], [-4.5, 2.4, -1], 54, 0.04, t);
    },
    // Mom floated by on the couch. "Don't press it!" she shouted.
    (t, p) => {
      reception(1.1);
      stairs(t);
      const x = mix(-2.8, 1.7, p), bob = Math.sin(t * 3.2) * 0.12;
      lay(couch, [x, 0.75 + bob, 0], [Math.sin(t * 2.4) * 0.05, 0.12, Math.sin(t * 3) * 0.06]);
      mom.at(x, -0.1, 0.1, 0.72 + bob).mood("angry").reach(0.7, 2.35 + Math.sin(t * 12) * 0.12);
      mom.legs.forEach((leg) => (leg.rotation.x = -1.45));
      girl.at(p < 0.5 ? 2 : -1.4, 2.6, p < 0.5 ? Math.PI + 0.7 : Math.PI - 0.5).mood("scared");
      lay(plant, [3.8, 0.8, -2], [0.3, t * 0.5, 0.5]);
      if (p < 0.5) look([0.5, 3.1, 10.8], [0.2, 2.3, 0], 50);
      else look([x - 0.6, 3.1, 6.6], [x, 2.7, 0], 48, 0.02, t);
    },
    // So I pressed it.
    (t, p) => {
      if (p < 0.45) {
        reception(1.1, 1);
        girl.at(mix(0.9, 0, p * 2), mix(0.5, -5.8, p * 2.2), Math.PI + 0.1).mood("angry").run(t, 13, 0.7);
        stairs(t);
        look([1.2, 3, 5.4 - t], [0, 2.1, -4], 50);
      } else {
        const q = (p - 0.45) / 0.55, down = q > 0.32;
        buttons(down ? "#ff1f2e" : "#fff0b0", null, down ? 1 : 0);
        if (down) {
          redLight.visible = true;
          redLight.position.set(0, 2, 1.6);
          redLight.intensity = 9;
        }
        const off = mix(2.6, down ? 0 : 0.1, ease(q * 3.4));
        lay(finger, [0.25 + off * 0.7, 1.9 - off * 0.3, 0.32 + off * 0.6], [0.45, 0.85, 0], 0.9);
        look([-0.6, 2.4, 6.4 - q * 0.5], [0.1, 1.75, 0], 46, down && q < 0.55 ? 0.08 : 0, t);
      }
    },
    // The elevator stopped between nine and ten.
    (t, p) => {
      w.reset("room", X);
      w["sun"].intensity = p > 0.45 && Math.sin(t * 40) > 0.2 ? 0.7 : 2;
      w["fill"].intensity = p > 0.45 && Math.sin(t * 40) > 0.2 ? 0.6 : 1.3;
      const at = p < 0.45 ? Math.ceil(p * 20) : Math.sin(t * 22) > 0 ? 9 : 10;
      box.visible = true;
      doors(0, -1.4, 0, [at], p > 0.45 ? Math.sin(t * 50) * 0.05 : 0);
      girl.at(0, 0, p < 0.6 ? Math.PI : Math.PI * (1 - ease((p - 0.6) * 5))).mood("scared").reach(p > 0.45 ? 0.9 : 0);
      girl.arms.forEach((arm, i) => (arm.rotation.z = p > 0.45 ? (i ? 1 : -1) * 0.8 : 0));
      girl.head.rotation.x = p < 0.6 ? -0.4 : 0;
      look([0.2, 2.5, mix(8, 6.6, p)], [0, mix(3.3, 2.7, p), -1], 50, p > 0.45 && p < 0.7 ? 0.14 : 0, t);
    },
    // There were no rooms. Just one bathtub, as big as a pool.
    (t, p) => {
      bathroom(t);
      const q = ease(p * 1.8);
      doors(0, 17, q, []);
      cabin.visible = false;
      sides.visible = true;
      girl.at(-0.35, 18.2 - ease((p - 0.45) * 1.6) * 3.4, Math.PI).mood("scared");
      if (p > 0.45) girl.run(t, 9, 0.5);
      look([0, 2.9, mix(24, 20.4, p)], [0, 2.7, 6], 54);
    },
    // A long purple arm came out of the bubbles. Then seven more.
    (t, p) => {
      bathroom(t);
      girl.at(0, 8.4, Math.PI).mood("scared").reach(p > 0.55 ? 2.5 : 0.3);
      lay(octo.group, [0, 2.2, -2.4]);
      octo.top.visible = false;
      const one = ease(p * 2.6), all = ease((p - 0.55) * 3);
      octo.bend((i, s) => {
        const up = i === 0 ? one : all, x = i === 0 ? 0 : (i - 4 + (i > 3 ? 1 : 0)) * 1.75;
        return [x + Math.sin(s * 3 + t * 2.6 + i) * 0.9 * s, -5.4 + up * (4.6 + s * (7 + (i % 3))) - s * 1.4 * (1 - up), 1.4 - (i % 2) * 2 + Math.cos(s * 4 + t * 2 + i) * 0.5 * s];
      }, 8, 0.6);
      look([mix(1.2, 0, p), mix(3.6, 4.2, p), mix(14, 17.5, ease(p * 1.4))], [0, mix(5, 5.4, p), -2], 56);
    },
    // It was an octopus. In a shower cap.
    (t, p) => {
      bathroom(t);
      const up = ease(p * 2.4);
      swim(0, mix(-3.6, 3.4, up), -1.6);
      octo.top.visible = true;
      const blink = [0.52, 0.62].some((at) => p > at && p < at + 0.05);
      octo.feel(blink ? 1 : 0.1, 0.35);
      octo.cap.rotation.set(-0.12, 0, Math.sin(t * 13) * 0.13 * (1 - clamp((p - 0.55) * 2)));
      octo.bend(lounge(t));
      spray((i) => { const q = p * 2 - (i % 5) * 0.06, a = i * 0.63; return q > 0 && q < 1.1 ? [Math.cos(a) * (2.5 + q * 3), 3 + Math.sin(q * 2.9) * 3.4, -1 + Math.sin(a) * (2 + q * 2), 0.2 * (1.1 - q)] : [0, 0, 0, 0]; }, 60);
      look([0.6 - p, mix(4.8, 5.6, p), mix(15.5, 11.6, p)], [0, mix(4.6, 5, p), -1], 52);
    },
    // And there was Mister Plum, pushing towels into a crack in the floor.
    (t, p) => {
      bathroom(t);
      swim(-1, 3.4, -2.6, 0.2);
      octo.top.visible = true;
      octo.feel(0.2, 0.3, 0.8);
      octo.bend(lounge(t));
      lay(crack, [0, 0.02, 9.2], [0, 0, 0], 1.1);
      lay(wall, [4, 0, 14]);
      const push = Math.sin(t * 9);
      plum.at(0.2, 7.5).mood("scared").reach(1 + push * 0.35);
      plum.rotation.x = 0.35 + push * 0.12;
      plum.head.rotation.x = -0.3;
      lay(rag, [0.2, 0.1 + push * 0.08, 8.9], [0.1, 0.2, push * 0.1], 1.1);
      spray((i) => { const s = (t * 1.6 + i * 0.137) % 1, a = i * 2.4; return [((i % 7) - 3) * 0.6 + Math.sin(a) * s * 0.7, Math.sin(s * Math.PI) * 1.5, 9.3 + Math.cos(a) * s * 0.8, 0.065]; }, 60);
      if (p < 0.5) look([0.7, 2.6, 16.2], [0, 2.2, 7], 50);
      else look([-0.6, 2, 13.4 - p], [0.1, 1.35, 8], 48);
    },
    // He wasn't greedy. He was stopping the leak.
    (t, p) => {
      bathroom(t);
      swim(-3.5, 3.4, -2, 0.3);
      octo.top.visible = true;
      octo.feel(0.1, 0.3, 1);
      octo.bend(lounge(t));
      lay(wall, [2.4, 0, 14]);
      const z = mix(5.4, 11.4, p);
      plum.at(0.5, z, 0.25).mood("sad").run(t, 11, 0.6).reach(1.3);
      lay(stacks[0], [0.75, 1.2, z + 0.85], [0, 0.25, 0], 0.85);
      look([mix(-0.9, -0.3, p), mix(2.8, 3.6, p), mix(12.5, 21, ease(p))], [0.9, 1.9, mix(3, 6, p)], 52);
    },
    // "It won't get out of the bath!" he cried.
    (t, p) => {
      bathroom(t);
      const turn = ease((p - 0.35) * 3);
      swim(0, 3.4, -1.8, turn * 2.3);
      octo.top.visible = true;
      octo.feel(turn > 0.3 ? 0.75 : 0.25, -0.7);
      octo.bend(lounge(t, 1.8));
      plum.at(-1.1, 8.6, 0.25).mood("scared").reach(2.5 + Math.sin(t * 17) * 0.5, 2.5 - Math.sin(t * 17) * 0.5);
      girl.at(1.5, 8.2, -0.5).mood("calm");
      spray((i) => { const q = (t * 1.1 + i * 0.05) % 1, a = i * 0.7; return [Math.cos(a) * (3 + q * 3), 3 + Math.sin(q * 3) * 2.6, Math.sin(a) * (2 + q * 2), 0.17 * (1 - q)]; }, 60);
      look([0, 3.8, 18.2 - t * 0.5], [0, 2.7, 0], 52, 0.03, t);
    },
    // I know how this works. "Five more minutes," I said. "Then bed."
    (t, p) => {
      bathroom(t);
      swim(0, 3.4, -0.6);
      octo.top.visible = true;
      if (p < 0.55) {
        girl.at(0, 9).mood("angry");
        hips(girl);
        girl.head.rotation.x = -0.12 + Math.sin(t * 9) * 0.05;
        octo.feel(0.2, -0.5);
        octo.bend(lounge(t));
        look([0.3, 1.5, 14.4 - t * 0.4], [0, 2.9, 6], 50);
      } else {
        girl.at(0, 8, Math.PI).mood("angry").reach(0.2, 2.4 + Math.sin(t * 8) * 0.25);
        girl.arms[0].rotation.z = -0.5;
        octo.top.rotation.x = 0.2;
        octo.feel(0.45, -0.8);
        octo.bend(lounge(t, 0.5));
        look([1.7, 3.2, 14.6], [0, 4.1, 0], 54);
      }
    },
    // The octopus sighed. And it pulled the plug.
    (t, p) => {
      const drain = ease((p - 0.5) * 1.7);
      bathroom(t, mix(2.75, 1.1, drain), 1 - drain * 0.7);
      const sigh = Math.sin(clamp(p * 2.4) * Math.PI), pull = ease((p - 0.4) * 3.5);
      swim(-1.2, mix(3.4, 2.6, drain), -3, 0.12);
      octo.top.visible = true;
      octo.top.position.y = sigh * 0.5;
      octo.feel(p < 0.42 ? 0.4 + sigh * 0.6 : 0.3, p < 0.42 ? -0.6 : 0.3, p > 0.4 ? 0.8 : 0);
      const calm = lounge(t, 0.6), y = mix(0.4, 6.6, pull) - mix(3.4, 2.6, drain);
      octo.bend((i, s) => (i === 7 ? [1.2 + s * 2.8, -0.3 + s * (y + 0.6) + Math.sin(s * Math.PI) * 1.2, 1.5 + s * 1.6] : calm(i, s)));
      lay(plug, [2.8, mix(0.4, 6.6, pull), 0.2], [0, t, Math.sin(t * 5) * 0.12], 1.05);
      pool.visible = pull > 0.2;
      pool.position.set(2.2, 0.03, 1.4);
      pool.rotation.z = t * 5;
      pool.scale.set(0.42, 0.42, 1);
      girl.at(-2.2, 7.6, Math.PI + 0.4).mood("happy");
      look([1.2, mix(6.2, 8.6, p), 16 - t * 0.4], [0.6, mix(4.4, 3.6, p), 0], 52);
    },
    // Now it works at our front desk. It answers eight phones.
    (t, p) => {
      reception();
      lay(desk, [0, 0, 1]);
      desk.scale.x = 1.15;
      swim(0, 1.65, -0.9, Math.sin(t * 2) * 0.12, 0.62);
      octo.top.visible = true;
      octo.feel(Math.sin(t * 5) > 0.93 ? 1 : 0.05, 0.9, Math.sin(t * 6));
      const tips: Vec[] = [[-3.6, 6.2, 1.8], [-4.4, 4, 2.2], [-4.2, 1.7, 2.6], [-2.2, 0.55, 3.6], [3.6, 6.2, 1.8], [4.4, 4, 2.2], [4.2, 1.7, 2.6], [2.2, 0.55, 3.6]];
      octo.bend((i, s) => {
        const [x, y, z] = tips[i];
        return [x * s * (1 + Math.sin(s * Math.PI) * 0.35), -0.4 + (y + 0.4) * s * s + Math.sin(t * 7 + i) * 0.22 * s, 0.8 + (z - 0.8) * s];
      }, 8, 0.5);
      phones.forEach((one, i) => {
        const [x, y, z] = tips[i];
        lay(one.group, [x * 0.62, 1.65 + (y + Math.sin(t * 7 + i) * 0.22) * 0.62, -0.9 + z * 0.62 + 0.2], [0.3, 0, Math.sin(t * 7 + i) * 0.2], 0.72);
        one.handset.position.set(0, 0.5 + Math.max(0, Math.sin(t * 9 + i * 2)) * 0.2, -0.12);
        one.handset.rotation.set(0, 0, 0);
      });
      look([mix(-0.7, 0.5, p), 3.4, mix(11.4, 10, p)], [0, 3, 0], 50);
    },
    // Mister Plum checked out. He stole one towel. Fair.
    (t, p) => {
      reception();
      lay(front, [0, 0, 5]);
      const z = mix(3.6, 8.2, p);
      plum.at(0.1, z, 0.1).mood(p > 0.55 ? "laugh" : "happy").run(t, 9, 0.22);
      plum.arms[0].rotation.set(-0.9, 0, 0.4);
      plum.head.rotation.y = p > 0.55 ? 0.3 : 0;
      lay(rag, [-0.55, 1.05 + Math.abs(Math.sin(t * 9)) * 0.1, z + 0.5], [0, 0.3, 0.1], 0.85);
      mom.at(1.25, 1.6, -0.15).mood("happy").reach(0.2, 2.6 + Math.sin(t * 11) * 0.35);
      girl.at(-1.4, 1.2, 0.15).mood("calm");
      cross(girl);
      look([0.3, 2.4, z + 6.8], [0, 2.1, z - 1.6], 50);
    },
    // But today, there's a second blank button. And somebody pressed it.
    (t, p) => {
      if (p < 0.68) {
        const lit = p > 0.54;
        buttons("#fff0b0", lit ? "#ff1f2e" : "#c8cdd6");
        redLight.visible = lit;
        redLight.position.set(0, 0.8, 1.6);
        redLight.intensity = 9;
        look([mix(1.2, 0.3, p * 2), mix(3, 1.9, p * 1.8), mix(7.6, 5, p * 1.8)], [0, mix(1.7, 0.45, p * 1.8), 0], 48);
      } else {
        const q = (p - 0.68) / 0.32;
        reception(0, ease((q - 0.2) * 1.2) * 0.4, [9, 10]);
        w["sun"].intensity = 0.8;
        w["fill"].intensity = 0.55;
        redLight.visible = true;
        redLight.position.set(0, 2.2, -5.8);
        redLight.intensity = 60;
        girl.at(-0.95, 1.2, mix(0.2, Math.PI + 0.5, ease(q * 3))).mood("scared").reach(0.8);
        mom.at(1.25, 0.6, mix(-0.2, Math.PI - 0.5, ease(q * 3 - 0.3))).mood("scared").reach(0.6);
        look([0.1, 2.3, 8.6 - q * 1.6], [0, 2.2, -4], 48, 0.03, t);
      }
    },
  ];
}
