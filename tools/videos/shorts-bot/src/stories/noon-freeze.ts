// "Every grown-up freezes at noon": one function per scene in the script, in the same order.
import * as THREE from "three";
import { Actor, KITCHEN, World, add, ball, block, glow, house, paint, person, picture, speckles, tree, type Shot } from "../world";

const mix = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

/** SQUARE has the clock tower. STAIRS is inside it, and LOFT is the room behind the clock. */
const SQUARE = 400, STAIRS = 600, LOFT = 800;

const brass = (color = "#b8863a") => paint(color, { metalness: 0.45, roughness: 0.35 });

function clockFace(r: number) {
  const group = new THREE.Group(), dark = paint("#1b1420");
  add(group, new THREE.CylinderGeometry(r, r, 0.3, 40), brass("#e0a83a"), [0, 0, 0], [Math.PI / 2, 0, 0]);
  add(group, new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.1, 40), paint("#fffaf0"), [0, 0, 0.14], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) add(group, block(r * 0.07, r * (i % 3 ? 0.11 : 0.2), 0.06, 0.02), dark, [Math.sin(i * Math.PI / 6) * r * 0.72, Math.cos(i * Math.PI / 6) * r * 0.72, 0.21], [0, 0, -i * Math.PI / 6]);
  const hands = [0.42, 0.66].map((long, i) => {
    const hand = new THREE.Group();
    hand.position.z = 0.26 + i * 0.06;
    add(hand, block(r * (0.1 - i * 0.03), r * long, 0.05, 0.02), paint(i ? "#d7443e" : "#1b1420"), [0, r * long / 2, 0]);
    add(hand, new THREE.ConeGeometry(r * 0.09, r * 0.2, 4), paint(i ? "#d7443e" : "#1b1420"), [0, r * long, 0]).scale.z = 0.3;
    group.add(hand);
    return hand;
  });
  add(group, ball(r * 0.07), brass("#e0a83a"), [0, 0, 0.32]);
  return Object.assign(group, { hands });
}

function cog(r: number, teeth: number, color: string, deep = 0.5) {
  const group = new THREE.Group(), metal = brass(color);
  add(group, new THREE.TorusGeometry(r * 0.82, r * 0.14, 10, 40), metal, [0, 0, 0]).scale.z = deep * 2.4 / r;
  for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2; add(group, block(r * 0.2, r * 0.24, deep, 0.04), metal, [Math.sin(a) * r, Math.cos(a) * r, 0], [0, 0, -a]); }
  for (let i = 0; i < 3; i++) add(group, block(r * 0.16, r * 1.6, deep * 0.7, 0.04), metal, [0, 0, 0], [0, 0, i * Math.PI / 3]);
  add(group, new THREE.CylinderGeometry(r * 0.2, r * 0.2, deep * 1.5, 20), brass("#e0a83a"), [0, 0, 0], [Math.PI / 2, 0, 0]);
  return group;
}

/** Tall, thin and faceless. Its arms are clock hands that swing in the plane of its chest. */
function winder() {
  const actor = new Actor(), metal = brass("#8a6230"), dark = brass("#4a3420"), shine = brass("#d8a040");
  add(actor, new THREE.CylinderGeometry(0.42, 0.3, 2.5, 10), metal, [0, 4.4, 0]);
  for (const y of [3.3, 4.1, 4.9]) add(actor, new THREE.TorusGeometry(0.4, 0.07, 8, 20), shine, [0, y, 0], [Math.PI / 2, 0, 0]);
  const chest = cog(0.42, 9, "#d8a040", 0.12);
  chest.position.set(0, 4.55, 0.42);
  actor.add(chest);
  add(actor, block(1.7, 0.3, 0.45, 0.1), dark, [0, 5.55, 0]);
  add(actor, new THREE.CylinderGeometry(0.1, 0.1, 0.9, 8), shine, [0, 5.95, 0]);
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.28, 3.2, 0);
    add(leg, new THREE.CylinderGeometry(0.11, 0.09, 1.6, 8), metal, [0, -0.8, 0]);
    add(leg, ball(0.17), shine, [0, -1.6, 0]);
    add(leg, new THREE.CylinderGeometry(0.09, 0.08, 1.5, 8), metal, [0, -2.35, 0]);
    add(leg, block(0.34, 0.18, 0.75, 0.06), dark, [0, -3.1, 0.16]);
    actor.add(leg); actor.legs.push(leg);
    const arm = new THREE.Group();
    arm.position.set(side * 0.9, 5.5, 0.1);
    add(arm, ball(0.2), shine, [0, 0, 0]);
    add(arm, block(0.17, 2.7, 0.1, 0.03), dark, [0, -1.35, 0]);
    add(arm, new THREE.TorusGeometry(0.24, 0.06, 8, 18), dark, [0, -1.9, 0]);
    add(arm, new THREE.ConeGeometry(0.3, 0.8, 4), dark, [0, -3, 0], [Math.PI, 0, 0]).scale.z = 0.3;
    actor.add(arm); actor.arms.push(arm);
  }
  actor.head.position.set(0, 6.4, 0);
  actor.add(actor.head);
  add(actor.head, new THREE.CylinderGeometry(0.85, 0.85, 0.36, 36), dark, [0, 0.62, 0], [Math.PI / 2, 0, 0]);
  add(actor.head, new THREE.TorusGeometry(0.83, 0.1, 10, 36), shine, [0, 0.62, 0.16]);
  add(actor.head, new THREE.CylinderGeometry(0.76, 0.76, 0.1, 36), paint("#f7efd8", { emissive: "#8a7f62", emissiveIntensity: 0.3 }), [0, 0.62, 0.16], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) add(actor.head, block(0.04, 0.11, 0.02, 0.01), dark, [Math.sin(i * Math.PI / 6) * 0.63, 0.62 + Math.cos(i * Math.PI / 6) * 0.63, 0.22], [0, 0, -i * Math.PI / 6]);
  add(actor.head, ball(0.16), shine, [0, 1.6, 0]);
  return Object.assign(actor, { chest });
}

function key() {
  const group = new THREE.Group(), gold = paint("#ffc52e", { emissive: "#c98a00", emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.2 });
  add(group, new THREE.TorusGeometry(0.3, 0.09, 10, 24), gold, [0, 0.95, 0]);
  add(group, block(0.15, 1.3, 0.15, 0.04), gold, [0, 0.05, 0]);
  for (const y of [-0.5, -0.24]) add(group, block(0.32, 0.13, 0.12, 0.03), gold, [0.2, y, 0]);
  return group;
}

function keyhole(size: number) {
  const group = new THREE.Group();
  add(group, new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24), paint("#ffc52e", { emissive: "#c98a00", emissiveIntensity: 0.6, roughness: 0.3 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
  add(group, new THREE.CylinderGeometry(0.1, 0.1, 0.08, 16), glow("#1a0d08"), [0, 0.06, 0], [Math.PI / 2, 0, 0]);
  add(group, block(0.1, 0.24, 0.08, 0.02), glow("#1a0d08"), [0, -0.07, 0]);
  const halo = add(group, new THREE.RingGeometry(0.31, 0.46, 28), new THREE.MeshBasicMaterial({ color: "#ffe27a", transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }), [0, 0, 0]);
  halo.castShadow = false;
  group.scale.setScalar(size);
  group.rotation.y = Math.PI;
  return Object.assign(group, { halo });
}

export default function noonFreeze(w: World): Shot[] {
  const boy = person({ skin: "#e8b88a", shirt: "#ff8a1f", pants: "#3a5a8c", hair: "#6b4128", style: "messy", outfit: "tee", size: 0.9 });
  const rosie = person({ skin: "#f7d3b0", shirt: "#2fa86a", pants: "#2fa86a", hair: "#d9481c", style: "messy", outfit: "tee", dress: true, size: 0.97 });
  for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1; add(rosie.head, ball(0.2), paint("#d9481c", { roughness: 0.5 }), [side * (0.5 + (i % 3) * 0.05), 0.75 - Math.floor(i / 2) * 0.2, -0.1 - (i % 3) * 0.1]); }
  const mom = person({ skin: "#e8b88a", shirt: "#4a90d9", pants: "#4a4a6a", hair: "#6b4128", style: "bun", outfit: "stripes", trim: "#e6f1ff", size: 1.05 });
  add(mom, block(0.86, 1.35, 0.06, 0.03), paint("#ffd23f"), [0, 1.2, 0.3]);
  add(mom, block(1.1, 0.14, 0.6, 0.03), paint("#f0b820"), [0, 1.2, 0]);
  const mayor = person({ skin: "#f0b890", shirt: "#7a2f8a", pants: "#2c2c3a", hair: "#e8e4dc", style: "short", outfit: "tee", size: 1.1 });
  add(mayor, ball(0.82), paint("#7a2f8a", { roughness: 0.5 }), [0, 1.32, 0.05]).scale.set(1, 0.95, 0.85);
  for (let i = 0; i < 9; i++) { const a = -1 + i * 0.25; add(mayor, new THREE.TorusGeometry(0.09, 0.03, 6, 14), paint("#ffc52e", { metalness: 0.4 }), [Math.sin(a) * 0.5, 1.78 - Math.cos(a) * 0.42, 0.56 + Math.cos(a) * 0.17], [0, a, 0]); }
  add(mayor, ball(0.13), paint("#ffc52e", { metalness: 0.4 }), [0, 1.28, 0.78]).scale.z = 0.4;
  add(mayor.head, block(0.5, 0.14, 0.12, 0.05), paint("#e8e4dc"), [0, 0.27, 0.46]);
  const hat = new THREE.Group(), silk = paint("#23202e", { roughness: 0.35 });
  add(hat, new THREE.CylinderGeometry(0.72, 0.72, 0.09, 28), silk, [0, 0, 0]);
  add(hat, new THREE.CylinderGeometry(0.5, 0.46, 0.85, 26), silk, [0, 0.45, 0]);
  add(hat, new THREE.CylinderGeometry(0.475, 0.475, 0.16, 26), paint("#d7443e"), [0, 0.13, 0]);
  hat.position.set(0, 0.9, 0);
  mayor.head.add(hat);
  const plate = keyhole(1.05);
  plate.position.set(0, 1.62, -0.66);
  mayor.add(plate);
  const seller = person({ skin: "#8d5a3b", shirt: "#e8553e", pants: "#f4f1ea", hair: "#17120f", style: "short", outfit: "overalls", size: 1.05, beard: true });
  const lady = person({ skin: "#c98f5c", shirt: "#ff8fb5", pants: "#8a3d6a", hair: "#2a1712", style: "long", outfit: "tee", dress: true });
  const man = person({ skin: "#f0c090", shirt: "#4a6a8c", pants: "#33415c", hair: "#caa050", style: "short", outfit: "suit", trim: "#ffffff", glasses: true, size: 1.08 });
  const elder = person({ skin: "#d9a066", shirt: "#6f9c4a", pants: "#5a4636", hair: "#d8d8e0", style: "bald", outfit: "plaid", trim: "#e8f0c8", beard: true });
  const thing = winder();
  w.cast<Actor>(boy, rosie, mom, mayor, seller, lady, man, elder, thing);
  for (const one of [boy, rosie, mom, mayor, seller, lady, man, elder, thing]) one.rotation.order = "YXZ"; // Leaning forward is always "x".
  const grown = [mayor, seller, lady, man, elder];
  const secret = keyhole(0.62);
  secret.position.set(0, 1.62, -0.31);
  rosie.add(secret);
  // Eyes that can look around while everything else stays still.
  const glances = [boy, rosie].map((one) => {
    const pair = new THREE.Group(), pupils = new THREE.Group();
    for (const x of [-0.145, 0.145]) {
      add(pair, new THREE.CircleGeometry(0.125, 24), new THREE.MeshBasicMaterial({ color: "#ffffff" }), [x, 0.48, 0.436]).castShadow = false;
      add(pair, new THREE.RingGeometry(0.115, 0.135, 24), new THREE.MeshBasicMaterial({ color: "#1b1420" }), [x, 0.48, 0.438]).castShadow = false;
      add(pupils, new THREE.CircleGeometry(0.052, 20), new THREE.MeshBasicMaterial({ color: "#1b1420" }), [x, 0.48, 0.441]).castShadow = false;
    }
    pair.add(pupils);
    one.head.add(pair);
    return Object.assign(pair, { pupils });
  });

  // The square.
  const flat = (mesh: THREE.Mesh) => { mesh.castShadow = false; return mesh; };
  const square = new THREE.Group();
  square.position.x = SQUARE;
  w.scene.add(square);
  flat(add(square, new THREE.PlaneGeometry(170, 170), new THREE.MeshStandardMaterial({ map: speckles("#6cc04a", ["#62b542", "#78cc55", "#59a83c"], [40, 40]), roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  flat(add(square, new THREE.CylinderGeometry(19, 19, 0.1, 48), new THREE.MeshStandardMaterial({ map: speckles("#a08a72", ["#d3bfa2", "#c7b294", "#dfccb0", "#bca585"], [9, 9], true), roughness: 0.95 }), [0, 0.02, -4]));
  const tones = [["#f2b84b", "#8a3b2e"], ["#5fb3c9", "#3c5a80"], ["#e8806a", "#5c4436"], ["#9cc76b", "#8a3b2e"], ["#b48ad0", "#3c5a80"], ["#f0d9a8", "#8a3b2e"]];
  for (const [i, [x, z, turn]] of [[-7.6, -17, 0.25], [7.6, -17, -0.25], [-13.5, -12, 0.8], [13.5, -12, -0.8], [-16, -4, 1.4], [16, -4, -1.4]].entries()) {
    const one = house(tones[i][0], tones[i][1]);
    one.position.set(x, 0, z); one.rotation.y = turn;
    square.add(one);
  }
  for (const [x, z, s] of [[-11, -20, 1.8], [11, -20, 1.9], [-3.6, -22, 2], [4, -22, 1.8], [-19, -10, 1.8], [19, -10, 1.9]]) { const one = tree(s); one.position.set(x, 0, z); square.add(one); }
  const wall = new THREE.MeshStandardMaterial({ map: speckles("#b06a48", ["#d98a62", "#cc7d56", "#e39a72"], [3, 9], true), roughness: 0.95 });
  add(square, new THREE.BoxGeometry(4.4, 13, 4.4), wall, [0, 6.5, -17]);
  add(square, block(5.2, 0.5, 5.2, 0.08), paint("#fff4e0"), [0, 8.4, -17]);
  add(square, block(5.2, 0.5, 5.2, 0.08), paint("#fff4e0"), [0, 13.2, -17]);
  add(square, new THREE.ConeGeometry(4, 4.4, 4), paint("#2f8f8a"), [0, 15.6, -17], [0, Math.PI / 4, 0]);
  add(square, ball(0.35), brass("#ffc52e"), [0, 18, -17]);
  add(square, block(1.9, 3, 0.3, 0.1), paint("#5a3524"), [0, 1.5, -14.75]);
  add(square, block(2.3, 0.3, 0.6, 0.06), paint("#fff4e0"), [0, 3.15, -14.7]);
  const big = clockFace(1.9);
  big.position.set(0, 10.9, -14.7);
  square.add(big);
  const fountain = new THREE.Group(), stone = paint("#dfe3ec"), water = paint("#5cc8ff", { emissive: "#1c7fd0", emissiveIntensity: 0.35, roughness: 0.15 });
  add(fountain, new THREE.CylinderGeometry(2, 2.1, 0.7, 30), stone, [0, 0.35, 0]);
  add(fountain, new THREE.CylinderGeometry(1.75, 1.75, 0.1, 30), water, [0, 0.68, 0]);
  add(fountain, new THREE.CylinderGeometry(0.22, 0.32, 1.6, 14), stone, [0, 1.3, 0]);
  add(fountain, new THREE.CylinderGeometry(0.85, 0.35, 0.35, 24), stone, [0, 2.1, 0]);
  const drops = Array.from({ length: 22 }, () => flat(add(fountain, ball(0.13), water, [0, 0, 0])));
  const stall = new THREE.Group();
  add(stall, block(3.4, 1.1, 1.3, 0.06), paint("#a5672f"), [0, 0.55, 0]);
  for (const x of [-1.55, 1.55]) add(stall, block(0.14, 3.3, 0.14, 0.03), paint("#fff4e0"), [x, 1.65, -0.5]);
  for (let i = 0; i < 6; i++) add(stall, block(0.62, 0.12, 2.1, 0.03), paint(i % 2 ? "#ffffff" : "#e8553e"), [-1.55 + i * 0.62, 3.3, 0.2], [0.28, 0, 0]);
  for (let i = 0; i < 15; i++) add(stall, ball(0.21), paint(["#e8553e", "#ffd23f", "#6cc04a"][Math.floor((i % 5) / 1.7)]), [-1.35 + (i % 5) * 0.66, 1.25 + Math.floor(i / 5) * 0.13, 0.4 - Math.floor(i / 5) * 0.32]);

  // Inside the tower: one long flight of steps.
  const flight = new THREE.Group();
  flight.position.x = STAIRS;
  w.scene.add(flight);
  const inside = new THREE.MeshStandardMaterial({ map: speckles("#8a5038", ["#b87050", "#a9634a", "#c47c5a"], [12, 9], true), roughness: 1 });
  flat(add(flight, new THREE.BoxGeometry(60, 50, 0.4), inside, [10, 14, -3]));
  for (let i = -8; i < 34; i++) add(flight, block(1.02, 0.5, 4, 0.04), paint(i % 2 ? "#c8925a" : "#b9834c"), [i, i * 0.6 - 0.25, -1]);
  for (let i = -8; i < 34; i += 2) add(flight, block(0.14, 1.3, 0.14, 0.03), paint("#6b4128"), [i, i * 0.6 + 0.6, 0.9]);
  for (let i = 0; i < 6; i++) {
    const lamp = add(flight, new THREE.CylinderGeometry(0.55, 0.55, 0.1, 20), glow("#ffe08a"), [-4 + i * 6, i * 3.6 + 3, -2.75], [Math.PI / 2, 0, 0]);
    lamp.castShadow = false;
    const small = cog(0.9, 10, "#c08a3a", 0.2);
    small.position.set(-1 + i * 6, i * 3.6 + 5.4, -2.6);
    flight.add(small);
  }

  // The room behind the clock.
  const loft = new THREE.Group();
  loft.position.x = LOFT;
  w.scene.add(loft);
  const planks = picture(256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#b9834c" : "#a8733f"; c.fillRect(0, i * 32, 256, 32); c.fillStyle = "#7a5028"; c.fillRect(0, i * 32, 256, 3); } }, [3, 3]);
  flat(add(loft, new THREE.BoxGeometry(18, 0.2, 18), new THREE.MeshStandardMaterial({ map: planks }), [0, -0.1, 2]));
  flat(add(loft, new THREE.BoxGeometry(18, 14, 0.4), new THREE.MeshStandardMaterial({ map: planks, color: "#ffe2c0" }), [0, 7, -5]));
  for (const x of [-8, 8]) flat(add(loft, new THREE.BoxGeometry(0.4, 14, 18), new THREE.MeshStandardMaterial({ map: planks, color: "#f0cfa8" }), [x, 7, 2]));
  const wheel = cog(2.7, 16, "#c08a3a", 0.6);
  wheel.position.set(0, 3.3, -4.1);
  loft.add(wheel);
  for (const [x, y, r] of [[-3.4, 6.6, 1.3], [-3.6, 1.6, 1.2]]) { const one = cog(r, 11, "#a06c2c", 0.4); one.position.set(x, y, -4.3); loft.add(one); }
  const outlook = picture(512, (c) => {
    c.fillStyle = "#8fd8ff"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#d9c3a4"; c.beginPath(); c.ellipse(256, 420, 300, 150, 0, 0, 7); c.fill();
    for (let i = 0; i < 6; i++) { const x = i * 92 - 10; c.fillStyle = tones[i][0]; c.fillRect(x, 170, 72, 110); c.fillStyle = tones[i][1]; c.beginPath(); c.moveTo(x - 10, 172); c.lineTo(x + 36, 110); c.lineTo(x + 82, 172); c.fill(); }
    c.fillStyle = "#eef2f8"; c.beginPath(); c.ellipse(260, 372, 60, 24, 0, 0, 7); c.fill(); c.fillStyle = "#5cc8ff"; c.beginPath(); c.ellipse(260, 368, 48, 17, 0, 0, 7); c.fill();
    for (const [x, y, tone] of [[130, 380, "#7a2f8a"], [190, 440, "#e8553e"], [330, 430, "#ff8fb5"], [390, 370, "#4a6a8c"], [270, 460, "#6f9c4a"]] as const) { c.fillStyle = tone; c.fillRect(x - 13, y - 26, 26, 34); c.fillStyle = "#e8b88a"; c.beginPath(); c.arc(x, y - 38, 13, 0, 7); c.fill(); c.fillStyle = "#2c2c3a"; c.fillRect(x - 11, y + 8, 9, 18); c.fillRect(x + 2, y + 8, 9, 18); }
  });
  const window = new THREE.Group();
  window.position.set(4.3, 4.1, -4.7);
  flat(add(window, new THREE.CircleGeometry(2.2, 40), new THREE.MeshBasicMaterial({ map: outlook }), [0, 0, 0]));
  add(window, new THREE.TorusGeometry(2.25, 0.2, 10, 40), brass("#e0a83a"), [0, 0, 0.05]);
  for (let i = 0; i < 12; i++) add(window, block(0.12, 0.34, 0.06, 0.02), paint("#2a1a10"), [Math.sin(i * Math.PI / 6) * 1.95, Math.cos(i * Math.PI / 6) * 1.95, 0.06], [0, 0, -i * Math.PI / 6]);
  for (const [long, wide] of [[1.5, 0.12], [1, 0.18]]) add(window, block(wide, long, 0.06, 0.02), paint("#2a1a10"), [0, long / 2, 0.1]);
  loft.add(window);

  // Small things.
  const fish = new THREE.Group(), scale = paint("#3aa0e8", { roughness: 0.25 }), tail = new THREE.Group(), nose = new THREE.Group();
  for (const [group, dir] of [[tail, -1], [nose, 1]] as const) {
    add(group, ball(0.36), scale, [dir * 0.24, 0, 0]).scale.set(1.35, 0.72, 0.6);
    fish.add(group);
  }
  add(tail, ball(0.22), scale, [-0.68, 0, 0]).scale.set(1.3, 0.65, 0.6);
  add(tail, new THREE.ConeGeometry(0.34, 0.45, 4), paint("#1f78c0"), [-1.02, 0, 0], [0, 0, -Math.PI / 2]).scale.z = 0.35;
  add(fish, new THREE.ConeGeometry(0.22, 0.36, 4), paint("#1f78c0"), [0, 0.32, 0]).scale.z = 0.3;
  for (const z of [-0.18, 0.18]) { add(nose, ball(0.1), paint("#ffffff"), [0.46, 0.08, z]); add(nose, ball(0.055), paint("#1b1420"), [0.49, 0.09, z * 1.45]); }
  add(nose, ball(0.09), paint("#ff9d8a"), [0.7, -0.05, 0]);
  const gold = key(), huge = key();
  gold.rotation.order = "ZYX"; // Spin on its own length first, then lie down.
  const palm = new THREE.Group(), fingers = [0, 1, 2, 3].map((i) => {
    const finger = new THREE.Group();
    finger.position.set(-0.6 + i * 0.4, 0, 0.6);
    add(finger, block(0.3, 0.24, 0.75, 0.08), brass("#8a6230"), [0, 0, 0.36]);
    add(finger, ball(0.17), brass("#d8a040"), [0, 0, 0.76]);
    add(finger, block(0.26, 0.2, 0.5, 0.07), brass("#8a6230"), [0, 0.02, 1.05]);
    palm.add(finger);
    return finger;
  });
  add(palm, block(1.7, 0.34, 1.25, 0.14), brass("#6a4a24"), [0, 0, 0]);
  add(palm, block(0.34, 0.26, 0.85, 0.08), brass("#8a6230"), [-1, 0.05, 0.2], [0, 0.6, 0]);
  add(palm, block(0.4, 0.3, 5, 0.06), brass("#4a3420"), [0, 0, -3]);
  const shine = flat(new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: "#ffe88a", transparent: true, opacity: 0.16, depthWrite: false })));
  const rays = new THREE.Group();
  for (let i = 0; i < 10; i++) flat(add(rays, new THREE.ConeGeometry(0.16, 2, 3), new THREE.MeshBasicMaterial({ color: "#fff0a8", transparent: true, opacity: 0.5, depthWrite: false }), [Math.sin(i * Math.PI / 5) * 1.7, Math.cos(i * Math.PI / 5) * 1.7, 0], [0, 0, -i * Math.PI / 5]));
  const ring = flat(new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 64).rotateX(Math.PI / 2), glow("#ffe27a")));
  const wash = flat(new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffd84a", transparent: true, opacity: 0.35, depthWrite: false })));
  const apples = [0, 1, 2].map(() => new THREE.Mesh(ball(0.2), paint("#e8553e", { roughness: 0.4 })));
  const spray = Array.from({ length: 12 }, () => new THREE.Mesh(ball(0.07), water));
  const zzz = [0, 1, 2].map(() => {
    const one = new THREE.Group(), ink = glow("#ffffff");
    add(one, block(0.5, 0.1, 0.06, 0.02), ink, [0, 0.22, 0]); add(one, block(0.5, 0.1, 0.06, 0.02), ink, [0, -0.22, 0]); add(one, block(0.1, 0.58, 0.06, 0.02), ink, [0, 0, 0], [0, 0, -0.75]);
    return one;
  });
  const daylight = picture(128, (c) => { c.fillStyle = "#ffe9b0"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#d9b070"; c.beginPath(); c.ellipse(40, 140, 100, 50, 0, 0, 7); c.fill(); });
  const pane = flat(new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.4), new THREE.MeshBasicMaterial({ map: daylight })));
  const pots = new THREE.Group();
  add(pots, new THREE.CylinderGeometry(0.55, 0.5, 0.7, 24), paint("#d7443e", { roughness: 0.3 }), [0, 0.35, 0]);
  add(pots, new THREE.TorusGeometry(0.55, 0.05, 8, 24), paint("#fff4e0"), [0, 0.7, 0], [Math.PI / 2, 0, 0]);
  w.cast<THREE.Object3D>(fountain, stall, fish, gold, huge, palm, shine, rays, ring, wash, ...apples, ...spray, ...zzz, pane, pots);

  const sunlight = w.scene.children.find((one): one is THREE.DirectionalLight => one instanceof THREE.DirectionalLight)!;
  const heaven = w.scene.children.find((one): one is THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> => one instanceof THREE.Mesh && one.material instanceof THREE.ShaderMaterial)!;
  const put = (one: THREE.Object3D, x: number, y: number, z: number, turn = 0) => {
    one.visible = true;
    one.position.set(x, y, z);
    one.rotation.set(0, turn, 0);
    one.scale.setScalar(1);
    return one;
  };
  /** Set the clock on the tower. 12 is noon. */
  const time = (hour: number, rattle = 0) => { big.hands[0].rotation.z = -hour * Math.PI / 6 + rattle; big.hands[1].rotation.z = -hour * Math.PI * 2 - rattle * 1.6; };
  /** Clear the stage, and put every part that can change back where it started. "stuck" is the noon that will not end. */
  const start = (mood: "day" | "stuck" | "room", x = SQUARE, props = true) => {
    w.reset(mood === "stuck" ? "day" : mood, x, x === SQUARE ? -3 : 0);
    if (mood === "stuck") {
      heaven.material.uniforms.top.value.set("#33407e");
      heaven.material.uniforms.low.value.set("#ffb978");
      sunlight.color.set("#ffd9a0"); sunlight.intensity = 2.5;
    }
    time(12);
    plate.halo.scale.setScalar(1);
    plate.visible = true;
    secret.visible = false;
    glances.forEach((pair) => { pair.visible = false; pair.pupils.position.x = 0; });
    if (x === SQUARE && props) { put(fountain, SQUARE - 3.2, 0, -7.5); put(stall, SQUARE + 4.2, 0, -6.5, -0.3); pour(1.3); }
    if (x === KITCHEN) put(pane, KITCHEN, 4.7, -4.14);
    fingers.forEach((finger) => (finger.rotation.x = 0));
    tail.rotation.z = nose.rotation.z = 0;
    wheel.rotation.z = 0;
    thing.chest.rotation.z = 0;
    ring.scale.setScalar(1);
  };
  const pour = (t: number, jolt = 0) => drops.forEach((drop, i) => {
    const q = (t * 0.8 + i / 22) % 1, a = i * 2.4;
    drop.position.set(Math.cos(a) * q * 1.35, 2.35 + q * 1.5 - q * q * 3.1 + jolt * 0.6, Math.sin(a) * q * 1.35);
  });
  const flop = (x: number, y: number, z: number, turn: number, droop: number) => { put(fish, x, y, z, turn); tail.rotation.z = droop; nose.rotation.z = -droop; };
  const talk = (actor: Actor, t: number) => { actor.head.rotation.x += Math.sin(t * 19) * 0.045; };
  /** The grown-ups around the square. `t` is their own time: hold it still and they freeze. */
  const crowd = (t: number, shift = 0) => {
    lady.at(SQUARE - 2.35 + shift, -1.6, 0.9).mood("happy").run(t, 7, 0.55).position.x += t * 0.25;
    man.at(SQUARE + 2.3 - shift, -2.3, -0.8).mood("calm").run(t + 0.4, 7, 0.6);
    elder.at(SQUARE + 0.9, -5, 0.2).mood("happy").run(t + 0.2, 6, 0.4);
    seller.at(SQUARE + 4, -7.6, -0.3).mood("laugh").reach(1.8, 2.2);
    apples.forEach((one, i) => put(one, SQUARE + 3.4 + i * 0.45, 2.7 + Math.abs(Math.sin(t * 5 + i * 1.1)) * 1.2, -6.9));
  };
  const swing = (left: number, right: number) => { thing.arms[0].rotation.z = left; thing.arms[1].rotation.z = right; };

  return [
    // Every day at noon, the grown-ups freeze.
    (t, p) => {
      start("day");
      const noon = p > 0.42, own = noon ? 1.05 : t;
      time(p < 0.3 ? 11.985 : 12);
      if (p < 0.32) { w.look([SQUARE + 0.5, 10.4, mix(-5.4, -7.4, p * 3)], [SQUARE, 10.7, -15], 46); return; }
      crowd(own);
      pour(t);
      mayor.at(SQUARE - 0.7, -0.6, 0.25).mood("calm").run(own, 7, 0.55);
      boy.at(SQUARE - 1.6, 1.7, 0.3).mood("laugh");
      rosie.at(SQUARE + 1.35, 1.5, -0.3).mood("laugh");
      if (noon) { boy.reach(2.7); rosie.reach(2.7); boy.position.y = Math.abs(Math.sin(t * 9)) * 0.4; rosie.position.y = Math.abs(Math.sin(t * 9 + 1)) * 0.4; }
      w.look([SQUARE + 0.4, 2.9, 10.6 - t * 0.3], [SQUARE, 2.6, -2], 50);
    },
    // For one minute. Nobody knows why.
    (t, p) => {
      start("day");
      pour(t);
      man.at(SQUARE + 0.35, 0, 0.1).mood("calm").run(0.4, 7, 0.75);
      elder.at(SQUARE - 3, -4, 0.4).run(0.3, 6, 0.4); lady.at(SQUARE + 2.6, -4.2, -0.4).run(0.3, 6, 0.5);
      const a = mix(-2.2, 0.75, p * 1.7);
      if (p < 0.55) boy.at(SQUARE + 0.35 - Math.cos(a) * 1.55, Math.sin(a) * 1.55 + 0.2, a < -0.6 ? 1.2 : 0.6).mood("calm").run(t, 10, 0.5);
      else {
        boy.at(SQUARE - 0.85, 1.25, 1.9).mood("happy").reach(0, 2.1);
        boy.arms[1].rotation.z = Math.sin(t * 13) * 0.5;
      }
      w.look([SQUARE + 0.3, 2.5, 7.4 - t * 0.35], [SQUARE - 0.05, 2, 0], 48);
    },
    // But us kids don't freeze. So that minute is ours.
    (t, p) => {
      start("day");
      crowd(1.05); pour(t);
      mayor.at(SQUARE + 2.9, -6.5, -0.4).run(1.05, 7, 0.5);
      lady.position.x -= 1.2; man.position.x += 1.2; elder.visible = false;
      const z = mix(-6, 1.9, p);
      boy.at(SQUARE - 0.95 + Math.sin(t * 2.6) * 0.5, z, Math.cos(t * 2.6) * 0.4, Math.max(0, Math.sin(t * 5)) * 0.9).mood("laugh").run(t, 15);
      rosie.at(SQUARE + 1.1 - Math.sin(t * 2.6) * 0.45, z - 0.6, -Math.cos(t * 2.6) * 0.4, Math.max(0, Math.sin(t * 5 + 2)) * 0.9).mood("laugh").run(t + 0.2, 15);
      if (p > 0.6) { boy.reach(2.7); rosie.reach(2.7); }
      w.look([SQUARE + 0.3, 1.7, z + mix(8.4, 6.8, p)], [SQUARE, 1.9, z - 0.5], 50);
    },
    // I always put a fish on the mayor.
    (t, p) => {
      start("day");
      pour(t);
      mayor.at(SQUARE + 0.35, 0, -0.15).mood("calm").run(0.4, 7, 0.45);
      const hop = p < 0.55 ? Math.max(0, Math.sin((p - 0.12) / 0.43 * Math.PI)) : 0, on = p > 0.42;
      boy.at(SQUARE - 1.35, 0.7, 0.85, hop * 1.9).mood(on ? "laugh" : "happy").reach(p < 0.6 ? 2.8 : 0.3, p < 0.6 ? 2.8 : 1.4);
      const wob = Math.max(0, 1 - (p - 0.42) * 2.4);
      if (on) flop(SQUARE + 0.3, 4.32 + Math.max(0, 0.5 - (p - 0.42) * 6), 0, 0.2, 0.55 + Math.sin(t * 24) * 0.3 * wob);
      else flop(SQUARE - 0.9 + hop * 0.6, 2.9 + hop * 2.05, 1.2, 0.2, 0.4 + Math.sin(t * 20) * 0.2);
      w.look([SQUARE + 0.2, 2.6, 9 - t * 0.5], [SQUARE - 0.15, 2.55, 0], 48);
    },
    // "Why do I smell like fish?"
    (t, p) => {
      start("day");
      crowd(t); pour(t);
      const turn = p < 0.35 ? 0 : (p - 0.35) * 9.6;
      mayor.at(SQUARE + 0.1, 0.4, turn).mood(p < 0.3 ? "calm" : "sad").run(p < 0.35 ? 0 : t, 11, 0.4).reach(1.1, 0.4);
      if (p < 0.35) mayor.head.rotation.x = -0.12 + Math.sin(t * 24) * 0.07;
      flop(SQUARE + 0.1, 4.34 + mayor.position.y, 0.4, turn + 0.2, 0.6 + Math.sin(t * 12) * 0.12);
      if (p > 0.55) { boy.at(SQUARE - 1.8, -1.1, 0.4).mood("laugh").reach(1.9); }
      w.look([SQUARE + 0.2, 2.7, 6.9 - t * 0.35], [SQUARE + 0.05, 2.7, 0], 50);
    },
    // But last Friday, the minute didn't end.
    (t, p) => {
      start("stuck");
      if (p < 0.5) {
        time(12, Math.sin(t * 46) * 0.05);
        w.look([SQUARE + 0.4, 10.2, mix(-7, -9.2, p * 2)], [SQUARE, 10.75, -15], 46, 0.03, t);
      } else {
        crowd(1.05);
        boy.at(SQUARE - 0.85, 1.4, 0.15).mood("scared").reach(0.3);
        rosie.at(SQUARE + 0.85, 1.3, -0.15).mood("scared").reach(0.3);
        boy.head.rotation.x = rosie.head.rotation.x = -ease((p - 0.5) * 5) * 0.4;
        w.look([SQUARE + 0.1, 4.1, 7.6 - t * 0.2], [SQUARE, 1.95, 0], 46);
      }
    },
    // Mom was stuck in the middle of a sneeze.
    (t, p) => {
      start("day", KITCHEN);
      const K = KITCHEN;
      mom.at(K + 0.3, 2.2, -0.1).mood("scared");
      mom.head.rotation.x = -0.45;
      mom.arms[0].rotation.set(-0.9, 0, -0.9); mom.arms[1].rotation.set(-0.9, 0, 0.9);
      put(pots, K - 1.2, 1.6, 0.4);
      spray.forEach((one, i) => put(one, K + 0.3 + Math.sin(i * 2.4) * 0.35, 2.3 + Math.cos(i * 1.9) * 0.22, 3.1 + (i % 4) * 0.12));
      const a = mix(-2.4, 0.5, p * 1.3);
      boy.at(K + 0.3 - Math.cos(a) * 1.75, 2.3 + Math.sin(a) * 1.35, a < -1 ? 1.4 : 0.9).mood("scared").run(p < 0.76 ? t : 0, 9, 0.45);
      w.look([K + 0.3, 2.9, 9 - t * 0.5], [K, 2.15, 2], 48);
    },
    // Then we heard it. Tick. Tick. Tick.
    (t, p) => {
      start("stuck");
      const beat = [0.42, 0.6, 0.78].some((at) => p > at && p < at + 0.07) ? 1 : 0;
      if (p < 0.5) {
        boy.at(SQUARE - 0.85, 1, 0.2).mood("scared"); rosie.at(SQUARE + 0.85, 0.9, -0.1).mood("scared");
        const snap = ease((p - 0.2) * 7);
        boy.head.rotation.y = -0.2 - snap * 0.85; rosie.head.rotation.y = 0.1 - snap * 0.95;
        crowd(1.05); apples.forEach((one) => (one.visible = false));
        w.look([SQUARE, 2.4, 7.2 - t * 0.3], [SQUARE, 2, 0], 46, beat * 0.05, t);
      } else {
        put(fountain, SQUARE, 0, -3); stall.visible = false;
        pour(1.3, beat);
        fountain.scale.y = 1 + beat * 0.12;
        mayor.at(SQUARE + 2.4, -6, -0.3).run(0.4, 7, 0.5);
        w.look([SQUARE + 0.6, 3, 5.4 - t * 0.2], [SQUARE, 1.35, -3], 46, beat * 0.09, t);
      }
    },
    // Something tall climbed down from the clock tower.
    (t, p) => {
      start("stuck");
      crowd(1.05);
      const step = Math.floor(p * 6) + ease((p * 6 % 1) * 2.4);
      thing.at(SQUARE + 0.2 + Math.sin(step * 1.6) * 0.35, -13.7, Math.PI, mix(8.6, 0.2, step / 6));
      swing(-2.4 + Math.sin(step * 3.1) * 0.45, 2.4 + Math.sin(step * 3.1) * 0.45);
      thing.legs[0].rotation.x = -0.35 + Math.sin(step * 3.1) * 0.35; thing.legs[1].rotation.x = -0.35 - Math.sin(step * 3.1) * 0.35;
      thing.head.rotation.y = p > 0.7 ? ease((p - 0.7) * 5) * 2.6 : 0;
      boy.at(SQUARE - 1.75, 0, Math.PI - 0.3).mood("scared"); rosie.at(SQUARE + 2.35, -0.2, Math.PI + 0.3).mood("scared");
      man.visible = lady.visible = elder.visible = false;
      w.look([SQUARE + 0.7, 1.7, 7 - t * 0.5], [SQUARE + 0.2, mix(7.4, 5, p), -12], 50, (p * 6 % 1) < 0.25 ? 0.07 : 0, t);
    },
    // It had clock hands for arms. And no face.
    (t, p) => {
      start("stuck");
      fountain.visible = stall.visible = false;
      thing.chest.rotation.z = t * 1.5;
      if (p < 0.5) {
        thing.at(SQUARE, -4.2);
        swing(-0.9 - t * 0.9, 1.2 - t * 0.55);
        w.look([SQUARE + 0.7, 2.6, 9 - t * 0.4], [SQUARE, 4.7, -4], 56);
      } else {
        const q = ease((p - 0.5) * 2.4);
        thing.at(SQUARE, -4.2);
        thing.rotation.x = q * 0.4;
        swing(-2.4 - t * 0.35, 2.2 - t * 0.35);
        thing.head.rotation.set(-q * 0.35, 0, Math.sin(t * 2) * 0.16);
        w.look([SQUARE + 0.1, 5.6, 5.4], [SQUARE, mix(6.6, 6.1, q), -2.4], 50, 0.02, t);
      }
    },
    // It was looking for somebody who could move.
    (t, p) => {
      start("stuck");
      mayor.at(SQUARE - 0.6, 0.6, 0.15).mood("calm").run(0.4, 7, 0.45);
      flop(SQUARE - 0.62, 4.32, 0.6, 0.35, 0.65);
      lady.at(SQUARE - 3, -4, 0.9).run(0.4, 7, 0.55); man.at(SQUARE + 3, -4.6, -0.8).run(0.5, 7, 0.6);
      const down = ease(p * 2.6) * 0.62;
      thing.at(SQUARE + 0.75, -2.7, -0.15);
      thing.rotation.x = down;
      thing.head.rotation.set(-down * 0.5, p > 0.45 ? Math.sin((p - 0.45) * 15) * 0.8 : 0, 0.15);
      swing(-0.5 - Math.sin(t) * 0.1, 0.9);
      w.look([SQUARE + 0.5, 3, 10 - t * 0.3], [SQUARE + 0.1, 3.4, 0], 52);
    },
    // So Rosie and I stood very, very still.
    (t, p) => {
      start("stuck");
      boy.at(SQUARE - 0.88, 1.2, 0.05).mood("calm").reach(1.5, 0.2);
      rosie.at(SQUARE + 0.88, 1.1, -0.05).mood("calm").reach(0.3, 2.4);
      boy.legs[0].rotation.x = -0.5; rosie.legs[1].rotation.x = -0.4;
      const x = mix(-4.2, 4.2, p);
      glances.forEach((pair) => { pair.visible = true; pair.pupils.position.x = Math.max(-0.07, Math.min(0.07, x * 0.03)) + Math.sin(t * 17) * 0.008; });
      thing.at(SQUARE + x, -1.6, Math.PI / 2 - 0.2).run(t, 5, 0.45);
      swing(-0.4, 0.4);
      w.look([SQUARE + 0.1, 2.4, mix(7.6, 6, p)], [SQUARE, 2.1, 0.8], 46, Math.abs(Math.sin(t * 5)) < 0.15 ? 0.05 : 0, t);
    },
    // But the fish slid off the mayor. Splat.
    (t, p) => {
      start("stuck");
      const slip = ease(p * 2.6), drop = Math.min(1, Math.max(0, (p - 0.36) / 0.14)) ** 2, hit = p >= 0.5;
      mayor.at(SQUARE - 0.55, 0.2, 0.1).mood("calm").run(0.4, 7, 0.45);
      flop(SQUARE - 0.5 + slip * 0.85, hit ? 0.28 : mix(4.32 - slip * 0.15, 0.28, drop), 0.3 + slip * 0.6, 0.25, hit ? Math.sin(t * 26) * 0.35 * Math.max(0, 1.6 - p * 1.4) : 0.65 + drop * 0.3);
      if (!hit) fish.rotation.z = -slip * 0.35 - drop * 1.2;
      if (hit) spray.forEach((one, i) => { const q = (p - 0.5) * 3.2, a = i * 0.52; put(one, SQUARE + 0.35 + Math.cos(a) * q * 1.5, 0.3 + q * 2.2 - q * q * 2.6, 0.9 + Math.sin(a) * q * 0.8); one.visible = q < 1; });
      thing.at(SQUARE + 1.5, -4.6, p > 0.6 ? mix(2.4, -0.2, ease((p - 0.6) * 9)) : 2.4);
      if (p > 0.6) { thing.rotation.x = ease((p - 0.66) * 4) * 0.3; }
      swing(-0.6, p > 0.62 ? 2.2 : 0.6);
      w.look([SQUARE + 0.5, 2.4, 9.2], [SQUARE + 0.2, 2.75, 0], 54, hit && p < 0.72 ? 0.1 : 0, t);
    },
    // I ran up the tower. It came after me.
    (t, p) => {
      start("room", STAIRS);
      const x = mix(-3, 9, p), foot = (at: number) => at * 0.6;
      boy.at(STAIRS + x, -0.4, Math.PI / 2 - 0.35, foot(x)).mood("scared").run(t, 19).reach(1.7 + Math.sin(t * 19) * 0.8, 1.7 - Math.sin(t * 19) * 0.8);
      boy.rotation.x = 0.15;
      const back = x - mix(4.6, 2.9, p);
      thing.at(STAIRS + back, -1.4, Math.PI / 2 - 0.45, foot(back) - 0.1).run(t, 10, 0.75);
      thing.scale.setScalar(0.78);
      thing.rotation.x = 0.25;
      swing(-1.2 + Math.sin(t * 8) * 0.3, 1.9 + Math.sin(t * 9) * 0.3);
      w.look([STAIRS + x - 0.4, foot(x) + 2.6, 10.4], [STAIRS + x - 1.0, foot(x) + 1.85, -1], 50, 0.06, t);
    },
    // Dead end. It opened its hand.
    (t, p) => {
      start("room", LOFT);
      wheel.rotation.z = t * 0.5;
      const back = ease(p * 3.6);
      boy.at(LOFT, mix(0.5, -2.6, back)).mood("scared").reach(0.5);
      boy.position.x += Math.sin(t * 38) * 0.015;
      if (p < 0.4) { boy.run(t, 13, 0.4); w.look([LOFT + 0.3, 2.6, 5.4 - t * 0.2], [LOFT, 2.3, -3], 50); }
      else {
        const q = ease((p - 0.4) * 2.4);
        put(palm, LOFT + 0.75, mix(5.4, 1.75, q), 1.2, Math.PI + 0.5).rotation.x = 0.1;
        fingers.forEach((finger, i) => (finger.rotation.x = -mix(1.9, 0.15, ease((p - 0.68) * 4 - i * 0.08))));
        w.look([LOFT - 0.3, 3.3, 6], [LOFT + 0.15, 2.15, -1], 50, 0.02, t);
      }
    },
    // It was holding a tiny gold key.
    (t, p) => {
      start("room", LOFT);
      wheel.rotation.z = 1 + t * 0.5;
      put(palm, LOFT, 1.25, 0.2, Math.PI);
      fingers.forEach((finger) => (finger.rotation.x = -0.15));
      const y = 2.35 + Math.sin(t * 3) * 0.08;
      put(gold, LOFT, y, 0.2, t * 2.2).scale.setScalar(0.62 * ease(p * 5 + 0.2));
      put(shine, LOFT, y + 0.1, -0.5).scale.setScalar(1.15 + Math.sin(t * 6) * 0.06);
      put(rays, LOFT, y + 0.1, -0.55).rotation.z = t * 0.5;
      rays.scale.setScalar(0.8);
      boy.at(LOFT, -2.2).mood("scared");
      boy.position.y = 0.2;
      w.look([LOFT + 0.3, 3, mix(6.4, 4.9, ease(p))], [LOFT, 2.05, 0], 46);
    },
    // "Grown-ups run down, like clocks," it creaked. "I wind them up. But I'm getting slow."
    (t, p) => {
      start("room", LOFT);
      const shaky = Math.sin(t * 34) * 0.03;
      if (p < 0.5) {
        thing.at(LOFT + 1.4, -2.6, 0.5);
        thing.scale.setScalar(0.72);
        swing(-0.5, 1.55 + shaky);
        thing.head.rotation.x = Math.sin(t * 12) * 0.05;
        thing.head.rotation.y = 0.35;
        boy.at(LOFT + 3.2, 0.6, Math.PI - 0.1).mood("calm");
        boy.head.rotation.y = 0;
        w.look([LOFT + 3, 3, 7.4 - t * 0.2], [LOFT + 3.0, 3.1, -3], 52);
      } else {
        thing.at(LOFT + 0.2, -2.4, 0.15);
        thing.scale.setScalar(0.72);
        thing.rotation.x = 0.3; thing.head.rotation.set(0.25 + shaky, 0, 0.3 + Math.sin(t * 2) * 0.05);
        swing(-0.35 + shaky * 2, 0.5 - shaky * 2);
        thing.chest.rotation.z = t * 0.6;
        boy.at(LOFT - 1.2, 0.3, 2.3).mood("sad").reach(0.6);
        w.look([LOFT + 0.2, 3, 7.4 - t * 0.15], [LOFT - 0.05, 2.9, -1], 52);
      }
    },
    // That's when I saw the keyhole in the mayor's back.
    (t, p) => {
      start("stuck");
      plate.halo.scale.setScalar(1.15 + Math.sin(t * 7) * 0.15);
      if (p < 0.45) {
        mayor.at(SQUARE + 0.6, 0, Math.PI + 0.55).run(0.4, 7, 0.45);
        boy.at(SQUARE - mix(3, 1.2, p * 2.4), 0.9, 1.5).mood(p > 0.36 ? "scared" : "calm").run(p < 0.4 ? t : 0, 10, 0.5);
        w.look([SQUARE + 0.2, 2.5, 8 - t * 0.4], [SQUARE - 0.05, 2.1, 0], 46);
      } else {
        mayor.at(SQUARE, 0, Math.PI).run(0.4, 7, 0.45);
        const q = ease((p - 0.45) * 2);
        w.look([SQUARE + mix(0.5, 0.05, q), mix(2.4, 1.95, q), mix(5.4, 4, q)], [SQUARE, mix(1.95, 1.72, q), 0.6], 46);
      }
    },
    // So I turned the key. Click.
    (t, p) => {
      start(p < 0.6 ? "stuck" : "day");
      if (p < 0.6) {
        fountain.visible = false;
        mayor.at(SQUARE + 0.95, 0, Math.PI / 2 + 0.35).run(0.4, 7, 0.45);
        boy.at(SQUARE - 1.7, 0.45, 1.25).mood("happy").reach(0.2, 1.65);
        put(gold, SQUARE - 0.1, 1.8, 0.35).rotation.set(0, ease((p - 0.2) * 3) * 3.14, Math.PI / 2);
        gold.scale.setScalar(0.62);
        w.look([SQUARE - 0.25, 2.4, mix(8.6, 7.8, p * 1.6)], [SQUARE - 0.35, 2.1, 0.2], 46);
      } else {
        const q = (p - 0.6) / 0.4, wide = 0.5 + ease(q * 1.3) * 11;
        crowd(1.05 + Math.max(0, q - 0.25) * 1.6);
        pour(t);
        mayor.at(SQUARE + 0.3, 0, 0.1).mood("happy").run(q > 0.2 ? t : 0.4, 7, 0.5);
        boy.at(SQUARE - 1.35, 0.6, 0.3).mood("laugh").reach(2.8);
        put(ring, SQUARE, 0.35, 0).scale.set(wide, 3, wide);
        put(wash, SQUARE, 0.14, 0).scale.setScalar(wide);
        w.look([SQUARE + 0.3, 5.4, 12.5], [SQUARE, 1.8, -1.5], 50, q < 0.2 ? 0.06 : 0, t);
      }
    },
    // Mom finished her sneeze. The mayor said, "Why do I smell like fish?"
    (t, p) => {
      if (p < 0.36) {
        start("day", KITCHEN);
        const q = p / 0.36, blow = ease((q - 0.4) * 6), K = KITCHEN;
        mom.at(K, 2.2, 0).mood(blow ? "laugh" : "scared");
        mom.rotation.x = blow * 0.35 * (1.3 - q * 0.5);
        mom.head.rotation.x = mix(-0.45, 0.35, blow);
        mom.arms.forEach((arm, i) => arm.rotation.set(-0.9, 0, (i ? 0.9 : -0.9) * (1 - blow)));
        put(pots, K - 1.2, 1.6, 0.4);
        spray.forEach((one, i) => { put(one, K + Math.sin(i * 2.4) * (0.2 + blow * 1.3), 2.6 - blow * (0.3 + (i % 3) * 0.3), 3 + blow * (1 + (i % 4) * 0.4)); one.visible = blow > 0 && q < 0.85; });
        w.look([K + 0.2, 2.6, 8.4], [K, 2.2, 2], 48, blow > 0 && q < 0.75 ? 0.14 : 0, t);
      } else {
        start("day");
        crowd(t); pour(t);
        const q = (p - 0.36) / 0.64, turn = q < 0.45 ? 0.1 : (q - 0.45) * 11.6;
        mayor.at(SQUARE, 0.4, turn).mood("sad").run(q < 0.45 ? 0 : t, 11, 0.4).reach(1.1, 0.5);
        mayor.head.rotation.x = q < 0.45 ? -0.1 + Math.sin(t * 24) * 0.07 : 0;
        flop(SQUARE, 4.34 + mayor.position.y, 0.4, turn + 0.3, 0.62 + Math.sin(t * 12) * 0.12);
        rosie.at(SQUARE + 1.75, -0.9, -0.4).mood("laugh").reach(1.6);
        boy.at(SQUARE - 1.75, -0.9, 0.4).mood("laugh").reach(1.6);
        w.look([SQUARE + 0.1, 2.7, 7.6 - (p - 0.36) * 1.6], [SQUARE, 2.6, 0], 50);
      }
    },
    // Now winding them is my job. Kids never need it.
    (t, p) => {
      start("day");
      crowd(1.05); pour(t);
      elder.visible = false;
      mayor.at(SQUARE - 3.2, -6.5, 0.4).run(0.4, 7, 0.45); man.visible = lady.visible = false;
      // The Winder sits against its tower, fast asleep.
      thing.at(SQUARE + 2.3, -9.5, -0.15, -2.3);
      thing.scale.setScalar(1);
      thing.legs.forEach((leg) => (leg.rotation.x = -1.5));
      thing.head.rotation.set(0.35, 0, 0.3 + Math.sin(t * 1.6) * 0.05);
      swing(-0.25, 0.25);
      zzz.forEach((one, i) => { const q = (t * 0.4 + i / 3) % 1; put(one, SQUARE + 2.7 + q * 0.7, 5.4 + q * 2.4, -8.6).scale.setScalar(0.8 + q * 1.1); });
      const z = mix(-1.8, 2.6, p);
      stall.visible = false;
      boy.at(SQUARE - 0.75, z, 0.1).mood("happy").run(t, 9, 0.55);
      boy.arms[1].rotation.x = -1.5;
      put(huge, SQUARE - 0.1, 2.35 + boy.position.y, z - 0.25).rotation.set(-1.15, 0, 0);
      huge.scale.setScalar(1.35);
      w.look([SQUARE + 0.1, 2.5, 9.6], [SQUARE + 0.1, 2.7, -1.5], 50);
    },
    // But yesterday at noon, I called Rosie. And she didn't move.
    (t, p) => {
      start("stuck");
      crowd(1.05); elder.visible = false;
      rosie.mood("happy");
      if (p < 0.45) {
        rosie.at(SQUARE + 0.85, 0.2, -0.35).mood("happy").reach(0, 2.6);
        rosie.legs[0].rotation.x = -0.4; rosie.legs[1].rotation.x = 0.4;
        rosie.arms[1].rotation.z = 0.3;
        boy.at(SQUARE - 0.95, 0.9, 0.9).mood(p < 0.28 ? "happy" : "scared").reach(0, p < 0.3 ? 2.6 : 0.8);
        if (p < 0.3) boy.arms[1].rotation.z = Math.sin(t * 13) * 0.45;
        w.look([SQUARE + 0.1, 2.4, 7.8 - t * 0.3], [SQUARE, 2, 0], 46);
      } else {
        // She turns past the camera, as if we walked around her.
        const q = ease((p - 0.45) * 1.7);
        fountain.visible = false;
        secret.visible = true;
        secret.halo.scale.setScalar(1.1 + Math.sin(t * 8) * 0.18);
        rosie.at(SQUARE, 0.4, mix(-0.4, -Math.PI, q)).mood("happy").reach(0, 2.6);
        rosie.legs[0].rotation.x = -0.4; rosie.legs[1].rotation.x = 0.4;
        rosie.arms[1].rotation.z = 0.3;
        lady.visible = man.visible = false; apples.forEach((one) => (one.visible = false));
        w.look([SQUARE + 0.1, mix(2.5, 2.1, q), mix(6, 3.3, (p - 0.5) * 2.1)], [SQUARE, mix(2, 1.68, q), 0.4], 46);
      }
    },
  ];
}
