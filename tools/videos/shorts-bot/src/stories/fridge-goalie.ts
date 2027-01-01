// "Our goalie is a fridge": one function per scene in the script, in the same order.
import * as THREE from "three";
import { Actor, World, add, ball, block, glow, meadow, paint, person, picture, speckles, tree, type Shot } from "../world";

const mix = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

/** HOME is our end of the field, with Kevin's goal. AWAY is the Crusher's end. */
const HOME = 400, AWAY = 600;

function goal() {
  const group = new THREE.Group(), white = paint("#ffffff", { roughness: 0.4 }), net = paint("#eef4ff");
  for (const x of [-3, 3]) {
    add(group, new THREE.CylinderGeometry(0.13, 0.13, 5, 12), white, [x, 2.5, 0]);
    add(group, new THREE.CylinderGeometry(0.07, 0.07, 5.3, 8), white, [x, 2.45, -0.95], [0.38, 0, 0]);
  }
  add(group, new THREE.CylinderGeometry(0.13, 0.13, 6.26, 12), white, [0, 5, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 13; i++) add(group, new THREE.CylinderGeometry(0.018, 0.018, 5.3, 4), net, [-3 + i * 0.5, 2.45, -0.95], [0.38, 0, 0]).castShadow = false;
  for (let i = 0; i < 11; i++) add(group, new THREE.CylinderGeometry(0.018, 0.018, 6, 4), net, [0, i * 0.48, -1.95 + i * 0.193], [0, 0, Math.PI / 2]).castShadow = false;
  return group;
}

function pitch(w: World, x: number, trim: string) {
  const set = new THREE.Group();
  set.position.x = x;
  w.scene.add(set);
  const grass = picture(256, (c) => {
    c.fillStyle = "#58b93e"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#6bcb4c"; c.fillRect(0, 0, 256, 128);
  }, [1, 14]);
  const lawn = (g: THREE.BufferGeometry, m: THREE.Material, at: [number, number, number]) => (add(set, g, m, at, [-Math.PI / 2, 0, 0]).castShadow = false);
  lawn(new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({ map: speckles("#6cc04a", ["#62b542", "#78cc55", "#59a83c"], [40, 40]), roughness: 1 }), [0, 0, 0]);
  lawn(new THREE.PlaneGeometry(26, 56), new THREE.MeshStandardMaterial({ map: grass, roughness: 1, userData: { finish: "grass" } }), [0, 0.02, 20]);
  const chalk = paint("#ffffff");
  const line = (wide: number, deep: number, px: number, pz: number) => (add(set, new THREE.BoxGeometry(wide, 0.02, deep), chalk, [px, 0.04, pz]).castShadow = false);
  line(24, 0.16, 0, -4); line(0.16, 50, -12, 20); line(0.16, 50, 12, 20); line(10, 0.16, 0, 3); line(0.16, 7, -5, -0.5); line(0.16, 7, 5, -0.5);
  for (let i = 0; i < 29; i++) {
    add(set, block(0.62, 1.9, 0.16, 0.05), paint(i % 2 ? "#ffffff" : trim), [-14 + i, 0.95, -9]);
    if (i % 4 === 0) for (const side of [-15, 15]) add(set, block(0.16, 1.9, 0.62, 0.05), paint("#ffffff"), [side, 0.95, -9 + i]);
  }
  add(set, block(30, 0.2, 0.2, 0.04), paint("#f4f1ea"), [0, 1.4, -9.1]);
  meadow(set, [-26, 26, -24, 26], (px, pz) => Math.abs(px) < 12.5 && pz > -4.4, 2200);
  for (const [tx, tz, size] of [[-9, -17, 2], [-3.5, -20, 2.3], [4, -18, 1.9], [9.5, -16, 2.2], [15, -20, 2.4], [-15, -18, 2.3]]) {
    const green = tree(size);
    green.position.set(tx, 0, tz);
    set.add(green);
  }
  for (const [hx, r] of [[-26, 24], [10, 30], [44, 22]]) add(set, ball(r), paint("#8fd06a"), [hx, -r * 0.55, -58]).castShadow = false;
  return set;
}

/** Kevin: a hollow fridge with a door that swings, and somebody's bedroom inside. */
export function fridge() {
  const actor = new Actor(), white = paint("#f7f9fc", { roughness: 0.3 }), cold = paint("#cfefff", { emissive: "#4aa3c8", emissiveIntensity: 0.35 });
  add(actor, block(2.1, 4.3, 0.16, 0.05), white, [0, 2.25, -0.75]);
  add(actor, block(1.8, 4, 0.06, 0.02), cold, [0, 2.25, -0.65]);
  for (const x of [-0.98, 0.98]) add(actor, block(0.16, 4.3, 1.6, 0.06), white, [x, 2.25, 0]);
  for (const y of [0.18, 4.36]) add(actor, block(2.1, 0.2, 1.6, 0.06), white, [0, y, 0]);
  add(actor, block(1.8, 0.08, 1.35, 0.02), white, [0, 2.45, -0.05]);
  // Downstairs a bed, upstairs a lamp and yesterday's wrappers.
  add(actor, block(1.5, 0.3, 0.75, 0.06), paint("#a5672f"), [0.05, 0.45, -0.2]);
  add(actor, block(1, 0.2, 0.78, 0.08), paint("#ff6f91"), [0.28, 0.68, -0.2]);
  add(actor, block(0.42, 0.2, 0.6, 0.08), paint("#ffffff"), [-0.45, 0.68, -0.2]);
  const frame = picture(128, (c) => {
    c.fillStyle = "#ffe9a8"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#3f7fd6"; c.beginPath(); c.ellipse(58, 66, 34, 18, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(84, 66); c.lineTo(114, 46); c.lineTo(114, 86); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(42, 62, 5, 0, 7); c.fill();
  });
  add(actor, block(0.86, 0.72, 0.05, 0.02), paint("#a5672f"), [0.1, 1.65, -0.6]);
  add(actor, new THREE.PlaneGeometry(0.74, 0.6), new THREE.MeshBasicMaterial({ map: frame }), [0.1, 1.65, -0.565]);
  add(actor, new THREE.CylinderGeometry(0.05, 0.16, 0.5, 12), paint("#d7443e"), [-0.5, 2.75, -0.2]);
  add(actor, new THREE.CylinderGeometry(0.16, 0.32, 0.36, 20), glow("#ffe27a"), [-0.5, 3.1, -0.2]);
  for (let i = 0; i < 6; i++) add(actor, new THREE.IcosahedronGeometry(0.15 + (i % 2) * 0.05, 0), paint(["#ffffff", "#ffd23f", "#9be3ff"][i % 3], { flatShading: true }), [0.02 + (i % 3) * 0.27, 2.62 + Math.floor(i / 3) * 0.2, 0.05 + (i % 2) * 0.16], [i, i * 2, 0]);
  const door = new THREE.Group();
  door.position.set(-1.05, 0, 0.8);
  add(door, block(2.1, 4.3, 0.2, 0.08), white, [1.05, 2.25, 0.1]);
  add(door, block(2.12, 0.42, 0.22, 0.03), paint("#2fa84f"), [1.05, 1.5, 0.11]);
  add(door, block(0.14, 1.1, 0.2, 0.06), paint("#8f9db3", { metalness: 0.5, roughness: 0.3 }), [1.8, 2.5, 0.28]);
  const drawn = picture(256, (c) => {
    c.lineCap = "round"; c.strokeStyle = "#1b1420";
    for (const x of [72, 184]) {
      c.fillStyle = "#fff"; c.lineWidth = 9; c.beginPath(); c.arc(x, 90, 40, 0, 7); c.fill(); c.stroke();
      c.fillStyle = "#1b1420"; c.beginPath(); c.arc(x + 3, 94, 18, 0, 7); c.fill();
    }
    c.lineWidth = 11; c.beginPath(); c.moveTo(88, 184); c.lineTo(168, 180); c.stroke();
  });
  add(door, new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: drawn, transparent: true }), [0.98, 3.25, 0.215]).castShadow = false;
  const light = add(door, ball(0.1), new THREE.MeshBasicMaterial({ color: "#3dff7a", toneMapped: false }), [1.05, 4.15, 0.21]);
  actor.add(door);
  return Object.assign(actor, { door, light: light.material as THREE.MeshBasicMaterial, white, cold });
}

function crusher() {
  const actor = new Actor(), gray = paint("#8b93a3", { metalness: 0.3, roughness: 0.4 }), dark = paint("#3a4052", { metalness: 0.3 }), kit = paint("#7a35c8");
  actor.userData.size = 1.75;
  add(actor, block(1.6, 1.2, 0.95, 0.12), kit, [0, 2.15, 0]);
  add(actor, block(1.64, 0.2, 0.99, 0.05), dark, [0, 1.62, 0]);
  const number = picture(128, (c) => { c.fillStyle = "#fff"; c.font = "900 110px Inter, Arial"; c.textAlign = "center"; c.fillText("9", 64, 104); });
  add(actor, new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: number, transparent: true }), [0, 2.2, 0.485]).castShadow = false;
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 1.05, 2.55, 0);
    add(arm, ball(0.34), dark, [0, 0, 0]);
    add(arm, block(0.36, 0.8, 0.4, 0.08), gray, [0, -0.5, 0]);
    add(arm, block(0.5, 0.42, 0.52, 0.1), dark, [0, -1, 0]);
    actor.add(arm); actor.arms.push(arm);
    const leg = new THREE.Group(), huge = side > 0;
    leg.position.set(side * 0.45, 1.55, 0);
    add(leg, block(0.42, 1.2, 0.46, 0.08), gray, [0, -0.6, 0]);
    if (huge) {
      add(leg, block(1.35, 0.8, 2.3, 0.22), paint("#ff8a1f", { roughness: 0.35 }), [0.28, -1.1, 0.55]);
      add(leg, block(1.42, 0.2, 2.4, 0.08), paint("#ffffff"), [0.28, -1.44, 0.55]);
      for (let i = 0; i < 3; i++) add(leg, block(0.8, 0.09, 0.12, 0.03), paint("#ffffff"), [0.28, -0.69, 0.4 + i * 0.35]);
    } else add(leg, block(0.6, 0.35, 0.8, 0.1), dark, [0, -1.36, 0.12]);
    actor.add(leg); actor.legs.push(leg);
  }
  actor.head.position.set(0, 2.82, 0);
  actor.add(actor.head);
  add(actor.head, block(1.05, 0.8, 0.9, 0.12), gray, [0, 0.42, 0]);
  add(actor.head, block(0.86, 0.3, 0.1, 0.05), paint("#14121c"), [0, 0.5, 0.44]);
  for (const x of [-0.2, 0.2]) add(actor.head, block(0.24, 0.13, 0.08, 0.03), glow("#ff2a2a"), [x, 0.5, 0.48], [0, 0, x > 0 ? 0.3 : -0.3]);
  for (let i = 0; i < 5; i++) add(actor.head, block(0.09, 0.16, 0.06, 0.02), dark, [-0.26 + i * 0.13, 0.17, 0.44]);
  add(actor.head, new THREE.ConeGeometry(0.12, 0.45, 8), dark, [0, 1.02, 0]);
  return actor;
}

export function penguin() {
  const actor = new Actor(), coat = paint("#26304f", { roughness: 0.5 }), belly = paint("#ffffff"), orange = paint("#ff8a1f", { roughness: 0.5 });
  add(actor, ball(0.52), coat, [0, 0.66, 0]).scale.set(1, 1.12, 0.95);
  add(actor, ball(0.45), belly, [0, 0.6, 0.13]).scale.set(0.95, 1.08, 0.95);
  for (const side of [-1, 1]) {
    add(actor, block(0.3, 0.12, 0.42, 0.05), orange, [side * 0.2, 0.06, 0.14]);
    const arm = new THREE.Group();
    arm.position.set(side * 0.48, 0.98, 0);
    add(arm, block(0.14, 0.52, 0.32, 0.06), coat, [0, -0.24, 0]);
    add(arm, block(0.3, 0.34, 0.36, 0.1), orange, [0, -0.6, 0]);
    add(arm, block(0.12, 0.2, 0.14, 0.04), orange, [-side * 0.17, -0.5, 0.08]);
    actor.add(arm); actor.arms.push(arm);
  }
  actor.head.position.set(0, 1.18, 0);
  actor.add(actor.head);
  add(actor.head, ball(0.4), coat, [0, 0.16, 0]);
  for (const x of [-0.15, 0.15]) {
    add(actor.head, ball(0.17), belly, [x, 0.18, 0.26]).scale.z = 0.7;
    add(actor.head, ball(0.07), paint("#14121c", { roughness: 0.2 }), [x * 0.9, 0.2, 0.37]);
  }
  add(actor.head, new THREE.ConeGeometry(0.12, 0.3, 8), orange, [0, 0.05, 0.46], [Math.PI / 2, 0, 0]);
  return actor;
}

export default function fridgeGoalie(w: World): Shot[] {
  const boy = person({ skin: "#b87a4b", shirt: "#2fa84f", pants: "#f4f1ea", hair: "#17120f", style: "messy", outfit: "stripes", trim: "#1f7f3a", size: 0.98 });
  const pip = person({ skin: "#b87a4b", shirt: "#2fa84f", pants: "#f4f1ea", hair: "#2a1a12", style: "short", outfit: "stripes", trim: "#1f7f3a", size: 0.76 });
  for (const side of [-1, 1]) {
    add(pip.head, ball(0.1), paint("#ffd23f"), [side * 0.5, 0.86, -0.1]);
    add(pip.head, ball(0.22), paint("#2a1a12"), [side * 0.68, 0.8, -0.1]).scale.set(0.8, 1.35, 0.8);
  }
  const kevin = fridge(), robot = crusher(), bird = penguin();
  w.cast<Actor>(boy, pip, kevin, robot, bird);

  pitch(w, HOME, "#2fa84f");
  pitch(w, AWAY, "#7a35c8");
  const ours = goal(), theirs = goal();
  // People watching the final, painted simply so they stay in the background.
  const crowd = new THREE.Group();
  for (let step = 0; step < 3; step++) {
    add(crowd, block(24, 0.9 + step * 0.9, 1.3, 0.05), paint("#c9ced9"), [0, 0.45 + step * 0.45, -10.6 - step * 1.3]);
    for (let i = 0; i < 13; i++) {
      const x = -10.8 + i * 1.8 + (step % 2) * 0.8, tone = (i * 5 + step * 3) % 6;
      add(crowd, block(0.9, 1, 0.5, 0.1), paint(["#e8553e", "#3f7fd6", "#f2b83a", "#e573a5", "#35b5a5", "#ffffff"][tone]), [x, 1.4 + step * 0.9, -10.6 - step * 1.3]);
      add(crowd, block(0.62, 0.6, 0.6, 0.2), paint(["#f0c090", "#8d5a3b", "#d9a066"][(i + step) % 3]), [x, 2.2 + step * 0.9, -10.6 - step * 1.3]);
      add(crowd, block(0.68, 0.24, 0.66, 0.1), paint(["#3b2212", "#f0c755", "#17120f", "#8a3d14"][(i * 3 + step) % 4]), [x, 2.52 + step * 0.9, -10.6 - step * 1.3]);
    }
  }
  const leather = picture(256, (c) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#1b1420";
    for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { c.beginPath(); c.arc(x * 51 + (y % 2) * 25 + 13, 48 + y * 80, 17, 0, 7); c.fill(); }
  });
  const football = new THREE.Mesh(ball(0.42), new THREE.MeshStandardMaterial({ map: leather, roughness: 0.4 }));
  football.castShadow = true;
  const more = [0, 1, 2].map(() => football.clone());
  const fire = new THREE.Group(); // Flames trail along -z, behind the ball.
  add(fire, ball(0.62), new THREE.MeshBasicMaterial({ color: "#ff7a1a", transparent: true, opacity: 0.55, depthWrite: false }), [0, 0, 0]).castShadow = false;
  const flames = Array.from({ length: 11 }, (_, i) => {
    const tongue = add(fire, new THREE.ConeGeometry(0.3, 1.8, 7), glow(["#ff4a1a", "#ff9d1f", "#ffe14a"][i % 3]), [Math.sin(i * 2.4) * 0.36, Math.cos(i * 2.4) * 0.36, -0.9], [-Math.PI / 2, 0, 0]);
    tongue.castShadow = false;
    return tongue;
  });
  const cord = new THREE.Group(), black = paint("#2a2030");
  add(cord, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.3, -0.9], [0.9, 0.1, -0.6], [1.7, 0.1, 0.8], [1.2, 0.1, 2.2], [2, 0.12, 3], [2.6, 0.35, 3]].map((v) => new THREE.Vector3(...v))), 60, 0.07, 8), black, [0, 0, 0]);
  const socket = new THREE.Group();
  add(socket, block(0.5, 1.1, 0.5, 0.08), paint("#ffd23f"), [0, 0.55, 0]);
  add(socket, block(0.06, 0.34, 0.3, 0.02), black, [-0.25, 0.7, 0]);
  const plug = new THREE.Group();
  add(plug, block(0.42, 0.34, 0.34, 0.08), paint("#fffaf0"), [0, 0, 0]);
  for (const z of [-0.08, 0.08]) add(plug, block(0.3, 0.05, 0.05, 0.01), paint("#c9a13a", { metalness: 0.7 }), [0.3, 0, z]);
  const zaps = [0, 1, 2].map(() => new THREE.Mesh(new THREE.OctahedronGeometry(0.16), glow("#ffe95c")));
  const book = new THREE.Group();
  add(book, block(1.5, 1.1, 0.12, 0.04), paint("#d7443e"), [0, 0, -0.05]);
  const page = picture(512, (c) => {
    c.fillStyle = "#fffdf2"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#1b1420"; c.textAlign = "center"; c.font = "900 92px Inter, Arial"; c.fillText("RULES", 256, 110);
    c.font = "800 60px Inter, Arial"; c.fillText("The goalie must", 256, 230, 480); c.fillText("stand in the goal.", 256, 315, 480); c.fillText("The end.", 256, 430);
  });
  add(book, new THREE.PlaneGeometry(1.38, 1), new THREE.MeshBasicMaterial({ map: page }), [0, 0, 0.02]);
  const box = new THREE.Group(), lid = new THREE.Group();
  add(box, block(1.1, 0.12, 0.8, 0.04), paint("#3f7fd6"), [0, 0, 0]);
  for (const z of [-0.36, 0.36]) add(box, block(1.1, 0.42, 0.08, 0.03), paint("#3f7fd6"), [0, 0.2, z]);
  for (const x of [-0.51, 0.51]) add(box, block(0.08, 0.42, 0.8, 0.03), paint("#3f7fd6"), [x, 0.2, 0]);
  lid.position.set(0, 0.4, -0.36);
  add(lid, block(1.1, 0.8, 0.1, 0.04), paint("#ffd23f"), [0, 0.4, 0]);
  box.add(lid);
  const snack = new THREE.Group(); // A sandwich with a fish tail sticking out.
  add(snack, block(0.72, 0.13, 0.5, 0.05), paint("#e8b56d"), [0, 0.13, 0]);
  add(snack, block(0.72, 0.13, 0.5, 0.05), paint("#e8b56d"), [0, -0.13, 0]);
  add(snack, block(0.8, 0.12, 0.34, 0.05), paint("#5aa7e8"), [0, 0, 0]);
  add(snack, new THREE.ConeGeometry(0.2, 0.3, 3), paint("#5aa7e8"), [0.5, 0, 0], [0, 0, Math.PI / 2]);
  const cloud = new THREE.Group(), fluff = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false });
  for (let i = 0; i < 12; i++) add(cloud, ball(1.5 + (i % 3) * 0.35), fluff, [Math.sin(i * Math.PI / 6) * 4.6, Math.cos(i * Math.PI / 6) * 4.1, 0]).castShadow = false;
  const plugged = add(cloud, ball(3.6), fluff, [0, 0, -0.4]);
  plugged.castShadow = false;
  const shade = new THREE.Mesh(new THREE.CircleGeometry(4.2, 32), new THREE.MeshBasicMaterial({ color: "#0b1a10", transparent: true, opacity: 0.5, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2;
  const mist = Array.from({ length: 16 }, () => new THREE.Mesh(ball(1), new THREE.MeshStandardMaterial({ color: "#e9faff", emissive: "#a9dcf0", emissiveIntensity: 0.35, transparent: true, depthWrite: false, roughness: 1 })));
  const freezer = new THREE.Group(), steel = paint("#5a6b85", { metalness: 0.35, roughness: 0.4 });
  add(freezer, block(3.4, 5, 2.4, 0.1), steel, [0, 2.8, 0]);
  add(freezer, block(3.1, 1.7, 0.2, 0.05), paint("#6d7f9b", { metalness: 0.35, roughness: 0.4 }), [0, 4.25, 1.2]);
  add(freezer, block(3.1, 2.6, 0.2, 0.05), paint("#6d7f9b", { metalness: 0.35, roughness: 0.4 }), [0, 1.85, 1.2]);
  add(freezer, block(3, 0.26, 0.24, 0.02), glow("#ff3322"), [0, 3.28, 1.2]);
  for (const x of [-0.55, 0.55]) add(freezer, block(0.62, 0.24, 0.08, 0.03), glow("#ffd21f"), [x, 4.4, 1.32], [0, 0, x > 0 ? 0.35 : -0.35]);
  for (let i = 0; i < 9; i++) add(freezer, new THREE.ConeGeometry(0.13, 0.5 + (i % 3) * 0.2, 6), paint("#d9f6ff", { emissive: "#6fc3e0", emissiveIntensity: 0.4 }), [-1.4 + i * 0.35, 3.05, 1.36], [Math.PI, 0, 0]);
  for (const tilt of [-0.72, 0.72]) for (let i = 0; i < 11; i++) add(freezer, new THREE.TorusGeometry(0.2, 0.06, 6, 14), paint("#c3cad6", { metalness: 0.6, roughness: 0.3 }), [Math.sin(tilt) * (i - 5) * 0.46, 2.1 + Math.cos(tilt) * (i - 5) * 0.4, 1.42], [0, i % 2 ? 1.1 : 0, -tilt]);
  add(freezer, block(3.6, 0.2, 2.8, 0.05), paint("#a5672f"), [0, 0.42, 0]);
  for (const x of [-1.4, 1.4]) for (const z of [-0.9, 0.9]) add(freezer, new THREE.CylinderGeometry(0.28, 0.28, 0.2, 14), black, [x, 0.28, z], [0, 0, Math.PI / 2]);
  w.cast<THREE.Object3D>(ours, theirs, crowd, football, ...more, fire, cord, socket, plug, ...zaps, book, box, snack, cloud, shade, ...mist, freezer);

  const put = (thing: THREE.Object3D, x: number, y: number, z: number) => {
    thing.visible = true;
    thing.position.set(x, y, z);
    return thing;
  };
  /** Clear the stage, and put every part that can change back where it started. */
  const start = (sky: "day" | "dusk" | "red", x = HOME, final = false) => {
    w.reset(sky, x, 0);
    if (sky !== "day") w.scene.fog = new THREE.Fog(sky === "red" ? "#a03a38" : "#c26a5a", 45, 170);
    put(ours, HOME, 0, -4).rotation.set(0, 0, 0);
    put(theirs, AWAY, 0, -4).rotation.set(0, 0, 0);
    if (final) put(crowd, x, 0, 0);
    kevin.door.rotation.y = 0;
    boy.rotation.order = "XYZ";
    book.scale.setScalar(1);
    kevin.light.color.set("#3dff7a");
    kevin.white.color.set("#f7f9fc");
    football.rotation.set(0, 0, 0);
    football.scale.setScalar(1);
    snack.rotation.set(0, 0, 0);
    snack.scale.setScalar(1);
    plug.rotation.set(0, 0, 0);
    book.rotation.set(0, 0, 0);
    box.rotation.set(0, 0, 0);
    lid.rotation.x = -0.35;
    plugged.visible = true;
    cloud.scale.setScalar(1);
    fire.rotation.set(0, 0, 0);
    fire.scale.setScalar(1);
    shade.scale.setScalar(1);
    freezer.rotation.set(0, 0, 0);
  };
  const talk = (actor: Actor, t: number) => { actor.head.rotation.x += Math.sin(t * 19) * 0.045; };
  const kick = (x: number, y: number, z: number, t: number, one: THREE.Object3D = football) => { put(one, x, y, z).rotation.set(t * 11, t * 5, 0); };
  const burn = (x: number, y: number, z: number, t: number, turn = 0, size = 1) => {
    kick(x, y, z, t);
    football.scale.setScalar(size);
    put(fire, x, y, z).rotation.y = turn;
    fire.scale.setScalar(size);
    flames.forEach((tongue, i) => tongue.scale.set(1, 0.8 + Math.sin(t * 34 + i * 2) * 0.35, 1));
  };
  const fog = (q: number, x: number, y: number, z: number, size = 1) => mist.forEach((one, i) => {
    const a = i * 2.4, far = ease(q) * (0.8 + (i % 4) * 0.5) * size;
    put(one, x + Math.cos(a) * far, y + Math.sin(i * 1.7) * 0.5 * size + (i % 5) * 0.12, z + ease(q) * (0.4 + (i % 3) * 0.7) * size);
    one.scale.setScalar(size * (0.25 + ease(q) * 0.55 + (i % 3) * 0.08));
    (one.material as THREE.MeshStandardMaterial).opacity = Math.max(0, Math.min(q * 6, 1.1 - q)) * 0.55;
    one.visible = q > 0 && q < 1.1;
  });
  /** Kevin in his goal, tilting around his base. */
  const keep = (lean = 0, x = 0) => { kevin.at(HOME + x, -3.3); kevin.rotation.z = lean; };
  const cheer = (actor: Actor, t: number, i = 0) => {
    actor.mood("laugh").reach(2.8 + Math.sin(t * 14 + i) * 0.2);
    actor.position.y += Math.abs(Math.sin(t * 8 + i)) * 0.5;
  };

  return [
    // Our goalie is a fridge. We've never lost.
    (t, p) => {
      start("day");
      const q = p < 0.32 ? p / 0.32 : (p - 0.32) / 0.5;
      keep(p > 0.32 && p < 0.5 ? Math.sin(t * 30) * 0.03 : 0);
      boy.at(HOME - 2, -1.2, 0.5).mood("happy");
      pip.at(HOME + 2, -1.1, -0.5).mood("happy");
      if (p > 0.45) { cheer(boy, t); cheer(pip, t, 1); }
      if (p < 0.32) kick(HOME + mix(1.6, 0.1, q), mix(0.8, 2.3, q), mix(5, -1.9, q), t);
      else kick(HOME + mix(0.1, -1.4, q), Math.max(0.42, 2.3 + q * 1.6 - q * q * 5), mix(-1.9, 4.6, q), t);
      w.look([HOME + mix(1.2, 0, p), 1.5, 9.4 - t * 0.7], [HOME, 2.2, -2.5], 48, p > 0.32 && p < 0.42 ? 0.08 : 0, t);
    },
    // Our team was just me and my sister, Pip.
    (t, p) => {
      start("day");
      boy.at(HOME - 0.75, 2.5, 0.1).mood(p > 0.5 ? "happy" : "sad").reach(p > 0.5 ? 2.6 : 0, 0);
      pip.at(HOME + 0.85, 2.7, -0.1).mood("happy").reach(0, p > 0.45 ? 2.5 + Math.sin(t * 12) * 0.35 : 0);
      const q = ease(p * 1.4);
      w.look([HOME + 0.4, mix(5.5, 2.4, q), mix(21, 9.6, q)], [HOME, mix(1.6, 1.55, q), 0], 48);
    },
    // The rules don't say a goalie has to be alive.
    (t, p) => {
      start("day");
      if (p < 0.6) {
        pip.at(HOME, 2).mood("happy").reach(1.75);
        talk(pip, t);
        put(book, HOME, mix(0.8, 1.08, ease(p * 5)), 2.8).rotation.x = -0.1;
        book.scale.setScalar(0.85);
        w.look([HOME + 0.3, 2.1, 7.1 - t * 0.35], [HOME, 1.25, 2], 46);
      } else {
        boy.at(HOME, 2).mood(p < 0.72 ? "calm" : p < 0.86 ? "happy" : "laugh");
        boy.head.rotation.y = mix(-0.4, 0, ease((p - 0.6) * 5));
        w.look([HOME, 2.4, mix(7.4, 6.4, p)], [HOME, 1.95, 2], 44);
      }
    },
    // So we got Grandma's old fridge. We named him Kevin.
    (t, p) => {
      start("day");
      if (p < 0.6) {
        const z = 2.6 - p * 3.4;
        kevin.at(HOME + 0.25, z, 0.35);
        kevin.rotation.z = Math.sin(t * 9) * 0.035;
        // Side view: they lean their whole weight into it.
        kevin.at(HOME + mix(0, 0.9, p), 0, 0.5);
        kevin.rotation.z = -0.07 + Math.sin(t * 11) * 0.03;
        boy.at(HOME - 1.95 + p * 0.9, 0.55, 1.5).mood("angry").run(t, 11, 0.6).reach(1.6);
        boy.rotation.z = -0.22;
        pip.at(HOME - 1.6 + p * 0.9, 1.7, 1.5).mood("angry").run(t, 14, 0.6).reach(1.7);
        w.look([HOME - 0.3, 2.3, 10.6 - t * 0.2], [HOME - 0.25, 1.95, 0], 46);
      } else {
        keep(p < 0.72 ? Math.sin(t * 26) * 0.05 : 0);
        if (p < 0.85) w.puff((p - 0.6) * 3, HOME, -2.6, 0.7);
        boy.at(HOME - 1.95, -2.4, 0.3).mood("happy").reach(0, 1.5);
        pip.at(HOME + 1.9, -2.2, -0.3).mood("happy").reach(2.7);
        w.look([HOME + 0.2, 2, 6.2 - t * 0.2], [HOME, 2.15, -3], 48, p < 0.68 ? 0.07 : 0, t);
      }
    },
    // Kevin is wide. Kevin is calm. And when a ball comes, Kevin leans.
    (t, p) => {
      start("day");
      if (p < 0.32) {
        keep();
        w.look([HOME + mix(-1.2, 1.2, p * 3), 1.3, 4.6], [HOME, 2.2, -3.2], 50);
      } else if (p < 0.58) {
        keep();
        const q = (p - 0.32) / 0.26;
        kick(HOME + 2.9, 1.2 + q * 1.4, mix(4, -5, q), t);
        w.look([HOME + 0.15, 3.2, mix(2.6, 2.2, q)], [HOME, 2.75, -2.6], 42);
      } else {
        const q = (p - 0.58) / 0.42, left = ease(q * 4) - ease((q - 0.45) * 4) * 2;
        keep(left * 0.36);
        const hit = q < 0.45 ? q / 0.3 : (q - 0.45) / 0.3, side = q < 0.45 ? -1 : 1;
        if (hit < 1) kick(HOME + side * mix(3.4, 1.7, hit), mix(0.6, 3.6, hit), mix(5, -2.1, hit), t);
        else kick(HOME + side * mix(1.7, 4, hit - 1), 3.6 + (hit - 1) * 2, mix(-2.1, 3, hit - 1), t);
        w.look([HOME, 2, 8], [HOME, 2.3, -3], 50, (hit > 1 && hit < 1.3) ? 0.08 : 0, t);
      }
    },
    // How does a fridge lean? "It's just the wind," said Pip.
    (t, p) => {
      start("day");
      if (p < 0.4) {
        boy.at(HOME - 1.7, 0.4, 0.7).mood("calm").reach(0, 2.1);
        keep(Math.sin(t * 1.6) * 0.03, 0.5);
        boy.head.rotation.z = 0.2;
        w.look([HOME, 2.2, 7.8 - t * 0.2], [HOME, 2, -2], 48);
      } else {
        pip.at(HOME, 1.4).mood("calm").reach(0, 2.75);
        pip.head.rotation.set(-0.1, mix(0.4, -0.4, (p - 0.4) * 1.7), 0);
        boy.at(HOME - 1.75, -0.6, 0.5).mood("calm");
        w.look([HOME + 0.1, 1.9, mix(6.3, 5.5, p)], [HOME, 1.65, 1], 46);
      }
    },
    // We keep our fish sandwiches in him. They always disappear. I blame Pip.
    (t, p) => {
      start("day");
      if (p < 0.34) {
        keep();
        kevin.door.rotation.y = -ease(p * 6) * 0.42;
        boy.at(HOME + 1.7, -1.3, -2.3).mood("happy").reach(1.5);
        put(snack, HOME + mix(1.3, 0.75, ease(p * 4)), 2.05, -1.1);
        w.look([HOME + 0.7, 2.4, 5.4 - t * 0.2], [HOME + 0.4, 2.05, -2.6], 48);
      } else if (p < 0.68) {
        boy.at(HOME, 1).mood(p < 0.45 ? "calm" : "scared").reach(1.25);
        boy.head.rotation.x = 0.3;
        lid.rotation.x = -1.9;
        put(box, HOME, 1.3, 2.1).rotation.set(0.45, 0, Math.sin(t * 14) * 0.1);
        w.look([HOME, 3.6, 6.4 - t * 0.12], [HOME, 1.75, 1.4], 46);
      } else {
        boy.at(HOME - 0.95, 1, 1.1).mood("angry").reach(0, 0);
        boy.head.rotation.x = 0.15;
        pip.at(HOME + 0.95, 1.4, -0.35).mood("scared").reach(1, 1);
        pip.head.rotation.y = Math.sin(t * 13) * 0.6;
        w.look([HOME, 2.1, 7.4 - t * 0.1], [HOME, 1.65, 1], 46);
      }
    },
    // Then came the final. Against the Crusher.
    (t, p) => {
      if (p < 0.5) {
        start("dusk", HOME, true);
        const stomp = Math.max(0, Math.sin(t * 7)) ** 6;
        boy.at(HOME - 0.7, 1.5, 0, stomp * 0.15).mood("scared");
        pip.at(HOME + 0.85, 1.7, 0, stomp * 0.22).mood("scared");
        for (const one of [boy, pip]) one.head.rotation.x = -0.35;
        put(shade, HOME, 0.06, mix(10, 2.2, ease(p * 2))).scale.setScalar(1);
        w.look([HOME + 0.2, 4.2, 8.6], [HOME, 1.35, 1.4], 48, stomp * 0.1, t);
      } else {
        start("dusk", AWAY, true);
        const q = (p - 0.5) * 2;
        robot.at(AWAY, mix(-1.5, 1.2, q)).run(t, 6, 0.35);
        w.look([AWAY + 0.8, 0.9, 11.5], [AWAY, 3.3, 0], 52, Math.max(0, Math.sin(t * 12)) * 0.12, t);
      }
    },
    // He's a robot. His foot is as big as a car.
    (t, p) => {
      start("dusk", AWAY, true);
      if (p < 0.4) {
        robot.at(AWAY, 0);
        robot.head.rotation.set(0.15, mix(-0.5, 0.2, ease(p * 3)), 0);
        w.look([AWAY + 0.6, 4.2, 6 - t * 0.3], [AWAY, 4.5, 0], 50);
      } else {
        const q = ease((p - 0.4) * 5);
        robot.at(AWAY - 1.2, 0);
        robot.legs[1].rotation.x = -(1 - q) * 0.75;
        kick(AWAY + 1.95, 0.42, 3.4, 0);
        football.position.y += q > 0.95 ? Math.abs(Math.sin((p - 0.6) * 18)) * Math.max(0, 0.9 - p) * 1.6 : 0;
        if (q > 0.9 && p < 0.95) w.puff((p - 0.58) * 3, AWAY + 0.2, 1, 0.8);
        w.look([AWAY + 1.1, 1.7, 11.4], [AWAY + 0.6, 1.6, 0], 50, q > 0.85 && p < 0.75 ? 0.16 : 0, t);
      }
    },
    // His first shot made a hole in a cloud.
    (t, p) => {
      start("day", AWAY, true);
      if (p < 0.34) {
        const swing = p < 0.12 ? p / 0.12 : 1;
        robot.at(AWAY - 0.6, 0).reach(-0.6, 0.6);
        robot.legs[1].rotation.x = mix(0.8, -1.2, swing);
        const q = Math.max(0, p - 0.1) * 5;
        kick(AWAY + 0.7, 0.5 + q * 9, 3.4 + q, t);
        w.look([AWAY + 1, 1.3, 12], [AWAY, 3.6, 0], 54, p > 0.1 ? 0.12 : 0, t);
      } else {
        const q = (p - 0.34) / 0.66;
        put(cloud, AWAY, 34, -26).scale.setScalar(1.25);
        plugged.visible = q < 0.42;
        football.scale.setScalar(2);
        kick(AWAY, mix(15, 34, q / 0.42), mix(8, -24, q / 0.42), t);
        if (q > 0.42) { kick(AWAY + (q - 0.42) * 2, 34 + (q - 0.42) * 4, mix(-28, -90, q), t); }
        const burst = (q - 0.42) * 2.2;
        if (burst > 0 && burst < 1) mist.forEach((one, i) => {
          const a = i * 0.785;
          put(one, AWAY + Math.cos(a) * (2 + burst * 7), 34 + Math.sin(a) * (2 + burst * 7), -20).scale.setScalar(1.1 * (1 - burst));
          (one.material as THREE.MeshStandardMaterial).opacity = 0.9;
        });
        w.look([AWAY, 14, 14], [AWAY, 31.5, -24], 38, q > 0.42 && q < 0.6 ? 0.2 : 0, t);
      }
    },
    // But Kevin stopped the next ten. One minute left.
    (t, p) => {
      start("dusk", HOME, true);
      const beat = p * 5.4, n = Math.floor(beat), q = beat - n, side = n % 2 ? 1 : -1;
      keep(-side * 0.3 * Math.sin(Math.min(1, q * 1.3) * Math.PI));
      for (let i = 0; i < 3; i++) {
        const b = beat + i * 0.33, k = b - Math.floor(b), s = (Math.floor(b) + i) % 2 ? 1 : -1, one = i ? more[i] : football;
        if (k < 0.5) kick(HOME + s * mix(2.4, 0.9, k * 2), mix(0.6, 1.4 + i * 0.9, k * 2), mix(7, -2, k * 2), t + i, one);
        else kick(HOME + s * mix(0.9, 3.4, (k - 0.5) * 2), 1.4 + i * 0.9 + (k - 0.5) * 3, mix(-2, 7, (k - 0.5) * 2), t + i, one);
      }
      boy.at(HOME - 2.1, -1.6, 0.4).mood("laugh").reach(2.6);
      pip.at(HOME + 2.2, -1.4, -0.4).mood("laugh").reach(2.6 + Math.sin(t * 12) * 0.3);
      w.look([HOME + Math.sin(t) * 0.5, 2, mix(9.2, 7.6, p)], [HOME, 2.2, -3], 50, 0.04, t);
    },
    // Then I tripped on his plug. And Kevin switched off.
    (t, p) => {
      start("dusk", HOME, true);
      keep(0, -0.8);
      put(cord, HOME - 0.8, 0, -3.3);
      put(socket, HOME + 2.1, 0, -0.3);
      const out = p > 0.42;
      put(plug, HOME + (out ? 1.5 - (p - 0.42) * 0.6 : 1.7), out ? 0.7 + Math.sin(Math.min(1, (p - 0.42) * 4) * Math.PI) * 0.8 : 0.7, -0.3).rotation.z = out ? (p - 0.42) * 5 : 0;
      if (out && p < 0.75) zaps.forEach((one, i) => put(one, HOME + 1.75 + Math.sin(t * 31 + i * 2) * 0.3, 0.8 + Math.cos(t * 27 + i) * 0.35, -0.1));
      if (out) { kevin.light.color.set("#3a2028"); kevin.white.color.set("#8d97ab"); }
      if (p < 0.36) boy.at(HOME + mix(-2.4, 0.2, p / 0.36), 0.2, 1.4).mood("happy").run(t, 15);
      else {
        const f = ease((p - 0.36) * 4);
        boy.at(HOME + mix(0.2, -0.9, f), 0.6, mix(1.4, 0.7, f), Math.sin(f * Math.PI) * 0.5 + f * 0.35).mood("scared").reach(2.7);
        boy.rotation.order = "ZYX"; // Falls the way he was running.
        boy.rotation.z = -f * 1.4;
      }
      if (p < 0.55) w.look([HOME + 0.2, 1.9, 8.2], [HOME, 1.9, -1], 48, p > 0.38 ? 0.08 : 0, t);
      else w.look([HOME + 0.9, 2.2, 7.2 - t * 0.2], [HOME + 0.35, 1.25, -0.4], 50, 0.03, t);
    },
    // No hum. No light. No leaning.
    (t, p) => {
      start("dusk", HOME, true);
      keep();
      kevin.light.color.set(p < 0.1 && Math.sin(t * 60) > 0 ? "#3dff7a" : "#3a2028");
      kevin.white.color.set("#7d879c");
      if (p < 0.45) w.look([HOME + 0.2, 2.6, mix(3.6, 2.2, p * 2)], [HOME, 2.7, -2.6], 46);
      else {
        const knock = Math.max(0, Math.sin(t * 15));
        boy.at(HOME + 1.75, -2.2, -2).mood("scared").reach(1.7 + knock * 0.25, 0.4);
        pip.at(HOME - 1.75, -1.9, 1.2).mood("sad");
        w.look([HOME + 0.1, 2.1, 5.8 - t * 0.2], [HOME, 2, -2.8], 50, 0, t);
      }
    },
    // The Crusher took ten steps back.
    (t, p) => {
      start("red", AWAY, true);
      const stomp = Math.max(0, Math.sin(t * 10)) ** 4;
      robot.at(AWAY, mix(5, -1.6, p)).run(t, 5, 0.45);
      robot.head.rotation.x = 0.2;
      theirs.rotation.set(0, 0, Math.sin(t * 45) * 0.02 * stomp);
      theirs.position.y = stomp * 0.2;
      kick(AWAY + 0.2, 0.42 + stomp * 0.12, 8, 0);
      w.look([AWAY + 0.9, 1.1, 13.5], [AWAY, 2.9, 0], 50, stomp * 0.14, t);
    },
    // He kicked. The ball was on fire.
    (t, p) => {
      start("red", AWAY, true);
      if (p < 0.38) {
        const q = p / 0.38;
        robot.at(AWAY - 0.6, mix(-1, 0.8, q)).reach(q < 0.6 ? 0.9 : -0.6, q < 0.6 ? -0.6 : 0.9);
        robot.legs[1].rotation.x = q < 0.5 ? mix(0, 1.1, q * 2) : mix(1.1, -1.25, (q - 0.5) * 3);
        if (q < 0.72) kick(AWAY + 0.7, 0.45, 4.6, 0);
        else burn(AWAY + 0.7, 0.8 + (q - 0.72) * 3, 4.6 + (q - 0.72) * 9, t);
        w.look([AWAY + 1, 1.4, 12], [AWAY, 2.8, 0], 52, q > 0.7 ? 0.15 : 0, t);
      } else {
        const q = (p - 0.38) / 0.62;
        robot.at(AWAY - 0.6, 0.8).reach(-0.6, 0.9);
        robot.legs[1].rotation.x = -1.1;
        burn(AWAY + mix(0.6, 0, q), mix(1.5, 3.05, q), mix(4, 11.6, q * q), t, 0, 1.1);
        w.look([AWAY + 0.1, 2.4, 15.2], [AWAY, 3, 0], 50, 0.06 + q * 0.12, t);
      }
    },
    // I jumped. I missed. It flew right at Kevin.
    (t, p) => {
      start("red", HOME, true);
      kevin.light.color.set("#3a2028");
      if (p < 0.55) {
        const q = p / 0.55;
        boy.at(HOME + mix(-2.6, -1.3, ease(q * 1.1)), 1.5, 0.2, 0.3 + Math.sin(Math.min(1, q) * Math.PI) * 1.5).mood(q < 0.55 ? "angry" : "scared").reach(2.9);
        boy.rotation.z = -mix(0.3, 1.35, ease(q * 1.5));
        burn(HOME + 0.9, 3.7, mix(7.4, -1, q), t, Math.PI, 0.9);
        w.look([HOME + 0.2, 2, 9.4], [HOME, 2.3, 0], 50, 0.06, t);
      } else {
        const q = (p - 0.55) / 0.45;
        keep();
        burn(HOME + mix(0.6, 0.1, q), mix(3.4, 2.6, q), mix(5.4, 1, q), t, Math.PI, 0.8);
        kevin.white.color.set("#a99aa5");
        w.look([HOME + 0.9, 3.2, mix(8.6, 6.4, q)], [HOME, 2.35, -3], 50, 0.05, t);
      }
    },
    // And Kevin's door opened.
    (t, p) => {
      start("dusk", HOME, true);
      keep();
      kevin.white.color.set("#dfe7f2");
      kevin.door.rotation.y = -ease((p - 0.12) * 1.5) * 1.9;
      fog((p - 0.15) * 1.15, HOME, 1.6, -2.4, 1.35);
      w.look([HOME + 0.5, 1.7, mix(5.2, 4, p)], [HOME, 2.3, -3], 50, p < 0.3 ? 0.04 : 0, t);
    },
    // Out came a penguin. In tiny gloves.
    (t, p) => {
      start("dusk", HOME, true);
      keep();
      kevin.door.rotation.y = -1.9;
      if (p < 0.42) {
        const q = ease(p / 0.42);
        bird.at(HOME + 0.1, mix(-3.4, 1.2, q), 0, mix(0.7, 0.3, q)).reach(2.9);
        bird.rotation.x = 1.35;
        bird.head.rotation.x = -1.2;
        fog(0.35 + p, HOME, 1.4, -2.4, 1.1);
        w.look([HOME + 0.7, 1.5, 6.3], [HOME, 1.5, -1], 48);
      } else {
        const q = (p - 0.42) / 0.58;
        bird.at(HOME, 1.4, 0, Math.sin(Math.min(1, q * 2.4) * Math.PI) * 0.9).reach(mix(0.3, 2.75, ease((q - 0.35) * 4)));
        bird.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.35));
        bird.head.rotation.z = Math.sin(t * 6) * 0.1;
        w.look([HOME + 0.1, 1.4, mix(6.3, 5.2, q)], [HOME, 1.1, 1.2], 44);
      }
    },
    // He jumped. He slapped that ball all the way back.
    (t, p) => {
      start("dusk", HOME, true);
      keep(0, -0.2);
      kevin.door.rotation.y = -1.9;
      const hit = 0.45, up = Math.sin(Math.min(1, p / 0.9) * Math.PI);
      bird.at(HOME - 0.2, 1, p < hit ? t * 13 : Math.sin(t * 3) * 0.3, up * 2.2).reach(p < hit ? 1.6 : 2.4, p < hit ? 1.6 : 1.7);
      bird.scale.setScalar(1.25);
      if (p < hit) burn(HOME + mix(0.95, 0.55, p / hit), 3.5, mix(8, 2, p / hit), t, Math.PI, 0.8);
      else {
        const q = (p - hit) / (1 - hit);
        burn(HOME + mix(0.55, 1.1, q), mix(3.6, 4.1, q), mix(2, 9.5, q * q), t, 0, 0.8);
        if (q < 0.5) zaps.forEach((one, i) => put(one, HOME + 0.6 + Math.cos(i * 2.1 + t * 5) * (0.4 + q * 2), 3.6 + Math.sin(i * 2.1 + t * 5) * (0.4 + q * 2), 2.2));
      }
      w.look([HOME + 0.1, 2.2, 10.4], [HOME + 0.1, 2.55, 0], 48, p > hit && p < hit + 0.18 ? 0.2 : 0.02, t);
    },
    // Goal! We won!
    (t, p) => {
      if (p < 0.45) {
        start("day", AWAY, true);
        const q = p / 0.45;
        robot.at(AWAY - 0.9, 1.5, mix(0, -0.9, q)).reach(2.4);
        robot.head.rotation.y = -q * 0.8;
        burn(AWAY + mix(1.6, 1.2, q), mix(3.4, 2.2, q), mix(9, -5, q), t, Math.PI, 0.8);
        if (q > 0.85) theirs.rotation.x = -0.05;
        w.look([AWAY + 0.6, 2.4, 13], [AWAY + 0.2, 2.7, 0], 50, q > 0.8 ? 0.12 : 0, t);
      } else {
        start("day", HOME, true);
        crowd.position.y = Math.abs(Math.sin(t * 9)) * 0.25;
        boy.at(HOME - 1.25, 0.5, 0.2); pip.at(HOME + 1.3, 0.7, -0.2); bird.at(HOME, 1.3, 0, Math.abs(Math.sin(t * 10)) * 0.7).reach(2.8);
        cheer(boy, t); cheer(pip, t, 1.5);
        keep(Math.sin(t * 10) * 0.08);
        w.look([HOME, 1.5, 8.6 - t * 0.4], [HOME, 1.95, 0], 50);
      }
    },
    // He smelled like fish sandwiches. So that's who ate them!
    (t, p) => {
      start("day", HOME, true);
      bird.at(HOME, 1.5).reach(p < 0.55 ? 0 : -0.7);
      bird.scale.setScalar(1.25);
      const near = ease(p * 2);
      boy.at(HOME - 1.55, 1.1, 0.75).mood("calm");
      pip.at(HOME + 1.4, 1.2, -0.7).mood("calm");
      boy.rotation.z = -near * 0.12; pip.rotation.z = near * 0.12;
      boy.head.rotation.x = 0.4 + Math.sin(t * 20) * 0.05;
      pip.head.rotation.x = 0.25 + Math.sin(t * 22) * 0.05;
      bird.head.rotation.y = p < 0.55 ? 0 : Math.sin(t * 7) * 0.7;
      put(snack, HOME + 0.62, 0.8, mix(1.7, 1.1, ease((p - 0.5) * 4))).rotation.y = -0.3;
      w.look([HOME + mix(0, 0.9, p), 2, 7.8 - t * 0.25], [HOME, 1.55, 1], 46);
    },
    // Kevin was never our goalie. Kevin was his house.
    (t, p) => {
      start("day", HOME, true);
      keep();
      kevin.door.rotation.y = -1.95;
      if (p < 0.35) {
        boy.at(HOME - 1.75, -0.9, 2.5).mood("scared");
        pip.at(HOME + 1.7, -0.9, -2.4).mood("scared");
        bird.at(HOME, -1.3, 0).reach(2.7 + Math.sin(t * 10) * 0.2);
        w.look([HOME, 2.7, 6.4], [HOME, 2.1, -3], 48);
      } else {
        bird.at(HOME - 0.1, -3.35, 0, 0.72).reach(0.5, 1.6 + Math.sin(t * 9) * 0.5);
        bird.scale.setScalar(0.78);
        w.look([HOME + 0.3, 2.5, mix(2.7, 1.9, ease((p - 0.35) * 1.6))], [HOME + 0.02, 2.15, -3.4], 52);
      }
    },
    // But next year, the Crusher is bringing a freezer. And it growls.
    (t, p) => {
      start("red", AWAY, true);
      const shakeIt = p > 0.58 ? 1 : p > 0.38 && p < 0.44 ? 0.6 : 0;
      put(freezer, AWAY + 0.75, Math.abs(Math.sin(t * 17)) * 0.3 * shakeIt, mix(-1.4, 1.6, ease(p * 2))).rotation.set(0, 0, Math.sin(t * 27) * 0.05 * shakeIt);
      robot.at(AWAY - 1.75, mix(-4, -0.8, ease(p * 2)), 0.2).run(p < 0.45 ? t : 0, 7, 0.3).reach(1.4);
      if (p < 0.58) w.look([AWAY + 1, 1.7, 13.6], [AWAY - 0.2, 3, 0], 50, shakeIt * 0.08, t);
      else w.look([AWAY + 0.75, 2, mix(11, 9.6, (p - 0.58) * 2.4)], [AWAY + 0.7, 3.05, 1], 52, 0.12, t);
    },
  ];
}
