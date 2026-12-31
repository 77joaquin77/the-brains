// "I pulled a loose thread in the sky": one function per scene in the script, in the same order.
// Everything that comes undone is built from rows of wool, so it can lose them one by one.
import * as THREE from "three";
import { World, add, ball, block, glow, paint, person, picture, speckles, type Shot, type Vec } from "../world";

const clamp = (p: number) => Math.min(1, Math.max(0, p));
const mix = (a: number, b: number, p: number) => a + (b - a) * clamp(p);
const ease = (p: number) => 1 - (1 - clamp(p)) ** 3;
const X = 600; // Both sets stand here, one shown at a time.

const stitches = (base: string, light: string, repeat: [number, number]) => picture(128, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 128, 128);
  c.strokeStyle = light; c.lineWidth = 9; c.lineCap = "round";
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    c.beginPath(); c.moveTo(x * 32 + 5, y * 32 + 6); c.lineTo(x * 32 + 16, y * 32 + 25); c.lineTo(x * 32 + 27, y * 32 + 6); c.stroke();
  }
}, repeat);

type Wool = { group: THREE.Group; show: (gone: number, fromBelow?: boolean) => void; edge: (gone: number, fromBelow?: boolean) => number };
/** A shape made of rows of wool, bottom first. Details added with userData.row vanish with that row. */
function wool(rows: [width: number, depth: number, high: number, color: string][], round = false): Wool {
  const group = new THREE.Group(), tops: number[] = [];
  let y = 0;
  rows.forEach(([wide, deep, high, color], i) => {
    const skin = paint(color, { roughness: 1 });
    const row = round ? add(group, ball(1), skin, [0, y + high / 2, 0]) : add(group, block(wide, high * 1.06, deep, high * 0.46), skin, [0, y + high / 2, 0]);
    if (round) row.scale.set(wide / 2, high * 0.82, deep / 2);
    row.userData.row = i;
    y += high;
    tops.push(y);
  });
  const left = (gone: number) => Math.round(clamp(gone) * rows.length);
  return {
    group,
    show: (gone, fromBelow = false) => group.children.forEach((part) => (part.visible = fromBelow ? part.userData.row >= left(gone) : part.userData.row < rows.length - left(gone))),
    edge: (gone, fromBelow = false) => (fromBelow ? tops[left(gone) - 1] ?? 0 : tops[rows.length - left(gone) - 1] ?? 0),
  };
}

function cottage(a: string, b: string, roofA: string, roofB: string): Wool {
  const rows: [number, number, number, string][] = [];
  for (let i = 0; i < 10; i++) rows.push([5, 5, 0.45, i % 2 ? a : b]);
  for (let i = 0; i < 6; i++) rows.push([5.9 - i * 0.98, 5.7, 0.42, i % 2 ? roofA : roofB]);
  const home = wool(rows);
  const put = (row: number, mesh: THREE.Mesh) => (mesh.userData.row = row);
  put(4, add(home.group, block(1.25, 2.2, 0.16, 0.06), paint("#6b3f28"), [0, 1.1, 2.55]));
  put(4, add(home.group, ball(0.09), paint("#ffd23f"), [0.4, 1.1, 2.68]));
  for (const x of [-1.6, 1.6]) {
    put(8, add(home.group, block(1.25, 1.25, 0.14, 0.05), paint("#fff4e0"), [x, 3.1, 2.52]));
    put(8, add(home.group, block(1, 1, 0.18, 0.03), paint("#8fd3f4", { emissive: "#2a5d7a", emissiveIntensity: 0.4 }), [x, 3.1, 2.53]));
  }
  return home;
}

export default function looseThread(w: World): Shot[] {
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

  const girl = put(person({ skin: "#e8b48a", shirt: "#ff8a2a", pants: "#3f5fa8", hair: "#5a3420", outfit: "stripes", trim: "#ffc07a", size: 0.95 }));
  for (const x of [-0.42, 0.42]) add(girl.head, block(0.26, 0.72, 0.62, 0.12), paint("#5a3420", { roughness: 0.42 }), [x, 0.36, -0.12]);
  // The sleeve that is always too long: it covers one hand and hangs from it.
  const yarn = paint("#ff8a2a", { roughness: 1 }), rib = paint("#ffc07a", { roughness: 1 });
  add(girl.arms[1], block(0.56, 0.55, 0.58, 0.1), yarn, [0, -0.78, 0]);
  const cuff = new THREE.Group();
  cuff.position.y = -0.98;
  for (let i = 0; i < 6; i++) add(cuff, block(0.56, 0.24, 0.58, 0.1), i % 2 ? rib : yarn, [0, -0.08 - i * 0.22, 0]);
  girl.arms[1].add(cuff);
  /** Raise the long sleeve by a; its end hangs down, or trails on the floor. */
  const sleeve = (a: number, swing = 0) => {
    girl.arms[1].rotation.x = -a;
    cuff.rotation.set(a > 0.7 ? a : 0, 0, (a > 0.7 ? 0 : 1.05) + swing);
  };
  const makeGrandma = () => {
  const grandma = person({ skin: "#f0c8a8", shirt: "#8f5fd0", pants: "#5a3f8a", hair: "#f7f4f0", style: "bun", outfit: "plaid", trim: "#d8c0f8", dress: true, glasses: true, size: 0.78 });
  add(grandma, block(1.35, 0.62, 0.78, 0.2), paint("#e85a8a", { roughness: 1 }), [0, 1.74, -0.05]);
  for (const x of [-0.5, 0, 0.5]) add(grandma, block(0.34, 0.5, 0.12, 0.06), paint("#e85a8a", { roughness: 1 }), [x, 1.35, -0.36]);
  return grandma;
  };
  const grandma = makeGrandma(), stander = put(makeGrandma()); // One rides the chair, the other stands.
  const baker = put(person({ skin: "#f3cfa8", shirt: "#ffffff", pants: "#4a5568", hair: "#8a3d14", style: "short", outfit: "overalls", trim: "#ff8fb8", size: 1.15, beard: true }));
  add(baker, block(1.12, 1.15, 0.12, 0.05), paint("#ff8fb8"), [0, 1.3, 0.31]);
  add(baker, ball(0.6), paint("#ff8fb8"), [0, 1.3, 0.08]).scale.set(0.95, 0.85, 0.72);
  const chefHat = put(new THREE.Group());
  add(chefHat, new THREE.CylinderGeometry(0.46, 0.44, 0.45, 24), paint("#ffffff"), [0, 0.2, 0]);
  for (let i = 0; i < 6; i++) add(chefHat, ball(0.32), paint("#ffffff"), [Math.sin(i * 1.05) * 0.3, 0.55, Math.cos(i * 1.05) * 0.3]);
  add(chefHat, ball(0.4), paint("#ffffff"), [0, 0.65, 0]);

  // Thread: short straight pieces along any curve.
  const makeThread = (color: string) => {
    const pieces = 90, mesh = put(new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 7), new THREE.MeshStandardMaterial({ color, roughness: 0.9, emissive: color, emissiveIntensity: 0.35 }), pieces));
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    const up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), mid = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3(), place = new THREE.Matrix4();
    return (curve: (s: number) => Vec, thick = 0.06) => {
      mesh.visible = true;
      for (let i = 0; i < pieces; i++) {
        a.set(...curve(i / pieces));
        b.set(...curve((i + 1) / pieces));
        mid.addVectors(a, b).multiplyScalar(0.5);
        const long = b.sub(a).length();
        turn.setFromUnitVectors(up, long > 1e-5 ? b.normalize() : up);
        mesh.setMatrixAt(i, place.compose(mid, turn, size.set(thick, long * 1.12 + 0.001, thick)));
      }
      mesh.instanceMatrix.needsUpdate = true;
    };
  };
  const blue = makeThread("#2f8fff"), strands = ["#ff5a5a", "#ffd23f", "#4fc95a", "#ff7ac0", "#ffffff"].map(makeThread);
  /** A loose line from one point to another that wriggles as it goes. */
  const wriggle = (from: Vec, to: Vec, t: number, size = 0.5, waves = 5) => (s: number): Vec => {
    const loose = Math.sin(s * Math.PI) * size;
    return [mix(from[0], to[0], s) + Math.sin(s * waves * 2 + t * 6) * loose, mix(from[1], to[1], s) + Math.cos(s * waves * 1.6 + t * 5) * loose * 0.7, mix(from[2], to[2], s) + Math.sin(s * waves + t * 4) * loose * 0.6];
  };

  // Hill street.
  const street = put(new THREE.Group());
  add(street, new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ map: speckles("#7ccf52", ["#72c348", "#88da5e", "#6ab941"], [50, 50]), roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(street, new THREE.BoxGeometry(8, 0.1, 74), new THREE.MeshStandardMaterial({ map: speckles("#c9a27a", ["#e0bd94", "#d6b086", "#eccba4", "#cfa87e"], [3, 26], true), roughness: 1 }), [0, 0.02, -8]);
  for (const x of [-4.7, 4.7]) add(street, new THREE.BoxGeometry(1.4, 0.26, 74), paint("#f3e6d2"), [x, 0.08, -8]);
  const homes = [cottage("#ff8f7a", "#ff7d66", "#8a3b5e", "#7a2f52"), cottage("#5ab8e0", "#48a8d2", "#e8743f", "#d8642f"), cottage("#ffd05a", "#f5c044", "#3f8f7a", "#34806c"), cottage("#b48ae8", "#a479dc", "#e85a8a", "#d64a7a")];
  homes.forEach((home, i) => { home.group.position.set(i % 2 ? 9 : -9, 0, i < 2 ? -7 : -17); home.group.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; street.add(home.group); });
  const shop = cottage("#ff9ec2", "#ffb3d0", "#5a6fd0", "#4a5fc0");
  shop.group.position.set(-2.4, 0, -22);
  street.add(shop.group);
  const hill = wool(Array.from({ length: 15 }, (_, i) => [34 * Math.sqrt(1 - (i / 15.5) ** 2), 26 * Math.sqrt(1 - (i / 15.5) ** 2), 1.05, i % 2 ? "#58bb4a" : "#6acb58"] as [number, number, number, string]), true);
  hill.group.position.set(6, -1, -48);
  street.add(hill.group);
  const bus = wool([["#33415c", 0.35], ["#ff5a4e", 0.4], ["#ff5a4e", 0.4], ["#fff4e0", 0.3], ["#ff5a4e", 0.4], ["#ff6f60", 0.4], ["#ff5a4e", 0.4], ["#ff6f60", 0.4], ["#fff4e0", 0.25]].map(([color, high]) => [2.7, 6, high as number, color as string] as [number, number, number, string]));
  const busPart = (row: number, mesh: THREE.Mesh) => (mesh.userData.row = row);
  busPart(6, add(bus.group, block(2.2, 1.1, 0.12, 0.08), paint("#8fd3f4", { emissive: "#2a5d7a", emissiveIntensity: 0.4 }), [0, 2.15, 3]));
  for (const x of [-0.95, 0.95]) busPart(1, add(bus.group, ball(0.2), glow("#fff0a0"), [x, 0.75, 3]));
  for (const x of [-1.35, 1.35]) for (const z of [-1.9, 1.9]) busPart(0, add(bus.group, new THREE.CylinderGeometry(0.5, 0.5, 0.3, 20), paint("#2a2a38"), [x, 0.3, z], [0, 0, Math.PI / 2]));
  for (const x of [-1.36, 1.36]) for (const z of [-1.8, 0, 1.6]) busPart(6, add(bus.group, block(0.06, 1, 1.3, 0.03), paint("#8fd3f4", { emissive: "#2a5d7a", emissiveIntensity: 0.4 }), [x, 2.15, z]));
  bus.group.position.set(1.7, 0.1, -13);
  street.add(bus.group);
  const stop = wool([...Array.from({ length: 9 }, (_, i) => [0.24, 0.24, 0.36, i % 2 ? "#ffffff" : "#2f6fd0"] as [number, number, number, string]), [1.5, 0.24, 0.36, "#ffd23f"], [1.5, 0.24, 0.36, "#ffc21f"], [1.5, 0.24, 0.36, "#ffd23f"]]);
  const busSign = new THREE.MeshStandardMaterial({ map: picture(256, (c) => { c.fillStyle = "#ffd23f"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#1b1420"; c.font = "900 118px Inter, Arial"; c.textAlign = "center"; c.fillText("BUS", 128, 170); }) });
  busPart(10, add(stop.group, new THREE.PlaneGeometry(1.2, 0.85), busSign, [0, 3.8, 0.14]));
  stop.group.position.set(2.5, 0, 0);
  street.add(stop.group);
  const lamp = wool([[0.7, 0.7, 0.3, "#33415c"], ...Array.from({ length: 13 }, (_, i) => [0.28, 0.28, 0.32, i % 2 ? "#4a5a7c" : "#33415c"] as [number, number, number, string]), [0.9, 0.9, 0.3, "#ffe9a0"], [1, 1, 0.3, "#fff3c0"], [0.8, 0.8, 0.25, "#33415c"], [0.4, 0.4, 0.2, "#33415c"]]);
  lamp.group.position.set(-2.4, 0, -1);
  street.add(lamp.group);
  const cloud = wool([[7.4, 3, 0.8, "#ffffff"], [8.4, 3.6, 0.8, "#eef6ff"], [7, 3.3, 0.8, "#ffffff"], [5.4, 2.8, 0.8, "#eef6ff"], [3.4, 2.2, 0.8, "#ffffff"]], true);
  put(cloud.group);
  const moon = wool(Array.from({ length: 11 }, (_, i) => { const y = (i - 5) / 5.6; return [5.6 * Math.sqrt(1 - y * y), 5.6 * Math.sqrt(1 - y * y), 0.5, i % 2 ? "#f4f0dc" : "#e2dcc0"] as [number, number, number, string]; }), true);
  put(moon.group);
  for (const row of moon.group.children) ((row as THREE.Mesh).material as THREE.MeshStandardMaterial).setValues({ emissive: "#fff0b0", emissiveIntensity: 0.45 });
  const blank = put(new THREE.Group()), nothing = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false, toneMapped: false });
  add(blank, new THREE.PlaneGeometry(400, 300), nothing, [0, 0, 0]).castShadow = false;
  for (let i = 0; i < 46; i++) add(blank, block(0.14, 0.12, 1 + (i % 4) * 0.45, 0.05), paint(["#7ccf52", "#ff7ac0", "#ffd23f", "#2f8fff", "#d6b086"][i % 5], { roughness: 1 }), [-9 + i * 0.4, 0.14, 0.4 + (i % 4) * 0.2], [0, Math.sin(i * 2.7) * 0.5, 0]);
  const floorless = put(new THREE.Mesh(new THREE.PlaneGeometry(300, 200), nothing));
  floorless.rotation.x = -Math.PI / 2;
  const tub = put(new THREE.Group()), china = paint("#ffffff", { roughness: 0.2 });
  for (const z of [-0.85, 0.85]) add(tub, block(3.4, 1.2, 0.28, 0.12), china, [0, 0.75, z]);
  for (const x of [-1.6, 1.6]) add(tub, block(0.28, 1.2, 1.9, 0.12), china, [x, 0.75, 0]);
  for (let i = 0; i < 22; i++) add(tub, ball(0.24 + (i % 3) * 0.08), paint("#eaf6ff", { roughness: 0.3 }), [-1.3 + (i * 0.71) % 2.6, 1.3, -0.6 + (i * 0.47) % 1.2]);
  for (const x of [-1.3, 1.3]) for (const z of [-0.7, 0.7]) add(tub, ball(0.2), paint("#e0a92e", { metalness: 0.5, roughness: 0.3 }), [x, 0.14, z]);
  const hillBack = put(new THREE.Group());
  for (let i = 0; i < 9; i++) add(hillBack, ball(1), paint(i % 2 ? "#58bb4a" : "#6acb58", { roughness: 1 }), [0, i * 1.1, 0]).scale.set(17 * Math.sqrt(1 - (i / 9.5) ** 2), 0.95, 9);
  // Grandma's own front steps.
  const porch = put(new THREE.Group());
  add(porch, block(8, 9, 0.4, 0.06), paint("#8fd0b0"), [0, 4.5, -4]);
  add(porch, block(2.6, 4, 0.5, 0.1), paint("#fff4e0"), [0, 3.4, -3.95]);
  add(porch, block(2.1, 3.7, 0.55, 0.06), glow("#ffdf9a"), [0, 3.25, -3.93]);
  for (let i = 0; i < 4; i++) add(porch, block(3.6, 0.36, 4.4 - i, 0.08), paint(i % 2 ? "#e8a878" : "#d99868"), [0, 0.18 + i * 0.36, -1.7 - i * 0.5]);
  for (const x of [-2.7, 2.7]) {
    add(porch, block(1.3, 1.5, 0.2, 0.05), paint("#8fd3f4", { emissive: "#2a5d7a", emissiveIntensity: 0.4 }), [x, 4.4, -3.8]);
    add(porch, block(1.5, 0.5, 0.6, 0.1), paint("#8a4a2b"), [x, 3.4, -3.6]);
    for (let i = 0; i < 4; i++) add(porch, ball(0.22), paint(["#ff5a8a", "#ffd23f", "#ff8a2a", "#c08af5"][i]), [x - 0.5 + i * 0.33, 3.8, -3.5]);
  }

  // Grandma's room, with a wide window.
  const room = put(new THREE.Group()), front = new THREE.Shape([new THREE.Vector2(-7, 0), new THREE.Vector2(7, 0), new THREE.Vector2(7, 9), new THREE.Vector2(-7, 9)]);
  front.holes.push(new THREE.Path([new THREE.Vector2(-2.3, 2.6), new THREE.Vector2(-2.3, 6.8), new THREE.Vector2(2.3, 6.8), new THREE.Vector2(2.3, 2.6)]));
  const paper = picture(256, (c) => { c.fillStyle = "#8fd0b0"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#a6dec2"; c.fillRect(0, 0, 100, 256); c.fillStyle = "#ff9ec2"; for (const [x, y] of [[50, 60], [180, 190]]) { c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); } }, [0.5, 0.5]);
  add(room, new THREE.ExtrudeGeometry(front, { depth: 0.3, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: paper }), [0, 0, -4.3]);
  add(room, new THREE.BoxGeometry(14, 0.2, 13), new THREE.MeshStandardMaterial({ map: speckles("#a86b40", ["#b97a4c", "#c48658", "#ad7044"], [3, 3], true) }), [0, -0.1, 2]);
  for (const x of [-6.6, 6.6]) add(room, new THREE.BoxGeometry(0.3, 9, 13), paint("#7fc0a0"), [x, 4.5, 2]);
  for (const y of [2.5, 6.9]) add(room, block(5.2, 0.28, 0.6, 0.08), paint("#fff4e0"), [0, y, -3.95]);
  for (const x of [-2.4, 2.4]) add(room, block(0.28, 4.5, 0.6, 0.08), paint("#fff4e0"), [x, 4.7, -3.95]);
  for (const x of [-3, 3]) add(room, block(1.1, 5.2, 0.35, 0.16), paint("#e85a5a"), [x, 4.7, -3.8]);
  add(room, new THREE.CylinderGeometry(3.1, 3.1, 0.06, 40), paint("#ffd98a"), [0, 0.03, 0.4]);
  add(room, new THREE.CylinderGeometry(2.4, 2.4, 0.07, 40), paint("#ff9f6b"), [0, 0.035, 0.4]);
  for (let i = 0; i < 7; i++) add(room, ball(0.4 + (i % 3) * 0.08), new THREE.MeshStandardMaterial({ map: stitches(["#ff5a5a", "#ffd23f", "#4fc95a", "#2f8fff", "#ff7ac0"][i % 5], "#ffffff", [3, 2]) }), [-5.2 + (i % 4) * 0.75, 0.4 + Math.floor(i / 4) * 0.65, -3.1 + (i % 2) * 0.3]);
  add(room, block(1.6, 4.6, 1, 0.08), paint("#8a4a2b"), [5.3, 2.3, -3.4]);
  for (let s = 0; s < 3; s++) for (let i = 0; i < 4; i++) add(room, ball(0.19), paint(["#ff5a5a", "#ffd23f", "#4fc95a", "#2f8fff"][(i + s) % 4]), [4.8 + i * 0.35, 1 + s * 1.35, -2.85]);
  // The rocking chair carries Grandma, so they rock together.
  const chair = put(new THREE.Group()), oak = paint("#b0683a");
  add(chair, block(1.7, 0.18, 1.5, 0.06), oak, [0, 1.05, 0]);
  add(chair, block(1.5, 0.2, 1.3, 0.08), paint("#5ab8e0"), [0, 1.18, 0]);
  for (let i = 0; i < 5; i++) add(chair, block(0.18, 2.1, 0.12, 0.05), oak, [-0.68 + i * 0.34, 2.1, -0.7], [-0.12, 0, 0]);
  add(chair, block(1.9, 0.4, 0.2, 0.1), oak, [0, 3.15, -0.83]);
  for (const x of [-0.85, 0.85]) {
    add(chair, block(0.18, 0.16, 1.5, 0.05), oak, [x, 1.75, 0]);
    for (const z of [-0.6, 0.6]) add(chair, block(0.14, 1.6, 0.14, 0.04), oak, [x, 1, z]);
    add(chair, new THREE.TorusGeometry(2.6, 0.09, 8, 24, 0.95), oak, [x, 2.68, 0], [0, Math.PI / 2, -Math.PI / 2 - 0.475]);
  }
  w.cast(grandma);
  chair.add(grandma);
  const steel = paint("#dfe6f0", { metalness: 0.5, roughness: 0.25 }), makeNeedle = (color: string) => {
    const stick = new THREE.Group();
    add(stick, new THREE.CylinderGeometry(0.045, 0.045, 1.9, 8), steel, [0, 0, 0]);
    add(stick, new THREE.ConeGeometry(0.045, 0.2, 8), steel, [0, 1.05, 0]);
    add(stick, ball(0.12), paint(color), [0, -0.98, 0]);
    return stick;
  };
  const needles = put(new THREE.Group()), pins = [makeNeedle("#ff5a5a"), makeNeedle("#ffd23f")];
  needles.add(...pins);
  /** Two needles crossing at a point, clicking. */
  const click = (at: Vec, t: number, size = 1, speed = 13) => {
    lay(needles, at, [0, 0, 0], size);
    pins.forEach((pin, i) => {
      const side = i ? 1 : -1, tap = Math.sin(t * speed + i * Math.PI) * 0.1;
      pin.position.set(side * -0.42, -0.1 + tap, 0.35 * -1 + 0.35);
      pin.rotation.set(0.55, 0, side * 0.75 + tap);
    });
  };
  const greyWool = new THREE.MeshStandardMaterial({ map: stitches("#8d93a6", "#b4bacb", [6, 12]), roughness: 1, side: THREE.DoubleSide });
  /** A long knitted strip bent through points: lap, floor, and wherever it goes next. */
  const strip = (path: [number, number][], wide: number) => {
    const shape = new THREE.CatmullRomCurve3(path.map(([y, z]) => new THREE.Vector3(0, y, z))), sheet = new THREE.PlaneGeometry(wide, 1, 6, 80), spots = sheet.attributes.position;
    for (let i = 0; i < spots.count; i++) {
      const s = 0.5 - spots.getY(i), at = shape.getPoint(s), x = spots.getX(i);
      spots.setXYZ(i, x, at.y + Math.sin(s * 40 + x * 3) * 0.025, at.z);
    }
    sheet.computeVertexNormals();
    const mesh = new THREE.Mesh(sheet, greyWool);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };
  const blanket = put(strip([[1.75, 0.35], [1.72, 0.9], [1.2, 1.3], [0.4, 1.55], [0.17, 2.3], [0.17, 3.6], [0.17, 5.4]], 1.7));
  const endless = put(new THREE.Group());
  endless.add(strip([[1.75, 0.7], [1.6, 0], [0.9, -1.2], [1, -2.6], [2.85, -3.6], [3, -4.6], [2.4, -7], [1.6, -14], [1.2, -30], [1, -60], [1, -120]], 4.3));
  for (let i = 0; i < 16; i++) {
    const z = -8 - i * 3.2, side = i % 2 ? 1 : -1, y = 2.3 - Math.min(1.2, i * 0.12);
    if (i % 3 === 0) add(endless, ball(0.9), new THREE.MeshStandardMaterial({ map: stitches("#5fc25a", "#8ade7c", [6, 4]) }), [side * 1.1, y - 0.2, z]);
    else {
      const color = ["#ff7d66", "#48a8d2", "#ffd05a", "#ff9ec2"][i % 4];
      add(endless, block(0.9, 0.8, 0.8, 0.1), paint(color), [side * 1.05, y + 0.3, z]);
      add(endless, new THREE.ConeGeometry(0.8, 0.6, 4), paint("#7a2f52"), [side * 1.05, y + 1, z], [0, Math.PI / 4, 0]);
    }
  }
  // The blanket close up: a whole town in wool, with a hole where the street was.
  const chart = put(new THREE.Group());
  const lit = new THREE.MeshStandardMaterial({ map: stitches("#8d93a6", "#c2c8d8", [9, 9]), roughness: 1, emissive: "#ffcf6b", emissiveIntensity: 0 });
  add(chart, block(9, 0.3, 11, 0.12), lit, [0, 0, 0]);
  const bits: THREE.Mesh[] = [];
  const knit = (a: string, b: string) => { const m = new THREE.MeshStandardMaterial({ map: stitches(a, b, [3, 3]), roughness: 1, emissive: a, emissiveIntensity: 0.15 }); return m; };
  for (const [x, z, color, light] of [[-2.7, -3, "#ff7d66", "#ffb0a0"], [-2.9, 0, "#48a8d2", "#90d4f0"], [2.8, -3.4, "#ffd05a", "#ffe9a8"], [2.9, -0.6, "#a479dc", "#d0b0f8"], [-2.4, 2.8, "#ff9ec2", "#ffd0e2"], [2.6, 2.6, "#4fb89a", "#98e4cc"]] as [number, number, string, string][]) {
    bits.push(add(chart, block(1.3, 1.1, 1.2, 0.14), knit(color, light), [x, 0.65, z]));
    bits.push(add(chart, new THREE.ConeGeometry(1.15, 0.9, 4), knit("#8a3b5e", "#c06a94"), [x, 1.6, z], [0, Math.PI / 4, 0]));
  }
  for (const [x, z, r] of [[-0.4, -4, 1.5], [1.2, -4.3, 1.1]]) bits.push(add(chart, ball(r), knit("#58bb4a", "#90e07c"), [x, 0, z]));
  const gap = new THREE.Shape();
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 1.05 : 1.45; gap[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r * 1.1); }
  add(chart, new THREE.ShapeGeometry(gap), nothing, [0, 0.17, 0.4], [-Math.PI / 2, 0, 0]).castShadow = false;
  for (let i = 0; i < 9; i++) add(chart, block(0.09, 0.07, 0.7, 0.03), paint(["#ff5a5a", "#ffd23f", "#4fc95a", "#2f8fff"][i % 4]), [Math.sin(i * 0.7) * 1.2, 0.2, 0.4 + Math.cos(i * 0.7) * 1.3], [0, i * 0.7, 0]);
  const moonSleeve = put(new THREE.Group());
  for (let i = 0; i < 13; i++) add(moonSleeve, block(1.5 + (i > 10 ? 0.25 : 0), 0.62, 1.4, 0.26), i % 2 ? rib : yarn, [Math.sin(i * 0.35) * 0.5, -i * 0.56, 0], [0, 0, Math.sin(i * 0.4) * 0.1]);
  const tuft = put(new THREE.Group());
  for (let i = 0; i < 40; i++) add(tuft, ball(0.026), glow("#ffffff"), [Math.sin(i * 0.2) * 0.1, Math.sin(i * 0.05) * 0.34, -i * 0.011]);

  type Gone = { hill?: number; bus?: number; stop?: number; shop?: number; lamp?: number; homes?: number };
  const town = (gone: Gone = {}, white: number | null = null) => {
    w.reset("day", X);
    w["clouds"].visible = false;
    w["sky"].material.uniforms.top.value.set("#2f9ff0");
    street.visible = true;
    hill.show(gone.hill ?? 0);
    bus.show(gone.bus ?? 0);
    stop.show(gone.stop ?? 0);
    shop.show(gone.shop ?? 0);
    lamp.show(gone.lamp ?? 0, true);
    homes.forEach((home) => home.show(gone.homes ?? 0));
    if (white !== null) lay(blank, [0, 0, white]);
  };
  const sky = (cloudGone = 0, moonGone = 0, cloudAt: Vec = [-1.8, 11.5, -16], moonAt: Vec = [4.2, 13.5, -30]) => {
    lay(cloud.group, cloudAt);
    cloud.show(cloudGone);
    lay(moon.group, moonAt);
    moon.show(moonGone);
  };
  const dangle = (t: number, x = 0.5, low = 1.4) => blue((s) => [x + Math.sin(t * 2 + s * 3) * 0.35 * (1 - s) + Math.sin(s * 9) * 0.1, mix(low, 26, s), mix(0.3, -14, s)], 0.07);
  const parlour = () => {
    w.reset("day", X);
    w["clouds"].visible = false;
    w["sun"].position.set(X + 4, 13, 15);
    w["sun"].intensity = 2.5;
    w["sun"].color.set("#ffe6c0");
    room.visible = true;
    lay(chair, [0, 0, 0]);
  };
  /** Seats Grandma in the chair and rocks them. */
  const rock = (t: number, sway = 0.07) => {
    chair.rotation.x = Math.sin(t * 2.6) * sway;
    grandma.at(0, 0.1, 0, 0.55).mood("calm").reach(1.05);
    grandma.legs.forEach((leg) => (leg.rotation.x = -1.45));
    grandma.arms[0].rotation.z = 0.4;
    grandma.arms[1].rotation.z = -0.4;
    blanket.visible = true;
  };

  return [
    // There was a loose thread in the sky.
    (t, p) => {
      town();
      sky();
      dangle(t, 0.7, 1.1);
      girl.at(-0.9, 0.6, 0.5).mood("calm").reach(0.1);
      sleeve(0.1);
      girl.head.rotation.set(-0.35, 0.25, 0);
      look([0.4, mix(5, 1.7, ease(p * 1.3)), mix(9, 10.5, p)], [0.1, mix(9, 4.6, ease(p * 1.3)), -4], 56);
    },
    // Everybody said, "Don't touch it." I waited until they left.
    (t, p) => {
      town();
      sky();
      dangle(t, 0.35, 1.1);
      const go = p > 0.45;
      girl.at(-0.95, 0.4, 0.25).mood(p > 0.85 ? "happy" : "calm");
      girl.head.rotation.set(-0.12, go ? 0.5 - p * 0.3 : -0.3, Math.sin(t * 6) * 0.07);
      girl.reach(0.1 + Math.sin(t * 6) * 0.1);
      sleeve(0.1);
      const x = go ? mix(1.7, 5, (p - 0.45) * 1.9) : 1.7;
      baker.at(x, go ? 0.2 : 0.3, go ? Math.PI / 2 : -0.45).mood("angry");
      if (go) baker.run(t, 10, 0.6);
      else baker.reach(0.2, 1.7 + Math.sin(t * 14) * 0.25);
      lay(chefHat, [x, 3.25 + baker.position.y, go ? 0.2 : 0.3], [0, 0, 0.08]);
      look([0.2, 2.3, 8.6 - t * 0.25], [0.2, 2, 0], 50);
    },
    // I gave it one tiny pull. A cloud came off.
    (t, p) => {
      town();
      const q = ease((p - 0.4) * 1.9), tug = ease(p * 5) * 0.5;
      sky(q, 0, [0, 10.5, -14]);
      const hand: Vec = [0.35, 2.1 - tug, 0.95];
      girl.at(-0.35, 0, 0.1).mood(p > 0.45 ? "scared" : "happy").reach(1.75 - tug * 0.9);
      sleeve(1.75 - tug * 0.9);
      girl.head.rotation.x = p > 0.4 ? -0.4 : -0.1;
      blue((s) => (s < 0.75 ? [mix(hand[0], 1.5, s / 0.75) + Math.sin(s * 12 + t * 5) * 0.15, mix(hand[1], 10.8 + cloud.edge(q), s / 0.75), mix(hand[2], -13.6, s / 0.75)] : [Math.cos((s - 0.75) * 25 + t * 9) * 3.4 * (1 - q) + 0.2, 10.8 + cloud.edge(q), -13.6 + Math.sin((s - 0.75) * 25 + t * 9) * 1.2]), 0.07);
      if (p > 0.45) strands[4](wriggle([3.4 * (1 - q), 10.6 + cloud.edge(q), -13], [-5, 21, -12], t, 1.6, 8), 0.12);
      if (p < 0.38) look([0.8, 2.4, 6.6], [0, 2, 0], 48);
      else look([0.6, 1.5, 9.6], [0, mix(4.2, 5.4, p), -3], 58);
    },
    // I pulled again. There went the moon. That felt bad.
    (t, p) => {
      town();
      const q = ease((p - 0.18) * 2.1);
      sky(1, q, [0, 40, -14], [0.6, 9.4, -20]);
      moon.group.rotation.z = -q * 2;
      if (p < 0.64) {
        girl.at(-0.4, 0, Math.PI - 0.3).mood("scared").reach(2.2 - clamp(p * 6) * 0.9);
        sleeve(2.2 - clamp(p * 6) * 0.9);
        blue(wriggle([0.1, 2.3, -0.9], [0.6, 9.8 + moon.edge(q), -18], t, 0.7, 6), 0.08);
        look([0.9, 1.7, 8.8], [0.1, 4.6, -4], 58);
      } else {
        girl.at(0, 0, 0).mood("sad").reach(-0.6);
        girl.arms[0].rotation.z = 0.35;
        sleeve(-0.6);
        cuff.rotation.set(0.6, 0, 0.4);
        girl.head.rotation.set(0.05, Math.sin(t * 5) * 0.35, 0);
        blue((s) => [Math.sin(s * 22) * (0.5 + s), 0.12 + s * 0.05, 1.1 + Math.cos(s * 22) * 0.4 - s], 0.07);
        look([0.3, 2.3, 6.4 - p * 0.6], [0, 1.8, 0], 48);
      }
    },
    // I ran home. "Grandma! I broke the moon!"
    (t, p) => {
      if (p < 0.4) {
        town();
        const z = t * 4.6;
        girl.at(0, z, 0).mood("scared").run(t, 17, 1.1);
        sleeve(-0.8, Math.sin(t * 17) * 0.3);
        cuff.rotation.x = -0.6;
        look([0.5, 1.8, z + 7], [0, 1.9, z], 50, 0.04, t);
      } else {
        parlour();
        rock(t);
        chair.position.set(1.3, 0, -0.6);
        blanket.position.set(1.3, 0, -0.6);
        chair.rotation.y = -0.25;
        blanket.rotation.y = -0.25;
        click([1.05, 1.95, 0.45], t, 0.72);
        const q = ease((p - 0.4) * 5);
        girl.at(mix(-4, -1.25, q), 0.6, mix(1.4, 0.55, q)).mood("scared");
        girl.reach(2.45 + Math.sin(t * 15) * 0.12, 0);
        sleeve(0.3, Math.sin(t * 12) * 0.1);
        look([0.2, 2.6, 8.8 - t * 0.2], [0, 2.1, 0], 50);
      }
    },
    // Grandma just kept knitting.
    (t) => {
      parlour();
      rock(t, 0.09);
      click([0, 1.98, 0.95], t, 0.75, 18);
      grandma.head.rotation.x = 0.22;
      look([0.3, 2.6, 5.4 - t * 0.35], [0, 1.95, 0.2], 48);
    },
    // Every birthday, she makes me a sweater. One sleeve is always too long.
    (t, p) => {
      parlour();
      rock(t);
      chair.position.set(2, 0, -2.2);
      blanket.position.set(2, 0, -2.2);
      if (p < 0.48) {
        girl.at(-0.2, 0.8, 0).mood("happy").reach(1.6);
        girl.arms[0].rotation.z = -1.2;
        girl.arms[0].rotation.x = 0;
        sleeve(0);
        girl.arms[1].rotation.z = 1.25;
        cuff.rotation.set(0, 0, -1.25);
        look([0.2, 2.2, 7 - t * 0.2], [0.2, 1.8, 0], 48);
      } else {
        const swing = Math.sin(t * 5);
        girl.at(-0.3 + swing * 0.08, 0.8, swing * 0.3).mood(swing > 0.3 ? "laugh" : "calm").reach(0.2);
        sleeve(0.2, swing * 0.25);
        girl.head.rotation.set(0.25, 0.3, 0);
        look([1.1, 1.9, 6.2], [0.35, 1.35, 0.8], 46);
      }
    },
    // Outside, the thread kept going.
    (t, p) => {
      parlour();
      chair.visible = false;
      hillBack.visible = true;
      hillBack.position.set(2, -4, -40);
      blue((s) => [mix(-16, 16, s) + Math.sin(t * 5) * 2, 6 + Math.sin(s * 9 - t * 16) * 2.6 + Math.sin(s * 23 - t * 20) * 0.5, -12 - s * 3], 0.13);
      girl.at(-0.2, -1.9, Math.PI + Math.sin(t * 3) * 0.1).mood("scared").reach(0.3);
      sleeve(0.2);
      look([mix(1.2, -0.4, p), 2.9, mix(6.6, 4.8, p)], [0, 3.4, -4], 52, 0.03, t);
    },
    // The hill came undone. Then the bus.
    (t, p) => {
      const first = p < 0.55, a = clamp(p * 1.9), b = clamp((p - 0.6) * 2.7);
      town({ hill: first ? a : 1, bus: b, stop: first ? 0 : clamp((p - 0.55) * 4) });
      if (first) {
        const y = hill.edge(a);
        strands[2](wriggle([4, y, -46], [-12, 34, -30], t, 3, 9), 0.3);
        blue(wriggle([10, y, -44], [14, 34, -28], t + 2, 2.5, 7), 0.25);
        girl.at(-1.2, 3, Math.PI + 0.2).mood("scared").reach(2.4);
        sleeve(2.4);
        look([0.6, 2.2, 11 - t], [1.2, 6, -20], 56, 0.05, t);
      } else {
        strands[0](wriggle([1.7, bus.edge(b), -12], [-5, 14, -6], t, 1.2, 8), 0.12);
        strands[1](wriggle([2.5, stop.edge(clamp((p - 0.55) * 4)), 0], [5, 10, -2], t, 0.7, 6), 0.09);
        look([mix(-1.4, -0.4, p), 2.8, -1.6], [1.3, 2.4, -13], 54, 0.05, t);
      }
    },
    // Then the baker's house. He was in the bath.
    (t, p) => {
      const q = clamp(p * 1.75);
      town({ hill: 1, bus: 1, stop: 1, shop: q });
      lay(tub, [-2.4, 0, -21.6]);
      baker.at(-2.4, -21.8, 0, -0.15).mood(q > 0.95 ? "scared" : "happy").reach(q > 0.95 ? 2.95 : 1.4, q > 0.95 ? 1.2 : 1.4 + Math.sin(t * 10) * 0.4);
      baker.legs.forEach((leg) => (leg.rotation.x = -1.5));
      lay(chefHat, [-2.4, 3.1, -21.75], [0, 0, q > 0.95 ? Math.sin(t * 20) * 0.1 : 0]);
      if (q < 1) strands[3](wriggle([-2.4 + Math.sin(t * 9) * 2.4, shop.edge(q), -19.4], [3.5, 12, -14], t, 1, 8), 0.11);
      look([mix(-0.6, -2, p), 2.7, mix(-9.2, -13.6, ease((p - 0.3) * 1.5))], [-2.3, mix(3, 1.8, p), -22], 52, 0.03, t);
    },
    // Behind it was nothing. Just white.
    (t, p) => {
      const edge = mix(-19, -7.5, p);
      town({ hill: 1, bus: 1, stop: 1, shop: 1 }, edge);
      girl.at(mix(0, 0.1, p), mix(-3.4, 0.2, p), Math.PI).mood("scared").run(t, 8, 0.35);
      sleeve(0.3);
      strands[0](wriggle([-3, 0.3, edge + 0.5], [-7, 9, edge + 0.3], t, 0.8, 7), 0.08);
      strands[1](wriggle([3, 0.3, edge + 0.5], [7, 11, edge + 0.3], t + 1, 0.8, 7), 0.08);
      look([mix(1.6, 0.5, p), 2.9, 7.6], [0, 2.2, -6], 54);
    },
    // I tied the thread to a lamp post. Goodbye, lamp post.
    (t, p) => {
      const q = clamp((p - 0.5) * 2.3);
      town({ hill: 1, bus: 1, stop: 1, shop: 1, lamp: q }, -9);
      const tie = p < 0.46, y = lamp.edge(q, true);
      girl.at(-0.75, -0.1, tie ? -1 : -0.35).mood(tie ? "happy" : q > 0.4 ? "sad" : "scared").reach(tie ? 1.5 + Math.sin(t * 13) * 0.2 : 0.5);
      sleeve(tie ? 1.5 - Math.sin(t * 13) * 0.2 : 0.4);
      girl.head.rotation.x = tie ? 0 : -0.4;
      if (tie) blue((s) => (s < 0.6 ? [-2.4 + Math.cos(s * 42) * 0.27, 1.75 + s * 0.6, -1 + Math.sin(s * 42) * 0.27] : [mix(-2.3, 5, (s - 0.6) * 2.5), mix(2.1, 7, (s - 0.6) * 2.5) + Math.sin(s * 30 + t * 6) * 0.1, -1]), 0.06);
      else blue(wriggle([-2.4, y, -1], [4.5, 9, -2], t, 0.9, 7), 0.07);
      look([mix(0.6, -0.4, p), 2.4, 8.4 - t * 0.2], [-1.3, tie ? 2.1 : 2.9, 0], 52);
    },
    // So I followed the thread.
    (t) => {
      const z = t * 6;
      town({ hill: 1, bus: 1, stop: 1, shop: 1, lamp: 1, homes: 1 }, z - 4.5);
      girl.at(-0.35, z, 0).mood("angry").run(t, 17, 1.1);
      sleeve(-0.7);
      cuff.rotation.set(-0.7, 0, Math.sin(t * 14) * 0.3);
      blue((s) => [0.75 + Math.sin(s * 14 - t * 3) * 0.2, 1.3 + Math.sin(s * 10 - t * 8) * 0.25, z - 4 + s * 8.5], 0.07);
      look([0.6, 1.7, z + 7.4], [0, 1.8, z], 52, 0.05, t);
    },
    // Up the stairs. Right to Grandma's chair.
    (t, p) => {
      if (p < 0.46) {
        w.reset("day", X);
        street.visible = false;
        lay(floorless, [0, -0.02, 0], [-Math.PI / 2, 0, 0]);
        porch.visible = true;
        const q = clamp(p / 0.46), z = mix(3.4, -2.6, q);
        const step = clamp((0.5 - z) / 2) * 1.44;
        girl.at(-0.35, z, Math.PI).mood("scared").run(t, 15, 1);
        girl.position.y += step;
        sleeve(0.2);
        blue((s) => { const zz = mix(7, -3.6, s); return [0.6 + Math.sin(s * 11) * 0.15, 0.1 + clamp((0.5 - zz) / 2) * 1.5 + Math.abs(Math.sin(s * 20 - t * 8)) * 0.12, zz]; }, 0.07);
        look([1.1, 3.3, 9.4 - q * 1.2], [0, 2.4, -2], 50);
      } else {
        parlour();
        rock(t);
        chair.position.set(1.2, 0, -1.2);
        blanket.position.set(1.2, 0, -1.2);
        click([1.2, 1.98, -0.25], t, 0.75);
        const q = ease((p - 0.46) * 2.2);
        girl.at(mix(-3.6, -1.2, q), mix(2.4, 0.4, q), mix(1.9, 0.6, q)).mood("scared").run(t, q < 0.9 ? 14 : 0, 0.8);
        sleeve(0.3);
        blue((s) => (s < 0.7 ? [mix(-6, 1, s / 0.7), 0.12 + Math.sin(s * 25) * 0.03, 2.2 + Math.sin(s * 9) * 0.5] : [mix(1, 1.2, (s - 0.7) / 0.3), mix(0.12, 2, (s - 0.7) / 0.3), mix(2.2, -0.2, (s - 0.7) / 0.3)]), 0.06);
        look([0.1, 2.9, 9 - q * 0.6], [0, 1.9, 0], 50);
      }
    },
    // It ended at her needles.
    (t, p) => {
      parlour();
      rock(t, 0.03);
      click([0, 2.05, 1.05], t, 0.95, 16);
      blue((s) => [mix(-3.4, 0, s) + Math.sin(s * 13 + t * 3) * 0.08 * (1 - s), 2.12 + (1 - s) * 0.5 + Math.sin(s * 9 + t * 5) * 0.12 * (1 - s), 1.25], 0.035);
      const q = ease(p * 1.2);
      look([mix(-2.2, 0.15, q), mix(2.9, 2.75, q), mix(3.6, 4.3, q)], [mix(-1.5, 0, q), 2.05, 1], 44);
    },
    // Her blanket had tiny hills on it. And tiny houses.
    (t, p) => {
      parlour();
      room.visible = chair.visible = false;
      lay(floorless, [0, -3, 0], [-Math.PI / 2, 0, 0]);
      floorless.visible = false;
      w["sky"].material.uniforms.top.value.set("#7a4a2b");
      w["sky"].material.uniforms.low.value.set("#a86b40");
      chart.visible = true;
      lit.emissiveIntensity = 0.12 + Math.sin(t * 4) * 0.06 + p * 0.12;
      bits.forEach((bit, i) => { const s = ease(p * 3.2 - (i < 12 ? 0.9 + Math.floor(i / 2) * 0.12 : 0)); bit.scale.setScalar(s + 0.001); });
      blue((s) => [mix(0.2, 6, s) + Math.sin(s * 9 + t * 3) * 0.2, 0.3 + s * 3 + Math.sin(s * 14 + t * 4) * 0.12, mix(0.6, 5, s)], 0.05);
      look([mix(2.4, -1.4, p), mix(8.6, 6.4, p), mix(8.4, 7.8, p)], [0, 0, 0.8], 50);
    },
    // "That's not a blanket," I said. "No, dear," she said. "That's everything."
    (t, p) => {
      parlour();
      if (p < 0.38) {
        rock(t, 0.03);
        chair.position.set(1.1, 0, -1);
        chair.rotation.y = -0.35;
        blanket.visible = false;
        grandma.head.rotation.x = 0.25;
        girl.at(-0.95, 0.4, 0.75).mood("scared").reach(1.1, 0);
        sleeve(0.3);
        lay(chart, [1, 0.55, 2.1], [0.55, 0, 0], 0.2);
        bits.forEach((bit) => bit.scale.setScalar(1));
        lit.emissiveIntensity = 0.2;
        look([0.2, 2.7, 7.6 - t * 0.2], [0, 2, 0], 48);
      } else {
        const q = ease((p - 0.38) * 1.7);
        rock(t, 0.02);
        blanket.visible = false;
        endless.visible = true;
        chair.position.set(0, 0, 0.4);
        grandma.reach(0.8);
        grandma.head.rotation.x = -0.08;
        grandma.mood(p > 0.6 ? "happy" : "calm");
        w["sky"].material.uniforms.low.value.set("#ffd9a0");
        look([mix(0.2, 1.7, q), mix(2.7, 4.5, q), mix(5, 7.4, q)], [0, mix(2.2, 2.5, q), mix(0, -3, q)], 50);
      }
    },
    // "But my hands are tired. Your turn."
    (t, p) => {
      parlour();
      rock(t, 0.02);
      const give = ease(p * 1.6 - 0.2);
      grandma.mood("happy").reach(mix(0.9, 1.5, give));
      grandma.head.rotation.x = -0.05;
      lay(needles, [0, mix(1.95, 2.15, give), mix(1, 1.9, give)], [0, 0, 0], 0.85);
      pins.forEach((pin, i) => { pin.position.set((i ? 1 : -1) * 0.3, 0.2, 0); pin.rotation.set(0.15, 0, (i ? 1 : -1) * -0.12 + Math.sin(t * 9) * 0.02); });
      if (p > 0.55) { girl.at(-1.25, 2.6, Math.PI - 0.6).mood("scared").reach(1.2); sleeve(0.3); }
      look([mix(0.7, 0.4, p), 2.9, mix(5.8, 7.4, ease((p - 0.4) * 2))], [0, 2, 0.4], 48);
    },
    // I didn't know how. I did it anyway.
    (t, p) => {
      parlour();
      grandma.visible = false;
      chair.position.z = 0;
      const wild = p > 0.45;
      girl.at(0, 0.15, 0, 0.42).mood(wild ? "angry" : "scared").reach(1.1 + Math.sin(t * 20) * 0.12);
      girl.legs.forEach((leg) => (leg.rotation.x = -1.45));
      girl.arms[0].rotation.z = 0.4;
      sleeve(1.05 - Math.sin(t * 20) * 0.12);
      girl.arms[1].rotation.z = -0.4;
      click([0, 2.1, 1.1], t, 0.95, wild ? 32 : 9);
      strands.forEach((draw, i) => {
        const a0 = i * 1.26;
        draw((s) => { const a = a0 + s * 7 + t * (wild ? 6 : 2), r = 1.15 + (1 - s) * (1.5 + i * 0.15); return [Math.cos(a) * r, 2.2 + Math.sin(a) * r * 1.05, -0.3 - (1 - s) * 1.2]; }, 0.045);
      });
      look([mix(-0.7, 0.4, p), 2.7, mix(6.4, 7.2, p)], [0, 2, 0.3], 50, wild ? 0.04 : 0, t);
    },
    // The hill came back. The baker got his walls.
    (t, p) => {
      const first = p < 0.48, a = clamp(p * 2.3), b = clamp((p - 0.5) * 2.4);
      town({ hill: 1 - a, bus: 1 - clamp(p * 2.6), stop: 0, shop: 1 - b, lamp: 0, homes: 0 });
      sky(0, 1);
      if (first) {
        strands[2](wriggle([4, hill.edge(1 - a), -46], [-14, 30, -26], t, 3, 9), 0.3);
        strands[0](wriggle([1.7, bus.edge(1 - clamp(p * 2.6)), -12], [7, 16, -8], t, 1, 8), 0.12);
        girl.at(-1, 3.4, Math.PI + 0.1).mood("happy").reach(2.6);
        sleeve(2.6);
        look([0.5, 2, 11 - t * 0.6], [0.8, 5.4, -20], 56);
      } else {
        lay(tub, [-2.4, 0, -21.6]);
        baker.at(-2.4, -21.8, 0, -0.15).mood("laugh").reach(2.6 + Math.sin(t * 12) * 0.2);
        baker.legs.forEach((leg) => (leg.rotation.x = -1.5));
        lay(chefHat, [-2.4, 3.1, -21.75]);
        if (b < 1) strands[3](wriggle([-2.4 + Math.sin(t * 12) * 2.4, shop.edge(1 - b), -19.3], [4, 12, -14], t, 1, 8), 0.11);
        look([mix(-0.6, -2, p), 3.4, mix(-10.4, -8, p)], [-2.2, 2.9, -22], 52);
      }
    },
    // The new moon has a sleeve. I'm still learning.
    (t, p) => {
      town();
      w["sky"].material.uniforms.top.value.set("#1a1c55");
      w["sky"].material.uniforms.low.value.set("#8a5fc0");
      w["sun"].color.set("#c8d0ff");
      w["sun"].intensity = 1.5;
      w.scene.fog = new THREE.Fog("#5a4a90", 45, 170);
      const y = mix(4, 13, ease(p * 1.5));
      lay(moon.group, [0.8, y, -24], [0, 0, 0], 1.15);
      moon.show(0);
      lay(moonSleeve, [3.2, y + 2.2, -22], [0, 0, 0.2 + Math.sin(t * 3) * 0.16], 0.92);
      girl.at(-0.9, 1.4, 0.3).mood(p > 0.5 ? "laugh" : "happy").reach(0.2, 0);
      girl.arms[0].rotation.x = -2.7;
      sleeve(0.2);
      grandma.visible = false;
      look([0.5, 1.9, 10], [0.2, mix(4, 4.8, p), -6], 58);
    },
    // I gave Grandma a big hug.
    (t, p) => {
      parlour();
      chair.position.set(1.4, 0, -2);
      stander.at(0.42, 0.2, -0.85).mood("happy").reach(1.2);
      const q = ease(p * 2.4);
      girl.at(mix(-2, -0.42, q), 0.25, 1).mood("laugh").reach(1.35);
      girl.arms[0].rotation.z = 0.25;
      sleeve(1.35);
      cuff.rotation.set(-0.5, 0, -1.1 * q);
      girl.head.rotation.z = -0.12;
      girl.rotation.z = Math.sin(t * 5) * 0.03;
      look([mix(-0.7, 0.3, p), 2.4, 6.4 - t * 0.4], [0, 1.75, 0.2], 46);
    },
    // And on her back, I felt a loose thread.
    (t, p) => {
      parlour();
      chair.position.set(-3.6, 0, -2.4);
      stander.at(0, 0, Math.PI).mood("happy").reach(1.1);
      girl.at(0.05, -0.95, 0).mood(p > 0.5 ? "scared" : "happy").reach(1.2);
      sleeve(1.2);
      cuff.rotation.set(0, 0, 0);
      lay(tuft, [0.02, 1.32, 0.33], [Math.sin(t * 4) * 0.15, Math.PI, Math.sin(t * 3) * 0.15], 1);
      const q = ease((p - 0.15) * 1.3);
      look([mix(1.3, 0.35, q), mix(2.6, 2, q), mix(6.2, 3.7, q)], [mix(0, 0.05, q), mix(1.8, 1.15, q), 0], 44);
    },
  ];
}
