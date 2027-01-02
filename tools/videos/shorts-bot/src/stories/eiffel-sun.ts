// "On sunny days, the Eiffel Tower leans": Remy's painting keeps going wrong at noon, and a jam lid explains why.
import * as THREE from "three";
import { arms, clamp, crouch, ease, fill, held, mix, sit, spot, swarm } from "../act";
import { Actor, World, add, ball, block, glow, paint, person, picture, tree, type Look, type Shot, type Vec } from "../world";

const PARIS = 4200, HOME = 4900, TZ = -120, TALL = 76;
const plain = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => paint(color, { roughness: 0.5, userData: { finish: "none" }, ...extra });
const like = (color: string, finish: string) => paint(color, { userData: { finish } });
type Strut = [THREE.Vector3, THREE.Vector3, number];

/** Half the width of the tower at each height: wide feet, two platforms, then a long needle. */
const half = (y: number) => y < 13 ? mix(14, 8, y / 13) - Math.sin((y / 13) * Math.PI) * 0.9 : y < 26 ? mix(8, 4.3, (y - 13) / 13) - Math.sin(((y - 13) / 13) * Math.PI) * 0.35 : 0.95 + 3.2 * Math.exp(-(y - 26) / 12.5);

/** The lattice, strut by strut, so it can really bend. */
function struts() {
  const list: Strut[] = [], v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const box = (corners: (y: number) => THREE.Vector3[], levels: number[], beam: number) => {
    for (let i = 0; i < levels.length - 1; i++) {
      const a = corners(levels[i]), b = corners(levels[i + 1]), m = corners((levels[i] + levels[i + 1]) / 2);
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4;
        list.push([a[k], b[k], beam], [b[k], b[n], beam * 0.6], [a[k], b[n], beam * 0.42], [a[n], b[k], beam * 0.42], [m[k], m[n], beam * 0.35]);
      }
    }
  };
  const steps = (from: number, to: number, n: number) => Array.from({ length: n + 1 }, (_, i) => mix(from, to, i / n));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = (y: number) => { const out = half(y), wide = y < 13 ? mix(5.4, 3.6, y / 13) : mix(3.5, 2.5, (y - 13) / 13), inn = out - wide; return [v(sx * out, y, sz * out), v(sx * inn, y, sz * out), v(sx * inn, y, sz * inn), v(sx * out, y, sz * inn)]; };
    box(leg, steps(0, 12.4, 6), 0.42); box(leg, steps(14, 25.2, 6), 0.34);
  }
  const shaft = (y: number) => { const h = half(y); return [v(-h, y, h), v(h, y, h), v(h, y, -h), v(-h, y, -h)]; };
  box(shaft, [...steps(27, 44, 9), ...steps(44, 64, 15).slice(1)], 0.3);
  // The four great arches, and lacework under the first platform.
  for (let side = 0; side < 4; side++) {
    const turn = (x: number, y: number, out: number) => v(x, y, out).applyAxisAngle(v(0, 1, 0), (side * Math.PI) / 2), n = 22;
    const bow = (k: number, r: number) => { const a = (k / n) * Math.PI, y = 1.6 + Math.sin(a) * r * 1.06; return turn(-Math.cos(a) * r, y, half(Math.min(12.4, y)) - 0.2); };
    for (let k = 0; k < n; k++) { list.push([bow(k, 9.1), bow(k + 1, 9.1), 0.36], [bow(k, 8.2), bow(k + 1, 8.2), 0.3], [bow(k, 8.2), bow(k + 1, 9.1), 0.14], [bow(k, 9.1), bow(k, 8.2), 0.14]); }
    for (let k = 0; k < 20; k++) { const x = mix(-8, 8, k / 20), nx = mix(-8, 8, (k + 1) / 20); list.push([turn(x, 11.4, 8.3), turn(nx, 12.5, 8.3), 0.13], [turn(nx, 11.4, 8.3), turn(x, 12.5, 8.3), 0.13]); }
    list.push([turn(-8.4, 11.3, 8.3), turn(8.4, 11.3, 8.3), 0.24]);
    for (const [y, wide, count] of [[14.5, 8.9, 26], [27.4, 5.1, 16]]) { list.push([turn(-wide, y, wide), turn(wide, y, wide), 0.12]); for (let k = 0; k <= count; k++) { const x = mix(-wide, wide, k / count); list.push([turn(x, y - 0.85, wide), turn(x, y, wide), 0.08]); } }
  }
  list.push([v(0, 67, 0), v(0, TALL, 0), 0.22], [v(-0.5, 70, 0), v(0.5, 70, 0), 0.12], [v(0, 72, -0.4), v(0, 72, 0.4), 0.1]);
  return list;
}

/** A painting of the tower; bend 0 is straight. */
const canvasOf = (bend: number, odd = false) => picture(512, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, odd ? "#ffb25c" : "#8fcbe8"); g.addColorStop(1, odd ? "#ffe9a8" : "#e8f3f5"); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  if (odd) { c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(410, 100, 52, 0, 7); c.fill(); c.strokeStyle = "#fff3b0"; c.lineWidth = 9; for (let i = 0; i < 10; i++) { const a = i * 0.628; c.beginPath(); c.moveTo(410 + Math.cos(a) * 66, 100 + Math.sin(a) * 66); c.lineTo(410 + Math.cos(a) * 90, 100 + Math.sin(a) * 90); c.stroke(); } }
  for (let i = 0; i < 9; i++) { c.fillStyle = ["#f0dfbf", "#e6cfa6", "#f7ead0"][i % 3]; c.fillRect(i * 58, 400 - (i % 3) * 16, 56, 70); c.fillStyle = "#70839c"; c.fillRect(i * 58, 386 - (i % 3) * 16, 56, 16); }
  c.fillStyle = odd ? "#8fbf5a" : "#7fb86a"; c.fillRect(0, 452, 512, 60);
  const at = (k: number, side: number) => { const w = 120 * (1 - k) ** 2.3 + 6; return [256 + side * w - bend * 150 * k * k, 470 - k * 410]; };
  c.strokeStyle = "#7a5232"; c.lineCap = "round";
  for (const side of [-1, 1]) { c.lineWidth = 15; c.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = at(i / 20, side); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.lineWidth = 6; for (let i = 0; i < 16; i++) { const [a, b] = at(i / 16, -1), [d, e] = at((i + 1) / 16, 1), [f, h] = at(i / 16, 1), [m, n] = at((i + 1) / 16, -1); if (i > 1) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.moveTo(f, h); c.lineTo(m, n); c.stroke(); } }
  c.lineWidth = 17; for (const k of [0.2, 0.42]) { const [a, b] = at(k, -1.1), [d, e] = at(k, 1.1); c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
});

function paris() {
  const set = new THREE.Group(), grass = like("#6bb34f", "grass"), stone = like("#d6c9b2", "stone"), pale = plain("#e9dfcb"), iron = plain("#2b3038"), white = plain("#fbf7ee");
  // Near bank, river, far bank.
  add(set, new THREE.PlaneGeometry(420, 90, 105, 30), like("#cfc2ab", "cobble"), [0, 0, 20], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(set, new THREE.PlaneGeometry(420, 42, 60, 8), plain("#3c86a6", { roughness: 0.14 }), [0, -4.6, -45], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(set, new THREE.PlaneGeometry(420, 260, 60, 40), like("#c3bba6", "stone"), [0, -0.02, -194], [-Math.PI / 2, 0, 0]).castShadow = false;
  for (const [z, d] of [[-25.5, 1], [-64.5, -1]]) { add(set, new THREE.BoxGeometry(420, 7, 1), stone, [0, -3.5, z]); add(set, new THREE.BoxGeometry(420, 0.5, 1.5), pale, [0, 0.1, z]); add(set, new THREE.BoxGeometry(420, 0.7, 4), stone, [0, -4.3, z - d * 2.4]); }
  // Ripples of light on the water.
  set.add(fill(swarm(420, new THREE.BoxGeometry(1, 0.02, 0.12), plain("#9fd3e2", { roughness: 0.2 })), (i) => { spot.position.set(-95 + ((i * 0.618) % 1) * 190, -4.55, -30 - ((i * 0.377) % 1) * 31); spot.scale.x = 1 + (i % 5) * 0.7; }));
  // Bridges: one straight ahead, one on each side.
  for (const [x, wide] of [[0, 9], [-62, 7], [66, 7]]) {
    const bridge = new THREE.Group(); add(bridge, new THREE.BoxGeometry(wide, 0.9, 42, 3, 1, 12), stone, [0, -0.5, -45]); for (const side of [-1, 1]) { add(bridge, new THREE.BoxGeometry(0.4, 1, 42), pale, [side * (wide / 2), 0.45, -45]); add(bridge, new THREE.BoxGeometry(0.6, 0.18, 42), stone, [side * (wide / 2), 1, -45]); }
    for (const z of [-34, -45, -56]) { add(bridge, block(wide + 0.8, 4.6, 1.7, 0.2), stone, [0, -2.9, z]); }
    for (let i = 0; i < 4; i++) for (const side of [-1, 1]) add(bridge, new THREE.TorusGeometry(4.4, 0.55, 8, 20, Math.PI), stone, [side * (wide / 2 - 0.1), -4.9, -29.5 - i * 10.6], [0, Math.PI / 2, 0]).scale.y = 0.82;
    bridge.position.x = x; set.add(bridge);
  }
  // Streets of cream buildings with slate roofs, block after block.
  const facade = (wall: string, lit: boolean) => picture(512, (c) => {
    c.fillStyle = lit ? "#000" : wall; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 5; y++) { if (!lit) { c.fillStyle = "rgba(90,70,50,.28)"; c.fillRect(0, y * 102 + 96, 512, 6); } for (let x = 0; x < 6; x++) {
      const on = (x * 7 + y * 5 + x * y) % 3 !== 0; c.fillStyle = lit ? (on ? "#ffcf7a" : "#1a1408") : "#52667c"; c.fillRect(x * 85 + 24, y * 102 + 18, 37, 68);
      if (!lit) { c.fillStyle = "#fffaf0"; c.fillRect(x * 85 + 41, y * 102 + 18, 4, 68); c.fillStyle = "#39414c"; c.fillRect(x * 85 + 18, y * 102 + 78, 49, 10); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(x * 85 + 16, y * 102 + 10, 53, 5); } } }
  });
  const spots: number[][] = [];
  for (let row = 0; row < 17; row++) for (let k = -18; k <= 18; k++) { const z = -74 - row * 11.4, x = k * 10.6 + (row % 2) * 3; if (Math.abs(x) < 31 && row < 13) continue; if ((k + 40) % 5 === 0 || row % 4 === 3) { if ((k * 7 + row) % 3) continue; } spots.push([x, z]); }
  for (const z of [-15, -4, 8]) for (let k = 0; k < 9; k++) for (const side of [-1, 1]) spots.push([side * (27 + k * 10.6), z]);
  const homes: THREE.MeshStandardMaterial[] = [], count = (c: number) => spots.filter((_, i) => i % 4 === c), lamp = facade("", true);
  ["#f3e4c6", "#eadab8", "#f8eeda", "#e6d2b4"].forEach((wall, c) => {
    const mine = count(c), skin = new THREE.MeshStandardMaterial({ map: facade(wall, false), emissiveMap: lamp, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0, roughness: 0.85, userData: { finish: "none" } }); homes.push(skin);
    const tall = (i: number) => 8.4 + ((i * 5 + c) % 4) * 0.9, roof = plain(["#6f8199", "#7b8ba0", "#64768e", "#8492a4"][c], { roughness: 0.7 });
    const bodies = fill(swarm(mine.length, new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), skin), (i) => { spot.position.set(mine[i][0], 0, mine[i][1]); spot.scale.set(10.2, tall(i), 8.6); }); bodies.castShadow = bodies.receiveShadow = true;
    const tops = fill(swarm(mine.length, new THREE.CylinderGeometry(0.53, 0.72, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0), roof), (i) => { spot.position.set(mine[i][0], tall(i), mine[i][1]); spot.scale.set(10.5, 2.3, 9); }); tops.castShadow = true;
    const stacks = fill(swarm(mine.length * 2, new THREE.BoxGeometry(0.5, 2.2, 1.6), like("#c98a68", "brick")), (i) => { const [x, z] = mine[i >> 1]; spot.position.set(x + (i % 2 ? 3.4 : -3.2), tall(i >> 1) + 2.4, z); });
    const panes = fill(swarm(mine.length * 4, new THREE.BoxGeometry(1, 1.25, 0.5), white), (i) => { const [x, z] = mine[i >> 2]; spot.position.set(x - 3.3 + (i % 4) * 2.2, tall(i >> 2) + 0.85, z + 4.0); });
    set.add(bodies, tops, stacks, panes);
  });
  // A white church on its hill, far away.
  add(set, new THREE.SphereGeometry(60, 30, 14), like("#7d9b6a", "grass"), [-92, -34, -285]);
  for (const [x, y, r] of [[-92, 34, 6], [-101, 30, 3], [-83, 30, 3]]) { add(set, new THREE.CylinderGeometry(r, r, 10, 20), white, [x, y - 6, -268]); add(set, ball(r), white, [x, y, -268]).scale.y = 1.5; }
  for (const [x, z, r] of [[-180, -330, 60], [40, -360, 80], [170, -320, 64]]) add(set, new THREE.SphereGeometry(r, 30, 14), like("#8fb08a", "grass"), [x, -r * 0.72, z]);
  // The long green park around the tower.
  add(set, new THREE.BoxGeometry(44, 0.1, 150, 11, 1, 30), grass, [0, 0.02, -152]); add(set, new THREE.BoxGeometry(9, 0.12, 150, 3, 1, 30), like("#dccdae", "sand"), [0, 0.04, -152]); add(set, new THREE.BoxGeometry(34, 0.14, 34), like("#dccdae", "sand"), [0, 0.06, TZ]);
  const woods: number[][] = []; for (let i = 0; i < 26; i++) for (const side of [-1, 1]) for (const d of [0, 5]) woods.push([side * (19 + d + (i % 2)), -70 - i * 5.6, 1 + ((i * 7 + d) % 5) * 0.12]);
  for (let i = 0; i < 46; i++) { woods.push([-112 + i * 5, -68.5, 0.7 + (i % 3) * 0.1]); if (Math.abs(-112 + i * 5) > 22) woods.push([-112 + i * 5, -23, 0.75 + (i % 3) * 0.1]); }
  const open = woods.filter(([x, z]) => Math.abs(x) > 7 || z < -75);
  const leaf = (r: number, color: string, y: number, seed: number) => { const many = fill(swarm(open.length, new THREE.IcosahedronGeometry(r, 2), like(color, "leaves")), (i) => { const [x, z, s] = open[i]; spot.position.set(x + Math.sin(i * 3 + seed) * 0.5, y * s, z + Math.cos(i * 2 + seed) * 0.5); spot.scale.setScalar(s); }); many.castShadow = true; set.add(many); };
  leaf(2.1, "#4c9a42", 4.6, 0); leaf(1.6, "#62b04e", 5.9, 2); leaf(1.5, "#3f8a3e", 4, 4);
  set.add(fill(swarm(open.length, new THREE.CylinderGeometry(0.2, 0.3, 4, 7), like("#6b4a33", "bark")), (i) => spot.position.set(open[i][0], 1.8, open[i][1])));
  // The terrace where Remy paints.
  add(set, new THREE.BoxGeometry(40, 0.1, 34, 20, 1, 17), like("#e6dac2", "stone"), [0, 0.03, -7]);
  for (let i = -4; i <= 4; i++) add(set, new THREE.BoxGeometry(0.1, 0.02, 34, 1, 1, 17), like("#bfae90", "stone"), [i * 4.4, 0.09, -7]);
  for (const side of [-1, 1]) { set.add(fill(swarm(26, new THREE.CylinderGeometry(0.11, 0.15, 0.8, 10), pale), (i) => spot.position.set(side * (5.2 + i * 0.56), 0.5, -23.6))); add(set, block(15, 0.2, 0.5, 0.05), pale, [side * 12.2, 1, -23.6]); add(set, block(0.9, 1.7, 0.9, 0.06), pale, [side * 4.9, 0.85, -23.6]); add(set, ball(0.5), pale, [side * 4.9, 2.1, -23.6]); }
  const globes: THREE.Mesh[] = [];
  for (const z of [-20, -9, 2]) for (const side of [-1, 1]) { const x = side * 6.2; add(set, new THREE.CylinderGeometry(0.16, 0.24, 0.6, 12), iron, [x, 0.3, z]); add(set, new THREE.CylinderGeometry(0.06, 0.09, 4.4, 10), iron, [x, 2.4, z]); add(set, block(1.2, 0.08, 0.08, 0.02), iron, [x, 4.3, z]); for (const d of [-0.55, 0.55]) { globes.push(add(set, ball(0.24), glow("#fff2cc"), [x + d, 4.6, z])); } }
  for (const [x, z] of [[-11, -12], [12, -14], [-13, -2], [13.5, -3], [-12, -19], [11, -20]]) { const green = tree(1.15); green.position.set(x, 0, z); set.add(green); add(set, new THREE.TorusGeometry(0.8, 0.09, 8, 22), iron, [x, 0.1, z], [Math.PI / 2, 0, 0]); }
  // A little cafe.
  for (const [x, z, tone] of [[-7.6, -5, "#d8433c"], [8.2, -7, "#2f8a6a"], [-8.4, -13, "#e6a23c"]] as const) { add(set, new THREE.CylinderGeometry(0.75, 0.75, 0.07, 22), white, [x, 1.2, z]); add(set, new THREE.CylinderGeometry(0.05, 0.05, 3.3, 8), iron, [x, 1.65, z]); add(set, new THREE.ConeGeometry(1.7, 0.75, 10), like(tone, "cloth"), [x, 3.4, z]); for (const d of [-1.15, 1.15]) { add(set, block(0.6, 0.08, 0.6, 0.02), like("#8a5a38", "wood"), [x + d, 0.72, z]); add(set, block(0.08, 0.8, 0.6, 0.02), like("#8a5a38", "wood"), [x + d * 1.25, 1.1, z]); for (const q of [-0.24, 0.24]) add(set, block(0.05, 0.7, 0.05, 0.01), iron, [x + d, 0.36, z + q]); } for (const d of [-0.25, 0.3]) add(set, new THREE.CylinderGeometry(0.11, 0.08, 0.18, 12), white, [x + d, 1.32, z + d * 0.6]); }
  for (let i = 0; i < 8; i++) { const x = (i % 2 ? 1 : -1) * 4.9, z = -22 + i * 2.6; add(set, block(1, 0.5, 1, 0.06), pale, [x, 0.3, z]); for (let k = 0; k < 8; k++) add(set, ball(0.16), plain(["#ff6b81", "#ffffff", "#ffc83d", "#d8433c"][k % 4]), [x + Math.cos(k * 2.4) * 0.3, 0.7 + (k % 3) * 0.08, z + Math.sin(k * 2.4) * 0.3]); }
  // River boats with long glass roofs.
  const boats = [0, 1, 2].map((i) => { const boat = new THREE.Group(); add(boat, block(12, 1, 3.2, 0.4), plain("#f7f4ec"), [0, 0.3, 0]); add(boat, block(12.1, 0.22, 3.3, 0.08), plain(["#2f62b8", "#d8433c", "#2f8a6a"][i]), [0, 0.65, 0]); add(boat, block(8.6, 1.2, 2.5, 0.3), plain("#9fc8dc", { roughness: 0.1 }), [-0.5, 1.3, 0]); for (let k = 0; k < 8; k++) add(boat, block(0.1, 1.26, 2.6, 0.02), white, [-4.4 + k * 1.1, 1.3, 0]); add(boat, block(1.5, 1.2, 1.8, 0.1), white, [4.7, 1.3, 0]); set.add(boat); return boat; });
  // The tower.
  const list = struts(), metal = plain("#ffffff", { roughness: 0.55, metalness: 0.15 }), frame = swarm(list.length, new THREE.BoxGeometry(1, 1, 1), metal), tower = new THREE.Group(), slabs: [THREE.Object3D, number][] = [];
  frame.castShadow = frame.receiveShadow = true; tower.add(frame); tower.position.z = TZ;
  const skinTone = plain("#8a6340", { roughness: 0.55 });
  for (const [y, wide, thick] of [[13.1, 9.1, 0.9], [26.2, 5.3, 0.8], [64.6, 1.7, 0.9]] as const) { const deck = new THREE.Group(); for (const side of [0, 1, 2, 3]) { const edge = new THREE.Group(); add(edge, new THREE.BoxGeometry(wide * 2, thick, y > 60 ? wide : 3.2), skinTone, [0, 0, wide - (y > 60 ? wide / 2 : 1.6)]); edge.rotation.y = (side * Math.PI) / 2; deck.add(edge); } tower.add(deck); deck.position.y = y; slabs.push([deck, y]); }
  const cabin = new THREE.Group(); add(cabin, block(2.3, 1.5, 2.3, 0.15), skinTone, [0, 0, 0]); add(cabin, new THREE.CylinderGeometry(0.5, 1.1, 1.1, 14), skinTone, [0, 1.2, 0]); tower.add(cabin); slabs.push([cabin, 65.8]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(tower, block(7, 1.6, 7, 0.15), like("#c8b898", "stone"), [sx * 11.3, 0.5, sz * 11.3]);
  set.add(tower);
  const cool = new THREE.Color("#8a6340"), hot = new THREE.Color("#ff8a3a"), tone = new THREE.Color(), a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  /** lean: how far the tip moves to the side. heat: how red the sunny (right) side glows. grow: that side also bulges. */
  const pose = (lean: number, heat = 0) => {
    const off = (y: number) => lean * (y / TALL) ** 2;
    list.forEach(([from, to, thick], i) => {
      a.copy(from); b.copy(to); a.x += off(a.y); b.x += off(b.y);
      spot.position.lerpVectors(a, b, 0.5); spot.scale.set(thick, a.distanceTo(b) + thick * 0.4, thick); spot.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize()); spot.updateMatrix(); frame.setMatrixAt(i, spot.matrix);
      const mid = (from.x + to.x) / 2, side = clamp(0.5 + mid / (half((from.y + to.y) / 2) * 1.1)); frame.setColorAt(i, tone.copy(cool).lerp(hot, heat * side));
    });
    frame.instanceMatrix.needsUpdate = true; frame.instanceColor!.needsUpdate = true; frame.visible = true;
    slabs.forEach(([slab, y]) => { slab.position.x = off(y); slab.rotation.z = -(2 * lean * y) / TALL ** 2; });
  };
  pose(0);
  set.position.x = PARIS;
  return { set, tower, pose, metal, skinTone, homes, boats, globes };
}

/** Grandma's kitchen. */
function kitchen() {
  const set = new THREE.Group(), tile = plain("#e3f0ee", { roughness: 0.3 }), wood = like("#9a6b43", "wood"), white = plain("#fbf7ee"), steel = plain("#cfd6de", { roughness: 0.2, metalness: 0.4 }), green = plain("#5f9a86");
  add(set, new THREE.BoxGeometry(14, 0.2, 14, 14, 1, 14), like("#a87a52", "floor"), [0, -0.1, 0]);
  add(set, new THREE.BoxGeometry(14, 10, 0.3), plain("#f3dfae"), [0, 5, -3.2]);
  for (const x of [-5, 5]) add(set, new THREE.BoxGeometry(0.3, 10, 14, 1, 5, 14), plain("#ecd49c"), [x, 5, 0]);
  for (let i = 0; i < 20; i++) for (let k = 0; k < 2; k++) add(set, block(0.48, 0.48, 0.06, 0.02), (i + k) % 2 ? tile : plain("#8fc4bc", { roughness: 0.3 }), [-4.75 + i * 0.5, 2.25 + k * 0.5, -3.02]);
  const view = picture(1024, (c) => { const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#57a9e6"); g.addColorStop(1, "#dff1fb"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); c.drawImage(canvasOf(0).image as HTMLCanvasElement, 0, 40, 512, 472, 120, 90, 800, 940); });
  add(set, block(3.5, 3.1, 0.2, 0.05), white, [0, 4.9, -3.05]); add(set, new THREE.PlaneGeometry(3.1, 2.7), new THREE.MeshBasicMaterial({ map: view }), [0, 4.9, -2.93]).castShadow = false;
  add(set, block(0.1, 2.7, 0.12, 0.02), white, [0, 4.9, -2.9]); add(set, block(3.1, 0.1, 0.12, 0.02), white, [0, 4.9, -2.9]);
  for (const x of [-1.95, 1.95]) add(set, block(0.7, 3.4, 0.24, 0.12), like("#d8433c", "cloth"), [x, 4.85, -2.85]);
  for (let i = 0; i < 4; i++) { add(set, new THREE.CylinderGeometry(0.2, 0.15, 0.32, 14), plain("#c9673c"), [-1.2 + i * 0.8, 3.55, -2.75]); add(set, new THREE.IcosahedronGeometry(0.26, 2), like("#4c9a42", "leaves"), [-1.2 + i * 0.8, 3.86, -2.75]); }
  add(set, block(9.6, 0.2, 1.7, 0.05), wood, [0, 1.95, -2.2]); for (let i = 0; i < 6; i++) { add(set, block(1.5, 1.8, 1.5, 0.05), green, [-4 + i * 1.6, 0.95, -2.25]); add(set, ball(0.07), steel, [-3.5 + i * 1.6, 1.3, -1.46]); }
  for (const side of [-1, 1]) { add(set, block(1.9, 0.14, 0.7, 0.03), wood, [side * 3.6, 5, -2.75]); for (let i = 0; i < 4; i++) { add(set, new THREE.CylinderGeometry(0.19, 0.19, 0.44, 16), plain(["#b3243c", "#e88a2e", "#7a2f6a", "#e0b030"][i], { roughness: 0.15 }), [side * 3.6 - 0.66 + i * 0.44, 5.3, -2.7]); add(set, new THREE.CylinderGeometry(0.2, 0.2, 0.09, 16), steel, [side * 3.6 - 0.66 + i * 0.44, 5.56, -2.7]); } }
  // Table with a deep sink, so the tap is in front where we can see it.
  add(set, block(4.6, 0.2, 1.6, 0.05), wood, [0, 1.35, 0.2]); for (const x of [-2.1, 2.1]) for (const z of [-0.4, 0.8]) add(set, block(0.2, 1.3, 0.2, 0.03), wood, [x, 0.65, z]);
  const tap = new THREE.Group(); add(tap, block(1.7, 0.5, 1.2, 0.16), plain("#ffffff", { roughness: 0.15 }), [0, 1.62, 0]); add(tap, new THREE.CylinderGeometry(0.07, 0.07, 1.9, 12), steel, [0, 2.5, -0.5]); add(tap, new THREE.TorusGeometry(0.3, 0.07, 10, 20, Math.PI), steel, [0, 3.44, -0.2], [0, Math.PI / 2, 0]); add(tap, new THREE.CylinderGeometry(0.07, 0.09, 0.2, 12), steel, [0, 3.36, 0.1]); add(tap, ball(0.13), plain("#d8433c"), [0.3, 2.3, -0.5]); set.add(tap);
  add(set, new THREE.CylinderGeometry(0.55, 0.45, 0.08, 26), white, [-1.6, 1.5, 0.2]); for (let i = 0; i < 3; i++) add(set, block(0.3, 0.3, 0.9, 0.1), plain("#d9923f"), [-1.8 + i * 0.2, 1.66 + (i % 2) * 0.1, 0.2], [0, 0.4, 0]);
  set.position.x = HOME;
  return { set, tap, steel };
}

export default function eiffelSun(w: World): Shot[] {
  const city = paris(), room = kitchen(), one = (look: Look) => person({ bend: true, ...look });
  const remy = one({ skin: "#e0a77c", shirt: "#ffffff", pants: "#35507f", hair: "#4a2a1a", style: "messy", outfit: "stripes", trim: "#27406e", size: 0.76 });
  add(remy.head, new THREE.SphereGeometry(0.7, 26, 14), like("#d8332e", "cloth"), [0.08, 1.02, -0.02], [0, 0, -0.16]).scale.y = 0.42; add(remy.head, new THREE.CylinderGeometry(0.03, 0.04, 0.16, 8), plain("#d8332e"), [0.14, 1.34, 0]);
  add(remy, new THREE.TorusGeometry(0.3, 0.09, 8, 20), like("#d8332e", "cloth"), [0, 1.96, 0.02], [Math.PI / 2, 0, 0]).scale.set(1.25, 1, 1);
  const wink = picture(256, (c) => { c.strokeStyle = c.fillStyle = "#1b1420"; c.lineCap = "round"; c.lineWidth = 13; c.beginPath(); c.moveTo(46, 104); c.quadraticCurveTo(79, 120, 112, 104); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(177, 100, 36, 42, 0, 0, 7); c.fill(); c.lineWidth = 8; c.stroke(); c.fillStyle = "#1b1420"; c.beginPath(); c.arc(177, 100, 18, 0, 7); c.fill(); c.lineWidth = 11; c.beginPath(); c.moveTo(108, 192); c.lineTo(148, 188); c.stroke(); });
  const gran = one({ skin: "#e0a77c", shirt: "#2f8a8a", pants: "#2f6a70", hair: "#e9e5ee", style: "bun", dress: true, glasses: true, size: 0.9 });
  add(gran, block(0.86, 1.2, 0.04, 0.03), like("#fff4e0", "cloth"), [0, 1.2, 0.31]);
  const folk = [["#e573a5", "#6b3a1c", "long"], ["#4a90d9", "#1b1210", "short"], ["#6fa85a", "#d98a2b", "straw"], ["#3a3f52", "#2a1712", "bun"], ["#e0b040", "#8a4a20", "short"], ["#8c52c8", "#1b1210", "spiky"]].map(([shirt, hair, style], i) => one({ skin: ["#f3cfa8", "#6f4427", "#d9a066"][i % 3], shirt, pants: ["#3a3a54", "#5b4636"][i % 2], hair, style: style as "bun", outfit: i % 2 ? "jacket" : "tee", trim: "#ffffff", dress: i === 0, glasses: i === 3, size: 0.9 + (i % 3) * 0.05 }));
  // Easel, paintings, brush, croissant, pigeon, jam.
  const wood = like("#a8743f", "wood"), easel = new THREE.Group(); for (const [x, z, a, b] of [[-0.62, 0, 0.1, -0.14], [0.62, 0, 0.1, 0.14], [0, -0.55, -0.24, 0]]) add(easel, block(0.12, 3.5, 0.12, 0.02), wood, [x, 1.7, z], [-a, 0, -b]); add(easel, block(1.9, 0.12, 0.3, 0.03), wood, [0, 1.3, 0.18]); add(easel, block(0.5, 0.12, 0.12, 0.02), wood, [0, 3.2, 0]);
  const art = [canvasOf(0), canvasOf(1, true)].map((map) => { const p = new THREE.Group(); add(p, block(1.86, 1.86, 0.08, 0.02), plain("#fffaf0"), [0, 0, 0]); add(p, new THREE.PlaneGeometry(1.72, 1.72), new THREE.MeshStandardMaterial({ map, roughness: 0.8, userData: { finish: "none" } }), [0, 0, 0.05]).castShadow = false; p.position.set(0, 2.3, 0.2); p.rotation.x = -0.1; easel.add(p); return p; });
  const cross = new THREE.Group(); for (const a of [0.785, -0.785]) add(cross, block(1.9, 0.17, 0.03, 0.01), plain("#e0241e"), [0, 0, 0], [0, 0, a]); cross.position.set(0, 2.3, 0.29); easel.add(cross);
  const brush = new THREE.Group(); add(brush, new THREE.CylinderGeometry(0.035, 0.05, 1, 8), wood, [0, 0.3, 0]); add(brush, new THREE.ConeGeometry(0.08, 0.24, 10), plain("#ff8a2e"), [0, 0.9, 0]);
  const pastry = () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = mix(-1.25, 1.25, i / 8), r = 0.2 - Math.abs(i - 4) * 0.033; add(g, ball(r * 1.25), plain(i % 2 ? "#d98c36" : "#e9a84e", { roughness: 0.6 }), [Math.sin(a) * 0.5, Math.cos(a) * 0.36 - 0.24, 0], [0, 0, -a]).scale.set(0.72, 1, 0.9); } return g; };
  const croissant = pastry();
  const pigeon = new THREE.Group(), grey = plain("#8b96aa"), dark = plain("#5d6880"); add(pigeon, ball(0.34), grey, [0, 0.36, 0]).scale.set(0.8, 0.85, 1.25); add(pigeon, ball(0.2), dark, [0, 0.78, 0.28]); add(pigeon, ball(0.17), plain("#4f9a86", { roughness: 0.2 }), [0, 0.6, 0.24]); add(pigeon, new THREE.ConeGeometry(0.05, 0.16, 8), plain("#e9a23c"), [0, 0.76, 0.52], [Math.PI / 2, 0, 0]); for (const x of [-0.13, 0.13]) { add(pigeon, ball(0.075), plain("#ffffff"), [x, 0.85, 0.42]); add(pigeon, ball(0.04), plain("#17131d"), [x, 0.85, 0.48]); add(pigeon, new THREE.CylinderGeometry(0.02, 0.02, 0.2, 6), plain("#e0705a"), [x, 0.04, 0.05]); } const wings = [-1, 1].map((side) => { const g = new THREE.Group(); add(g, block(0.1, 0.34, 0.7, 0.05), dark, [side * 0.05, -0.1, -0.05]); g.position.set(side * 0.27, 0.5, 0); pigeon.add(g); return g; }); add(pigeon, block(0.26, 0.05, 0.4, 0.02), dark, [0, 0.36, -0.52]);
  const jar = new THREE.Group(); add(jar, new THREE.CylinderGeometry(0.36, 0.36, 0.8, 26), plain("#b3243c", { roughness: 0.08 }), [0, 0, 0]); add(jar, block(0.5, 0.36, 0.03, 0.02), plain("#fff8e6"), [0, -0.04, 0.36]); add(jar, ball(0.09), plain("#d8332e"), [0, -0.03, 0.39]);
  const lid = new THREE.Group(); add(lid, new THREE.CylinderGeometry(0.4, 0.4, 0.2, 30), plain("#e3b64a", { roughness: 0.2, metalness: 0.3 }), [0, 0, 0]); for (let i = 0; i < 24; i++) add(lid, block(0.03, 0.17, 0.03, 0.005), plain("#c4932e"), [Math.cos(i * 0.262) * 0.4, 0, Math.sin(i * 0.262) * 0.4]);
  lid.children.forEach((piece) => (piece.castShadow = false));
  const hot = (lid.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
  const ring = swarm(36, ball(0.018), glow("#ffffff")), water = swarm(60, new THREE.SphereGeometry(0.05, 8, 6), plain("#9fe0f5", { roughness: 0.1 })), stream = add(new THREE.Group(), new THREE.CylinderGeometry(0.07, 0.07, 1, 12), plain("#a8e2f5", { roughness: 0.05 }), [0, 0, 0]), steam = swarm(18, ball(0.16), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.25, depthWrite: false }));
  const birds = swarm(44, new THREE.BoxGeometry(1, 0.05, 0.3).translate(0.5, 0, 0), plain("#ffffff")), disc = add(new THREE.Group(), ball(9), glow("#fff2b0"), [0, 0, 0]), halo = add(new THREE.Group(), ball(12), new THREE.MeshBasicMaterial({ color: "#ffe28a", transparent: true, opacity: 0.25, depthWrite: false }), [0, 0, 0]);
  const trail = swarm(90, ball(0.075), glow("#ffd23f")), ruler = new THREE.Group(); add(ruler, block(4.6, 0.55, 0.12, 0.04), plain("#ffd23f"), [0, 0, 0]); for (let i = 0; i <= 24; i++) add(ruler, block(0.035, i % 4 ? 0.14 : 0.3, 0.02, 0.005), plain("#17131d"), [-2.16 + i * 0.18, 0.27 - (i % 4 ? 0.07 : 0.15), 0.07]);
  const label = picture(512, (c) => { c.fillStyle = "#ffd23f"; c.fillRect(0, 0, 512, 512); c.fillStyle = "#17131d"; c.font = "900 92px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("6 INCHES", 256, 256); }); label.repeat.set(1, 0.24); label.offset.set(0, 0.38); add(ruler, new THREE.PlaneGeometry(2.3, 0.27 * 2), new THREE.MeshBasicMaterial({ map: label }), [0, -0.5, 0.03]); add(ruler, block(2.5, 0.62, 0.06, 0.04), plain("#ffd23f"), [0, -0.5, -0.02]);
  for (const one of [disc, halo, steam, trail]) one.castShadow = false;
  const step = add(new THREE.Group(), block(6.4, 1.5, 2.2, 0.08), like("#d6c9b2", "stone"), [PARIS, 0.75, -0.5]);
  w.cast<THREE.Object3D>(step, city.set, room.set, remy, gran, ...folk, easel, brush, croissant, pigeon, jar, lid, ring, water, stream, steam, birds, disc, halo, trail, ruler);

  const P = (x: number) => PARIS + x, H = (x: number) => HOME + x;
  const see = (base: number, from: Vec, to: Vec, fov: number, shake = 0, t = 0) => w.look([base + from[0], from[1], from[2]], [base + to[0], to[1], to[2]], fov, shake, t);
  const suns = { morning: ["#4b93dc", "#ffe3bd", 3, "#ffe2b4", -22, 16, 14], noon: ["#2f86dc", "#cfe9fa", 3.6, "#fff6e2", 20, 30, 12], gold: ["#4a6fc4", "#ffb271", 2.9, "#ffc07a", 26, 11, 8], night: ["#0c1440", "#3c4890", 0.8, "#93a8ff", -14, 24, 14] } as const;
  const outside = (time: keyof typeof suns, t: number, focus: "terrace" | "tower" = "terrace") => {
    const [top, low, power, tint, x, y, z] = suns[time], big = focus === "tower", sun = w["sun"], lens = sun.shadow.camera;
    w.reset("day", PARIS, big ? TZ : 0); w.clouds.visible = false; city.set.visible = true;
    w.sky.material.uniforms.top.value.set(top); w.sky.material.uniforms.low.value.set(low); sun.intensity = power; sun.color.set(tint);
    const far = big ? 3 : 1; sun.position.set(P(x * far), y * far, (big ? TZ : 0) + z * far); frameShadow(big ? 82 : 26); lens.far = big ? 260 : 90; lens.updateProjectionMatrix();
    w.scene.fog = new THREE.Fog({ morning: "#f2e2cc", noon: "#d3e8f6", gold: "#f3bd92", night: "#2a3470" }[time], 150, 480);
    const dark = time === "night" ? 1 : time === "gold" ? 0.35 : 0; city.homes.forEach((home) => (home.emissiveIntensity = dark * 0.9)); city.globes.forEach((globe) => (globe.material as THREE.MeshBasicMaterial).color.set(dark ? "#fff0c0" : "#f4efe2"));
    // Never show the tower lit up at night: its lighting is protected by copyright. Moonlight only.
    for (const metal of [city.metal, city.skinTone]) { metal.emissive.set("#3a4a80"); metal.emissiveIntensity = time === "night" ? 0.25 : 0; }
    city.pose(0); city.boats.forEach((boat, i) => { boat.position.set(((t * (2.2 + i) * (i % 2 ? -1 : 1) + [-14, 26, 52][i] + 400) % 180) - 90, -4.7, -38 - i * 8); boat.rotation.y = i % 2 ? Math.PI : 0; });
  };
  const frameShadow = (r: number) => Object.assign(w["sun"].shadow.camera, { left: -r, right: r, top: r, bottom: -r });
  const inside = () => { w.reset("room", HOME); room.set.visible = true; const lens = w["sun"].shadow.camera; frameShadow(26); lens.far = 90; lens.updateProjectionMatrix(); w.sky.material.uniforms.top.value.set("#9ab0bc"); w.sky.material.uniforms.low.value.set("#ffe2b0"); w["sun"].color.set("#fff0d0"); w["sun"].intensity = 3; w["sun"].position.set(H(-5), 9, 12); hot.emissiveIntensity = 0; lid.scale.setScalar(1); jar.scale.setScalar(1); };
  const flock = (t: number, x: number, y: number, z: number, spread = 1) => fill(birds, (i) => { const k = i >> 1, side = i % 2 ? 1 : -1; spot.position.set(P(x + (((k * 0.618) % 1) * 30 - 15) * spread + t * 3), y + ((k * 0.377) % 1) * 9 * spread + Math.sin(t + k) * 0.5, z - ((k * 0.754) % 1) * 20 * spread); spot.rotation.set(0, side > 0 ? 0 : Math.PI, Math.sin(t * 11 + k) * 0.55 + 0.15); spot.scale.setScalar(0.85); });
  const bigSun = (x: number, y: number, z: number, size = 1) => { disc.visible = halo.visible = true; disc.position.set(P(x), y, z); halo.position.copy(disc.position); disc.scale.setScalar(size); halo.scale.setScalar(size); };
  /** The easel and which painting is on it: 0 straight, 1 Remy's way. */
  const stand = (x: number, z: number, turn: number, which = 0, wrong = false) => { easel.visible = true; easel.position.set(P(x), 0.08, z); easel.rotation.set(0, turn, 0); art.forEach((p, i) => (p.visible = i === which)); cross.visible = wrong; };
  const stroll = (t: number, skip = 0) => folk.slice(skip).forEach((who, i) => { const side = i % 2 ? 1 : -1; who.at(P(side * (2.6 + (i % 3) * 1.1)), -10 - i * 2.6 + (side * t * 0.8), side > 0 ? 0 : Math.PI, 0.08).mood("happy").run(t + i, 5, 0.35); });
  const flap = (a: number) => wings.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * a));
  const thumb = (up: number) => { remy.arms[1].rotation.set(-1.5 * up, 0, -0.18 * up); remy.elbows[1].rotation.x = -0.25 * up; };

  return [
    // On sunny days, the Eiffel Tower leans.
    (t, p) => {
      outside("morning", t, "tower"); stroll(t); flock(t, -12, 26, -40); const go = ease(p, 0, 1); city.pose(-7 * ease(p, 0.55, 0.95)); bigSun(92, 84, -260, 0.9);
      see(PARIS, [mix(-46, -14, go), mix(58, 34, go), mix(46, 18, go)], [mix(4, 0, go), mix(12, 29, go), TZ], 60);
    },
    // You'd never notice. But Remy did.
    (t, p) => {
      outside("morning", t); stroll(t); stand(-0.95, 1.4, Math.PI * 0 + 0.45); remy.at(P(0.95), 2.6, mix(2.5, 0.25, ease(p, 0.35, 0.55)), 0.08).mood(p > 0.5 ? "scared" : "calm"); arms(remy, 0.3, 0.12, 0.5);
      const close = ease(p, 0.4, 1); see(PARIS, [mix(0.6, 0.9, close), mix(3, 2.4, close), mix(10.8, 7.4, close)], [mix(0.1, 0.5, close), mix(4.6, 1.9, close), 0], 52);
    },
    // Remy is made up. The leaning isn't.
    (t, p) => {
      outside("morning", t); stroll(t, 2); remy.at(P(0), 1, 0, 0.08 + Math.abs(Math.sin(t * 7)) * 0.14 * (p < 0.45 ? 1 : 0)).mood(p > 0.5 ? "happy" : "laugh");
      if (p < 0.45) remy.arms[0].rotation.z = -2.6 + Math.sin(t * 13) * 0.3; else { remy.arms[1].rotation.set(0, 0, 2.2); remy.elbows[1].rotation.z = 0.5; remy.rotation.y = 0.3; remy.head.rotation.y = 0.35; }
      const tip = ease(p, 0.45, 0.8); city.pose(-9 * tip); see(PARIS, [-0.4, 2.1, 8.6], [0.2, mix(2.6, 5.4, tip), -6], mix(44, 58, tip));
    },
    // All he wants is one perfect painting.
    (t, p) => {
      outside("morning", t); stroll(t); stand(0.55, 0.4, 0); remy.at(P(-0.55), 2.3, Math.PI - 0.35, 0.08); remy.arms[0].rotation.x = -0.4; remy.elbows[0].rotation.x = -0.6;
      held(remy, 1, brush, [0, 0, 0]); remy.arms[1].rotation.set(-1.75 + Math.sin(t * 7) * 0.25, 0, -0.1 + Math.cos(t * 5) * 0.15); held(remy, 1, brush, [-0.9, 0, 0]);
      see(PARIS, [-0.5 + p * 0.6, 3.2, 9.6 - p * 0.9], [0.1, 5.6, -8], 52);
    },
    // Every morning. One eye shut. Thumb up.
    (t, p) => {
      outside("morning", t); stroll(t); remy.at(P(0), 2, 0, 0.08); if (p > 0.34) remy.face!.map = wink; remy.head.rotation.z = -0.14 * ease(p, 0.34, 0.45); thumb(ease(p, 0.66, 0.78)); held(remy, 0, brush, [0, 0, 0.2]); remy.arms[0].rotation.z = -0.2;
      if (p > 0.66) { remy.updateMatrixWorld(true); }
      see(PARIS, [0.3, 2.2, 6.9 - p * 1.5], [0, 2.15, 1], 42);
    },
    // And every noon, the painting was wrong.
    (t, p) => {
      outside("noon", t); stroll(t); stand(0.5, 0.6, 0, 0, p > 0.68); remy.at(P(-0.85), 2, mix(Math.PI - 0.4, 0.4, ease(p, 0.6, 0.72)), 0.08).mood("angry"); if (p > 0.66) { remy.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 2.3)); remy.elbows.forEach((e, i) => (e.rotation.z = (i ? 1 : -1) * 0.9)); } else thumb(1);
      city.pose(-6); see(PARIS, [0.2, 3, 9.8 - p], [0.05, 5.8, -8], 54);
    },
    // He blamed the easel.
    (t, p) => {
      outside("noon", t); stroll(t); stand(0.55, 0.6, 0.1, 0); const push = ease(p, 0.35, 0.62), wob = p < 0.55 ? Math.sin(t * 15) * 0.07 : 0; easel.rotation.z = wob + 0.1 * push;
      remy.at(P(-0.95), 1.5, 1.15, 0.08).mood("angry"); crouch(remy, 0.7); arms(remy, 1.15, -0.1, 0.3); croissant.visible = true; croissant.position.set(P(mix(-0.5, -0.12, push)), mix(0.9, 0.24, push), mix(1.7, 1.0, push)); croissant.rotation.set(0, 0.2, 0); croissant.scale.setScalar(0.95);
      see(PARIS, [-0.3, 2.1, 7.6 - p * 0.8], [-0.05, 1.75, 0.5], 46);
    },
    // He blamed the pigeon.
    (t, p) => {
      outside("noon", t); stroll(t); stand(0.55, 0.4, -0.1, 0); pigeon.visible = true; const off = ease(p, 0.72, 1); pigeon.position.set(P(0.55 + off * 2.5), 3.5 + off * 3.2, 0.5); pigeon.rotation.set(0, Math.sin(t * 4) > 0.3 ? -0.9 : -0.3, 0); pigeon.scale.setScalar(1.15); flap(off > 0 ? 1.3 + Math.sin(t * 34) * 0.8 : 0);
      remy.at(P(-1.05), 1.3, 0.95, 0.08).mood("angry"); remy.arms[1].rotation.set(-2 + Math.sin(t * 12) * 0.14, 0, 0); remy.arms[0].rotation.z = -0.5; remy.elbows[0].rotation.z = 1.6; remy.head.rotation.x = -0.2;
      see(PARIS, [-0.2, 2.6, 8.2 - p * 0.6], [-0.05, 2.7, 0], 46);
    },
    // Then Grandma's jam got stuck.
    (t, p) => {
      inside(); room.tap.visible = false; const pull = Math.sin(t * 20) * 0.05; gran.at(H(0.35 + pull), -1, 0, 0.55).mood("angry"); arms(gran, 1, -0.28, 0.5); jar.visible = lid.visible = true; jar.position.set(H(0.35 + pull), 1.9, 0.3); jar.rotation.set(0, 0, pull); lid.position.set(H(0.35 + pull), 2.38, 0.3); lid.rotation.set(0, pull * 3, pull);
      remy.at(H(-1.25), -1, 0.5, 0.3).mood("calm"); see(HOME, [0.2, 3.1, 8 - p * 0.9], [-0.1, 2.8, -0.5], 44);
    },
    // So she ran hot water on the metal lid.
    (t, p) => {
      inside(); room.tap.visible = true; gran.at(H(0.95), -1.15, -0.25, 0.6).mood("happy"); arms(gran, 1.25, -0.2, 0.4); jar.visible = lid.visible = true; jar.position.set(H(0), 2.02, 0.12); jar.rotation.set(0, 0, 0); lid.position.set(H(0), 2.5, 0.12); lid.rotation.set(0, 0, 0); hot.emissive.set("#ff6a20"); hot.emissiveIntensity = 0.5 * p;
      stream.visible = true; stream.position.set(H(0), 2.95, 0.1); stream.scale.set(1 + Math.sin(t * 30) * 0.1, 0.75, 1);
      fill(water, (i) => { const age = (t * 2.4 + i / 60) % 1, a = i * 2.399; spot.position.set(H(Math.cos(a) * (0.3 + age * 0.5)), 2.62 + age * 0.5 - age * age * 1.5, 0.12 + Math.sin(a) * (0.3 + age * 0.45)); });
      fill(steam, (i) => { const age = (t * 0.6 + i / 18) % 1; spot.position.set(H(Math.sin(i * 2 + t) * 0.5), 2.7 + age * 2, 0.3 + Math.cos(i) * 0.3); spot.scale.setScalar(0.6 + age * 1.6); });
      remy.at(H(-1.15), -1, 0.55, 0.3).mood("calm"); see(HOME, [-0.1, 3, 7.6 - p * 1], [0, 2.6, 0], 44);
    },
    // Pop.
    (t, p) => {
      inside(); room.tap.visible = false; gran.at(H(0.55), -1, -0.1, 0.55).mood("laugh"); arms(gran, 1.5, 0.1, 0.5); jar.visible = lid.visible = true; jar.position.set(H(0.1), 1.87, 0.35); jar.rotation.set(0, 0, 0); const up = clamp((p - 0.1) * 1.3); lid.position.set(H(0.1 - up * 0.5), 2.5 + Math.sin(up * Math.PI) * 2.1 + up * 0.1, 0.25 + up * 0.5); lid.rotation.set(up * 13, 0, up * 3);
      remy.at(H(-1.2), -1, 0.4, 0.3).mood(p > 0.15 ? "scared" : "calm"); remy.head.rotation.x = -0.35 * Math.sin(up * Math.PI); see(HOME, [0, 3, 7.6 - p * 0.5], [-0.1, 3, 0], 46, p > 0.08 && p < 0.25 ? 0.05 : 0, t);
    },
    // Metal grows a little when it's warm.
    (t, p) => {
      inside(); room.tap.visible = false; const grow = ease(p, 0.25, 0.75); lid.visible = true; lid.position.set(H(0), 3.5, 1.4); lid.rotation.set(1.2, 0, Math.sin(t * 1.5) * 0.06); lid.scale.setScalar(1.45 * (1 + grow * 0.2)); hot.emissive.set("#ff3c10"); hot.emissiveIntensity = grow * 0.38;
      fill(ring, (i) => { const a = (i / 36) * Math.PI * 2; spot.position.set(H(Math.cos(a) * 0.62), 3.56 + Math.sin(a) * 0.58, 1.72 - Math.sin(a) * 0.2); spot.scale.setScalar(1.3); });
      fill(steam, (i) => { const age = (t * 0.5 + i / 18) % 1; spot.position.set(H(Math.sin(i * 2) * 0.9), 3.3 + age * 2, 0.9); spot.scale.setScalar((0.6 + age * 1.5) * grow + 0.01); });
      gran.at(H(0.95), -1, -0.3, 0.1).mood("happy"); remy.at(H(-0.95), -1, 0.35, 0.35).mood("calm"); see(HOME, [0, 3.1, 7.2 - p * 0.4], [0, 2.75, 0], 44);
    },
    // Remy looked at the lid. Then he looked outside.
    (t, p) => {
      if (p < 0.52) { inside(); room.tap.visible = false; remy.at(H(0), 1.6, 0, 0.5).mood("calm"); arms(remy, 1.1, -0.2, 0.6); lid.visible = true; lid.position.set(H(0), 1.72, 2.3); lid.rotation.set(0.75, 0, 0); remy.head.rotation.x = 0.2; see(HOME, [0.2, 2.9, 6.3 - p], [0, 2.6, 1.5], 38); return; }
      outside("noon", t); stroll(t); const k = (p - 0.52) / 0.48; remy.at(P(0), 1.5, Math.PI, 0.08); remy.head.rotation.x = -0.3; held(remy, 1, lid, [Math.PI / 2, 0, 0], 0.55); lid.scale.setScalar(0.9); see(PARIS, [0.2, 2.1, 6.4 - k * 1.6], [0, 4.6, -10], 54);
    },
    // The tower is iron. Tons and tons of iron.
    (t, p) => {
      outside("noon", t, "tower"); flock(t, -6, 30, TZ + 20, 0.7); const climb = ease(p, 0, 1); see(PARIS, [mix(-9, 7, climb), mix(1.8, 15, climb), TZ + mix(27, 33, climb)], [0, mix(20, 38, climb), TZ], 64);
    },
    // And the sun only hits one side at a time.
    (t, p) => {
      outside("noon", t, "tower"); const shine = ease(p, 0.15, 0.7); city.pose(0, shine * 0.75); bigSun(25, 62, TZ - 20, 0.6 + Math.sin(t * 5) * 0.03);
      see(PARIS, [-3, 15, TZ + 108 - p * 6], [3, 36, TZ], 52);
    },
    // That side grows more than the other.
    (t, p) => {
      outside("noon", t, "tower"); const grow = ease(p, 0.15, 0.9); city.pose(-4 * grow, 0.75 + Math.sin(t * 6) * 0.12); see(PARIS, [mix(5, 9, p), 30, TZ + 42], [0, 36 + p * 3, TZ], 56);
    },
    // So the whole thing tips away from the sun.
    (t, p) => {
      outside("noon", t, "tower"); const tip = ease(p, 0.2, 0.85); city.pose(-34 * tip + Math.sin(t * 7) * tip * 0.7, 0.8 * (1 - tip * 0.3)); bigSun(26, 64, TZ - 30, 0.7); flock(t, -8 - tip * 8, 50, TZ + 14, 0.6);
      folk.forEach((who, i) => { who.at(P(-4.5 + i * 1.8), -14 + (i % 2) * 2, Math.PI, 0.08); arms(who, 2.7, 0.3, 0.2); });
      see(PARIS, [2, 6, 4 - p * 2], [-7, 31, TZ], 60, tip > 0.3 ? 0.12 : 0, t);
    },
    // Okay. Not that much.
    (t, p) => {
      outside("noon", t); const back = ease(p, 0.35, 0.55), jig = p > 0.5 ? Math.sin((p - 0.5) * 40) * 2.4 * Math.max(0, 1 - p) * 2 : 0; city.pose(-34 * (1 - back) + jig); remy.at(P(-0.2), 2.2, 0, 0.08).mood(p > 0.55 ? "laugh" : "calm"); arms(remy, 1.35, 0.5 - back * 0.55, 0.3); remy.head.rotation.y = -0.15;
      see(PARIS, [0.2, 2.6, 9.8], [-0.4, 3.4, -6], 62, p > 0.5 && p < 0.65 ? 0.08 : 0, t);
    },
    // In one day, the top can draw a curve about six inches wide.
    (t, p) => {
      outside("noon", t, "tower"); const k = ease(p, 0.12, 0.8), bend = (q: number) => [Math.cos(Math.PI * (1 - q)) * 2.15, Math.sin(Math.PI * q) * 1.5]; const tip = bend(k); city.pose(tip[0]); city.tower.position.z = TZ;
      // Seen from above the needle, with all of Paris underneath.
      fill(trail, (i) => { const q = i / 89, [x, z] = bend(q); spot.position.set(P(x), TALL + 0.35, TZ + 1.5 - z); spot.scale.setScalar(q <= k ? 1.35 : 0); });
      ruler.visible = p > 0.5; ruler.position.set(P(0), TALL + 0.4, TZ + 3.1); ruler.rotation.set(-0.75, 0, 0); ruler.scale.setScalar(ease(p, 0.5, 0.62));
      see(PARIS, [0.4, TALL + 8.6 - p, TZ + 9.2], [0, TALL - 2.2, TZ], 46);
    },
    // That's one croissant.
    (t, p) => {
      outside("noon", t); stroll(t); const bite = p > 0.68; remy.at(P(0), 2.2, 0, 0.08).mood(bite ? "laugh" : "happy"); arms(remy, 1.2, -0.24, 0.6); croissant.visible = true; croissant.position.set(P(0), 1.42 + (bite ? 0.16 : 0), 3.1); croissant.rotation.set(0, 0, Math.sin(t * 6) * 0.06); croissant.scale.setScalar(0.95);
      see(PARIS, [0.25, 2.3, 7.4 - p * 1.2], [0, 1.7, 2], 44);
    },
    // Then the sun goes down. The iron cools off.
    (t, p) => {
      outside("gold", t, "tower"); stroll(t); const down = ease(p, 0, 1); bigSun(-46, mix(40, 3, down), -300, 1.5); (disc.material as THREE.MeshBasicMaterial).color.set("#ffd07a"); city.pose(-7 * (1 - down * 0.5), 0.6 * (1 - down)); flock(t, -20, 30, -50);
      see(PARIS, [4, 15, 14 - p * 5], [-4, 29, TZ], 56);
    },
    // And the tower goes right back.
    (t, p) => {
      outside("night", t, "tower"); stroll(t); (disc.material as THREE.MeshBasicMaterial).color.set("#fff2b0"); city.pose(-3.5 * (1 - ease(p, 0.1, 0.6)));
      see(PARIS, [-5 + p * 2, 9, 12], [0, 30, TZ], 56);
    },
    // So Remy painted it his way.
    (t, p) => {
      outside("noon", t); stroll(t); stand(0.6, 0.3, -0.12, 1); remy.at(P(-0.95), 1.4, 1.5, 0.08).mood("laugh"); arms(remy, 1.5 + Math.sin(t * 15) * 0.5, -0.05, 0.3); held(remy, 1, brush, [0.9, 0, -0.9 + Math.sin(t * 15) * 0.4], 0.55);
      fill(trail, (i) => { const age = (t * 1.5 + i / 90) % 1, a = i * 2.399; spot.position.set(P(0.3 + Math.cos(a) * age * 1.5), 2.3 + Math.sin(a) * age * 1.4 - age * age, 0.7 + age); spot.scale.setScalar(i % 4 ? 0 : 1 - age * 0.6); });
      see(PARIS, [-0.4, 2.7, 8.4 - p * 0.9], [-0.05, 2.9, 0], 48);
    },
    // Everybody said, it's crooked.
    (t, p) => {
      outside("noon", t); stand(0.55, 1.9, 0, 1); step.visible = true; remy.at(P(-0.95), 2.3, 0.5, 0.08).mood("calm");
      folk.slice(0, 4).forEach((who, i) => { who.at(P([-1.75, -0.6, 0.55, 1.75][i]), [0.1, -0.5, -0.5, 0.1][i], [0.45, 0.2, -0.1, -0.45][i], 1.5).mood(i === 3 ? "angry" : "laugh"); who.head.rotation.z = 0.5 * ease(p, 0.25 + i * 0.07, 0.45 + i * 0.07); });
      see(PARIS, [0, 3.3, 10.6 - p * 0.9], [0, 3, 0], 50);
    },
    // No, said Remy. It's noon.
    (t, p) => {
      outside("noon", t); stand(0.85, 0.3, -0.12, 1); remy.at(P(-0.65), 2, 0.1, 0.08).mood(p > 0.5 ? "laugh" : "happy"); remy.arms[0].rotation.z = -0.55; remy.elbows[0].rotation.z = 1.7; if (p > 0.3) { remy.arms[1].rotation.set(-0.2, 0, 2.5); }
      const lean = ease(p, 0.45, 0.62); city.pose(-15 * lean + Math.sin(t * 8) * lean * 0.5); bigSun(34, 62, -230, 0.8); pigeon.visible = true; pigeon.position.set(P(0.85), 3.42, 0.35); pigeon.rotation.set(0, -0.4, 0.3 * lean); flap(0);
      see(PARIS, [-0.2, 2.9, 9.9 - p * 0.8], [-0.05, 3, -6], 62);
    },
  ];
}
