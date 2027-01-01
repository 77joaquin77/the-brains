// "Our train runs on jokes": one function per scene in the script, in the same order.
import * as THREE from "three";
import { Actor, World, add, ball, block, glow, meadow, paint, person, picture, speckles, tree, type Shot } from "../world";

const mix = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

/** HILLS has the station, BRIDGE the deep valley, CAB is the inside of the engine. */
const HILLS = 400, BRIDGE = 600, CAB = 800;

type Look = "smile" | "laugh" | "blank" | "frown" | "shout" | "hope" | "sad";

/** One big face for things that are not people, about 2 wide, looking towards +z. */
function bigFace(brow: string, heavy: number) {
  const group = new THREE.Group(), ink = paint("#1b1420", { roughness: 0.4 }), white = paint("#ffffff", { roughness: 0.2 });
  const open = new THREE.Group(), shut = new THREE.Group(), pupils = new THREE.Group();
  for (const x of [-0.45, 0.45]) {
    add(open, ball(0.34), white, [x, 0.38, 0]).scale.set(1, 1.15, 0.4);
    add(pupils, ball(0.17), ink, [x, 0.36, 0.1]).scale.z = 0.5;
    add(pupils, ball(0.055), glow("#ffffff"), [x + 0.06, 0.45, 0.19]);
    add(shut, new THREE.TorusGeometry(0.27, 0.07, 8, 20, Math.PI), ink, [x, 0.3, 0.06]);
  }
  open.add(pupils);
  const brows = [-1, 1].map((side) => {
    const one = new THREE.Group();
    one.position.set(side * 0.46, 0.86, 0.12);
    add(one, block(0.7, 0.13 * heavy, 0.16, 0.05), paint(brow), [0, 0, 0]);
    group.add(one);
    return one;
  });
  const arc = (r: number, turn: number, y: number) => add(group, new THREE.TorusGeometry(r, 0.075, 8, 24, Math.PI * 0.8), ink, [0, y, 0.05], [0, 0, turn]);
  const smile = arc(0.42, Math.PI * 1.1, -0.18), frown = arc(0.5, Math.PI * 0.1, -0.88);
  const flat = add(group, block(0.7, 0.1, 0.08, 0.04), ink, [0, -0.45, 0.05]);
  const laugh = new THREE.Group(), shout = new THREE.Group();
  add(laugh, new THREE.CylinderGeometry(0.62, 0.62, 0.1, 30, 1, false, -Math.PI / 2, Math.PI), paint("#7a1526"), [0, -0.15, 0.03], [Math.PI / 2, 0, 0]);
  add(laugh, block(0.95, 0.14, 0.1, 0.04), white, [0, -0.22, 0.07]);
  add(laugh, ball(0.27), paint("#ff7a8a"), [0, -0.58, 0.05]).scale.set(1.1, 0.55, 0.25);
  add(shout, ball(0.44), paint("#3a0d1c"), [0, -0.56, 0]).scale.set(1.1, 1, 0.3);
  add(shout, ball(0.26), paint("#ff7a8a"), [0, -0.8, 0.09]).scale.set(1.1, 0.5, 0.3);
  group.add(open, shut, laugh, shout);
  const mood = (look: Look, gaze = 0) => {
    open.visible = look !== "laugh"; shut.visible = look === "laugh";
    smile.visible = look === "smile" || look === "hope"; laugh.visible = look === "laugh"; shout.visible = look === "shout";
    frown.visible = look === "frown" || look === "sad"; flat.visible = look === "blank";
    const tilt = { smile: 0.12, laugh: 0.15, blank: 0, frown: -0.42, shout: -0.15, hope: 0.38, sad: 0.38 }[look];
    brows.forEach((one, i) => { one.rotation.z = (i ? -1 : 1) * tilt; one.position.y = look === "frown" ? 0.68 : look === "blank" ? 0.82 : 0.98; });
    pupils.position.set(gaze, 0, 0);
    pupils.scale.setScalar(1);
    if (look === "hope") { pupils.scale.set(1, 1.2, 1); pupils.position.y = -0.04; }
  };
  mood("smile");
  return Object.assign(group, { mood, open });
}

/** The Grump: a pile of soft balls that can change colour. Its face is at the front. */
function cloud(face: ReturnType<typeof bigFace>) {
  const group = new THREE.Group(), fluff = paint("#7d8494", { roughness: 1 }), under = paint("#5c6274", { roughness: 1 });
  for (const [x, y, z, r] of [[0, 0, 0, 2.5], [-2.4, -0.3, -0.3, 1.8], [2.4, -0.3, -0.3, 1.8], [-1.3, 1.7, -0.4, 1.7], [1.4, 1.6, -0.4, 1.6], [0.1, 2.3, -0.7, 1.5], [-3.8, -0.8, -0.6, 1.2], [3.8, -0.8, -0.6, 1.2]]) add(group, ball(r), fluff, [x, y, z]);
  for (const [x, r] of [[-2.7, 1.2], [-1.1, 1.45], [0.8, 1.5], [2.5, 1.25]]) add(group, ball(r), under, [x, -1.6, -0.5]);
  face.position.set(0, 0.25, 2.45);
  face.scale.setScalar(1.75);
  group.add(face);
  /** 0 is thunder gray, 1 is white. */
  const shade = (white: number) => { fluff.color.set("#7d8494").lerp(new THREE.Color("#ffffff"), white); under.color.set("#5c6274").lerp(new THREE.Color("#dfe8f6"), white); };
  return Object.assign(group, { shade, face });
}

export default function jokeTrain(w: World): Shot[] {
  const boy = person({ skin: "#f3c9a0", shirt: "#e8553e", pants: "#2f6fc4", hair: "#a5522a", style: "messy", outfit: "overalls", trim: "#2f6fc4", size: 0.82 });
  const cap = new THREE.Group();
  for (let i = 0; i < 7; i++) add(cap, block(0.146, 0.36, 0.98, 0.04), paint(i % 2 ? "#ffffff" : "#2f6fc4"), [-0.438 + i * 0.146, 1.0, 0]);
  add(cap, block(0.84, 0.08, 0.42, 0.04), paint("#2f6fc4"), [0, 0.8, 0.58]);
  boy.head.add(cap);
  for (const [x, y] of [[-0.3, 0.3], [-0.22, 0.24], [-0.36, 0.23], [0.3, 0.3], [0.22, 0.24], [0.36, 0.23]]) add(boy.head, ball(0.022), paint("#b5683a"), [x, y, 0.435]);
  const grandpa = person({ skin: "#e8b88a", shirt: "#2c3f7a", pants: "#23202e", hair: "#f4f4f8", style: "short", outfit: "jacket", trim: "#ffd23f", size: 0.94 });
  for (const side of [-1, 1]) add(grandpa.head, new THREE.CapsuleGeometry(0.1, 0.24, 4, 10), paint("#ffffff"), [side * 0.17, 0.3, 0.47], [0, 0, side * 1.25]);
  const hat = new THREE.Group(), felt = paint("#23202e", { roughness: 0.45 });
  add(hat, new THREE.CylinderGeometry(0.68, 0.68, 0.08, 28), felt, [0, 0, 0]);
  add(hat, new THREE.CylinderGeometry(0.44, 0.44, 0.85, 26), felt, [0, 0.43, 0]);
  add(hat, new THREE.CylinderGeometry(0.455, 0.455, 0.15, 26), paint("#e23c2e"), [0, 0.13, 0]);
  grandpa.head.add(hat);
  w.cast<Actor>(boy, grandpa);
  for (const one of [boy, grandpa]) one.rotation.order = "YXZ"; // Leaning forward is always "x".

  // The train. The engine's face is at z=0 and everything else is behind it.
  const red = paint("#e23c2e", { roughness: 0.35 }), dark = paint("#2a2630", { roughness: 0.5 }), gold = paint("#ffc52e", { metalness: 0.35, roughness: 0.3 }), wood = paint("#b8743a");
  const train = new THREE.Group(), body = new THREE.Group(), wheels: THREE.Object3D[] = [];
  train.add(body);
  const lying: [number, number, number] = [Math.PI / 2, 0, 0];
  add(body, new THREE.CylinderGeometry(1.3, 1.3, 4.4, 36), red, [0, 2.15, -2.3], lying);
  add(body, new THREE.CylinderGeometry(1.42, 1.42, 0.35, 36), dark, [0, 2.15, -0.1], lying);
  add(body, new THREE.CylinderGeometry(1.3, 1.3, 0.12, 36), paint("#ff7a5c", { roughness: 0.4 }), [0, 2.15, 0.1], lying);
  for (const z of [-1.6, -3.2]) add(body, new THREE.CylinderGeometry(1.33, 1.33, 0.18, 36), gold, [0, 2.15, z], lying);
  add(body, new THREE.CylinderGeometry(0.3, 0.26, 1.1, 18), dark, [0, 3.85, -0.9]);
  add(body, new THREE.CylinderGeometry(0.5, 0.32, 0.4, 18), gold, [0, 4.5, -0.9]);
  add(body, ball(0.42), gold, [0, 3.5, -2.4]);
  add(body, block(2.7, 0.4, 7, 0.08), dark, [0, 0.95, -3.2]);
  add(body, block(3, 0.35, 0.35, 0.08), gold, [0, 0.8, 0.35]);
  for (let i = 0; i < 7; i++) add(body, block(0.14, 0.8, 0.14, 0.04), gold, [-1.05 + i * 0.35, 0.45, 0.6 - Math.abs(i - 3) * 0.08], [-0.5, 0, 0]);
  add(body, block(3.3, 2.1, 0.25, 0.06), red, [0, 2.2, -4.5]);
  for (const x of [-1.55, 1.55]) { add(body, block(0.2, 2.1, 2.3, 0.06), red, [x, 2.2, -5.6]); for (const z of [-4.6, -6.6]) add(body, block(0.17, 2.9, 0.17, 0.04), gold, [x, 4.4, z]); }
  add(body, block(3.8, 0.24, 3, 0.1), dark, [0, 5.9, -5.6]);
  add(body, block(3.2, 0.2, 2.6, 0.04), wood, [0, 1.75, -5.6]);
  const lamps = [-0.95, 0.95].map((x) => {
    add(body, new THREE.CylinderGeometry(0.27, 0.27, 0.3, 20), gold, [x, 1, 0.5], lying);
    const light = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#fff2a0" }));
    light.position.set(x, 1, 0.67);
    body.add(light);
    return light;
  });
  const wheelAt = (x: number, z: number, r: number, parent: THREE.Object3D) => {
    const one = new THREE.Group();
    add(one, new THREE.CylinderGeometry(r, r, 0.25, 22), dark, [0, 0, 0], [0, 0, Math.PI / 2]);
    add(one, new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.28, 22), gold, [0, 0, 0], [0, 0, Math.PI / 2]);
    for (const a of [0, Math.PI / 2]) add(one, block(0.3, r * 1.4, 0.1, 0.02), dark, [0, 0, 0], [a, 0, 0]);
    one.position.set(x, r, z);
    parent.add(one); wheels.push(one);
  };
  for (const x of [-1.25, 1.25]) for (const [z, r] of [[-1, 0.55], [-2.8, 0.75], [-5.4, 0.75]]) wheelAt(x, z, r, train);
  for (let i = 0; i < 2; i++) {
    const z = -10 - i * 4.9;
    add(train, block(2.9, 0.4, 4.3, 0.08), dark, [0, 0.95, z]);
    add(train, block(2.9, 2.6, 4.2, 0.12), red, [0, 2.4, z]);
    add(train, block(3.2, 0.3, 4.5, 0.12), gold, [0, 3.8, z]);
    for (const side of [-1, 1]) for (const k of [-1.2, 0, 1.2]) add(train, block(0.08, 0.9, 0.85, 0.05), glow("#ffe9a8"), [side * 1.44, 2.75, z + k]);
    for (const x of [-1.2, 1.2]) for (const k of [-1.3, 1.3]) wheelAt(x, z + k, 0.5, train);
  }
  const face = bigFace("#8a1c14", 1);
  face.position.set(0, 2.2, 0.2);
  face.scale.setScalar(1.12);
  body.add(face);
  // An open car, for somebody soft. Its back is towards the camera.
  const wagon = new THREE.Group();
  add(wagon, block(3.6, 0.4, 3.4, 0.08), dark, [0, 1, 0]);
  for (let i = 0; i < 6; i++) add(wagon, block(0.56, 1.1, 0.16, 0.04), i % 2 ? red : gold, [-1.48 + i * 0.59, 1.7, 1.65]);
  for (const x of [-1.76, 1.76]) add(wagon, block(0.16, 1.1, 3.4, 0.04), red, [x, 1.7, 0]);
  add(wagon, block(3.6, 1.1, 0.16, 0.04), red, [0, 1.7, -1.65]);
  add(wagon, block(3.4, 0.14, 3.2, 0.03), wood, [0, 1.26, 0]);
  for (const x of [-1.35, 1.35]) for (const z of [-1, 1.1]) wheelAt(x, z, 0.56, wagon);
  add(wagon, block(2.4, 0.75, 0.1, 0.02), glow("#120b18"), [0, 0.42, 0.2]);
  const eyes = [-0.34, 0.34].map((x) => {
    const one = new THREE.Group();
    const lit = add(one, ball(0.2), glow("#ffe21a"), [0, 0, 0]); lit.scale.z = 0.3; lit.castShadow = false;
    add(one, block(0.07, 0.28, 0.06, 0.02), glow("#120b18"), [0, 0, 0.06]);
    one.position.set(x, 0.45, 0.9);
    wagon.add(one);
    return one;
  });

  // Outside: hills and a station.
  const calm = (mesh: THREE.Mesh) => { mesh.castShadow = false; return mesh; };
  const steel = paint("#c9d3e3", { metalness: 0.6, roughness: 0.3 });
  const grass = (repeat: number) => new THREE.MeshStandardMaterial({ map: speckles("#6cc04a", ["#62b542", "#78cc55", "#59a83c"], [repeat, repeat]), roughness: 1 });
  const hills = new THREE.Group();
  hills.position.x = HILLS;
  w.scene.add(hills);
  calm(add(hills, new THREE.PlaneGeometry(240, 240), grass(50), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  calm(add(hills, new THREE.BoxGeometry(4, 0.1, 160), new THREE.MeshStandardMaterial({ map: speckles("#b9a58a", ["#a8937a", "#c9b69a", "#9c8870"], [4, 120]), roughness: 1 }), [0, 0.02, -30]));
  for (const [x, r, z, c] of [[-30, 26, -62, "#8fd06a"], [16, 34, -84, "#7fc45e"], [46, 26, -58, "#9bd873"], [-62, 34, -76, "#7fc45e"], [-8, 22, -96, "#9bd873"]] as const) calm(add(hills, ball(r), paint(c), [x, -r * 0.55, z]));
  const rails = (parent: THREE.Object3D) => { for (const x of [-0.95, 0.95]) add(parent, block(0.14, 0.18, 170, 0.03), steel, [x, 0.17, -30]); };
  rails(hills);
  const sleepers = Array.from({ length: 34 }, () => new THREE.Mesh(block(3, 0.16, 0.45, 0.04), paint("#7a4a28")));
  const woods = Array.from({ length: 14 }, (_, i) => tree(1.5 + (i % 3) * 0.35));
  // Two equal stretches of meadow, end to end, so the ground can roll past for ever.
  const roadside = new THREE.Group();
  for (const z of [0, -40]) { const patch = new THREE.Group(); patch.position.z = z; meadow(patch, [-20, 20, -40, 0], (x) => Math.abs(x) < 2.4, 1800); roadside.add(patch); }
  hills.add(roadside);
  const station = new THREE.Group();
  add(station, block(5, 0.8, 16, 0.06), paint("#c8925a"), [-4.8, 0.4, -3]);
  add(station, block(0.3, 0.84, 16, 0.04), paint("#ffd23f"), [-2.4, 0.42, -3]);
  add(station, block(4, 3.6, 4.5, 0.06), paint("#ffe2a8"), [-5.6, 2.6, -8]);
  add(station, block(5.4, 0.3, 5.6, 0.08), paint("#2f8f8a"), [-5.2, 4.5, -8], [0, 0, -0.08]);
  for (const z of [-9.2, -6.8]) add(station, block(0.12, 1.2, 1, 0.04), glow("#ffe9a8"), [-3.57, 2.8, z]);
  add(station, block(0.18, 3, 0.18, 0.04), dark, [-3.2, 2.3, -2.8]);
  add(station, ball(0.34), glow("#fff2b8"), [-3.2, 3.95, -2.8]);
  add(station, block(0.7, 0.16, 2.2, 0.04), wood, [-6, 1.35, -2.2]);
  for (const z of [-3, -1.4]) add(station, block(0.6, 0.5, 0.14, 0.03), dark, [-6, 1.05, z]);

  // Outside: the high bridge.
  const gorge = new THREE.Group();
  gorge.position.x = BRIDGE;
  w.scene.add(gorge);
  calm(add(gorge, new THREE.PlaneGeometry(320, 320), grass(60), [0, -30, 0], [-Math.PI / 2, 0, 0]));
  calm(add(gorge, new THREE.PlaneGeometry(300, 11), paint("#4fb8f0", { roughness: 0.2, emissive: "#1c6fb0", emissiveIntensity: 0.35 }), [0, -29.8, -12], [-Math.PI / 2, 0, 0.12]));
  for (let i = 0; i < 16; i++) { const one = tree(2.6 + (i % 3) * 0.5); one.position.set((i % 2 ? 1 : -1) * (8 + (i * 7) % 26), -30, -34 + (i * 13) % 44); gorge.add(one); }
  for (const [x, r, z, c] of [[-52, 40, -88, "#8fd06a"], [50, 44, -92, "#7fc45e"], [0, 40, -124, "#9bd873"]] as const) calm(add(gorge, ball(r), paint(c), [x, -r * 0.62, z]));
  const beam = paint("#9a6238"), plank = paint("#b8743a");
  for (const x of [-1.5, 1.5]) add(gorge, block(0.4, 0.7, 130, 0.05), beam, [x, -0.5, -25]);
  for (let i = 0; i < 90; i++) add(gorge, block(4.4, 0.18, 1.1, 0.04), i % 3 ? plank : beam, [0, -0.06, 30 - i * 1.3]);
  for (const side of [-1, 1]) { add(gorge, block(0.14, 0.14, 120, 0.03), beam, [side * 2.15, 1.2, -28]); for (let i = 0; i < 40; i++) add(gorge, block(0.16, 1.2, 0.16, 0.03), beam, [side * 2.15, 0.6, 28 - i * 2.8]); }
  for (let i = 0; i < 9; i++) {
    const z = 16 - i * 10;
    for (const side of [-1, 1]) add(gorge, block(0.5, 30.5, 0.5, 0.05), beam, [side * 3.2, -15.5, z], [0, 0, side * 0.1]);
    for (let k = 0; k < 4; k++) { add(gorge, block(4.6 + k * 1.3, 0.35, 0.35, 0.04), plank, [0, -4 - k * 7, z]); add(gorge, block(0.25, 8.2, 0.25, 0.03), plank, [0, -7.5 - k * 7, z], [0, 0, k % 2 ? 0.65 : -0.65]); }
  }
  rails(gorge);

  // Inside the cab. The window at the back is wide enough for one very big mouth.
  const cabin = new THREE.Group();
  cabin.position.x = CAB;
  w.scene.add(cabin);
  const boards = new THREE.MeshStandardMaterial({ map: picture(256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#b84a36" : "#a63f2d"; c.fillRect(i * 32, 0, 32, 256); c.fillStyle = "#7a2a1e"; c.fillRect(i * 32, 0, 3, 256); } }, [2, 1]) });
  calm(add(cabin, new THREE.BoxGeometry(16, 0.2, 18), wood, [0, -0.1, 3]));
  calm(add(cabin, new THREE.BoxGeometry(16, 1.5, 0.3), boards, [0, 0.75, -3]));
  calm(add(cabin, new THREE.BoxGeometry(16, 9, 0.3), boards, [0, 9.4, -3]));
  for (const side of [-1, 1]) { calm(add(cabin, new THREE.BoxGeometry(6, 3.6, 0.3), boards, [side * 5.2, 3.2, -3])); calm(add(cabin, new THREE.BoxGeometry(0.3, 14, 18), boards, [side * 7, 7, 3])); }
  for (const y of [1.5, 4.95]) add(cabin, block(4.9, 0.26, 0.6, 0.05), gold, [0, y, -2.9]);
  for (const x of [-2.3, 2.3]) add(cabin, block(0.26, 3.5, 0.6, 0.05), gold, [x, 3.2, -2.9]);
  for (const [x, y] of [[-3.1, 3.7], [3.1, 3.7], [3.1, 2.4]]) { add(cabin, new THREE.CylinderGeometry(0.45, 0.45, 0.2, 24), gold, [x, y, -2.75], lying); add(cabin, new THREE.CylinderGeometry(0.36, 0.36, 0.24, 24), paint("#fffaf0"), [x, y, -2.75], lying); add(cabin, block(0.06, 0.32, 0.06, 0.01), paint("#e23c2e"), [x, y + 0.08, -2.6], [0, 0, x]); }
  for (const [x, tone] of [[-3.3, "#e23c2e"], [-2.9, "#ffd23f"]] as const) { add(cabin, block(0.1, 1.5, 0.1, 0.03), steel, [x, 1.2, -2.3], [0.25, 0, 0]); add(cabin, ball(0.17), paint(tone), [x, 1.95, -2.1]); }

  // Everybody and everything that moves.
  const grump = cloud(bigFace("#2f3344", 2.4)), puff = cloud(bigFace("#5c6274", 1.5));
  const bucket = new THREE.Group();
  add(bucket, new THREE.CylinderGeometry(0.66, 0.54, 0.95, 24), paint("#5fb3d9", { metalness: 0.3, roughness: 0.35 }), [0, 0, 0]);
  add(bucket, new THREE.TorusGeometry(0.56, 0.05, 8, 24).rotateX(Math.PI / 2), steel, [0, -0.44, 0]);
  const hen = new THREE.Group(), snow = paint("#ffffff");
  add(hen, ball(0.55), snow, [0, 0.75, 0]).scale.set(0.9, 0.9, 1.1);
  add(hen, ball(0.34), snow, [0, 1.4, 0.3]);
  for (let i = 0; i < 3; i++) add(hen, ball(0.12), paint("#e23c2e"), [0, 1.74 - i * 0.03, 0.44 - i * 0.16]);
  add(hen, new THREE.ConeGeometry(0.11, 0.26, 4), paint("#ff9d1f"), [0, 1.36, 0.7], [Math.PI / 2, 0, 0]);
  for (const x of [-0.16, 0.16]) { add(hen, ball(0.075), paint("#1b1420"), [x, 1.47, 0.58]); add(hen, block(0.07, 0.35, 0.07, 0.02), paint("#ff9d1f"), [x, 0.17, 0]); add(hen, ball(0.3), snow, [x * 3.1, 0.8, -0.05]).scale.set(0.4, 0.8, 1); }
  add(hen, new THREE.ConeGeometry(0.3, 0.6, 5), snow, [0, 1.05, -0.6], [-0.9, 0, 0]);
  add(hen, block(0.75, 0.55, 0.3, 0.06), paint("#a5522a"), [0.85, 0.42, 0.15]);
  add(hen, new THREE.TorusGeometry(0.13, 0.035, 8, 16), dark, [0.85, 0.74, 0.15]);
  const smoke = Array.from({ length: 6 }, () => calm(new THREE.Mesh(ball(0.5), paint("#ffffff", { roughness: 1 }))));
  const rain = Array.from({ length: 60 }, () => calm(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.38, 3, 6), glow("#6fd0ff"))));
  const sunrise = calm(new THREE.Mesh(ball(9), new THREE.MeshBasicMaterial({ color: "#fff0a0", fog: false, toneMapped: false })));
  const glare = calm(new THREE.Mesh(new THREE.CircleGeometry(17, 48), new THREE.MeshBasicMaterial({ color: "#ffe07a", transparent: true, opacity: 0.35, fog: false, toneMapped: false, depthWrite: false })));
  const moon = calm(new THREE.Mesh(ball(5), new THREE.MeshBasicMaterial({ color: "#fff6d0", fog: false, toneMapped: false })));
  w.cast<THREE.Object3D>(train, wagon, station, grump, puff, bucket, hen, sunrise, glare, moon, ...sleepers, ...woods, ...smoke, ...rain);

  const sunlight = w.scene.children.find((one): one is THREE.DirectionalLight => one instanceof THREE.DirectionalLight)!;
  const heaven = w.scene.children.find((one): one is THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> => one instanceof THREE.Mesh && one.material instanceof THREE.ShaderMaterial)!;
  const put = <T extends THREE.Object3D>(one: T, x: number, y: number, z: number, turn = 0) => {
    one.visible = true;
    one.position.set(x, y, z);
    one.rotation.set(0, turn, 0);
    one.scale.setScalar(1);
    return one;
  };
  const sky = (top: string, low: string, sun: string, power: number) => {
    heaven.material.uniforms.top.value.set(top);
    heaven.material.uniforms.low.value.set(low);
    w.scene.fog = new THREE.Fog(low, 60, 260);
    sunlight.color.set(sun); sunlight.intensity = power;
  };
  /** Clear the stage, and put every part that can change back where it started. */
  const start = (x: number, mood: "day" | "storm" | "dark" | "night" = "day") => {
    w.reset("day", x, 0);
    if (mood === "storm") sky("#4a5f96", "#c9b4c4", "#ffe6d0", 2.4);
    if (mood === "dark") sky("#2c3566", "#8a7fa8", "#c3ccff", 1.7);
    if (mood === "night") sky("#0f1a52", "#4a68c0", "#a9c6ff", 1.8);
    hat.position.set(0, 0.86, 0); hat.rotation.set(0, 0, 0);
    grump.shade(0); grump.face.mood("frown");
    puff.shade(0); puff.face.mood("hope");
    face.mood("laugh"); face.open.scale.y = 1;
    body.position.y = 0; body.rotation.set(0, 0, 0);
    wheels.forEach((one) => (one.rotation.x = 0));
    lamps.forEach((one) => one.material.color.set("#fff2a0"));
    eyes.forEach((one) => (one.visible = false));
  };
  /** Sleepers and trees slide past, so the train can roll while it stays in front of the camera. */
  const country = (gone: number, trees = true) => {
    sleepers.forEach((one, i) => put(one, HILLS, 0.08, 14 - i * 1.7 + (gone % 1.7)));
    roadside.position.z = 14 + (gone % 40);
    if (trees) woods.forEach((one, i) => put(one, HILLS + (i % 2 ? 1 : -1) * (6.6 + (i % 3) * 2), 0, 10 - ((i * 6.5 - gone) % 91 + 91) % 91));
  };
  const drive = (x: number, z: number, t: number, speed: number, laughing: boolean) => {
    put(train, x, 0.25, z);
    wheels.forEach((one) => (one.rotation.x = t * speed));
    body.position.y = laughing ? Math.abs(Math.sin(t * 17)) * 0.1 : 0;
    body.rotation.z = laughing ? Math.sin(t * 17) * 0.025 : 0;
  };
  const steam = (t: number, x: number, z: number, back: number) => smoke.forEach((one, i) => {
    const q = (t * 1.1 + i / 6) % 1;
    put(one, x + Math.sin(i * 2) * q * 0.5, 5.1 + q * 2.2, z - 0.9 - q * back).scale.setScalar(0.45 + q * 1.3);
  });
  /** Boy on the left and Grandpa on the right, looking out over the boiler. */
  const crew = (x: number, z: number) => {
    boy.at(x - 0.75, z - 5.2, 0, 2.1 + body.position.y);
    grandpa.at(x + 0.75, z - 5.4, 0, 2.1 + body.position.y);
  };
  const bob = (one: Actor, t: number) => { one.head.rotation.x += Math.sin(t * 19) * 0.045; };
  const pour = (t: number, x: number, z: number, high: number, wide: number) => rain.forEach((one, i) => {
    const q = (t * 1.7 + i * 0.137) % 1;
    put(one, x + (((i * 37) % 60) / 60 - 0.5) * wide, high * (1 - q), z + (((i * 23) % 60) / 60 - 0.5) * 6);
  });
  const H = HILLS, B = BRIDGE, C = CAB;

  return [
    // Our train runs on jokes, not coal.
    (t, p) => {
      start(H);
      country(t * 13);
      drive(H, 0, t, 14, true); steam(t, H, 0, 5); crew(H, 0);
      boy.mood("laugh").reach(0, 2.7); boy.arms[1].rotation.z = Math.sin(t * 13) * 0.4;
      grandpa.mood("happy").reach(0.9);
      if (p < 0.55) w.look([H + 2.3, 1.9, mix(11.5, 9, p * 1.8)], [H + 0.1, 3.1, -1], 48, 0.04, t);
      else { smoke.forEach((one) => (one.visible = false)); w.look([H + 0.1, 4.7, -1.5 + t * 0.03], [H, 4.2, -5.3], 64, 0.02, t); }
    },
    // If the engine laughs, we go. If it doesn't, we don't.
    (t, p) => {
      start(H);
      const stop = 0.54, rolled = Math.min(p, stop) * 30 + (p > stop ? 1.2 * ease((p - stop) * 8) : 0);
      country(rolled);
      drive(H, 0, rolled, 1.2, p < stop);
      if (p < stop) steam(t, H, 0, 4);
      const jolt = p > stop ? Math.max(0, 1 - (p - stop) * 6) : 0;
      face.mood(p < stop ? "laugh" : "blank", p > 0.8 ? 0.09 : 0);
      if (p > 0.7 && p < 0.74) face.open.scale.y = 0.1;
      body.rotation.x = jolt * 0.05;
      crew(H, 0);
      for (const one of [boy, grandpa]) { one.mood(p < stop ? "laugh" : "scared"); one.rotation.x = jolt * 0.5; }
      if (p < stop) w.look([H - 2, 2.2, 9.4 - t * 0.3], [H, 3, -1], 48, 0.05, t);
      else w.look([H + 0.4, 2.3, mix(8, 6.6, (p - stop) * 2.2)], [H, 2.95, -1], 48, jolt * 0.12, t);
    },
    // "Why can't ducks drive?" says Grandpa. "They always quack up."
    (t, p) => {
      start(H);
      country(0); put(station, H - 0.4, 0, 0);
      const got = p > 0.72;
      drive(H + 0.75, 0, 0, 0, got);
      face.mood(got ? "laugh" : p > 0.45 ? "smile" : "blank", got ? 0 : -0.1);
      if (p < 0.42) {
        grandpa.at(H - 1.15, 1.7, 0.55).mood("happy").reach(0.4, 2.2);
        bob(grandpa, t);
        w.look([H, 2.4, 8.8 - t * 0.3], [H - 0.15, 2.25, 0], 48);
      } else {
        // Grandpa flaps like a duck.
        grandpa.at(H - 1.15, 1.7, 0.3, Math.abs(Math.sin(t * 9)) * 0.18).mood("laugh");
        grandpa.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * (0.7 + Math.sin(t * 18) * 0.5)));
        w.look([H - 0.3, 2.2, mix(8, 7.2, p)], [H - 0.15, 2.3, 0], 48, got ? 0.04 : 0, t);
      }
    },
    // Every morning, he starts one. "Why did the chicken get on the train?"
    (t, p) => {
      start(H);
      country(0); put(station, H - 0.4, 0, 0);
      if (p < 0.48) {
        drive(H + 2.2, -2, 0, 0, false); face.mood("smile", -0.1);
        grandpa.at(H - 0.55, 1.4, 0.15).mood("happy").reach(0, 2.4);
        bob(grandpa, t);
        w.look([H - 0.2, 2.2, 7 - t * 0.35], [H - 0.2, 2.25, 0], 48);
      } else {
        // The chicken in the joke, with a suitcase.
        drive(H + 1.5, -1.8, 0, 0, false); face.mood("smile", -0.12);
        const z = mix(-3, 1.6, (p - 0.48) * 2);
        put(hen, H - 3.6 + (p - 0.48) * 2.6, 0.82 + Math.abs(Math.sin(t * 12)) * 0.2, z, 0.25 + Math.sin(t * 6) * 0.2).scale.setScalar(1.15);
        hen.rotation.z = Math.sin(t * 12) * 0.1;
        w.look([H - 1.3, 2.3, 8 - t * 0.2], [H - 2, 2.0, 0], 50);
      }
    },
    // But the engine laughs too soon. Nobody ever hears the end.
    (t, p) => {
      start(H);
      const go = ease(p * 2);
      if (p < 0.5) {
        country(p * 34); put(station, H, 0, p * 34);
        drive(H, 0, t, 16, true); steam(t, H, 0, 5); crew(H, 0);
        grandpa.mood("scared").reach(2.7);
        const up = Math.min(1, p * 2.2);
        hat.position.set(up * 0.35, 0.86 + Math.sin(up * Math.PI * 0.8) * 1.4, -up * 0.8); hat.rotation.z = -up * 2.4;
        boy.mood("laugh").reach(2.6);
        w.look([H + 1.5, 3.2, mix(9.5, 7.6, go)], [H, 3.9, -2], 50, 0.09, t);
      } else {
        country(17 + (p - 0.5) * 34);
        drive(H, 0, t, 16, true); crew(H, 0);
        grandpa.mood("sad").reach(0.6, 1.4); grandpa.position.x = H + 0.62;
        hat.position.set(0, 0.86, 0); hat.rotation.z = 0.35;
        boy.mood("calm"); boy.head.rotation.y = 0.7;
        w.look([H - 0.1, 4.7, -1.5 - t * 0.05], [H, 4.2, -5.3], 66, 0.02, t);
      }
    },
    // But there's one problem. A storm cloud called the Grump.
    (t, p) => {
      start(H, "storm");
      country(t * 12);
      drive(H, 0, t, 14, p < 0.45); crew(H, 0);
      const rise = ease(p * 1.9);
      put(grump, H + 0.3, mix(-3, 10, rise), -19).scale.setScalar(1.75);
      grump.rotation.z = Math.sin(t * 2) * 0.03;
      face.mood(p < 0.45 ? "laugh" : "shout");
      boy.mood(p < 0.45 ? "happy" : "scared"); grandpa.mood(p < 0.45 ? "happy" : "scared");
      if (p < 0.55) w.look([H + 1.2, 2, 11.5 - t * 0.3], [H, 5.3, -4], 54, 0.03, t);
      else w.look([H + 0.3, 6.6, -2.5], [H + 0.3, 9.4, -18], 50, Math.max(0, 0.75 - p) * 0.9, t);
    },
    // It has chased our train for eleven whole years.
    (t, p) => {
      start(H, "storm");
      country(t * 20);
      drive(H, 0, t, 22, true); steam(t, H, 0, 7);
      face.mood("shout"); crew(H, 0);
      const near = Math.sin(t * 2.2) * 0.8;
      put(grump, H + 0.2 + Math.sin(t * 1.7) * 0.7, 9.4 + Math.sin(t * 5) * 0.35, -13 + near).scale.setScalar(1.45);
      if (Math.sin(t * 7) > 0.2) grump.face.mood("shout");
      if (p < 0.5) {
        boy.mood("scared").reach(2.6); grandpa.mood("scared").reach(1.1);
        w.look([H - 1.8, 1.7, 11 - t * 0.2], [H, 5, -3], 56, 0.07, t);
      } else {
        // The boy looks back over his shoulder.
        boy.mood("scared").reach(1.2); boy.head.rotation.y = Math.sin(t * 6) * 0.9;
        grandpa.mood("scared").reach(1.4 + Math.sin(t * 18) * 0.2);
        smoke.forEach((one) => (one.visible = false));
        grump.position.set(H + 0.1, 6.5 + Math.sin(t * 5) * 0.2, -11.5); grump.scale.setScalar(0.85);
        w.look([H + 0.1, 4.5, -1.55], [H, 4.6, -5.4], 66, 0.04, t);
      }
    },
    // Last Sunday, on the high bridge, our engine stopped laughing.
    (t, p) => {
      start(B, "storm");
      const stop = 0.55, z = -9 + Math.min(p, stop) / stop * 9;
      drive(B, z, z, 1.4, p < 0.4); crew(B, z);
      if (p < stop) {
        steam(t, B, z, 3);
        face.mood(p < 0.4 ? "laugh" : "smile");
        w.look([B + 12, 3.5 + t * 0.4, 19], [B + 0.3, -1.4, -3], 54);
      } else {
        face.mood("blank");
        if (p > 0.72 && p < 0.77) face.open.scale.y = 0.1;
        boy.mood("scared"); grandpa.mood("scared");
        w.look([B + 0.5, 2.5, mix(8.6, 6.4, (p - stop) * 2.2)], [B, 2.95, 0], 48, p < 0.6 ? 0.1 : 0, t);
      }
    },
    // Grandpa told it the duck joke. Nothing.
    (t, p) => {
      start(B, "storm");
      drive(B + 0.7, -1.2, 0, 0, false);
      face.mood("blank", -0.12);
      if (p > 0.8 && p < 0.85) face.open.scale.y = 0.1;
      const done = p > 0.62;
      grandpa.at(B - 1.15, 1.4, 0.35, done ? 0 : Math.abs(Math.sin(t * 9)) * 0.2).mood(done ? "sad" : "laugh");
      grandpa.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * (done ? 0.1 : 0.7 + Math.sin(t * 18) * 0.5)));
      w.look([B - 0.1, 2.4, mix(8.4, 7.4, p)], [B - 0.1, 2.3, 0], 48);
    },
    // I put a bucket on my head and fell over. Nothing.
    (t, p) => {
      start(B, "storm");
      drive(B + 0.8, -1.6, 0, 0, false);
      face.mood("blank", -0.12);
      const fall = ease((p - 0.46) * 5), x = B - 0.95;
      boy.at(x, 1.7, 0.2, 0.05).mood("happy");
      if (p < 0.46) { boy.reach(2.6 + Math.sin(t * 14) * 0.2); boy.rotation.z = Math.sin(t * 7) * 0.14; }
      else { boy.rotation.x = -fall * 1.45; boy.position.y = 0.05 + fall * 0.35; boy.reach(1.4); boy.legs.forEach((leg, i) => (leg.rotation.x = -fall * (0.7 + i * 0.35) + Math.sin(t * 12 + i) * 0.1)); }
      boy.updateMatrixWorld(true);
      const top = boy.head.localToWorld(new THREE.Vector3(0, 0.78, 0));
      put(bucket, top.x, top.y + (p < 0.12 ? (0.12 - p) * 9 : 0), top.z).quaternion.copy(boy.quaternion);
      if (p > 0.74 && p < 0.78) face.open.scale.y = 0.1;
      w.look([B - 0.1, 2.7, mix(8.8, 7.4, p)], [B - 0.1, 1.95, 0], 48, p > 0.56 && p < 0.66 ? 0.1 : 0, t);
    },
    // The Grump rolled closer. Our lights went out.
    (t, p) => {
      const out = p > 0.62;
      start(B, out ? "dark" : "storm");
      drive(B, 0, 0, 0, false); crew(B, 0);
      face.mood("shout");
      const flick = !out && p > 0.52 && Math.sin(t * 60) > 0;
      if (out || flick) lamps.forEach((one) => one.material.color.set("#4a4658"));
      boy.mood("scared").reach(1.1); grandpa.mood("scared").reach(1.1);
      const near = ease(p * 1.2);
      put(grump, B + 0.2, mix(12.5, 10.2, near), mix(-28, -11.5, near)).scale.setScalar(1.5);
      grump.rotation.z = Math.sin(t * 2.4) * 0.07;
      w.look([B + 0.9, 1.9, mix(12, 10.5, p)], [B, 5, -3], 56, 0.05, t);
    },
    // "I'm all out of jokes," said Grandpa.
    (t, p) => {
      start(C, "dark");
      grandpa.at(C + 0.55, 0.9, -0.2).mood("sad").reach(1.25);
      hat.position.set(0, -1.15, 0.8); // He holds it.
      grandpa.head.rotation.x = 0.12;
      bob(grandpa, t);
      boy.at(C - 1.15, 0.8, 0.8).mood("sad");
      boy.head.rotation.x = -0.12;
      w.look([C + 0.1, 2.4, mix(7.4, 6.2, p)], [C - 0.1, 2.15, 0], 48);
    },
    // A giant frown came down to the window.
    (t, p) => {
      start(C, "dark");
      const down = ease((p - 0.12) * 1.6);
      put(grump, C, mix(11, 3.9, down), -7.4).scale.setScalar(0.95);
      grump.rotation.z = Math.sin(t * 2) * 0.03;
      boy.at(C - 1.1, 1.1, p < 0.4 ? 0.3 : Math.PI - 0.7).mood("scared").reach(p < 0.4 ? 0 : 1.2);
      grandpa.at(C + 1.15, 0.9, p < 0.48 ? -0.3 : Math.PI + 0.7).mood("scared").reach(p < 0.48 ? 0 : 1.2);
      w.look([C + 0.1, 2.9, mix(7.6, 6.4, p)], [C, 2.9, -2], 50, p > 0.6 && p < 0.8 ? 0.09 : 0, t);
    },
    // It opened its mouth. "Why?"
    (t, p) => {
      start(C, "dark");
      const open = p > 0.45;
      put(grump, C, 3.75 + Math.sin(t * 2) * 0.06, mix(-7.2, -6.5, p)).scale.setScalar(0.95);
      grump.face.mood(open ? "shout" : "frown");
      boy.at(C - 1.25, 0.3, Math.PI - 0.5).mood("scared").reach(1);
      grandpa.at(C + 1.35, 0.2, Math.PI + 0.5).mood("scared").reach(1);
      w.look([C + 0.1, 3, mix(5.4, 3.6, ease(p))], [C, 3.2, -4], 50, open && p < 0.75 ? 0.08 : 0.01, t);
    },
    // "Why what?" I said.
    (t, p) => {
      start(C, "dark");
      put(grump, C + 1.3, 3.7, -6.6, -0.12).scale.setScalar(0.9);
      grump.face.mood("sad", -0.1);
      boy.at(C - 0.45, 0.9, 0.75).mood("calm").reach(0.4, 0.9);
      boy.head.rotation.y = 0.35;
      bob(boy, t);
      w.look([C - 0.1, 2.3, mix(6, 5, p)], [C + 0.05, 2.45, 0], 48);
    },
    // "Why did the chicken get on the train?"
    (t, p) => {
      start(C, "storm");
      const big = mix(0.95, 1.05, p);
      put(grump, C, 3.35 + Math.sin(t * 2.4) * 0.07, -6.6).scale.setScalar(big);
      grump.shade(0.18);
      grump.face.mood(p < 0.62 && Math.sin(t * 16) > -0.1 ? "shout" : "hope");
      if (p > 0.62) grump.face.mood("hope");
      if (p < 0.4) { boy.at(C - 1.3, -0.3, Math.PI - 0.5).reach(0.3); grandpa.at(C + 1.35, -0.4, Math.PI + 0.5).reach(0.3); }
      w.look([C + 0.1, 3.1, mix(4.4, 0.6, ease(p * 1.2))], [C, 3.3, -5], 52);
    },
    // It never wanted to hurt us. It wanted the end of the joke!
    (t, p) => {
      if (p < 0.38) {
        start(C, "storm");
        put(grump, C + 1.4, 3.6, -6.6).scale.setScalar(0.9);
        grump.shade(0.18); grump.face.mood("hope");
        boy.at(C - 0.3, 1.2, 0.05).mood("scared").reach(0, 2.5);
        w.look([C, 2.3, mix(6, 4.6, p * 2.6)], [C, 2.35, 0], 48);
      } else {
        // Years ago: a small gray cloud on the platform, and the train leaves again.
        start(H);
        sky("#e8a45a", "#ffe6b0", "#ffd9a0", 2.8);
        const q = (p - 0.38) / 0.62, gone = q > 0.35 ? (q - 0.35) * 20 : 0;
        country(0); put(station, H - 0.4, 0, 0);
        drive(H + 1.5, 0.5 + gone, t, 10, true);
        put(puff, H - 1.9, 2.15 + Math.sin(t * 4) * 0.1, 1.2, q > 0.35 ? 0.5 : 0.35).scale.setScalar(0.4);
        puff.face.mood(q > 0.62 ? "sad" : "hope", 0.1);
        w.look([H - 0.6, 2.4, 9.4 - q * 0.7], [H - 0.75, 2.3, 0], 50);
      }
    },
    // Grandpa smiled. "Because the road was closed."
    (t, p) => {
      start(B, "storm");
      put(grump, B + 0.1, 6.5 + Math.sin(t * 2.4) * 0.08, -7.5).scale.setScalar(1.05);
      grump.shade(0.25); grump.face.mood("hope", 0);
      grandpa.at(B, 1.6, p < 0.35 ? 0.2 : -0.15).mood("happy").reach(0.3, p < 0.35 ? 0.3 : 2.1);
      if (p > 0.35) bob(grandpa, t);
      if (p < 0.4) w.look([B + 0.2, 2.5, 7.4 - t * 0.4], [B, 2.9, 1], 50);
      else w.look([B + 0.6, 2.2, mix(8.4, 7.4, p)], [B, 3.1, 0], 56);
    },
    // The Grump laughed so hard, it rained.
    (t, p) => {
      start(B, p < 0.4 ? "storm" : "day");
      const white = ease(p * 1.2);
      put(grump, B, 8 + Math.abs(Math.sin(t * 9)) * 0.5, -5).scale.setScalar(1.15);
      grump.scale.y = 1.15 + Math.sin(t * 18) * 0.06;
      grump.rotation.z = Math.sin(t * 9) * 0.08;
      grump.shade(white * 0.75); grump.face.mood("laugh");
      if (p > 0.3) pour(t, B, 0, 7.5, 9);
      boy.at(B - 0.95, 1.2, 0.2, Math.abs(Math.sin(t * 8)) * 0.35).mood("laugh").reach(p > 0.3 ? 2.6 : 0.4);
      grandpa.at(B + 0.95, 1, -0.2).mood("laugh").reach(p > 0.3 ? 1.6 : 0.4);
      if (p < 0.45) w.look([B + 0.4, 4.6, 6.2], [B, 7.4, -4], 54, 0.09, t);
      else w.look([B + 0.4, 2.4, 11 - t * 0.4], [B, 4.6, 0], 54, 0.02, t);
    },
    // The engine laughed too.
    (t, p) => {
      start(B);
      const fly = ease((p - 0.4) * 1.7);
      sky("#3fa8f0", "#ffe2a0", "#fff0d0", 3);
      put(sunrise, B - 14, 30, -120); put(glare, B - 14, 30, -112);
      drive(B, 0, t, 16, true); steam(t, B, 0, 4); crew(B, 0);
      boy.mood("laugh").reach(2.7); grandpa.mood("laugh").reach(2.5);
      if (p < 0.4) { w.look([B + 1, 2.4, 9 - t * 0.7], [B, 3, 0], 48, 0.08, t); return; }
      // Up it goes, straight over the camera's right shoulder.
      train.position.set(B + fly * 1.2, 0.25 + fly * 8.5, -6 + fly * 5);
      train.rotation.set(-fly * 0.42, fly * 0.3, Math.sin(t * 4) * 0.05);
      train.updateMatrixWorld(true);
      for (const [one, x] of [[boy, -0.75], [grandpa, 0.75]] as const) {
        const at = train.localToWorld(new THREE.Vector3(x, 1.85, -5.3));
        one.position.copy(at); one.rotation.copy(train.rotation);
      }
      smoke.forEach((one, i) => { const q = (t * 1.1 + i / 6) % 1; const at = train.localToWorld(new THREE.Vector3(Math.sin(i * 2) * 0.6, 4.8 + q * 1.5, -0.9 - q * 6)); put(one, at.x, at.y, at.z).scale.setScalar(0.4 + q); });
      w.look([B - 2.5, 3.5, 17], [B, mix(3.5, 8.2, fly), -4], 54, 0.03, t);
    },
    // Now the Grump rides in the last car. It's nearly white.
    (t, p) => {
      start(H);
      country(-t * 11);
      put(train, H, 0.25, -23, Math.PI);
      put(wagon, H, 0.25 + Math.abs(Math.sin(t * 9)) * 0.05, 0);
      wheels.forEach((one) => (one.rotation.x = -t * 12));
      put(puff, H + 0.55, 4.0 + Math.sin(t * 3) * 0.1, -0.4).scale.setScalar(0.5);
      puff.rotation.z = Math.sin(t * 3) * 0.06;
      puff.shade(0.88); puff.face.mood(p > 0.6 ? "laugh" : "smile");
      boy.at(H - 1.05, 1.1, 0.35, 1.55).mood(p > 0.6 ? "laugh" : "happy").reach(0, p > 0.45 ? 2.4 : 0.6);
      boy.arms[1].rotation.z = p > 0.45 ? 0.35 + Math.sin(t * 10) * 0.12 : 0; // He pats it.
      w.look([H + 0.7, 3.3, mix(10.4, 8.8, p)], [H, 3.2, 0], 48, 0.02, t);
    },
    // Last night it whispered, "I have a joke. Knock, knock."
    (t, p) => {
      start(H, "night");
      put(moon, H - 16, 46, -110);
      country(0);
      put(train, H, 0.25, -23, Math.PI);
      put(wagon, H, 0.25, 0);
      const lean = ease(p * 2.5);
      put(puff, H + mix(0.8, 0.5, lean), 3.95 + Math.sin(t * 2) * 0.05, -0.4, -0.35 * lean).scale.setScalar(0.5);
      puff.rotation.z = lean * 0.1;
      puff.shade(0.88); puff.face.mood(p > 0.3 && Math.sin(t * 15) > 0.2 ? "shout" : "smile", -0.12);
      boy.at(H - 1.05, 1.0, 0.6, 1.55).mood(p > 0.7 ? "happy" : "calm");
      boy.head.rotation.y = 0.25;
      w.look([H + 0.2, 3.5, mix(8.4, 6.6, ease(p))], [H - 0.1, 3.35, 0], 48);
    },
    // And from under the train, something said, "Who's there?"
    (t, p) => {
      start(H, "night");
      country(0);
      put(train, H, 0.25, -23, Math.PI);
      put(wagon, H, 0.25, 0);
      put(puff, H + 0.5, 3.95, -0.4).scale.setScalar(0.5);
      puff.shade(0.88); puff.face.mood("shout"); puff.rotation.x = 0.15;
      boy.at(H - 1.05, 1.0, 0.1, 1.55).mood("scared").reach(0.9);
      boy.head.rotation.x = 0.3;
      if (p < 0.3) { w.look([H + 0.2, 3, 7.4 - t * 0.4], [H, 3.1, 0], 48); return; }
      const q = (p - 0.3) / 0.7, open = ease((q - 0.42) * 5);
      eyes.forEach((one) => { one.visible = q > 0.42; one.scale.set(1.15, q > 0.8 && q < 0.86 ? 0.1 : Math.max(0.05, open) * 1.6, 1.15); });
      w.look([H + 0.15, 0.95, mix(5.4, 3.3, ease(q))], [H, mix(1.6, 0.62, ease(q * 1.6)), 0], 48, q > 0.42 && q < 0.55 ? 0.05 : 0, t);
    },
  ];
}
