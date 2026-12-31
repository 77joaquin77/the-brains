// "There is a robot in my class": one function per scene in the script, in the same order.
import * as THREE from "three";
import { Actor, World, add, ball, block, glow, paint, person, picture, speckles, tree, type Shot } from "../world";

const mix = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

/** The classroom is seen from two sides: ROOM has the board and door, SEATS has the desks and hamster. */
const ROOM = 400, SEATS = 450;

function shell(w: World, x: number, wall: string, low: string) {
  const set = new THREE.Group();
  set.position.x = x;
  w.scene.add(set);
  const flat = (mesh: THREE.Mesh) => (mesh.castShadow = false);
  flat(add(set, new THREE.BoxGeometry(18, 0.2, 20), new THREE.MeshStandardMaterial({ map: speckles("#b9814f", ["#cf9660", "#d9a26c", "#c58c56"], [4, 4], true), roughness: 0.8 }), [0, -0.1, 2]));
  flat(add(set, new THREE.BoxGeometry(18, 15, 0.3), paint(wall), [0, 7.5, -5]));
  flat(add(set, new THREE.BoxGeometry(18, 1.5, 0.4), paint(low), [0, 0.75, -4.95]));
  flat(add(set, new THREE.BoxGeometry(18, 0.12, 0.5), paint("#fff4e0"), [0, 1.52, -4.9]));
  for (const side of [-8, 8]) flat(add(set, new THREE.BoxGeometry(0.3, 15, 20), paint(wall), [side, 7.5, 2]));
  return set;
}

function desk() {
  const group = new THREE.Group(), wood = paint("#f0b35c"), iron = paint("#4a6fa5");
  add(group, block(1.9, 0.14, 1.1, 0.05), wood, [0, 1.3, 0]);
  add(group, block(1.7, 0.6, 0.1, 0.04), wood, [0, 0.95, 0.42]);
  for (const x of [-0.8, 0.8]) for (const z of [-0.4, 0.4]) add(group, block(0.12, 1.25, 0.12, 0.03), iron, [x, 0.62, z]);
  return group;
}

function inspector() {
  const actor = new Actor(), steel = paint("#8f9db3", { metalness: 0.35, roughness: 0.4 }), dark = paint("#39425a", { metalness: 0.3 });
  add(actor, block(2.5, 3, 1.9, 0.14), steel, [0, 2.2, 0]);
  add(actor, block(2.62, 0.22, 2, 0.06), dark, [0, 0.8, 0]);
  add(actor, block(2.62, 0.22, 2, 0.06), dark, [0, 2.65, 0]);
  for (const x of [-1.12, 1.12]) for (const y of [1.05, 2.4, 3.45]) add(actor, ball(0.07), dark, [x, y, 0.95]);
  const wheels = [-1, 1].flatMap((x) => [-0.55, 0.55].map((z) => {
    const wheel = new THREE.Group();
    add(wheel, new THREE.CylinderGeometry(0.42, 0.42, 0.34, 16), paint("#20242f"), [0, 0, 0], [0, 0, Math.PI / 2]);
    add(wheel, block(0.36, 0.5, 0.12, 0.03), paint("#ffd23f"), [0, 0, 0]);
    wheel.position.set(x, 0.42, z);
    actor.add(wheel);
    return wheel;
  }));
  add(actor, new THREE.CylinderGeometry(0.68, 0.68, 0.24, 28), dark, [0, 3.2, 0.95], [Math.PI / 2, 0, 0]);
  const eye = new THREE.Group();
  eye.position.set(0, 3.2, 1.05);
  add(eye, ball(0.42), glow("#ff2a2a"), [0, 0, 0]).scale.z = 0.5;
  add(eye, ball(0.13), glow("#ffd6c8"), [0.12, 0.14, 0.17]).scale.z = 0.5;
  actor.add(eye);
  add(actor, new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), dark, [0.8, 4, 0]);
  const lamp = add(actor, ball(0.17), glow("#ff2a2a"), [0.8, 4.45, 0]);
  add(actor, block(1.3, 1.15, 0.1, 0.04), paint("#12141d"), [0, 1.75, 0.94]);
  const hatch = add(actor, block(1.36, 1.2, 0.12, 0.04), paint("#b7c4d8", { metalness: 0.35, roughness: 0.4 }), [0, 1.75, 1.0]);
  const arm = new THREE.Group();
  arm.position.set(0, 1.7, 0.4);
  add(arm, block(0.24, 0.24, 2, 0.06), paint("#ffc22e"), [0, 0, 0]);
  add(arm, block(0.7, 0.14, 0.24, 0.05), dark, [0, 0, 1.05]);
  for (const x of [-0.3, 0.3]) add(arm, block(0.12, 0.14, 0.5, 0.04), dark, [x, 0, 1.3]);
  const plate = add(arm, new THREE.CylinderGeometry(0.62, 0.48, 0.09, 28), paint("#fdfdfd", { roughness: 0.25 }), [0, 0.16, 1.55]);
  actor.add(arm);
  return Object.assign(actor, { eye, hatch, arm, plate, wheels, lamp });
}

function hamster() {
  const actor = new Actor(), gold = paint("#f2b03a"), cream = paint("#fff0d0");
  add(actor, ball(0.5), gold, [0, 0.5, 0]).scale.set(0.95, 0.88, 1.15);
  add(actor, ball(0.36), cream, [0, 0.42, 0.24]).scale.set(1, 0.9, 1);
  for (const z of [0.28, -0.28]) for (const x of [-0.24, 0.24]) {
    const leg = new THREE.Group();
    leg.position.set(x, 0.18, z);
    add(leg, block(0.15, 0.2, 0.24, 0.06), paint("#ff9d8a"), [0, -0.08, 0.04]);
    actor.add(leg);
    actor.legs.push(leg);
  }
  actor.head.position.set(0, 0.74, 0.42);
  actor.add(actor.head);
  add(actor.head, ball(0.36), gold, [0, 0.05, 0]);
  for (const x of [-0.13, 0.13]) {
    add(actor.head, ball(0.15), cream, [x, -0.08, 0.26]);
    add(actor.head, ball(0.14), gold, [x * 2, 0.33, -0.04]);
    add(actor.head, ball(0.08), paint("#ff9d8a"), [x * 2, 0.34, 0.06]);
    add(actor.head, ball(0.075), paint("#1b1420", { roughness: 0.2 }), [x * 1.25, 0.12, 0.31]);
  }
  add(actor.head, ball(0.05), paint("#e0566a"), [0, 0.02, 0.4]);
  return actor;
}

export default function robotInClass(w: World): Shot[] {
  const boy = person({ skin: "#f3c9a0", shirt: "#3f9e57", pants: "#7a5236", hair: "#f0c755", style: "messy", outfit: "stripes", trim: "#e9f7df", size: 0.95 });
  const milo = person({ skin: "#e0ac7a", shirt: "#2f7fd6", pants: "#26304d", hair: "#15131c", style: "short", outfit: "suit", trim: "#dcefff" });
  const reed = person({ skin: "#c98f5c", shirt: "#8b93a3", pants: "#4c5262", hair: "#7a2f1d", style: "bun", trim: "#ffffff", dress: true, size: 1.14 });
  const red = paint("#e02f3c");
  for (const x of [-0.147, 0.147]) add(reed.head, new THREE.TorusGeometry(0.165, 0.035, 8, 24), red, [x, 0.475, 0.47]);
  add(reed.head, block(0.1, 0.04, 0.04, 0.01), red, [0, 0.49, 0.48]);
  const crumbs = [[-0.2, 1.7], [0.1, 1.62], [0.26, 1.76], [-0.05, 1.8]];
  for (const [x, y] of crumbs) add(boy, block(0.07, 0.06, 0.04, 0.01), paint("#e8b56d"), [x, y, 0.29]);
  const girl = person({ skin: "#8d5a3b", shirt: "#e573a5", pants: "#5a4a8c", hair: "#241510", style: "long", outfit: "overalls", size: 0.92 });
  const cap = person({ skin: "#f0c090", shirt: "#f08a2c", pants: "#33415c", hair: "#c0392b", style: "cap", outfit: "tee", size: 0.94 });
  const spiky = person({ skin: "#d9a066", shirt: "#7d5bd0", pants: "#2c2c3a", hair: "#5b2f14", style: "spiky", outfit: "hoodie", size: 0.93 });
  const dot = hamster(), box = inspector();
  w.cast<Actor>(boy, milo, reed, girl, cap, spiky, dot, box);
  const robots = [milo, reed, girl, cap, spiky, dot];
  const blue = robots.map((one) => {
    const lights = new THREE.Group(), tiny = one === dot;
    for (const side of [-1, 1]) {
      add(lights, ball(tiny ? 0.11 : 0.135), glow("#35c8ff"), [side * (tiny ? 0.163 : 0.147), tiny ? 0.12 : 0.48, tiny ? 0.3 : 0.42]).castShadow = false;
      add(lights, ball(tiny ? 0.05 : 0.065), glow("#eafcff"), [side * (tiny ? 0.163 : 0.147), tiny ? 0.13 : 0.49, tiny ? 0.39 : 0.52]).castShadow = false;
    }
    one.head.add(lights);
    return lights;
  });

  // The board side of the room.
  const room = shell(w, ROOM, "#f7e2a8", "#58a8a0");
  add(room, block(6, 3, 0.16, 0.06), paint("#a5672f"), [-0.6, 3.5, -4.8]);
  const chalk = picture(512, (c) => {
    c.fillStyle = "#256b4d"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#f4fff4"; c.font = "900 84px Inter, Arial"; c.textAlign = "center";
    c.fillText("2 + 2 = 4", 256, 150); c.fillText("ABC", 130, 410);
    c.strokeStyle = "#ffe27a"; c.lineWidth = 9; c.strokeRect(300, 290, 120, 110);
    for (const x of [335, 385]) { c.beginPath(); c.arc(x, 335, 11, 0, 7); c.stroke(); }
    c.beginPath(); c.moveTo(330, 372); c.lineTo(390, 372); c.stroke();
  });
  add(room, new THREE.PlaneGeometry(5.7, 2.7), new THREE.MeshStandardMaterial({ map: chalk, roughness: 0.9 }), [-0.6, 3.5, -4.7]);
  add(room, new THREE.CylinderGeometry(1, 1, 0.2, 36), paint("#d7443e"), [-0.6, 6.4, -4.8], [Math.PI / 2, 0, 0]);
  add(room, new THREE.CylinderGeometry(0.85, 0.85, 0.1, 36), paint("#fffaf0"), [-0.6, 6.4, -4.7], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) add(room, block(0.07, i % 3 ? 0.1 : 0.2, 0.05, 0.02), paint("#1b1420"), [-0.6 + Math.sin(i * Math.PI / 6) * 0.72, 6.4 + Math.cos(i * Math.PI / 6) * 0.72, -4.63], [0, 0, -i * Math.PI / 6]);
  const hands = [0.42, 0.66].map((long, i) => {
    const hand = new THREE.Group();
    hand.position.set(-0.6, 6.4, -4.58 + i * 0.05);
    add(hand, block(0.1 - i * 0.03, long, 0.04, 0.02), paint(i ? "#d7443e" : "#1b1420"), [0, long / 2, 0]);
    room.add(hand);
    return hand;
  });
  add(room, block(2.2, 1.2, 1.1, 0.06), paint("#b0713c"), [-5.6, 0.7, -2.6]);
  for (let i = 0; i < 3; i++) add(room, block(0.8, 0.16, 0.6, 0.03), paint(["#e8553e", "#3f7fd6", "#f2b83a"][i]), [-5.6, 1.4 + i * 0.17, -2.6], [0, i * 0.3, 0]);
  add(room, new THREE.BoxGeometry(3.5, 4.9, 0.1), glow("#fff3c4"), [5, 2.4, -4.82]).castShadow = false;
  for (const x of [3.15, 6.85]) add(room, block(0.3, 5, 0.4, 0.05), paint("#8a5a33"), [x, 2.45, -4.7]);
  add(room, block(4, 0.3, 0.4, 0.05), paint("#8a5a33"), [5, 5.05, -4.7]);
  const door = new THREE.Group();
  door.position.set(6.7, 0, -4.7);
  add(door, block(3.4, 4.8, 0.16, 0.05), paint("#3f7fd6"), [-1.7, 2.4, 0]);
  add(door, block(1.4, 1.3, 0.2, 0.05), paint("#bfe9ff", { roughness: 0.2 }), [-1.7, 3.5, 0]);
  add(door, ball(0.13), paint("#ffd23f"), [-3.1, 2.3, 0.15]);
  room.add(door);

  // The desk side of the room.
  const seats = shell(w, SEATS, "#a9dff0", "#f0a24a");
  for (const x of [-3.4, 1.2]) {
    add(seats, block(3, 2.6, 0.2, 0.05), paint("#fffaf0"), [x, 4.6, -4.8]);
    add(seats, block(2.7, 2.3, 0.24, 0.02), glow("#8fd8ff"), [x, 4.6, -4.8]);
    add(seats, ball(0.75), glow("#7fcf62"), [x - 0.5, 3.7, -4.7]).scale.set(1, 0.7, 0.05);
    add(seats, ball(0.6), glow("#ffffff"), [x + 0.5, 5.2, -4.7]).scale.set(1, 0.45, 0.05);
    add(seats, block(0.1, 2.4, 0.3, 0.01), paint("#fffaf0"), [x, 4.6, -4.78]);
  }
  add(seats, block(1.5, 1.9, 0.08, 0.03), paint("#ffd23f"), [-1.1, 4.4, -4.8]);
  add(seats, ball(0.5), paint("#e8553e"), [-1.1, 4.5, -4.75]).scale.z = 0.1;
  add(seats, block(4.2, 0.16, 1.7, 0.05), paint("#a5672f"), [5, 1.8, -3.4]);
  for (const x of [3.2, 6.8]) add(seats, block(0.2, 1.7, 1.4, 0.04), paint("#8a5a33"), [x, 0.85, -3.4]);
  // The hamster's home sits on that shelf.
  const cage = new THREE.Group();
  cage.position.set(5, 1.9, -3.4);
  seats.add(cage);
  add(cage, block(3, 0.3, 1.6, 0.08), paint("#e8553e"), [0, 0.13, 0]);
  add(cage, block(3, 0.12, 1.6, 0.05), paint("#e8553e"), [0, 2.35, 0]);
  const wire = paint("#f4f7ff", { metalness: 0.3, roughness: 0.35 });
  for (let i = 0; i < 9; i++) add(cage, new THREE.CylinderGeometry(0.025, 0.025, 2.1, 6), wire, [-1.4 + i * 0.35, 1.28, -0.7]);
  for (const x of [-1.42, 1.42]) for (let i = 0; i < 4; i++) add(cage, new THREE.CylinderGeometry(0.03, 0.03, 2.1, 6), wire, [x, 1.28, -0.7 + i * 0.46]);
  const wheel = new THREE.Group();
  wheel.position.set(0, 1.25, 0);
  for (const z of [-0.36, 0.36]) add(wheel, new THREE.TorusGeometry(0.9, 0.045, 8, 32), paint("#35a7e8"), [0, 0, z]);
  for (let i = 0; i < 14; i++) add(wheel, block(0.09, 0.05, 0.72, 0.02), paint(i % 2 ? "#ffd23f" : "#35a7e8"), [Math.sin(i * Math.PI / 7) * 0.9, Math.cos(i * Math.PI / 7) * 0.9, 0], [0, 0, -i * Math.PI / 7]);
  cage.add(wheel);
  const cord = new THREE.Group();
  add(cord, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.42, 1.05, 0], [-0.9, 1.3, 0.3], [-1.35, 0.7, 0.8], [-1.75, 0.5, 0.95], [-1.95, 1.25, 0.3], [-1.95, 1.7, -0.9], [-1.95, 1.75, -1.3]].map((v) => new THREE.Vector3(...v))), 60, 0.055, 8), paint("#2a2030"), [0, 0, 0]);
  add(cord, block(0.4, 0.5, 0.2, 0.06), paint("#fffaf0"), [-1.95, 1.75, -1.3]);
  add(cord, block(0.24, 0.24, 0.3, 0.05), paint("#2a2030"), [-1.95, 1.75, -1.15]);
  const spark = add(cord, new THREE.OctahedronGeometry(0.16), glow("#ffe95c"), [-1.95, 1.75, -0.95]);
  cage.add(cord);

  // Movable things.
  const desks = [0, 1, 2, 3, 4].map(desk);
  const table = new THREE.Group();
  add(table, block(3.6, 0.2, 1.5, 0.06), paint("#d7443e"), [0, 1.35, 0]);
  for (const x of [-1.4, 1.4]) add(table, block(0.2, 1.3, 1.2, 0.05), paint("#8a5a33"), [x, 0.65, 0]);
  const tower = [0, 1, 2, 3, 4, 5].map(() => w.sandwich.clone());
  const big = tree(1.9);
  add(big, new THREE.CylinderGeometry(0.1, 0.14, 1.9, 7), paint("#7a4a2b"), [-0.9, 1.72, 0.2], [0, 0, 1.45]);
  const phone = new THREE.Group();
  add(phone, block(0.52, 0.9, 0.09, 0.05), paint("#1b1420"), [0, 0, 0]);
  const screen = add(phone, block(0.44, 0.78, 0.1, 0.02), glow("#5dff9b"), [0, 0, 0.012]);
  const bolt = add(phone, new THREE.ExtrudeGeometry(new THREE.Shape([[0.02, 0.26], [-0.13, -0.04], [-0.01, -0.04], [-0.04, -0.28], [0.13, 0.05], [0.01, 0.05]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.02, bevelEnabled: false }), paint("#1b1420"), [0, 0, 0.06]);
  const drops = [0, 1, 2, 3].map(() => {
    const drop = new THREE.Mesh(ball(0.07), paint("#5cc8ff", { emissive: "#1c7fd0", emissiveIntensity: 0.6, roughness: 0.1 }));
    drop.scale.set(0.8, 1.35, 0.8);
    return drop;
  });
  const line = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.07, 0.07), glow("#ff2a2a"));
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1), new THREE.MeshBasicMaterial({ color: "#ff2a2a", transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide }));
  const good = new THREE.Mesh(block(2.8, 4.4, 1.6, 0.3), new THREE.MeshBasicMaterial({ color: "#3dff7a", transparent: true, opacity: 0.24, depthWrite: false }));
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.6, 7, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#ff3b30", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  beam.geometry.translate(0, -3.5, 0).rotateX(-Math.PI / 2); // Now it points along +z from its tip.
  const lunch = new THREE.Group();
  add(lunch, new THREE.CylinderGeometry(0.95, 0.75, 0.1, 32), paint("#fdfdfd", { roughness: 0.25 }), [0, 0, 0]);
  add(lunch, block(1.1, 0.2, 0.95, 0.08), paint("#e8b56d"), [0, 0.15, 0]);
  add(lunch, block(1.16, 0.09, 1, 0.04), paint("#63c04f"), [0, 0.28, 0]);
  const slice = add(lunch, block(1.1, 0.2, 0.95, 0.08), paint("#e8b56d"), [0, 0.42, 0]);
  const note = new THREE.Group();
  const words = picture(512, (c) => {
    c.fillStyle = "#fffdf2"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#1b1420"; c.font = "900 82px Inter, Arial"; c.textAlign = "center";
    ["YOU'RE NOT", "THE ONLY", "ONE."].forEach((row, i) => c.fillText(row, 256, 165 + i * 112));
    c.strokeStyle = "#d9d0b8"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 256); c.lineTo(512, 256); c.stroke();
  });
  add(note, new THREE.PlaneGeometry(0.86, 0.8), new THREE.MeshBasicMaterial({ map: words, side: THREE.DoubleSide }), [0, 0, 0]);
  const list = new THREE.Group();
  const names = picture(512, (c) => {
    c.fillStyle = "#fffdf2"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#1b1420"; c.font = "900 92px Inter, Arial"; c.textAlign = "left";
    ["MILO?", "MISS REED?", "DOT?!"].forEach((row, i) => c.fillText(row, 14, 140 + i * 135, 484));
  });
  add(list, new THREE.PlaneGeometry(1, 0.75), new THREE.MeshBasicMaterial({ map: names }), [0, 0, 0]);
  w.cast<THREE.Object3D>(list, ...desks, table, ...tower, big, phone, ...drops, line, sheet, good, beam, lunch, note);

  /** Clear the stage, and put every part that can change back where it started. */
  const start = (sky: "day" | "dusk" | "red" | "room", x = 0, clock = 2.6) => {
    w.reset(sky, x, 0);
    blue.forEach((lights) => (lights.visible = false));
    box.eye.scale.setScalar(1);
    box.eye.position.x = 0;
    box.hatch.position.y = 1.75;
    box.arm.position.z = -0.35;
    box.arm.visible = box.plate.visible = false;
    door.rotation.y = 0;
    hands[0].rotation.z = -clock * Math.PI / 6;
    hands[1].rotation.z = -clock * Math.PI * 2;
    slice.position.set(0, 0.42, 0);
    slice.rotation.set(0, 0, 0);
    spark.visible = false;
    screen.visible = bolt.visible = true;
    cord.visible = true;
    lunch.scale.setScalar(1);
    note.scale.setScalar(1);
    note.rotation.set(0, 0, 0);
    good.scale.setScalar(1);
    beam.rotation.set(0, 0, 0);
    line.scale.setScalar(1);
    wheel.rotation.z = 0;
  };
  const put = (thing: THREE.Object3D, x: number, y: number, z: number) => {
    thing.visible = true;
    thing.position.set(x, y, z);
    return thing;
  };
  const talk = (actor: Actor, t: number) => { actor.head.rotation.x += Math.sin(t * 19) * 0.045; };
  /** Kids sit behind their own desks. */
  const sit = (actor: Actor, i: number, x: number, z: number, bump = 0) => {
    actor.at(SEATS + x, z - 1, 0, -0.32 + bump);
    actor.legs.forEach((leg) => (leg.rotation.x = -1.5));
    put(desks[i], SEATS + x, bump, z);
    return actor;
  };
  const row = (bump = 0) => { sit(girl, 2, -2.5, -2.4, bump); sit(cap, 3, 0, -2.4, bump * 0.6); sit(spiky, 4, 2.5, -2.4, bump); };
  /** Dot runs on the wheel, seen from the side. */
  const spin = (t: number, turn = Math.PI / 2) => {
    dot.at(SEATS + 5, -3.4, turn, 1.9 + 0.42).run(t, 26, 0.8);
    dot.scale.setScalar(1.05);
    wheel.rotation.z = t * 7;
  };
  /** The red line runs down (0) to up (1) over somebody standing at x, z. */
  const scan = (x: number, y: number, z: number, wide = 1) => {
    put(line, x, y, z).scale.x = wide;
  };
  const roll = (x: number, z: number, turn: number, spun: number) => {
    box.at(x, z, turn);
    box.wheels.forEach((one) => (one.rotation.x = spun));
    return box;
  };

  return [
    // There's a robot in my class. Nobody knows who.
    (t, p) => {
      start("day", SEATS);
      row();
      sit(milo, 0, -1.15, 0);
      sit(boy, 1, 1.15, 0);
      if (p < 0.55) {
        boy.head.rotation.y = Math.sin(t * 3.2) * 0.75;
        w.look([SEATS + 0.9, 2.5, 5 - t * 0.35], [SEATS + 1.05, 1.75, -1], 46);
      } else {
        [girl, cap, spiky].forEach((one, i) => (one.head.rotation.y = Math.sin(t * 2.6 + i) * 0.5));
        boy.mood("scared").head.rotation.y = -0.7 + Math.sin(t * 5) * 0.2;
        milo.head.rotation.y = 0.35;
        w.look([SEATS + mix(-0.7, 0.4, p), 3.4, 9.4], [SEATS, 1.7, -1], 46);
      }
    },
    // One of you is not like the others, said Miss Reed.
    (t) => {
      start("day", ROOM);
      reed.at(ROOM - 0.4, -2.6).mood("calm");
      reed.arms.forEach((arm, i) => arm.rotation.set(-0.6, 0, i ? -0.42 : 0.42));
      reed.head.rotation.y = Math.round(Math.sin(t * 2.2) * 1.4) * 0.3;
      talk(reed, t);
      w.look([ROOM + 0.9 - t * 0.2, 1.5, 5.4 - t * 0.45], [ROOM - 0.4, 2.4, -3], 50);
    },
    // The inspector comes at three.
    (t, p) => {
      const jump = p < 0.55 ? 2.6 : 2.85;
      start("day", ROOM, jump);
      reed.at(ROOM + 0.9, -3, -0.35).mood("calm").reach(0, ease(p * 4) * 2.9);
      talk(reed, t);
      reed.arms[0].rotation.x = -ease(p * 4) * 2.75;
      reed.arms[1].rotation.x = 0;
      if (p < 0.45) w.look([ROOM + 0.3, 2, 6.2], [ROOM + 0.1, 4, -3.6], 54);
      else w.look([ROOM - 0.3, 5.7, mix(1.8, 0.6, p)], [ROOM - 0.6, 5.95, -4.7], 46, p > 0.55 && p < 0.75 ? 0.05 : 0, t);
    },
    // It must be a robot, said Milo. So we made a list.
    (t, p) => {
      start("day", SEATS);
      row();
      sit(milo, 0, -1.15, 0).mood("happy");
      sit(boy, 1, 1.15, 0).mood(p < 0.5 ? "calm" : "scared");
      milo.head.rotation.y = ease(p * 2.2) * 1.25;
      boy.head.rotation.y = -0.85;
      if (p > 0.6) {
        boy.mood("happy").reach(1.2, 1.35 + Math.sin(t * 18) * 0.14);
        boy.head.rotation.set(0.3, 0, 0);
        put(list, SEATS + 1.15, 1.5, 0.02).rotation.x = -0.75;
        w.look([SEATS + 0.9, 3.4, 4.3], [SEATS + 0.75, 1.75, -0.8], 50);
      } else w.look([SEATS - 0.3 + t * 0.15, 2.4, 6.8 - t * 0.3], [SEATS, 1.8, -1], 46);
    },
    // First, lunch. Nobody else is ever hungry. So I eat it all.
    (t, p) => {
      start("day");
      put(table, 0, 0, 2.4);
      const left = p < 0.5 ? 6 : 4;
      boy.at(0.25, 1.1, 0).mood(p < 0.5 ? "happy" : "laugh").reach(1.35 + Math.sin(t * 10) * 0.25, 1.35 - Math.sin(t * 10) * 0.25);
      boy.head.rotation.x = Math.sin(t * 15) * 0.09;
      milo.at(1.95, 0.2, -0.6).mood("calm");
      girl.at(-1.9, -2.6, 0.4);
      cap.at(-3, -3.4, 0.4);
      tower.slice(0, left).forEach((one, i) => { put(one, -0.95 + Math.sin(i * 2) * 0.05, 1.63 + i * 0.34, 2.4); one.rotation.y = i * 0.5; });
      if (p > 0.5) put(tower[5], 0.25, 1.95 + Math.abs(Math.sin(t * 6)) * 0.12, 2);
      if (p < 0.5) w.look([0.3, 2.3, 10 - t * 0.4], [0.25, 1.9, 1], 46);
      else w.look([0.2, 2.6, 7.6], [0.2, 2, 1], 46);
    },
    // Milo fell out of a tree. He went, clank.
    (t, p) => {
      start("day");
      put(big, 2.6, 0, -0.6);
      const fall = Math.min(1, (p - 0.18) / 0.22);
      const up = ease((p - 0.68) * 5);
      if (p < 0.18) milo.at(0.2, 1, 0, 3.9).mood("calm").reach(2.9);
      else {
        milo.at(0.2, 1.2, 0, mix(3.9, 0.35, fall * fall));
        milo.rotation.x = mix(mix(0, -Math.PI / 2, fall), 0, up);
        milo.position.y = mix(milo.position.y, 0, up);
        milo.position.z += mix(fall * 1.6, 0, up);
      }
      boy.at(-1.75, -0.6, 0.6).mood(p < 0.4 ? "scared" : "calm").reach(p < 0.65 ? 1.6 : 0);
      if (p > 0.4 && p < 0.9) w.puff((p - 0.4) * 2, 0.2, 1.4, 0.55);
      if (p < 0.7) w.look([0, 3, 12.8], [0, 1.9, 0], 50, p > 0.4 && p < 0.55 ? 0.16 : 0, t);
      else w.look([0.1, 2.2, 7.4], [-0.1, 1.75, 1], 48);
    },
    // Miss Reed charges her phone by holding it.
    (t, p) => {
      start("room", ROOM);
      const on = p > 0.38;
      reed.at(ROOM - 0.4, -1.6, 0.1).mood(on ? "happy" : "calm").reach(0, 2.05);
      put(phone, ROOM + 0.47, 2.72, -0.72);
      phone.rotation.set(0, -0.1, 0);
      screen.visible = bolt.visible = on && (p > 0.5 || Math.sin(t * 50) > 0);
      reed.head.rotation.y = 0.3;
      w.look([ROOM + 0.1, 2.6, mix(4.6, 3.3, ease(p))], [ROOM + 0.02, 2.4, -1.4], 46, on && p < 0.5 ? 0.03 : 0, t);
    },
    // Even Dot, our hamster, has a plug.
    (t, p) => {
      start("day", SEATS + 5);
      spin(t);
      spark.visible = p > 0.55 && Math.sin(t * 34) > -0.2;
      spark.rotation.z = t * 9;
      if (p < 0.5) w.look([SEATS + 5.2, 3.7, 2.2 - t * 0.4], [SEATS + 5, 2.95, -3.4], 44);
      else w.look([SEATS + 3.8, 3.8, 3.8 - t * 0.2], [SEATS + 4.35, 3, -3.4], 44);
    },
    // What about you? said Milo. You leak when you run.
    (t, p) => {
      start("day", SEATS);
      if (p < 0.55) {
        boy.at(SEATS + 0.85, 0.6, -0.75).mood("scared");
        milo.at(SEATS - mix(1.6, 1.12, ease(p * 3)), 0.9, 1.05).mood("calm").reach(0, ease(p * 3) * 1.75);
        milo.rotation.x = 0.06;
        talk(milo, t);
        w.look([SEATS + 0.1, 2.6, 7.4 - t * 0.3], [SEATS, 2.05, 0.6], 46);
      } else {
        boy.at(SEATS, 0.6, 0).mood("scared");
        boy.head.rotation.y = Math.sin(t * 8) * 0.12;
        drops.forEach((drop, i) => put(drop, SEATS - 0.33 + i * 0.22, 2.66 - ((t * 0.7 + i * 0.31) % 0.8), 1.04 + (i % 2) * 0.03));
        w.look([SEATS + 0.15, 2.5, 4.3], [SEATS, 2.1, 0.6], 44);
      }
    },
    // That's sweat! I said. Everybody stepped back.
    (t, p) => {
      start("day", ROOM);
      const back = ease((p - 0.5) * 5);
      boy.at(ROOM - 0.5, 0.6).mood(p < 0.5 ? "angry" : "scared").reach(p < 0.5 ? 0.6 + Math.sin(t * 16) * 0.3 : 0.3);
      talk(boy, t);
      const z = -0.7 - back * 1.6, lift = back > 0 && back < 0.9 ? 0.16 : 0;
      milo.at(ROOM - 1.75, z, 0.25, lift);
      reed.at(ROOM + 0.95, z, -0.25, lift);
      if (back > 0 && back < 0.95) for (const one of [milo, reed]) one.legs[0].rotation.x = 0.6;
      w.look([ROOM - 0.4, 2.5, mix(6.8, 8.2, ease((p - 0.4) * 2))], [ROOM - 0.45, 1.95, 0], 48);
    },
    // Three o'clock. The floor shook.
    (t, p) => {
      if (p < 0.45) {
        start("day", ROOM, p < 0.1 ? 2.98 : 3);
        w.look([ROOM - 0.4, 5.6, mix(0.9, -0.5, p * 2)], [ROOM - 0.6, 6, -4.7], 46, p > 0.1 ? 0.04 : 0, t);
      } else {
        start("day", SEATS);
        const hop = Math.abs(Math.sin(t * 13)) * 0.4;
        row(hop);
        sit(milo, 0, -1.15, 0, Math.abs(Math.sin(t * 13 + 1)) * 0.3);
        sit(boy, 1, 1.15, 0, Math.abs(Math.sin(t * 13 + 2)) * 0.45).mood("scared").reach(2.8);
        w.look([SEATS, 2.8, 7.8], [SEATS, 1.9, -1], 48, 0.14, t);
      }
    },
    // In rolled a big metal box, with one red eye.
    (t, p) => {
      start(p < 0.55 ? "dusk" : "red", ROOM, 3);
      door.rotation.y = -ease(p * 3.5) * 1.75;
      const z = mix(-7.5, -0.4, ease((p - 0.12) * 1.5));
      roll(ROOM + 5, z, 0, z * 2);
      const sweep = Math.sin(t * 2.6) * 0.42;
      box.eye.position.x = sweep * 0.4;
      if (p > 0.3 && p < 0.55) {
        put(beam, ROOM + 5 + sweep * 0.4, 3.2, z + 1.2).rotation.set(0.24, sweep * 1.6, 0);
      }
      if (p < 0.55) w.look([ROOM + 4.4, 1.3, 8], [ROOM + 5, 2.6, -4], 52, 0.04, t);
      else w.look([ROOM + 5.3, 2.4, 7.4 - t * 0.2], [ROOM + 5, 2.5, 0], 50, 0.03, t);
    },
    // It scanned Milo. Beep. Miss Reed. Beep. Dot. Beep.
    (t, p) => {
      const part = p < 0.36 ? 0 : p < 0.68 ? 1 : 2, q = part === 0 ? p / 0.36 : part === 1 ? (p - 0.36) / 0.32 : (p - 0.68) / 0.32;
      const ok = q > 0.68 && q < 0.95;
      if (part < 2) {
        start("room", ROOM, 3);
        const one = part ? reed : milo;
        one.at(ROOM - 0.6, -1.4).mood("calm");
        scan(ROOM - 0.6, mix(3.6, 0.6, q / 0.65), -0.95);
        line.visible = q < 0.66;
        if (ok) put(good, ROOM - 0.6, 1.8, -1.4);
        w.look([ROOM - 0.2, 2.3, 5.2 - q * 0.4], [ROOM - 0.6, 1.9, -1.4], 46);
      } else {
        start("room", SEATS + 5);
        spin(t);
        dot.rotation.y = 0.5;
        scan(SEATS + 5, mix(4.1, 2.2, q / 0.6), -2.6, 1.1);
        line.visible = q < 0.62;
        if (ok) { put(good, SEATS + 5, 3.1, -3.3).scale.set(1.1, 0.52, 0.95); }
        w.look([SEATS + 5.1, 3.6, 2.2], [SEATS + 5, 2.95, -3.4], 44);
      }
    },
    // Then it scanned me. No beep.
    (t, p) => {
      start("red", ROOM, 3);
      boy.at(ROOM - 0.6, -1.4).mood("scared").reach(0.15);
      boy.position.x += Math.sin(t * 38) * 0.015;
      boy.scale.x *= 1 + ease(p * 2) * 0.05;
      const y = p < 0.7 ? 1.9 + Math.cos((p / 0.7) * Math.PI * 3) * 1.4 : 2.5;
      scan(ROOM - 0.6, y, -0.9);
      line.visible = p < 0.7 || Math.sin(t * 30) > 0;
      w.look([ROOM - 0.3, 2.4, mix(5.4, 2.9, ease(p))], [ROOM - 0.6, 2.05, -1.4], 46);
    },
    // Found it, it said. Not a robot.
    (t, p) => {
      start("red", ROOM, 3);
      roll(ROOM - 0.4, -1.2, 0, 0);
      box.eye.scale.setScalar(mix(1, 1.5, ease((p - 0.35) * 4)) + Math.sin(t * 20) * 0.03);
      if (p < 0.45) {
        boy.at(ROOM - 1.05, 3, Math.PI - 0.3).mood("scared");
        w.look([ROOM + 0.8, 2.6, 9], [ROOM - 0.5, 2.6, 0], 50, 0.02, t);
      } else w.look([ROOM - 0.4, 2.5, mix(5.4, 3.6, p)], [ROOM - 0.4, 2.85, 0], 50, 0.05, t);
    },
    // Everybody's eyes were glowing.
    (t, p) => {
      start("dusk", ROOM, 3);
      const on = p > 0.12;
      [0, 1, 5].forEach((i) => (blue[i].visible = on));
      milo.at(ROOM - 1.5, -1.6, 0.18);
      reed.at(ROOM + 0.75, -2.3, -0.12);
      put(desks[0], ROOM - 0.25, 0, 0.1);
      dot.at(ROOM - 0.25, 0.1, 0, 1.36);
      dot.scale.setScalar(1.05);
      for (const one of [milo, reed, dot]) one.head.rotation.z = Math.sin(t * 2) * 0.1;
      w.look([ROOM - 0.2, 2.2, mix(7.4, 6, ease(p))], [ROOM - 0.3, 2.15, -1.2], 48, on && p < 0.3 ? 0.06 : 0, t);
    },
    // There wasn't one robot in my class. There was one human.
    (t, p) => {
      start("dusk", ROOM, 3);
      blue.forEach((lights) => (lights.visible = true));
      boy.at(ROOM - 0.4, 0.2).mood("scared").reach(0.5);
      boy.head.rotation.y = Math.sin(t * 2.6) * 0.6;
      const near = ease(p * 1.5) * 0.35;
      milo.at(ROOM - 2.6 + near, -0.6, 0.9);
      reed.at(ROOM - 1.55, -3 + near, 0.35);
      girl.at(ROOM + 0.75, -3 + near, -0.35);
      cap.at(ROOM + 1.85 - near, -0.7, -0.9);
      spiky.at(ROOM - 0.4, -4 + near, 0);
      dot.at(ROOM - 0.4, -4.1 + near, 0, 2.85);
      if (p < 0.4) w.look([ROOM - 0.3, 2.5, 4.6], [ROOM - 0.4, 2, 0], 48);
      else w.look([ROOM - 0.2, mix(3.4, 6.2, ease((p - 0.4) * 1.6)), mix(7.5, 10, ease((p - 0.4) * 1.6))], [ROOM - 0.4, 1.35, -0.8], 50);
    },
    // What do you do with humans? I whispered.
    (t, p) => {
      start("red", ROOM, 3);
      if (p < 0.5) {
        boy.at(ROOM - 0.5, mix(-1.6, -4.2, ease(p * 2.4))).mood("scared").reach(0.6).run(t, 12, 0.3);
        w.look([ROOM - 0.3, 2.6, mix(3.8, 1.6, p * 2)], [ROOM - 0.5, 2, -4], 48, 0.02, t);
      } else {
        const q = (p - 0.5) * 2;
        boy.at(ROOM - 1.5, -3.6, 0.7).mood("scared").reach(1.4);
        boy.position.x += Math.sin(t * 40) * 0.02;
        roll(ROOM + mix(2.4, 1.1, ease(q)), -2.2, -1.2, -q * 4);
        w.look([ROOM - 0.4, 2.6, 6], [ROOM - 0.3, 2.3, -3], 50, 0.03, t);
      }
    },
    // A door opened in its chest.
    (t, p) => {
      start("red", ROOM, 3);
      roll(ROOM - 0.4, -1.4, 0, 0);
      box.arm.visible = true;
      box.hatch.position.y = 1.75 + ease(p * 2.2) * 0.02;
      box.hatch.position.y = mix(1.75, 0.62, ease((p - 0.1) * 2));
      box.arm.position.z = mix(-0.35, 0.75, ease((p - 0.55) * 2.6));
      w.look([ROOM + 0.4, 2, mix(5.6, 3.7, ease(p))], [ROOM - 0.4, 2, -0.6], 50, p < 0.55 ? 0.03 : 0, t);
    },
    // And it gave me a sandwich. Humans need lunch, it said.
    (t, p) => {
      start("day", ROOM, 3);
      box.hatch.position.y = 0.62;
      box.arm.visible = true;
      if (p < 0.45) {
        roll(ROOM - 0.4, -2, 0, 0);
        const out = ease(p * 4);
        box.arm.position.z = mix(0.1, 1.2, out);
        put(lunch, ROOM - 0.4, 1.96, -2 + box.arm.position.z + 1.5).scale.setScalar(0.85);
        w.look([ROOM, 3, 4.8], [ROOM - 0.4, 2.1, -1], 48);
      } else {
        roll(ROOM + 1.15, -1.6, -0.85, 0);
        box.arm.position.z = 1.0;
        box.eye.scale.setScalar(0.85);
        boy.at(ROOM - 1.75, -0.4, 1.05).mood(Math.sin(t * 5) > 0.75 ? "laugh" : "happy").reach(1.35);
        put(lunch, ROOM - 0.75, 1.98, 0.05).scale.setScalar(0.7);
        w.look([ROOM - 0.2, 2.7, 8 - t * 0.15], [ROOM - 0.2, 2, -0.6], 48);
      }
    },
    // Everybody clapped. Clank, clank, clank.
    (t, p) => {
      start("day", ROOM, 3);
      const clap = [0.3, 0.52, 0.75].some((at) => p > at - 0.02 && p < at + 0.09) ? 1 : 0;
      [milo, reed, cap, girl].forEach((one, i) => {
        one.at(ROOM + [-1.55, 0.8, -2.3, 2][i], [0, -0.6, -3, -3.2][i], [0.15, -0.15, 0.1, -0.1][i]).mood("happy");
        one.arms.forEach((arm, k) => arm.rotation.set(-1.45, 0, (k ? -1 : 1) * mix(-0.35, 0.5, clap)));
        one.position.y = clap * 0.06;
      });
      put(desks[0], ROOM - 0.35, -0.2, 2);
      dot.at(ROOM - 0.35, 2, t * 9, 1.16 + Math.abs(Math.sin(t * 9)) * 0.25);
      dot.scale.setScalar(0.62);
      w.look([ROOM - 0.3, 2.7, 9.2 - t * 0.4], [ROOM - 0.4, 1.95, 0], 48, clap * 0.04, t);
    },
    // Then I found a note under the bread. You're not the only one.
    (t, p) => {
      start("dusk", ROOM, 3);
      if (p < 0.62) {
        put(lunch, ROOM, 1.5, 0);
        put(desks[0], ROOM, 0.05, 0);
        const lift = ease((p - 0.08) * 4), show = ease((p - 0.25) * 4);
        slice.position.set(-lift * 0.15, 0.42 + lift * 0.62, -lift * 0.75);
        slice.rotation.x = -lift * 0.9;
        put(note, ROOM, mix(1.85, 2.25, show), mix(0, 0.45, show)).rotation.x = mix(-1.5, -0.35, show);
        note.scale.setScalar(mix(0.9, 1.25, show));
        w.look([ROOM, 3.1, mix(3.3, 2.6, p)], [ROOM, 2, 0.1], 46);
      } else {
        const q = (p - 0.62) / 0.38;
        boy.at(ROOM - 0.4, -0.6).mood(q < 0.4 ? "calm" : "scared").reach(1.3);
        boy.head.rotation.x = mix(0.45, -0.05, ease((q - 0.2) * 3));
        put(note, ROOM - 0.4, 1.5, 0.25).rotation.x = -0.9;
        note.scale.setScalar(0.8);
        blue[1].visible = blue[0].visible = false;
        w.look([ROOM - 0.3, 2.5, mix(4.6, 3.4, q)], [ROOM - 0.4, 2, -0.6], 46);
      }
    },
  ];
}
