// "Never plant a toy on our farm": one function per scene in the script, in the same order.
import * as THREE from "three";
import { Actor, KITCHEN, World, add, ball, block, glow, house, meadow, paint, person, picture, speckles, tree, type Shot } from "../world";

const mix = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;
/** Grows from nothing and overshoots a little, like something popping up. */
const spring = (p: number) => (p <= 0 ? 0.001 : p >= 1 ? 1 : 1 - Math.cos(p * 7.5) * (1 - p) ** 2);

const FARM = 400;

/** The dinosaur is all leaves when it is big, and shiny plastic when it is a toy. */
function dinosaur(leafy: boolean) {
  const actor = new Actor();
  const tones = (leafy ? ["#4fae4a", "#3c9440", "#67c455"] : ["#45c95a", "#45c95a", "#45c95a"]).map((color) => paint(color, { flatShading: leafy, roughness: leafy ? 0.85 : 0.3 }));
  const lump = (parent: THREE.Object3D, r: number, at: [number, number, number], tone = 0) => add(parent, leafy ? new THREE.IcosahedronGeometry(r, 1) : ball(r), tones[tone], at);
  lump(actor, 1.15, [0, 1.95, 0]).scale.set(1, 0.9, 1.35);
  if (leafy) for (let i = 0; i < 16; i++) {
    const a = i * 2.4, y = 1.7 + (i % 5) * 0.28;
    add(actor, block(0.5, 0.5, 0.5, 0.05), tones[i % 3], [Math.sin(a) * 0.92, y, Math.cos(a) * 1.15], [i, i * 2, i * 3]);
  }
  for (const z of [0.75, -0.75]) for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.62, 1.45, z);
    add(leg, leafy ? block(0.62, 1.4, 0.66, 0.08) : block(0.62, 1.4, 0.66, 0.2), tones[1], [0, -0.7, 0]);
    for (let i = -1; i < 2; i++) add(leg, ball(0.12), paint("#fff0c4"), [i * 0.2, -1.3, 0.33]);
    actor.add(leg); actor.legs.push(leg);
  }
  for (let i = 0; i < 5; i++) lump(actor, 0.7 - i * 0.12, [0, 1.75 - i * 0.16, -1.35 - i * 0.6], i % 3);
  const neck = new THREE.Group();
  neck.position.set(0, 2.2, 1);
  for (let i = 0; i < 6; i++) {
    lump(neck, 0.62 - i * 0.045, [0, i * 0.46, i * 0.08], i % 3);
    if (leafy) add(neck, block(0.36, 0.36, 0.36, 0.04), tones[(i + 1) % 3], [i % 2 ? 0.42 : -0.42, i * 0.46 + 0.1, i * 0.08], [i, i, i]);
  }
  actor.add(neck);
  const { head } = actor;
  head.position.set(0, 2.75, 0.55);
  neck.add(head);
  add(head, leafy ? block(1.1, 0.86, 1.05, 0.12) : block(1.1, 0.86, 1.05, 0.3), tones[0], [0, 0.2, 0]);
  add(head, block(0.94, 0.5, 0.8, 0.16), tones[2], [0, 0.08, 0.78]);
  for (const x of [-0.2, 0.2]) add(head, ball(0.07), paint("#1d5a2c"), [x, 0.24, 1.18]);
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.18, 0.1);
  add(jaw, block(0.88, 0.22, 1.05, 0.1), tones[1], [0, -0.06, 0.55]);
  add(jaw, block(0.66, 0.06, 0.85, 0.03), paint("#ff7a8a"), [0, 0.06, 0.52]);
  head.add(jaw);
  for (const side of [-1, 1]) {
    add(head, ball(0.27), paint("#ffffff", { roughness: 0.2 }), [side * 0.36, 0.62, 0.36]);
    add(head, ball(0.15), paint("#1b1420", { roughness: 0.1 }), [side * 0.36, 0.63, 0.53]);
    add(head, ball(0.05), glow("#ffffff"), [side * 0.36 + 0.06, 0.71, 0.65]);
    if (leafy) add(head, new THREE.ConeGeometry(0.17, 0.6, 4), tones[2], [side * 0.6, 0.42, -0.2], [0, 0, side * -1.2]);
  }
  return Object.assign(actor, { neck, jaw });
}

function barn() {
  const group = new THREE.Group(), red = paint("#d0332c"), white = paint("#fff4e0");
  add(group, block(4.4, 3.2, 4.4, 0.05), red, [0, 1.6, 0]);
  const roof = new THREE.Shape([[-2.7, 0], [-2, 1.3], [0, 2.3], [2, 1.3], [2.7, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
  add(group, new THREE.ExtrudeGeometry(roof, { depth: 5, bevelEnabled: false }), paint("#5b4a55"), [0, 3.1, -2.5]);
  const gable = new THREE.Shape([[-2.2, 0], [-1.7, 1.05], [0, 1.95], [1.7, 1.05], [2.2, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
  add(group, new THREE.ExtrudeGeometry(gable, { depth: 0.06, bevelEnabled: false }), red, [0, 3.12, 2.5]);
  add(group, block(2, 2.3, 0.12, 0.03), white, [0, 1.15, 2.22]);
  for (const x of [-0.46, 0.46]) add(group, block(0.86, 2.1, 0.14, 0.03), paint("#a8231e"), [x, 1.12, 2.24]);
  for (const tilt of [-0.65, 0.65]) add(group, block(0.16, 2.3, 0.1, 0.02), white, [0, 1.12, 2.34], [0, 0, tilt]);
  add(group, block(1, 1, 0.12, 0.03), white, [0, 4.05, 2.56]);
  add(group, block(0.76, 0.76, 0.14, 0.02), paint("#3a2430"), [0, 4.05, 2.58]);
  return group;
}

export default function plantAnything(w: World): Shot[] {
  const girl = person({ skin: "#f3c9a0", shirt: "#ffd23f", pants: "#3f9e57", hair: "#f0cf7a", style: "straw", outfit: "overalls", trim: "#3f9e57", size: 0.92 });
  const brown = paint("#7a4422", { roughness: 0.5 });
  add(girl.head, block(0.96, 0.5, 0.36, 0.14), brown, [0, 0.52, -0.3]);
  for (const side of [-1, 1]) {
    add(girl.head, block(0.13, 0.42, 0.62, 0.05), brown, [side * 0.46, 0.52, -0.08]);
    for (let i = 0; i < 4; i++) add(girl.head, ball(0.16 - i * 0.012), brown, [side * 0.58, 0.28 - i * 0.22, 0.02]);
    add(girl.head, ball(0.1), paint("#e8553e"), [side * 0.58, -0.56, 0.02]);
    for (let i = 0; i < 2; i++) add(girl.head, ball(0.14), brown, [side * (0.12 + i * 0.2), 0.7, 0.36]).scale.y = 0.6;
  }
  const grandma = person({ skin: "#e8b88a", shirt: "#7d4fb8", pants: "#5a3a86", hair: "#c9cdd6", style: "bun", outfit: "tee", dress: true, size: 1.02 });
  const lenses = new THREE.Group(), wire = paint("#caa33a", { metalness: 0.6, roughness: 0.3 });
  for (const x of [-0.17, 0.17]) add(lenses, new THREE.TorusGeometry(0.18, 0.028, 8, 24), wire, [x, 0, 0]);
  add(lenses, block(0.1, 0.03, 0.03, 0.01), wire, [0, 0, 0]);
  grandma.head.add(lenses);
  add(grandma, block(0.78, 0.9, 0.05, 0.03), paint("#fff4e0"), [0, 1.2, 0.3]);
  const sam = person({ skin: "#8d5a3b", shirt: "#ff8a3c", pants: "#3a5a8c", hair: "#2f7fd6", style: "cap", outfit: "stripes", trim: "#fff4e0", size: 0.68 });
  for (const leg of sam.legs) add(leg, block(0.4, 0.26, 0.06, 0.03), paint("#5a3a22"), [0, -0.42, 0.27]);
  const dino = dinosaur(true), toy = dinosaur(false);
  w.cast<Actor>(girl, grandma, sam, dino, toy);
  for (const one of [girl, grandma, sam, dino, toy]) one.rotation.order = "YXZ"; // Leaning forward is always "x".

  // The farm.
  const farm = new THREE.Group();
  farm.position.x = FARM;
  w.scene.add(farm);
  const flat = (mesh: THREE.Mesh) => { mesh.castShadow = false; return mesh; };
  flat(add(farm, new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: speckles("#6cc04a", ["#62b542", "#78cc55", "#59a83c"], [44, 44]), roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const soil = new THREE.MeshStandardMaterial({ map: speckles("#8a5530", ["#7a4826", "#9a6238", "#6d3f20"], [3, 12]), roughness: 1 });
  flat(add(farm, new THREE.BoxGeometry(17, 0.08, 34), soil, [0, 0.03, -3]));
  for (let i = 0; i < 9; i++) add(farm, new THREE.CylinderGeometry(0.42, 0.42, 34, 10), soil, [-8 + i * 2, -0.12, -3], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 24; i++) add(farm, block(0.22, 1.5, 0.22, 0.05), paint("#fff4e0"), [-23 + i * 2, 0.75, -24]);
  for (const y of [0.6, 1.15]) add(farm, block(46, 0.16, 0.12, 0.03), paint("#fff4e0"), [0, y, -23.9]);
  const home = house("#f0d9a8", "#3c5a80");
  home.position.set(10.5, 0, -17);
  home.rotation.y = -0.35;
  farm.add(home);
  for (const [x, z, s] of [[-14, -27, 2.3], [15, -28, 2.6], [-20, -20, 2], [3.5, -30, 2.2], [-6, -31, 2.4]]) { const one = tree(s); one.position.set(x, 0, z); farm.add(one); }
  for (const [x, r, z, c] of [[-34, 32, -72, "#8fd06a"], [24, 40, -78, "#7fc45e"], [64, 26, -60, "#9bd873"]] as const) flat(add(farm, ball(r), paint(c), [x, -r * 0.6, z]));
  meadow(farm, [-26, 26, -30, 14], (x, z) => Math.abs(x) < 8.9 && z > -20.4 && z < 14.4, 2000);
  // The house again on its own, so that it can jump at night.
  const jumpy = house("#f0d9a8", "#3c5a80");

  const corn = Array.from({ length: 34 }, (_, i) => {
    const stalk = new THREE.Group(), green = paint(i % 2 ? "#4fae4a" : "#62bd50");
    add(stalk, new THREE.CylinderGeometry(0.07, 0.1, 2.5, 7), green, [0, 1.25, 0]);
    for (let k = 0; k < 5; k++) add(stalk, new THREE.ConeGeometry(0.15, 1.2, 4), green, [Math.sin(k * 2.5) * 0.4, 0.8 + k * 0.36, Math.cos(k * 2.5) * 0.4], [Math.cos(k * 2.5) * 1, 0, -Math.sin(k * 2.5) * 1]);
    for (const [y, a] of [[1.45, i], [1.95, i + 2.6]]) add(stalk, new THREE.CapsuleGeometry(0.15, 0.36, 4, 10), paint("#ffd23f"), [Math.sin(a) * 0.2, y, Math.abs(Math.cos(a)) * 0.2 + 0.05], [0.15, 0, 0]);
    add(stalk, new THREE.ConeGeometry(0.1, 0.5, 5), paint("#e8c878"), [0, 2.7, 0]);
    return stalk;
  });
  const shoot = new THREE.Group();
  add(shoot, new THREE.CylinderGeometry(0.06, 0.08, 0.8, 8), paint("#67c455"), [0, 0.4, 0]);
  for (const side of [-1, 1]) add(shoot, ball(0.28), paint("#4fd052"), [side * 0.28, 0.85, 0], [0, 0, side * 0.5]).scale.set(1.2, 0.35, 0.7);
  const mound = new THREE.Group();
  add(mound, ball(0.62), paint("#6d3f20"), [0, 0, 0]).scale.y = 0.45;
  const sockTree = new THREE.Group();
  sockTree.add(tree(1.35));
  for (let i = 0; i < 9; i++) {
    const a = -1.5 + (i % 5) * 0.75, y = i < 5 ? 3.3 : 4.9, r = i < 5 ? 2.3 : 1.6, sock = new THREE.Group();
    const [base, stripe] = [["#e8553e", "#ffffff"], ["#2f7fd6", "#ffd23f"], ["#ff8fb5", "#7d4fb8"], ["#ffd23f", "#e8553e"]][i % 4];
    for (let k = 0; k < 4; k++) add(sock, block(0.36, 0.22, 0.32, 0.05), paint(k % 2 ? stripe : base), [0, -0.1 - k * 0.2, 0]);
    add(sock, block(0.62, 0.26, 0.32, 0.1), paint(base), [0.13, -0.9, 0]);
    sock.position.set(Math.sin(a) * r, y, Math.cos(a) * r + 0.25);
    sockTree.add(sock);
  }
  const bush = new THREE.Group(), silver = paint("#e3e9f3", { metalness: 0.55, roughness: 0.22 });
  for (const [x, y, z, r] of [[0, 0.9, 0, 0.95], [0.7, 0.65, 0.1, 0.65], [-0.7, 0.65, 0, 0.7], [0, 1.5, -0.1, 0.6]]) add(bush, new THREE.IcosahedronGeometry(r, 1), paint("#3c9440", { flatShading: true }), [x, y, z]);
  for (let i = 0; i < 17; i++) {
    const spoon = new THREE.Group(), a = -1.7 + (i % 6) * 0.68, up = 0.15 + Math.floor(i / 6) * 0.55;
    add(spoon, block(0.07, 0.75, 0.05, 0.02), silver, [0, 0.35, 0]);
    add(spoon, ball(0.17), silver, [0, 0.82, 0]).scale.set(1, 1.35, 0.4);
    spoon.position.set(Math.sin(a) * 0.75, 0.75 + up * 0.6, Math.cos(a) * 0.65);
    spoon.rotation.set(Math.cos(a) * (1.1 - up * 0.6), 0, -Math.sin(a) * (1.25 - up * 0.6));
    bush.add(spoon);
  }
  const bowl = new THREE.Group();
  add(bowl, new THREE.CylinderGeometry(0.46, 0.28, 0.32, 24), paint("#ffffff", { roughness: 0.25 }), [0, 0, 0]);
  add(bowl, new THREE.CylinderGeometry(0.41, 0.41, 0.04, 24), paint("#ff8a3c"), [0, 0.15, 0]);
  const farmBarn = barn(), hatBarn = barn();
  const tractor = new THREE.Group(), body = new THREE.Group();
  add(body, block(1.5, 1, 2.6, 0.12), paint("#f08a2c"), [0, 1.2, 0.5]);
  add(body, block(1.3, 1.5, 1.2, 0.08), paint("#f08a2c"), [0, 2, -0.7]);
  add(body, block(1.5, 0.16, 1.5, 0.05), paint("#fff4e0"), [0, 2.85, -0.7]);
  add(body, new THREE.CylinderGeometry(0.09, 0.09, 1, 8), paint("#4a4a5a"), [0.4, 2.1, 1.3]);
  const tyre = (r: number) => {
    const one = new THREE.Group();
    add(one, new THREE.CylinderGeometry(r, r, 0.45, 20), paint("#2a2630"), [0, 0, 0], [0, 0, Math.PI / 2]);
    add(one, new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.5, 16), paint("#ffd23f"), [0, 0, 0], [0, 0, Math.PI / 2]);
    add(one, block(0.54, r * 0.9, 0.12, 0.02), paint("#d8a51f"), [0, 0, 0]);
    return one;
  };
  for (const [x, z, r] of [[-0.95, -0.7, 1], [-0.85, 1.4, 0.55], [0.85, 1.4, 0.55]]) { const one = tyre(r); one.position.set(x, r, z); body.add(one); }
  tractor.add(body);
  const wheel = tyre(1);

  // The kitchen things.
  const pot = (c: CanvasRenderingContext2D, x: number, y: number, s: number, name: string, tone: string) => {
    c.fillStyle = "#4f2f1c"; c.beginPath(); c.ellipse(x, y - 150 * s, 122 * s, 26 * s, 0, 0, 7); c.fill();
    c.fillStyle = tone; c.beginPath(); c.moveTo(x - 118 * s, y - 100 * s); c.lineTo(x + 118 * s, y - 100 * s); c.lineTo(x + 82 * s, y + 130 * s); c.lineTo(x - 82 * s, y + 130 * s); c.fill();
    c.fillRect(x - 136 * s, y - 150 * s, 272 * s, 58 * s);
    c.strokeStyle = "#3c9440"; c.lineWidth = 16 * s; c.beginPath(); c.moveTo(x, y - 150 * s); c.lineTo(x, y - 235 * s); c.stroke();
    c.fillStyle = "#4fae4a"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * 46 * s, y - 245 * s, 50 * s, 24 * s, k * -0.5, 0, 7); c.fill(); }
    c.fillStyle = "#fffdf2"; c.fillRect(x - 76 * s, y - 56 * s, 152 * s, 78 * s);
    c.strokeStyle = "#2a1712"; c.lineWidth = 5 * s; c.strokeRect(x - 76 * s, y - 56 * s, 152 * s, 78 * s);
    c.fillStyle = "#2a1712"; c.font = `900 ${42 * s}px Inter, Arial`; c.textAlign = "center"; c.fillText(name, x, y + 2 * s);
  };
  const snap = (near: boolean) => picture(1024, (c) => {
    c.fillStyle = "#9fdcf5"; c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = "#8fd06a"; c.beginPath(); c.ellipse(400, 760, 760, 260, 0, 0, 7); c.fill();
    c.fillStyle = "#ffffff"; for (const [x, y] of [[230, 210], [300, 180], [370, 215], [800, 300], [860, 280]]) { c.beginPath(); c.arc(x, y, 58, 0, 7); c.fill(); }
    c.fillStyle = "#a5672f"; c.fillRect(0, 790, 1024, 234); c.fillStyle = "#8a5226"; c.fillRect(0, 790, 1024, 22);
    pot(c, near ? 380 : 512, 660, 1.35, near ? "DAISY" : "~~~", "#e0703c");
    if (near) pot(c, 892, 700, 0.86, "?", "#3f8fc0");
  });
  const photo = new THREE.Group();
  add(photo, block(2.2, 2.2, 0.12, 0.05), paint("#a5672f"), [0, 0, -0.05]);
  // From across the room you only notice the pot. Up close there is more to see.
  const [glance, detail] = [false, true].map((near) => add(photo, new THREE.PlaneGeometry(1.94, 1.94), new THREE.MeshBasicMaterial({ map: snap(near) }), [0, 0, 0.02]));
  const daylight = new THREE.Group();
  const view = picture(256, (c) => {
    c.fillStyle = "#8fd8ff"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#8fd06a"; c.beginPath(); c.ellipse(90, 270, 220, 90, 0, 0, 7); c.fill();
    c.fillStyle = "#ffffff"; for (const [x, y] of [[60, 60], [90, 50], [118, 64], [200, 96]]) { c.beginPath(); c.arc(x, y, 22, 0, 7); c.fill(); }
  });
  flat(add(daylight, new THREE.PlaneGeometry(2.7, 2.4), new THREE.MeshBasicMaterial({ map: view }), [0, 0, 0]));
  const sill = new THREE.Group();
  add(sill, block(0.1, 2.4, 0.06, 0.01), paint("#fff4e0"), [0, 0, 0]);
  add(sill, block(2.7, 0.1, 0.06, 0.01), paint("#fff4e0"), [0, 0.1, 0]);
  const runner = new THREE.Group(), inky = new THREE.MeshBasicMaterial({ color: "#2a1a30" }); // Somebody small, in a hat.
  add(runner, block(0.44, 0.4, 0.05, 0.1), inky, [0, 0.5, 0]);
  add(runner, block(0.42, 0.42, 0.05, 0.05), inky, [0, 0.12, 0]);
  add(runner, block(1, 0.09, 0.05, 0.03), new THREE.MeshBasicMaterial({ color: "#c99a3a" }), [0, 0.72, 0.01]);
  add(runner, block(0.48, 0.28, 0.05, 0.06), new THREE.MeshBasicMaterial({ color: "#c99a3a" }), [0, 0.86, 0.01]);
  for (const x of [-0.12, 0.12]) add(runner, ball(0.05), glow("#ffffff"), [x + 0.05, 0.55, 0.02]);
  runner.traverse((part) => (part.castShadow = false));
  const stand = new THREE.Group();
  add(stand, new THREE.CylinderGeometry(0.08, 0.08, 3, 10), paint("#8a5226"), [0, 1.5, 0]);
  add(stand, new THREE.CylinderGeometry(0.5, 0.55, 0.12, 18), paint("#8a5226"), [0, 0.06, 0]);
  add(stand, block(1.05, 1.5, 0.5, 0.2), paint("#4fae4a"), [0, 1.65, 0]);
  add(stand, block(1.3, 0.2, 0.2, 0.06), paint("#8a5226"), [0, 2.45, 0]);
  add(stand, new THREE.CylinderGeometry(0.75, 0.78, 0.07, 26), paint("#e8c060"), [0, 2.95, 0]);
  add(stand, new THREE.CylinderGeometry(0.36, 0.42, 0.32, 22), paint("#e8c060"), [0, 3.12, 0]);
  const planter = new THREE.Group();
  add(planter, new THREE.CylinderGeometry(0.72, 0.5, 1, 24), paint("#e0703c"), [0, 0.5, 0]);
  add(planter, new THREE.CylinderGeometry(0.8, 0.8, 0.24, 24), paint("#e0703c"), [0, 1, 0]);
  add(planter, new THREE.CylinderGeometry(0.7, 0.7, 0.05, 24), paint("#4f2f1c"), [0, 1.12, 0]);
  const tag = picture(256, (c) => { c.fillStyle = "#fffdf2"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#2a1712"; c.font = "900 78px Inter, Arial"; c.textAlign = "center"; c.fillText("DAISY", 128, 154, 236); });
  add(planter, new THREE.PlaneGeometry(0.72, 0.42), new THREE.MeshBasicMaterial({ map: tag }), [0, 0.52, 0.71], [-0.2, 0, 0]);
  const babyHat = new THREE.Group();
  add(babyHat, new THREE.CylinderGeometry(0.5, 0.52, 0.06, 26), paint("#f0cf7a"), [0, 0.24, 0]);
  add(babyHat, new THREE.CylinderGeometry(0.24, 0.29, 0.26, 22), paint("#f0cf7a"), [0, 0.38, 0]);
  add(babyHat, new THREE.CylinderGeometry(0.295, 0.3, 0.07, 22), paint("#b3202c"), [0, 0.3, 0]);
  add(babyHat, ball(0.24), paint("#f3c9a0"), [0, 0.08, 0]);
  for (const x of [-0.09, 0.09]) add(babyHat, ball(0.045), paint("#1b1420"), [x, 0.12, 0.21]);

  // Night: a dark blue dome, and moonlight instead of the sun.
  const heaven = picture(512, (c) => {
    const fade = c.createLinearGradient(0, 0, 0, 512);
    fade.addColorStop(0, "#0a1240"); fade.addColorStop(0.38, "#1d3480"); fade.addColorStop(0.5, "#4a68c0"); fade.addColorStop(1, "#6a94d8");
    c.fillStyle = fade; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#ffffff";
    for (let i = 0; i < 160; i++) { c.globalAlpha = 0.4 + (i % 6) * 0.1; c.fillRect((i * 197) % 512, (i * 113) % 220, 0.8, 1.6); }
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 20), new THREE.MeshBasicMaterial({ map: heaven, side: THREE.BackSide, fog: false, toneMapped: false }));
  const moon = flat(new THREE.Mesh(ball(6), new THREE.MeshBasicMaterial({ color: "#fff6d0", fog: false, toneMapped: false })));
  const sunlight = w.scene.children.find((one): one is THREE.DirectionalLight => one instanceof THREE.DirectionalLight)!;
  w.cast<THREE.Object3D>(...corn, shoot, mound, sockTree, bush, bowl, farmBarn, hatBarn, tractor, wheel, photo, daylight, sill, runner, stand, planter, babyHat, dome, moon, jumpy);

  const put = (thing: THREE.Object3D, x: number, y: number, z: number, turn = 0) => {
    thing.visible = true;
    thing.position.set(x, y, z);
    thing.rotation.set(0, turn, 0);
    thing.scale.setScalar(1);
    return thing;
  };
  /** Clear the stage, and put every part that can change back where it started. */
  const start = (sky: "day" | "dusk" | "room", x = FARM, z = 0, near = false) => {
    w.reset(sky, x, z);
    farm.visible = x === FARM;
    lenses.position.set(0, 0.475, 0.475);
    lenses.rotation.set(0, 0, 0);
    dino.neck.rotation.set(0, 0, 0); dino.jaw.rotation.x = 0.05;
    toy.neck.rotation.set(0, 0, 0); toy.jaw.rotation.x = 0.05;
    body.scale.setScalar(1);
    glance.visible = !near; detail.visible = near;
    if (x === KITCHEN) {
      put(daylight, KITCHEN, 4.7, -4.14);
      put(sill, KITCHEN, 4.7, -4.05);
    }
  };
  /** Corn on both sides, leaving the middle free. */
  const rows = (t: number, gap = 2.4, sway = 0.05) => corn.forEach((stalk, i) => {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    put(stalk, FARM + side * (gap + (k % 3) * 1.15), 0, -2.6 - Math.floor(k / 3) * 1.9);
    stalk.rotation.z = Math.sin(t * 2 + i) * sway;
  });
  const wall = (z: number, t: number, high = 1.2) => corn.forEach((stalk, i) => {
    put(stalk, FARM - 7.6 + (i % 17) * 0.95, 0, z - Math.floor(i / 17) * 1.1).scale.setScalar(high);
    stalk.rotation.z = Math.sin(t * 2 + i) * 0.05;
  });
  const talk = (actor: Actor, t: number) => { actor.head.rotation.x += Math.sin(t * 19) * 0.045; };
  const bend = (bow: number, tip = 0) => { dino.neck.rotation.x = bow; dino.head.rotation.x = -bow + tip; };
  /** The barn rides on the dinosaur's head. Call after posing the dinosaur. */
  const wearBarn = (t: number, size = 0.62) => {
    dino.updateMatrixWorld(true);
    const at = dino.head.localToWorld(new THREE.Vector3(0, 0.6, -0.25));
    put(hatBarn, at.x, at.y, at.z, dino.rotation.y).rotation.z = Math.sin(t * 5) * 0.05;
    hatBarn.scale.setScalar(size * dino.scale.x / 2.4 * 1.25);
    return at;
  };
  const hold = (x: number, y: number, z: number, size: number, turn = 0) => { put(photo, x, y, z, turn).scale.setScalar(size); return photo; };
  const K = KITCHEN;

  return [
    // Whatever you plant on our farm, it grows.
    (t, p) => {
      start("day");
      rows(t);
      put(farmBarn, FARM - 5.6, 0, -16, 0.25);
      const up = (p - 0.5) * 3;
      girl.at(FARM - 0.75, 0.9, 0.45, -0.35).mood(p < 0.5 ? "happy" : "laugh").reach(p < 0.5 ? 1.0 + Math.sin(t * 16) * 0.25 : 2.6);
      girl.legs.forEach((leg) => (leg.rotation.x = -0.9));
      girl.rotation.x = p < 0.5 ? 0.3 : 0;
      put(mound, FARM + 0.55, 0.08, 1.9);
      put(shoot, FARM + 0.55, 0.25, 1.9).scale.setScalar(spring(up) * 1.7);
      w.look([FARM + 0.4, 2, 7.6 - t * 0.35], [FARM, 1.45, 0.5], 46, p > 0.5 && p < 0.6 ? 0.05 : 0, t);
    },
    // Plant a sock, get a sock tree.
    (t, p) => {
      start("day");
      rows(t, 3.4);
      put(sockTree, FARM + 0.3, 0, -1.2, Math.sin(t * 3) * 0.06).scale.setScalar(spring((p - 0.15) * 2) * 0.95);
      girl.at(FARM - 1.3, 1.2, 0.35, p > 0.4 ? Math.abs(Math.sin(t * 9)) * 0.25 : 0).mood("laugh").reach(p > 0.4 ? 2.7 : 1.2);
      w.look([FARM + 0.5, 1.6, 12.4 - t * 0.4], [FARM + 0.05, 2.6, 0], 48);
    },
    // Plant a spoon, get a spoon bush. Bad for hugs.
    (t, p) => {
      start("day");
      rows(t, 3.6);
      const rattle = p < 0.35 || p > 0.68 ? Math.sin(t * 40) * 0.025 : 0;
      put(bush, FARM + 0.35, 0, 0.3).rotation.z = rattle;
      bush.scale.setScalar(1.15);
      if (p < 0.55) {
        grandma.at(FARM + mix(-3.2, 2.6, p * 1.8), 2, Math.PI / 2 - 0.4).mood("happy").run(t, 8, 0.4).reach(1.2);
        put(bowl, grandma.position.x + 0.85, 1.45, 2.55);
        girl.at(FARM - 1.3, -0.2, 0.5).mood("happy").reach(0.5);
        w.look([FARM + 0.3, 2.9, 9.8 - t * 0.3], [FARM + 0.05, 1.7, 0], 46);
      } else {
        const ouch = p > 0.7;
        girl.at(FARM - (ouch ? 1.45 + ease((p - 0.7) * 6) * 0.25 : 1.05), 0.8, ouch ? 0.4 : 1.2, ouch ? Math.sin(Math.min(1, (p - 0.7) * 5) * Math.PI) * 0.7 : 0).mood(ouch ? "scared" : "happy").reach(ouch ? 2.7 : 1.6);
        w.look([FARM - 0.1, 2.3, 6.8], [FARM - 0.3, 1.75, 0], 48, ouch && p < 0.82 ? 0.08 : 0, t);
      }
    },
    // Once I asked Grandma for my baby photo. She showed me a flowerpot.
    (t, p) => {
      start("day", K);
      if (p < 0.52) {
        grandma.at(K + 0.85, 2.3, -0.3).mood("happy").reach(0.9);
        girl.at(K - 0.95, 2.5, 0.4).mood("happy").reach(0, 1.6);
        hold(K + 0.75, 1.45, 3.1, 0.5, -0.2);
        talk(girl, t);
        w.look([K + 0.2, 2.5, 9.2 - t * 0.3], [K, 1.95, 2], 46);
      } else {
        const q = (p - 0.52) / 0.48;
        grandma.at(K + 0.95, 2.1, -0.2).mood("happy").reach(1.6);
        hold(K + 0.75, 1.95, 3.35, 0.68, -0.12);
        girl.at(K - 1.05, 2.4, 0.65).mood("calm");
        girl.head.rotation.z = -ease((q - 0.3) * 3) * 0.45;
        w.look([K + 0.15, 2.5, mix(7.6, 6.6, q)], [K, 2.05, 2.5], 48);
      }
    },
    // I thought she needed new glasses.
    (t, p) => {
      start("day", K);
      put(stand, K + 0.95, 0.1, 2);
      grandma.at(K - 0.35, 2.1, 1.0).mood("happy").reach(0.2, 2.15 + Math.max(0, Math.sin(t * 9)) * 0.35);
      girl.at(K - 1.75, 1.3, 0.9).mood(p > 0.6 ? "sad" : "calm");
      stand.rotation.z = Math.sin(t * 9) * 0.03;
      w.look([K + 0.2, 2.6, 8 - t * 0.4], [K - 0.1, 2.05, 2], 48);
    },
    // She only has one rule. "Never plant a toy."
    (t, p) => {
      start("day");
      rows(t, 3);
      put(farmBarn, FARM - 5.6, 0, -16, 0.25);
      if (p < 0.4) {
        grandma.at(FARM + 0.75, 0.3, -0.35).mood("calm").reach(0, 2.4);
        girl.at(FARM - 0.95, 0.5, 0.7).mood("calm");
        w.look([FARM + 0.2, 2.2, 8 - t * 0.3], [FARM, 1.9, 0], 46);
      } else {
        grandma.at(FARM, 0.4).mood("angry").reach(0, 2.45);
        grandma.arms[1].rotation.z = Math.sin(t * 15) * 0.32;
        talk(grandma, t);
        w.look([FARM + 0.1, 1.5, mix(5.8, 4.7, p)], [FARM + 0.1, 2.1, 0], 48);
      }
    },
    // But little Sam next door doesn't do rules.
    (t, p) => {
      start("day");
      rows(t);
      put(farmBarn, FARM - 5.6, 0, -16, 0.25);
      const z = mix(-7, 2.6, p);
      sam.at(FARM + Math.sin(p * 7) * 0.5, z, 0).mood("laugh").run(t, 19).reach(2.7);
      toy.at(sam.position.x, z, Math.sin(t * 9) * 0.3, 2.25 + sam.position.y);
      toy.scale.setScalar(0.26);
      w.look([FARM + 0.6, 1.3, z + mix(8, 5.6, p)], [FARM, 1.55, z], 48, 0.03, t);
    },
    // He planted his dinosaur.
    (t, p) => {
      start("day");
      rows(t);
      const drop = Math.min(1, p / 0.3), jump = p > 0.42;
      put(mound, FARM + 0.35, 0.06, 1.8);
      mound.scale.setScalar(1.25);
      if (p < 0.4) {
        toy.at(FARM + 0.35, 1.8, 0.4, mix(1.9, -0.25, drop * drop)).run(t, 20, 0.3);
        toy.scale.setScalar(0.3);
        sam.at(FARM - 0.75, 1, 0.75).mood("happy").reach(1.7);
      } else sam.at(FARM + 0.35, 1.7, Math.sin(t * 4) * 0.4, 0.3 + Math.abs(Math.sin(t * 9)) * 0.85).mood("laugh").reach(jump ? 2.7 : 1);
      if (jump && Math.sin(t * 9) ** 2 < 0.2) w.puff(0.12, FARM + 0.35, 1.8, 0.35);
      w.look([FARM + 0.4, 1.9, mix(7, 6.2, p)], [FARM + 0.05, 1.5, 1], 48, jump && Math.sin(t * 9) ** 2 < 0.15 ? 0.05 : 0, t);
    },
    // That night, the whole house shook.
    (t, p) => {
      if (p < 0.58) {
        start("dusk", FARM);
        put(dome, FARM, 0, 0); put(moon, FARM - 22, 58, -100);
        sunlight.color.set("#a9c6ff"); sunlight.intensity = 1.9;
        w.scene.fog = new THREE.Fog("#4a68c0", 45, 190);
        const hop = Math.abs(Math.sin(t * 10));
        put(jumpy, FARM, hop * 0.9, -5).rotation.z = Math.sin(t * 10) * 0.07;
        jumpy.scale.y = 1 + (1 - hop) * -0.06;
        if (hop < 0.35) w.puff(0.2, FARM, -2.5, 1.1);
        w.look([FARM + 1.6, 2, 13.5 - t * 0.4], [FARM, 3.4, -4], 50, 0.1, t);
      } else {
        start("room", K);
        daylight.visible = sill.visible = false;
        put(photo, K, 3.1, 0.6);
        put(photo, K - 0.05, 4.6 + Math.abs(Math.sin(t * 12)) * 0.15, -3.9).rotation.z = Math.sin(t * 9) * 0.4;
        photo.scale.setScalar(0.95);
        girl.at(K + 0.15, 1.8, Math.sin(t * 7) * 0.4, Math.abs(Math.sin(t * 12)) * 0.3).mood("scared").reach(2.4);
        w.look([K + 0.2, 3, 6.8], [K, 2.95, 0], 50, 0.14, t);
      }
    },
    // In the morning, our barn was walking.
    (t, p) => {
      start("day");
      wall(-6, t);
      const x = mix(-3.6, 1.6, p);
      put(hatBarn, FARM + x, 3.1 + Math.abs(Math.sin(t * 5)) * 0.5, -10, 0.1).rotation.z = Math.sin(t * 5) * 0.12;
      if (p < 0.68) {
        girl.at(FARM - 0.9, 1.6, Math.PI - 0.15).mood("scared");
        girl.head.rotation.y = mix(0.3, -0.35, p);
        w.look([FARM + 0.3, 2.3, 9.4 - t * 0.2], [FARM, 3.3, -5], 52, Math.abs(Math.sin(t * 5)) < 0.2 ? 0.06 : 0, t);
      } else {
        girl.at(FARM, 2.2, 0.1).mood("scared").reach(0.8);
        w.look([FARM + 0.2, 2, 6.6], [FARM, 2.6, 0], 50, 0.03, t);
      }
    },
    // It was on the dinosaur's head. Like a hat.
    (t, p) => {
      start("day");
      const back = ease((p - 0.12) * 1.8);
      dino.at(FARM - 0.4, -12, 0.42).run(t, 5, 0.3);
      dino.scale.setScalar(2.4);
      dino.neck.rotation.x = 0.12 + Math.sin(t * 5) * 0.04;
      const at = wearBarn(t);
      dino.head.rotation.x = p > 0.6 ? 0.25 : 0;
      wall(-4, t, 1);
      girl.at(FARM - 1.6, 3.5, Math.PI - 0.2);
      w.look([FARM + 1, mix(9, 2.8, back), mix(8, 17, back)], [mix(at.x, FARM, back), mix(at.y + 1, 7.4, back), -8], 54, 0.02, t);
    },
    // It ate the corn. It ate the sock tree. Then it saw Sam.
    (t, p) => {
      start("day");
      if (p < 0.32) {
        const q = p / 0.32;
        dino.at(FARM + 0.5, -7.8); dino.scale.setScalar(2.4);
        bend(1.9, 0.15 + Math.sin(t * 16) * 0.15);
        dino.jaw.rotation.x = 0.15 + Math.max(0, Math.sin(t * 16)) * 0.55;
        wearBarn(t, 0.5);
        corn.slice(0, 12).forEach((stalk, i) => { put(stalk, FARM - 2.4 + (i % 6) * 0.95, 0, 1.3 + Math.floor(i / 6) * 0.9); stalk.scale.y = i % 6 < q * 7 ? 0.22 : 0.8; stalk.rotation.z = Math.sin(t * 20 + i) * 0.1; });
        w.look([FARM + 1.2, 2.6, 10], [FARM + 0.3, 2.6, 0], 52, 0.07, t);
      } else if (p < 0.64) {
        const q = (p - 0.32) / 0.32;
        dino.at(FARM + 0.6, -9.2); dino.scale.setScalar(2.4);
        bend(mix(1.35, 1.6, ease(q * 2)), 0.3);
        dino.jaw.rotation.x = q < 0.5 ? 0.7 : 0.1 + Math.max(0, Math.sin(t * 20)) * 0.2;
        wearBarn(t, 0.5);
        put(sockTree, FARM + 0.5, 0, -0.4).scale.setScalar(0.85 * (1 - ease((q - 0.35) * 3)));
        sockTree.visible = q < 0.72;
        w.look([FARM + 0.9, 2.6, 12], [FARM + 0.3, 3.5, 0], 52, q > 0.4 && q < 0.7 ? 0.14 : 0.02, t);
      } else {
        const q = (p - 0.64) / 0.36;
        dino.at(FARM + 0.4, -9.8, 0); dino.scale.setScalar(2.4);
        bend(mix(0.7, 1.72, ease(q * 1.6)), 0.25);
        wearBarn(t, 0.5);
        sam.at(FARM - 0.3, 3.4, Math.PI - 0.5 + ease((q - 0.5) * 4) * 2.4).mood("scared").reach(q > 0.5 ? 2.6 : 0);
        w.look([FARM + 0.7, 1.6, 12], [FARM, 3, 0], 52, 0.04, t);
      }
    },
    // I ran in front. "Stop!" I yelled.
    (t, p) => {
      start("day");
      rows(t, 3.2);
      const q = ease(p * 2.4);
      sam.at(FARM + 0.75, 0.2).mood("scared").reach(1.4);
      sam.position.x += Math.sin(t * 40) * 0.02;
      girl.at(FARM + mix(-4, -0.2, q), 1.6, mix(1.4, 0, q ** 3)).mood("angry");
      if (p < 0.3) girl.run(t, 18); else {
        girl.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 1.45));
        talk(girl, t);
      }
      if (p < 0.55) w.puff(p * 1.6, girl.position.x - 0.6, 1.5, 0.35);
      w.look([FARM + 0.1, 1.3, 7.4 - t * 0.4], [FARM, 1.7, 0], 50);
    },
    // And it stopped.
    (t, p) => {
      start("day");
      const q = ease(p * 2.6);
      dino.at(FARM + 0.35, mix(-12, -9.6, q)); dino.scale.setScalar(2.4);
      bend(1.82, 0.15);
      dino.head.rotation.z = p > 0.6 ? 0.18 : 0;
      dino.jaw.rotation.x = mix(0.7, 0.05, q);
      wearBarn(t, 0.5);
      girl.at(FARM - 0.45, 3.3, Math.PI);
      girl.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 1.45));
      w.look([FARM + 0.9, 2.5, 8.8 - t * 0.2], [FARM + 0.1, 2.75, 0], 52, p < 0.35 ? 0.07 : 0, t);
    },
    // "Sit," I said. It sat. On the tractor.
    (t, p) => {
      start("day");
      const sit = Math.min(1, Math.max(0, (p - 0.42) / 0.1)) ** 2;
      put(tractor, FARM + 0.4, 0, -8.6, 0.5);
      body.scale.set(1 + sit * 0.4, 1 - sit * 0.78, 1 + sit * 0.4);
      dino.at(FARM + 0.2, -9.5, 0.12, -sit * 1.7); dino.scale.setScalar(2.4);
      dino.rotation.x = -sit * 0.14;
      dino.legs.forEach((leg, i) => (leg.rotation.x = -sit * (i < 2 ? 0.25 : 1.3)));
      dino.neck.rotation.x = 0.25; dino.head.rotation.x = 0.1;
      wearBarn(t);
      const roll = Math.max(0, p - 0.5) * 2;
      if (p > 0.5) { put(wheel, FARM + 1.6 + Math.sin(roll * 3) * 0.7, 1 + Math.abs(Math.cos(roll * 9)) * (1 - roll) * 0.9, mix(-6, 3.6, roll), 0.12); wheel.rotation.x = roll * 9; w.puff((p - 0.5) * 1.7, FARM, -7, 2.1); }
      girl.at(FARM - 1.6, 2.2, p > 0.6 ? 0.2 : Math.PI - 0.2).mood("calm").reach(0, p < 0.35 ? 1.7 : 0);
      if (p > 0.6) girl.mood("scared");
      w.look([FARM + 0.6, 2.4, 17 - t * 0.3], [FARM, 6.2, -5], 56, sit > 0 && p < 0.68 ? 0.25 : 0, t);
    },
    // Then I looked around. All the corn was sitting, too.
    (t, p) => {
      start("day");
      const bow = ease((p - 0.25) * 2);
      corn.forEach((stalk, i) => {
        const a = (i / 34) * Math.PI * 2, r = 3 + (i % 3) * 1.25;
        put(stalk, FARM + Math.sin(a) * r * 0.95, 0, -Math.cos(a) * r - 0.6);
        if (stalk.position.z > 1.4) stalk.visible = false;
        stalk.rotation.set(Math.cos(a) * bow * 0.95, 0, Math.sin(a) * bow * 0.95);
      });
      girl.at(FARM, 0, Math.sin(p * 6) * 0.9).mood(p > 0.35 ? "scared" : "calm").reach(0.4);
      if (p < 0.45) w.look([FARM + 0.2, 2.5, 7.4], [FARM, 1.8, 0], 48);
      else w.look([FARM + 0.4, mix(4.5, 6.4, p), mix(9, 9.8, p)], [FARM, 1.0, -0.6], 50);
    },
    // "Grandma," I said. "Why do plants listen to me?"
    (t, p) => {
      start("day");
      rows(t, 3);
      corn.forEach((stalk) => (stalk.rotation.z = Math.sign(stalk.position.x - FARM) * 0.45));
      if (p < 0.5) {
        girl.at(FARM - 0.85, 0.6, 0.75).mood("calm").reach(0.8);
        grandma.at(FARM + 0.95, 0.3, -0.55).mood("calm");
        talk(girl, t);
        w.look([FARM + 0.1, 2.3, 7.8 - t * 0.2], [FARM, 1.95, 0], 46);
      } else {
        const off = ease((p - 0.62) * 3);
        grandma.at(FARM, 0.4).mood("sad").reach(0, mix(2.4, 1.65, off));
        grandma.arms[1].rotation.z = -0.35;
        lenses.position.set(0.12 * off, mix(0.475, -0.1, off), mix(0.475, 0.95, off));
        lenses.rotation.set(-0.5 * off, 0, -0.2 * off);
        grandma.head.rotation.x = 0.12;
        w.look([FARM + 0.1, 2.4, mix(5.2, 4.3, p)], [FARM, 2.15, 0.4], 46);
      }
    },
    // She got out my baby photo again. This time, I saw the label on the pot.
    (t, p) => {
      start("day", K);
      if (p < 0.42) {
        grandma.at(K + 0.75, 2.1, -0.25).mood("calm").reach(1.6);
        hold(K + 0.55, mix(1.2, 1.95, ease(p * 4)), 3.35, 0.66, -0.12);
        girl.at(K - 1.1, 2.3, 0.7).mood("calm");
        w.look([K + 0.15, 2.5, 7.8 - t * 0.3], [K, 2.05, 2.5], 48);
      } else {
        glance.visible = false; detail.visible = true;
        const q = ease((p - 0.42) * 1.8);
        grandma.at(K, 0.6).reach(1.5);
        hold(K, 2.4, 2, 1.25);
        w.look([K + mix(0.1, -0.28, q), 2.45, mix(5.6, 3.45, q)], [K + mix(0, -0.31, q), mix(2.3, 2.02, q), 2], 46);
      }
    },
    // It was my name.
    (t, p) => {
      start("day", K);
      girl.at(K, 2.2).mood("scared").reach(1.35);
      girl.head.rotation.x = mix(0.35, 0, ease(p * 3));
      hold(K, 1.35, 3.3, 0.5).rotation.x = -0.35;
      w.look([K + 0.1, 2.5, mix(6.6, 5.2, ease(p))], [K, 2.05, 2.2], 46);
    },
    // "I was lonely," said Grandma. "So I planted my favorite hat. And up you came."
    (t, p) => {
      start("dusk", K);
      put(planter, K - 0.62, 1.6, 0.3).scale.setScalar(0.85);
      const grown = spring((p - 0.55) * 3.2);
      if (p < 0.4) {
        grandma.at(K + 0.65, -1.6, -0.35).mood("sad").reach(1.15);
        grandma.head.rotation.x = 0.15;
        put(babyHat, K - 0.62, 2.5, 0.3).scale.setScalar(0.001);
        w.look([K + 0.4, 3.2, 6.6 - t * 0.25], [K, 2.15, -1], 48);
      } else {
        grandma.at(K + 0.8, -1.4, -0.45).mood(p < 0.6 ? "calm" : "laugh").reach(p < 0.55 ? 1.35 + Math.sin(t * 14) * 0.15 : 2.5);
        put(babyHat, K - 0.62, 2.55 + (grown - 1) * 0.4, 0.3, Math.sin(t * 6) * 0.3).scale.setScalar(grown * 1.25);
        w.look([K + 0.1, 3.4, mix(6.2, 5.2, p)], [K, 2.35, -0.4], 46);
      }
    },
    // So that's why my hat never comes off.
    (t, p) => {
      start("day");
      rows(t);
      const up = ease((p - 0.35) * 2.2);
      girl.at(FARM, 1, 0, up * 1.1 + (p > 0.35 ? Math.sin(t * 8) * 0.06 : 0)).mood(p < 0.35 ? "angry" : "scared").reach(2.75 + Math.sin(t * 22) * (p < 0.4 ? 0.12 : 0.03));
      if (p > 0.35) girl.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 13 + i * Math.PI) * 0.7));
      w.look([FARM + 0.3, 1.6, 7.6 - t * 0.2], [FARM, 2.0, 0.5], 48);
    },
    // Then I looked at the photo again. There were two pots.
    (t, p) => {
      if (p < 0.35) {
        start("dusk", K);
        girl.at(K, 2.2).mood("calm").reach(1.5);
        girl.head.rotation.x = 0.1;
        hold(K, 1.45, 3.35, 0.55).rotation.x = -0.35;
        w.look([K + 0.3, 2.6, 6.8 - t * 0.4], [K, 1.95, 2.2], 46);
      } else {
        start("dusk", K, 0, true);
        hold(K, 2.4, 2, 1.25);
        const q = (p - 0.35) / 0.65, s = q * q * (3 - 2 * q);
        w.look([K + mix(-0.35, 0.8, s), 2.35, 4.3 - q * 0.55], [K + mix(-0.35, 0.82, s), 2.2, 2], 46);
      }
    },
    // "Grandma," I said. "What did you plant in the other one?"
    (t, p) => {
      start("day", K);
      const run = (p - 0.62) / 0.32;
      grandma.at(K + 0.55, -1.9, p < 0.3 ? 0.9 : 0.1).mood(p < 0.45 ? "calm" : "scared").reach(p < 0.4 ? 1.1 : 1.3);
      if (p < 0.3) {
        girl.at(K - 1.15, -1.7, 0.7).mood("calm");
        talk(girl, t);
        w.look([K + 0.1, 3, 6 - t * 0.3], [K - 0.15, 2.5, -2], 48);
      } else {
        grandma.at(K - 0.1, -1.7).mood(p < 0.5 ? "calm" : "scared").reach(0.9);
        if (run > 0 && run < 1) { put(runner, K + mix(-1.35, 1.35, run), 3.62 + Math.abs(Math.sin(t * 15)) * 0.16, -4.1).rotation.z = Math.sin(t * 15) * 0.1; runner.scale.setScalar(1.05); }
        // Keep the runner behind the frame at both ends.
        if (run <= 0.12 || run >= 0.88) runner.visible = false;
        w.look([K + 0.15, 3.1, mix(5.2, 4.3, p)], [K, 3.15, -2.5], 50);
      }
    },
  ];
}
