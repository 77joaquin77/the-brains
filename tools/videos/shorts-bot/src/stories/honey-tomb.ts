// "A food that could outlast you": a pot is dug up at sunset, and we go back to the boy who always tapped the lid twice.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { arms, clamp, ease, fill, mix, sit, spot, swarm } from "../act";
import { Actor, World, add, ball, block, glow, paint, person, picture, type Look, type Shot, type Vec } from "../world";

const NILE = 9600, DIG = 10800, HALL = 12000, HIVE = 12900, GOLD = 13800;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const plain = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => paint(color, { roughness: 0.5, userData: { finish: "none" }, ...extra });
const like = (color: string, finish: string, extra: THREE.MeshStandardMaterialParameters = {}) => paint(color, { userData: { finish }, ...extra });
const wide = (color: string, finish: string, width: number) => paint(color, { roughness: 0.9, userData: { finish, width } });
const haze = (color: string, opacity: number, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false, ...extra });
/** An even scatter from 0 to 1, the same every time. */
const dice = (i: number, k = 1) => (Math.abs(Math.sin(i * 12.9898 * k + k * 78.233)) * 43758.5453) % 1;
const join = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts.map((part) => { const g = part.index ? part.toNonIndexed() : part; g.deleteAttribute("uv"); return g; }))!;
const stick = (a: THREE.Vector3, b: THREE.Vector3, r: number, tip = r) => new THREE.CylinderGeometry(tip, r, a.distanceTo(b), 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
/** Ground that follows a height, in small pieces. */
function land(set: THREE.Object3D, w: number, d: number, piece: number, z: number, high: (x: number, z: number) => number, material: THREE.Material) {
  const g = new THREE.PlaneGeometry(w, d, Math.round(w / piece), Math.round(d / piece)).rotateX(-Math.PI / 2).translate(0, 0, z), at = g.attributes.position;
  for (let i = 0; i < at.count; i++) at.setY(i, high(at.getX(i), at.getZ(i)));
  g.computeVertexNormals(); const mesh = add(set, g, material, [0, 0, 0]); mesh.castShadow = false; return mesh;
}
const dune = (x: number, z: number) => { const ridge = (a: number) => 1 - Math.abs(Math.sin(a)); return 5.5 * ridge(x * 0.021 + z * 0.034 + Math.sin(z * 0.02) * 0.9) ** 1.6 + 2.4 * ridge(x * 0.06 - z * 0.045 + 2) ** 1.5 + 0.25 * Math.sin(x * 0.5 + z * 0.2); };

/** A pyramid of real courses of stone, or smooth and white as when it was new. */
const courses = (size: number, tall: number, n: number) => join(Array.from({ length: n }, (_, i) => { const w = size * (1 - i / n), h = tall / n; return new THREE.BoxGeometry(w * (1 + (dice(i) - 0.5) * 0.012), h * 1.02, w * (1 + (dice(i, 2) - 0.5) * 0.012), Math.max(1, Math.round(w / 8)), 1, Math.max(1, Math.round(w / 8))).translate((dice(i, 3) - 0.5) * 0.25, h * (i + 0.5), 0); }));
const smooth = (size: number, tall: number) => { const g = new THREE.ConeGeometry(size * 0.7071, tall, 4, 12).toNonIndexed().rotateY(Math.PI / 4).translate(0, tall / 2, 0); g.computeVertexNormals(); return g; };
const PYRAMIDS = [[-6, -190, 120, 76], [-98, -260, 108, 70], [78, -285, 84, 52], [34, -150, 24, 14], [47, -153, 20, 12]];

function palms(set: THREE.Object3D, rows: number[][]) {
  const bend = (y: number) => V(Math.sin(y * 0.22) * 0.7, y, 0), trunk = join(Array.from({ length: 11 }, (_, i) => stick(bend(i * 0.62), bend(i * 0.62 + 0.66), 0.27 - i * 0.008, 0.2 - i * 0.006)));
  const leaves: THREE.BufferGeometry[] = []; const top = bend(6.85);
  for (let i = 0; i < 15; i++) { const a = i * 2.4, rise = 0.9 - (i / 15) * 1.1, at = (s: number) => V(Math.cos(a) * s * 3.1, rise * s * 1.9 - s * s * 2.3, Math.sin(a) * s * 3.1).add(top); for (let k = 0; k < 6; k++) leaves.push(stick(at(k / 6), at((k + 1) / 6), 0.035)); const points: number[] = [], index: number[] = []; for (let k = 0; k <= 12; k++) { const p = at(k / 12), w = Math.sin((k / 12) * 2.9 + 0.15) * 0.42; for (const s of [-1, 0, 1]) points.push(p.x - Math.sin(a) * w * s, p.y - Math.abs(s) * w * 0.55, p.z + Math.cos(a) * w * s); if (k < 12) for (const s of [0, 1]) { const b = k * 3 + s; index.push(b, b + 3, b + 1, b + 1, b + 3, b + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); g.setIndex(index); g.computeVertexNormals(); leaves.push(g); }
  for (const [shape, skin] of [[trunk, like("#9a7248", "bark")], [join(leaves), plain("#5f9a3c", { side: THREE.DoubleSide, roughness: 0.6 })]] as const) { const many = fill(swarm(rows.length, shape, skin), (i) => { const [x, y, z, s] = rows[i]; spot.position.set(x, y - 0.1, z); spot.rotation.y = i * 2.1; spot.scale.setScalar(s); }); many.castShadow = many.receiveShadow = true; set.add(many); }
  set.add(fill(swarm(rows.length * 5, ball(0.17), plain("#a5552a")), (i) => { const [x, y, z, s] = rows[Math.floor(i / 5)], a = Math.floor(i / 5) * 2.1, out = top.x * s; spot.position.set(x + Math.cos(a) * out + Math.cos(i * 1.3) * 0.3 * s, y + 6.4 * s, z - Math.sin(a) * out + Math.sin(i * 1.3) * 0.3 * s); spot.scale.setScalar(s); }));
}

/** Little picture-signs of our own: sun, wave, bird, eye, pot, bee. */
const SIGNS: ((c: CanvasRenderingContext2D) => void)[] = [
  (c) => { c.beginPath(); c.arc(0, 0, 20, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); },
  (c) => { for (const y of [-12, 4, 20]) { c.beginPath(); c.moveTo(-26, y); for (let i = 1; i < 7; i++) c.lineTo(-26 + i * 9, y + (i % 2 ? -9 : 0)); c.stroke(); } },
  (c) => { c.beginPath(); c.ellipse(0, 0, 20, 11, 0.3, 0, 7); c.fill(); c.beginPath(); c.arc(-17, -15, 8, 0, 7); c.fill(); c.beginPath(); c.moveTo(0, 8); c.lineTo(0, 27); c.lineTo(-8, 27); c.stroke(); },
  (c) => { c.beginPath(); c.moveTo(-20, 24); c.lineTo(20, 24); c.lineTo(0, -22); c.closePath(); c.stroke(); },
  (c) => { c.beginPath(); c.moveTo(-9, -22); c.lineTo(9, -22); c.lineTo(17, 2); c.lineTo(8, 25); c.lineTo(-8, 25); c.lineTo(-17, 2); c.closePath(); c.fill(); },
  (c) => { c.beginPath(); c.ellipse(0, 8, 9, 17, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 15, -6, 14, 7, s * -0.5, 0, 7); c.stroke(); } },
];
const mural = (wall: string, inks: string[], seed = 0) => picture(1024, (c) => {
  c.fillStyle = wall; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 900; i++) { c.fillStyle = dice(i, 3) < 0.5 ? "rgba(90,50,20,.06)" : "rgba(255,240,210,.1)"; c.fillRect(dice(i) * 1024, dice(i, 2) * 1024, 4 + dice(i, 4) * 26, 2 + dice(i, 5) * 10); }
  for (let y = 0; y < 8; y++) { if (y % 4 === 3) { for (let x = 0; x < 32; x++) { c.fillStyle = inks[x % inks.length]; c.fillRect(x * 32, y * 128 + 30, 28, 62); } continue; } for (let x = 0; x < 9; x++) { c.save(); c.translate(62 + x * 113, y * 128 + 66); c.scale(1.5, 1.5); c.lineWidth = 5; c.fillStyle = c.strokeStyle = inks[(x + y * 2 + seed) % inks.length]; SIGNS[Math.floor(dice(x * 7 + y * 13 + seed, 2) * SIGNS.length)](c); c.restore(); } }
});

/** A river city when the pyramids were new and white. */
function nile() {
  const set = new THREE.Group(), town = new THREE.Group(), fresh = new THREE.Group(), worn = new THREE.Group(), sand = wide("#dfb06c", "sand", 9), stone = wide("#dcc39a", "stone", 7), green = wide("#7fa544", "grass", 7);
  const ground = (x: number, z: number) => z > -15 ? 0 : z > -19 ? mix(-3.4, 0, (z + 19) / 4) : z > -62 ? -3.4 : z > -92 ? -5.6 : z > -98 ? mix(-3.2, -5.6, (z + 98) / 6) : -3.2 + ease(-z, 118, 150) * dune(x, z) * 0.9;
  land(set, 460, 76, 2, -24, ground, sand); land(set, 460, 300, 4, -240, ground, sand);
  add(set, new THREE.PlaneGeometry(460, 34, 92, 8), plain("#2f93a8", { roughness: 0.1 }), [0, -4.1, -78], [-Math.PI / 2, 0, 0]).castShadow = false;
  set.add(fill(swarm(360, new THREE.BoxGeometry(1, 0.02, 0.12), plain("#a9e0e0", { roughness: 0.2 })), (i) => { spot.position.set((dice(i) * 2 - 1) * 90, -4.06, -63 - dice(i, 2) * 30); spot.scale.x = 1 + dice(i, 3) * 3; }));
  for (const [z, d] of [[-60.5, 5], [-104, 14]]) add(set, new THREE.PlaneGeometry(460, d, 92, 3), green, [0, z > -70 ? -3.33 : -3.1, z], [-Math.PI / 2, 0, 0]).castShadow = false;
  for (const [x, z, size, tall] of PYRAMIDS) { add(fresh, smooth(size, tall), wide("#e2d2ac", "stone", 9), [x, -3.4, z], [0, 0.62, 0]); add(fresh, smooth(size * 0.13, tall * 0.13), like("#f0b93a", "none", { metalness: 0.7, roughness: 0.2 }), [x, -3.3 + tall * 0.875, z], [0, 0.62, 0]); add(worn, courses(size, tall, size > 50 ? 46 : 14), wide("#cf9f62", "stone", 6), [x, -3.4, z], [0, 0.62, 0]); }
  set.add(fresh, worn);
  // Flat-roofed mud-brick houses, street after street down to the river.
  const wall = (tone: string, k: number) => new THREE.MeshStandardMaterial({ roughness: 0.95, userData: { finish: "none" }, map: picture(256, (c) => { c.fillStyle = tone; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { c.fillStyle = dice(i, k + 2) < 0.5 ? "rgba(110,70,30,.1)" : "rgba(255,240,210,.14)"; c.fillRect(dice(i, 5) * 256, dice(i, 6) * 256, 6 + dice(i) * 26, 3 + dice(i, 2) * 7); } c.fillStyle = "rgba(120,80,40,.35)"; c.fillRect(0, 128, 256, 5); for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { if (y && x === k % 3) { c.fillStyle = ["#2f8a94", "#b8482f", "#7a5230"][k % 3]; c.fillRect(x * 84 + 24, 168, 42, 88); continue; } c.fillStyle = "#4a3320"; c.fillRect(x * 84 + 32, y * 128 + 38, 25, 34); c.fillStyle = "rgba(255,245,220,.6)"; c.fillRect(x * 84 + 29, y * 128 + 33, 31, 5); } }) });
  const rows: number[][] = []; for (let r = 0; r < 7; r++) for (let k = -20; k <= 20; k++) { const x = k * 6.1 + (r % 2) * 2.6 + dice(k + r * 50) * 1.4, z = -24 - r * 5.4; if (Math.abs(x - 2) < 3.2 || (x > 12 && x < 36 && r > 1) || dice(k * 3 + r, 4) < 0.1) continue; rows.push([x, z, 4.3 + dice(k + r, 2) * 1.3, 3 + Math.floor(dice(k * 5 + r, 3) * 3) * 1.5, 4]); }
  ["#e8c692", "#dcb47c", "#f0d8ac", "#d2a46c"].forEach((tone, k) => { const mine = rows.filter((_, i) => i % 4 === k), put = (i: number) => { const [x, z, w, h, d] = mine[i]; spot.position.set(x, -3.4, z); spot.scale.set(w, h, d); }; const body = fill(swarm(mine.length, new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), wall(tone, k)), put), rim = fill(swarm(mine.length * 4, new THREE.BoxGeometry(1, 1, 1), plain(tone, { roughness: 0.95 })), (i) => { const [x, z, w, h, d] = mine[i >> 2], e = i % 4; spot.position.set(x + (e === 0 ? w / 2 : e === 1 ? -w / 2 : 0), h - 3.25, z + (e === 2 ? d / 2 : e === 3 ? -d / 2 : 0)); spot.scale.set(e < 2 ? 0.3 : w + 0.3, 0.55, e < 2 ? d + 0.3 : 0.3); }); body.castShadow = body.receiveShadow = rim.castShadow = true; town.add(body, rim); if (k < 3) { const shade = fill(swarm(Math.ceil(mine.length / 2), new THREE.BoxGeometry(1, 0.08, 1), like(["#d9583a", "#2f95a0", "#f2c14b"][k], "cloth")), (i) => { const [x, z, w, h, d] = mine[i * 2]; spot.position.set(x, h - 1.6, z); spot.scale.set(w * 0.62, 1, d * 0.62); spot.rotation.z = 0.08; }); shade.castShadow = true; town.add(shade); } });
  // The temple: a painted gate, columns, tall needles and flags.
  const temple = new THREE.Group(), paintwork = new THREE.MeshStandardMaterial({ map: mural("#ecd2a0", ["#2f8a94", "#b8482f", "#2f4f8a", "#c98a2a"]), roughness: 0.9, userData: { finish: "none" } });
  for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.58, 0.72, 11, 4, 6).toNonIndexed().rotateY(Math.PI / 4); g.computeVertexNormals(); add(temple, g, like("#e6c891", "stone"), [s * 5.2, 5.5, 0]).scale.set(8, 1, 3.4); add(temple, new THREE.PlaneGeometry(6, 8.4), paintwork, [s * 5.2, 5.2, 2.05], [-0.045, 0, 0]); add(temple, block(7.2, 0.6, 3.2, 0.1), like("#2f8a94", "grain"), [s * 5.2, 11.2, 0]); for (const d of [-1.8, 1.8]) { add(temple, new THREE.CylinderGeometry(0.1, 0.13, 15, 8), like("#8a5a38", "wood"), [s * 5.2 + d, 7.5, 2.5]); add(temple, block(1.8, 0.75, 0.05, 0.02), like(d > 0 ? "#d9402f" : "#f2c14b", "cloth"), [s * 5.2 + d + 0.95, 14.4, 2.5]); } add(temple, smooth(0.9, 1), like("#f0b93a", "none", { metalness: 0.7, roughness: 0.2 }), [s * 2.6, 10.2, 5]); const needle = new THREE.CylinderGeometry(0.62, 0.9, 10.2, 4).toNonIndexed().rotateY(Math.PI / 4); needle.computeVertexNormals(); add(temple, needle, like("#e0a884", "stone"), [s * 2.6, 5.1, 5]); }
  add(temple, block(4, 1.4, 2.6, 0.1), like("#e6c891", "stone"), [0, 8, 0]); temple.position.set(24, -3.4, -40); town.add(temple);
  const river: number[][] = []; for (let i = 0; i < 90; i++) river.push([(dice(i) * 2 - 1) * 105, -3.3, i % 2 ? -58.8 - dice(i, 2) * 2.5 : -99 - dice(i, 2) * 10, 0.8 + dice(i, 3) * 0.5]); for (const [x, z] of [[-9, -19], [9.5, -19.5], [-17, -20], [18, -20], [1, -33], [3.4, -42], [0.6, -52]]) river.push([x, -3.4, z, 1]); palms(town, river);
  const boats = [0, 1, 2, 3].map((i) => { const boat = new THREE.Group(), hull = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); add(boat, hull, like("#a8743f", "wood", { side: THREE.DoubleSide }), [0, 0.7, 0]).scale.set(4.6, 1.2, 1.1); for (const s of [-1, 1]) add(boat, stick(V(s * 4, 0.3, 0), V(s * 5.3, 2.2, 0), 0.22, 0.1), like("#c9964f", "wood"), [0, 0, 0]); add(boat, new THREE.CylinderGeometry(0.1, 0.13, 7.4, 8), like("#7a5230", "wood"), [0, 4, 0]); const s = new THREE.Shape(); s.moveTo(-2.4, 0); s.lineTo(2.4, 0); s.quadraticCurveTo(1.9, 2.4, 2.1, 4.9); s.lineTo(-2.1, 4.9); s.quadraticCurveTo(-1.9, 2.4, -2.4, 0); add(boat, new THREE.ShapeGeometry(s, 8), like(["#fff1d4", "#e0603c", "#fff1d4", "#3a9aa4"][i], "cloth", { side: THREE.DoubleSide }), [0.1, 2.2, 0.2]); town.add(boat); return boat; });
  // Nub's roof terrace.
  const near = new THREE.Group(); add(near, new THREE.BoxGeometry(17, 0.3, 22, 9, 1, 11), like("#d9b27c", "stone"), [0, -0.1, 0]); for (const s of [-1, 1]) { add(near, block(5.6, 0.85, 0.5, 0.08), like("#ecd2a0", "stone"), [s * 5.3, 0.42, -6.4]); add(near, block(0.5, 0.85, 16, 0.08), like("#ecd2a0", "stone"), [s * 8, 0.42, 1]); add(near, new THREE.CylinderGeometry(0.1, 0.12, 4.6, 8), like("#8a5a38", "wood"), [-6.1 + s * 1.9, 2.3, -4.6]); for (let i = 0; i < 4; i++) { add(near, pot(0.42), like(["#c8743f", "#b5582f", "#d99a5a"][i % 3], "grain"), [s * (3.3 + i * 0.85), 0.05, -5.3 + (i % 2) * 0.5]).scale.setScalar(1 + (i % 3) * 0.25); } }
  for (let i = 0; i < 4; i++) add(near, new THREE.BoxGeometry(1.12, 0.06, 2.6, 2, 1, 3), like(i % 2 ? "#fff1d4" : "#d9583a", "cloth"), [-7.8 + i * 1.12, 4.62 - Math.sin((i / 3) * Math.PI) * 0.2, -4.6], [0.12, 0, 0]);
  town.add(near); set.add(town); set.position.x = NILE; return { set, town, near, fresh, worn, boats };
}
/** An unglazed clay pot about one unit tall. */
function pot(r = 0.42) { const line = [[0.01, 0], [0.5, 0], [0.62, 0.06], [0.9, 0.3], [1, 0.52], [0.93, 0.72], [0.66, 0.88], [0.6, 0.94], [0.72, 1], [0.6, 1.0], [0.52, 0.93]]; return new THREE.LatheGeometry(new THREE.SplineCurve(line.map(([x, y]) => new THREE.Vector2(x * r, y))).getPoints(34).map((q) => new THREE.Vector2(Math.max(0.001, q.x), q.y)), 34); }

/** The same place, thousands of years later, at sunset. */
function digSite() {
  const set = new THREE.Group(), sand = wide("#d6a972", "sand", 9), wood = like("#a87a4a", "wood"), canvas = like("#efe2c4", "cloth", { side: THREE.DoubleSide }), stone = wide("#cda26c", "stone", 5);
  const high = (x: number, z: number) => { const far = ease(Math.hypot(x, z + 3), 15, 48), trench = Math.abs(x) < 3.4 && z < -6 && z > -24 ? -2.6 : 0; return far * (dune(x, z) * 1.15 - 0.4) + trench; };
  land(set, 420, 120, 1.6, -42, high, sand); land(set, 520, 330, 5, -262, (x, z) => high(x, z) - 0.1, sand);
  for (const [x, z, size, tall] of PYRAMIDS) add(set, courses(size, tall, size > 50 ? 50 : 15), wide("#c9a070", "stone", 6), [x + 10, -1, z + 20], [0, 0.55, 0]);
  // A trench with steps and a doorway, and broken columns standing in the sand.
  for (const s of [-1, 1]) add(set, new THREE.BoxGeometry(0.4, 2.9, 18, 1, 2, 9), stone, [s * 3.3, -1.3, -15]); for (let i = 0; i < 6; i++) add(set, new THREE.BoxGeometry(6.2, 0.5, 0.9), stone, [0, -0.35 - i * 0.44, -6.6 - i * 0.8]);
  for (const s of [-1, 1]) add(set, block(1.3, 4.4, 1.2, 0.08), stone, [s * 2.2, -0.5, -23]); add(set, block(6.2, 1.1, 1.5, 0.08), stone, [0, 2.2, -23]); add(set, new THREE.BoxGeometry(3.4, 4, 0.4), plain("#1a1016"), [0, -0.6, -23.6]);
  [[-7.5, -12, 4.6], [-7.2, -18, 6.4], [-8, -24, 3.1], [7.6, -13, 5.8], [7.4, -19, 2.8], [8, -25, 7]].forEach(([x, z, h], i) => { for (let k = 0; k < Math.round(h); k++) add(set, new THREE.CylinderGeometry(0.92 - k * 0.02, 0.95 - k * 0.02, 0.98, 20), wide("#d8ae78", "stone", 5), [x + (dice(i * 9 + k) - 0.5) * 0.08, k + 0.4, z], [0, k, 0]); if (i % 2) add(set, new THREE.CylinderGeometry(1.5, 0.92, 1, 20), wide("#d8ae78", "stone", 5), [x, Math.round(h) + 0.35, z]); });
  for (const [x, z, a] of [[-13.5, -7, 0.5], [14, -8.5, -0.5], [-20, -18, 0.3]]) { const tent = new THREE.Group(), roof = new THREE.BufferGeometry(); roof.setAttribute("position", new THREE.Float32BufferAttribute([-3, 1.9, 2.6, -3, 1.9, -2.6, 0, 4.2, 2.6, 0, 4.2, -2.6, 3, 1.9, 2.6, 3, 1.9, -2.6], 3)); roof.setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5]); const flat = roof.toNonIndexed(); flat.computeVertexNormals(); add(tent, flat, canvas, [0, 0, 0]); for (const s of [-1, 1]) { add(tent, new THREE.BoxGeometry(0.05, 1.9, 5.2, 1, 2, 4), canvas, [s * 3, 0.95, 0]); add(tent, new THREE.CylinderGeometry(0.07, 0.07, 4.3, 8), wood, [0, 2.1, s * 2.6]); } tent.position.set(x, 0, z); tent.rotation.y = a; set.add(tent); }
  const crates: number[][] = [[-5.6, -4.6, 1], [-6.7, -4.9, 1.1], [-5.9, -4.7, 0.8, 1], [6.2, -5, 1.2], [7.4, -4.4, 0.9], [-9, -3, 1]]; crates.forEach(([x, z, s, up = 0], i) => { add(set, block(s, s, s, 0.03), like("#b98a55", "wood"), [x, s / 2 + up, z], [0, i * 0.5, 0]); });
  const rope = like("#f4ead2", "cloth"); for (const x of [-4.4, 4.4]) for (let i = 0; i < 6; i++) { add(set, new THREE.CylinderGeometry(0.05, 0.05, 1, 6), wood, [x, 0.4, -5.6 - i * 3.6]); if (i < 5) add(set, stick(V(x, 0.8, -5.6 - i * 3.6), V(x, 0.8, -9.2 - i * 3.6), 0.02), rope, [0, 0, 0]); }
  const lamps: Vec[] = [[-4.4, 1.3, -5.4], [4.4, 1.3, -5.4], [-4.4, 1.3, -12.8], [4.4, 1.3, -12.8], [-10.6, 2.2, -5], [11, 2.2, -6]]; lamps.forEach(([x, y, z]) => { add(set, new THREE.CylinderGeometry(0.16, 0.16, 0.34, 12), glow("#ffd27a"), [x, y, z]); add(set, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 12), plain("#3a3236"), [x, y + 0.2, z]); add(set, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 12), plain("#3a3236"), [x, y - 0.2, z]); add(set, new THREE.CylinderGeometry(0.04, 0.05, y, 6), wood, [x, y / 2 - 0.1, z]); });
  // Broken pots and small stones.
  set.add(fill(swarm(150, new THREE.IcosahedronGeometry(0.14, 1), wide("#b98852", "rock", 2)), (i) => { const a = i * 2.4, r = 3.4 + dice(i) * 13; spot.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r * 0.7 - 2); spot.scale.set(1 + dice(i, 2) * 1.6, 0.6 + dice(i, 3), 1 + dice(i, 4)); }));
  for (const [x, z, a, b] of [[-3.6, -2.2, 1.3, 0.4], [3.9, -2.6, 0.4, 1.2], [3, -3.6, 1.5, 0]]) add(set, pot(0.4), like("#b5683a", "grain", { side: THREE.DoubleSide }), [x, 0.15, z], [a, b, 0]);
  const rows: number[][] = [[-24, 0.5, -24, 1.1], [-27, 0.7, -27, 0.9], [26, 0.6, -28, 1.2], [29, 0.8, -25, 0.95]]; palms(set, rows); set.position.x = DIG; return set;
}

/** The tomb: painted walls, giant columns, shafts of light. It goes back a long way. */
function hall() {
  const set = new THREE.Group(), stone = wide("#c99a62", "stone", 5), wallArt = mural("#e2bb80", ["#1f7f8c", "#a83a28", "#27488a", "#3a2a1c"]), skin = new THREE.MeshStandardMaterial({ map: wallArt, roughness: 0.95, userData: { finish: "none" } });
  add(set, new THREE.BoxGeometry(26, 0.3, 60, 13, 1, 30), like("#b98a58", "stone"), [0, -0.15, -18]);
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) add(set, new THREE.PlaneGeometry(11, 11, 4, 4), skin, [s * 11, 5.5, 4 - i * 11], [0, -s * Math.PI / 2, 0]).castShadow = false; for (let i = 0; i < 5; i++) { const z = -5 - i * 7.5, x = s * 5.6; add(set, new THREE.CylinderGeometry(1.5, 1.6, 0.5, 26), stone, [x, 0.25, z]); add(set, new THREE.CylinderGeometry(1.02, 1.2, 8.4, 26, 6), stone, [x, 4.6, z]); for (const [y, c] of [[2, "#1f7f8c"], [2.5, "#a83a28"], [7.3, "#27488a"], [7.8, "#d9a02f"]] as const) add(set, new THREE.CylinderGeometry(1.2 - y * 0.018, 1.21 - y * 0.018, 0.34, 26), like(c, "grain"), [x, y, z]); add(set, new THREE.CylinderGeometry(1.9, 1.02, 1.7, 26), like("#2f8a7a", "grain"), [x, 9.5, z]); add(set, block(3, 0.9, 3, 0.05), stone, [x, 10.8, z]); } }
  for (const s of [-1, 1]) add(set, new THREE.BoxGeometry(2.8, 1.5, 40, 2, 1, 20), stone, [s * 5.6, 12, -20]);
  add(set, new THREE.PlaneGeometry(23, 14, 6, 4), skin, [0, 7, -44]); const gold = like("#f0b93a", "none", { metalness: 0.65, roughness: 0.25 }), blue = like("#27589a", "grain");
  // A king in gold at the far end, sitting very still.
  const king = new THREE.Group(); add(king, block(5, 2.6, 4.4, 0.1), stone, [0, 1.3, 0]); add(king, block(3, 2.6, 2.4, 0.2), gold, [0, 3.7, 0.3]); add(king, block(3, 3.6, 1.7, 0.4), gold, [0, 6, -0.5]); add(king, block(1.8, 1.9, 1.6, 0.5), gold, [0, 8.8, -0.3]); for (const s of [-1, 1]) { add(king, block(0.85, 3.2, 1.1, 0.3), gold, [s * 1.85, 5.9, -0.3]); add(king, block(1, 2.6, 1.1, 0.2), gold, [s * 0.75, 3.1, 1.8]); add(king, block(0.7, 2.4, 1.2, 0.2), blue, [s * 1.15, 8.3, -0.4]); add(king, ball(0.14), plain("#1b1420"), [s * 0.4, 8.95, 0.5]); } for (let i = 0; i < 5; i++) add(king, new THREE.CylinderGeometry(1.1 + i * 0.11, 1.15 + i * 0.11, 0.18, 24), i % 2 ? blue : gold, [0, 9.95 - i * 0.16, -0.3]); add(king, block(2.2, 0.1, 0.5, 0.04), plain("#1b1420"), [0, 8.4, 0.52]).scale.x = 0.4; king.position.set(0, 0, -38); set.add(king);
  // Shelves of snacks, a low table and baskets.
  const clay = like("#c8743f", "grain"), jars: number[][] = []; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) jars.push([s * (8.2 + (i % 3) * 0.9), 0, -0.8 - Math.floor(i / 3) * 1.1, 0.95 + dice(i) * 0.7]); const many = fill(swarm(jars.length, pot(), clay), (i) => { const [x, y, z, s] = jars[i]; spot.position.set(x, y, z); spot.scale.setScalar(s); }); many.castShadow = true; set.add(many);
  const table = new THREE.Group(); add(table, block(3.6, 0.16, 1.3, 0.04), like("#9a6a3c", "wood"), [0, 0.72, 0]); for (const x of [-1.6, 1.6]) for (const z of [-0.45, 0.45]) add(table, block(0.16, 0.7, 0.16, 0.03), like("#7a5230", "wood"), [x, 0.35, z]); set.add(table);
  for (const s of [-1, 1]) for (const z of [-1.5, -12.5, -27.5]) { add(set, new THREE.CylinderGeometry(0.34, 0.14, 0.4, 14), gold, [s * 3.9, 2.5, z]); add(set, new THREE.CylinderGeometry(0.07, 0.1, 2.4, 8), gold, [s * 3.9, 1.2, z]); }
  const fires = swarm(6, new THREE.ConeGeometry(0.26, 0.9, 10), glow("#ffb640")), beams = new THREE.Group(); set.add(fires, beams); const shaft = picture(256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#fff"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); const s = c.createLinearGradient(0, 0, 256, 0); s.addColorStop(0, "#000"); s.addColorStop(0.5, "rgba(0,0,0,0)"); s.addColorStop(1, "#000"); c.fillStyle = s; c.fillRect(0, 0, 256, 256); });
  for (let i = 0; i < 5; i++) add(beams, new THREE.PlaneGeometry(2.6, 17), haze("#ffe2a4", 0.26, { map: shaft, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), [-2 + (i % 2) * 3, 7, -7 - i * 7], [0, 0, -0.42]).castShadow = false;
  set.position.x = HALL; const burn = (t: number) => fill(fires, (i) => { spot.position.set((i % 2 ? 1 : -1) * 3.9, 3, [-1.5, -12.5, -27.5][i >> 1]); spot.scale.set(1 + Math.sin(t * 13 + i) * 0.1, 1 + Math.sin(t * 17 + i * 2) * 0.2, 1); }); return { set, table, burn };
}

/** Inside a hive as big as a city: curtains of comb, every cell a lit window. */
function hive() {
  const set = new THREE.Group(), cells: number[][] = [], R = 0.86;
  const sheet = (cx: number, cy: number, cz: number, w: number, h: number, turn: number) => { for (let r = 0; r < h; r++) for (let k = 0; k < w; k++) { const u = (k - w / 2 + (r % 2) * 0.5) * R * 1.76, v = -r * R * 1.52, edge = Math.abs(u) / (w * R * 0.88); if (r > h * (1 - edge ** 2.4 * 0.75) - dice(k + cz) * 2) continue; const bow = Math.sin(u * 0.12 + cz) * 1.5; cells.push([cx + Math.cos(turn) * u + Math.sin(turn) * bow, cy + v, cz - Math.sin(turn) * u + Math.cos(turn) * bow, turn, dice(cells.length, 3)]); } };
  for (let i = 0; i < 6; i++) { const z = -10 - i * 13; sheet(-13 - (i % 2) * 5, 25 + i * 2, z, 13 + i, 17 + (i % 3) * 3, 0.55); sheet(14 + (i % 2) * 5, 27 + i * 2, z - 5, 13 + i, 19 + ((i + 1) % 3) * 3, -0.55); } sheet(0, 46, -92, 54, 32, 0); for (const s of [-1, 1]) sheet(s * 8, 36, -44, 6, 9, s * 0.2);
  const place = (i: number) => { const [x, y, z, a] = cells[i]; spot.position.set(x, y, z); spot.rotation.y = a; };
  const ring = new THREE.Shape(), hole = new THREE.Path(); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; (i ? ring.lineTo : ring.moveTo).call(ring, Math.cos(a) * 1.0 * R, Math.sin(a) * 1.0 * R); (i ? hole.lineTo : hole.moveTo).call(hole, Math.cos(a) * 0.78 * R, Math.sin(a) * 0.78 * R); } ring.closePath(); ring.holes.push(hole);
  const wax = swarm(cells.length, new THREE.ExtrudeGeometry(ring, { depth: 0.9, bevelEnabled: false }).translate(0, 0, -0.45), like("#e8a63c", "grain", { roughness: 0.55 })); fill(wax, place); wax.castShadow = wax.receiveShadow = true;
  const full = cells.filter((c) => c[4] < 0.72), lit = swarm(full.length, new THREE.CylinderGeometry(0.8 * R, 0.8 * R, 0.5, 6).rotateX(Math.PI / 2).rotateZ(0), new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ff9a1a", emissiveIntensity: 0.55, roughness: 0.08, userData: { finish: "none" } })); fill(lit, (i) => { const [x, y, z, a] = full[i]; spot.position.set(x, y, z); spot.rotation.y = a; }); full.forEach((c, i) => lit.setColorAt(i, new THREE.Color(["#ffb52e", "#ff9a1c", "#ffc94a", "#e8790f"][Math.floor(c[4] * 40) % 4]))); set.add(wax, lit);
  land(set, 150, 130, 1.5, -45, (x, z) => -0.1 + ease(Math.hypot(x, z), 7, 30) * (2 + Math.sin(x * 0.2) * Math.cos(z * 0.2) * 1.8), like("#d98f2a", "grain", { roughness: 0.4 }));
  const drips = swarm(60, new THREE.CapsuleGeometry(0.16, 1.6, 6, 12), plain("#ffae24", { roughness: 0.05, emissive: "#c96a00", emissiveIntensity: 0.4 })); set.add(drips); set.position.x = HIVE; const ooze = (t: number) => fill(drips, (i) => { const c = cells[(i * 37) % cells.length]; spot.position.set(c[0], c[1] - 1 - ((t * 0.25 + dice(i)) % 1) * 1.4, c[2] + 0.6); spot.scale.setScalar(0.7 + dice(i, 2) * 0.8); }); return { set, ooze };
}

/** Down in the honey itself: a shining golden desert, as a germ would see it. */
function gold() {
  const set = new THREE.Group(), honey = plain("#d97706", { roughness: 0.05, emissive: "#a04400", emissiveIntensity: 0.3 }), high = (x: number, z: number) => ease(Math.hypot(x, z * 0.9), 5, 26) * (dune(x * 2.1, z * 2.1) * 0.95) + Math.sin(x * 0.9) * Math.cos(z * 0.8) * 0.07; land(set, 240, 220, 1.2, -75, high, honey);
  set.add(fill(swarm(60, new THREE.BoxGeometry(1, 1, 1, 2, 2, 2), plain("#ffb838", { roughness: 0.04, transparent: true, opacity: 0.6 })), (i) => { const a = i * 2.4, r = 9 + dice(i) * 60, x = Math.cos(a) * r, z = -Math.abs(Math.sin(a) * r) - 2, s = 0.6 + dice(i, 2) * 2.8; spot.position.set(x, high(x, z) + s * 0.25, z); spot.rotation.set(dice(i, 3) * 1.2, i, dice(i, 4) * 0.8); spot.scale.set(s, s * 1.3, s); })); set.position.x = GOLD; return set;
}

export default function honeyTomb(w: World): Shot[] {
  const city = nile(), site = digSite(), tomb = hall(), comb = hive(), sea = gold(), one = (look: Look) => person({ bend: true, ...look });
  const barefoot = (who: Actor) => who.knees.forEach((knee, i) => { (knee.children[1] as THREE.Mesh).material = (who.elbows[i].children[1] as THREE.Mesh).material; });
  const nub = one({ skin: "#a8683c", shirt: "#fbf3e0", pants: "#a8683c", trim: "#e0a62f", hair: "#17110f", style: "short", dress: true, size: 0.76 }); barefoot(nub);
  for (let i = 0; i < 4; i++) add(nub, new THREE.TorusGeometry(0.34 + i * 0.075, 0.05, 8, 26), like(["#e9b43a", "#1f8a96", "#d9502f", "#e9b43a"][i], "grain", { roughness: 0.3 }), [0, 1.97 - i * 0.045, 0.02], [Math.PI / 2, 0, 0]).scale.set(1.15, 0.95, 1); add(nub, block(1.1, 0.13, 0.6, 0.03), like("#1f8a96", "cloth"), [0, 1.02, 0]); add(nub.head, block(1, 0.1, 0.96, 0.04), like("#e9b43a", "none", { metalness: 0.5, roughness: 0.3 }), [0, 0.74, 0]);
  const mina = one({ skin: "#d9a06e", shirt: "#d8c08a", pants: "#6a5a42", trim: "#8a4a2a", hair: "#a87a4a", style: "straw", outfit: "jacket", size: 0.92 }); add(mina, new THREE.TorusGeometry(0.33, 0.1, 8, 20), like("#c8402f", "cloth"), [0, 1.95, 0.03], [Math.PI / 2, 0, 0]).scale.set(1.2, 1, 1); for (const s of [-1, 1]) add(mina.head, block(0.16, 0.6, 0.2, 0.07), like("#3a2016", "hair"), [s * 0.45, 0.35, 0.05]);
  const crew = [["#4f8aa0", "#2a1a12", "cap"], ["#c9743f", "#1b1210", "bun"], ["#7a9a5a", "#8a6a3a", "straw"]].map(([shirt, hair, style], i) => one({ skin: ["#8a5636", "#f0c8a0", "#b87a4c"][i], shirt, pants: "#5b4c3a", hair, style: style as "cap", outfit: i % 2 ? "jacket" : "tee", size: 0.92 }));
  const bearers = [0, 1].map((i) => { const who = one({ skin: ["#8a5430", "#b87444"][i], shirt: "#fbf3e0", pants: ["#8a5430", "#b87444"][i], trim: "#1f8a96", hair: "#17110f", style: "short", dress: true }); barefoot(who); return who; });
  const baby = one({ skin: "#c98a5c", shirt: "#4fa8a0", pants: "#4fa8a0", hair: "#5a3420", style: "bald", size: 0.62 }); add(baby.head, ball(0.12), like("#5a3420", "hair"), [0, 0.9, 0.1]).scale.set(0.5, 1.5, 0.5); baby.head.scale.setScalar(1.25);
  /** A pot with its own lid; honey shows when the lid is off. */
  const jar = (clay: string, band: string, honeyed = true) => { const g = new THREE.Group(), lid = new THREE.Group(); add(g, pot(), like(clay, "grain", { roughness: 0.8 }), [0, 0, 0]); for (const [y, r, c] of [[0.5, 0.424, band], [0.6, 0.416, "#f4e2b8"], [0.4, 0.41, "#f4e2b8"]] as const) add(g, new THREE.CylinderGeometry(r, r, y === 0.5 ? 0.1 : 0.035, 34, 1, true), like(c, "grain"), [0, y, 0]); const top = add(g, new THREE.CylinderGeometry(0.24, 0.24, 0.05, 28), honeyed ? plain("#ffab1c", { roughness: 0.04, emissive: "#e07800", emissiveIntensity: 0.6 }) : plain("#3a2a1c"), [0, 0.93, 0]); add(lid, new THREE.CylinderGeometry(0.33, 0.35, 0.09, 30), like(clay, "grain"), [0, 0, 0]); add(lid, ball(0.1), like(band, "grain"), [0, 0.1, 0]); g.add(lid); return Object.assign(g, { lid, top }); };
  const good = jar("#c8743f", "#1f8a96"), left = jar("#d99a5a", "#b8402c"), crusty = jar("#9a6a4a", "#5a7a3a", false), old = jar("#a87650", "#4f8a8a");
  const loaf = new THREE.Group(); add(loaf, ball(0.5), like("#c9843a", "grain"), [0, 0.3, 0]).scale.set(1.3, 0.65, 0.85); for (let i = 0; i < 3; i++) add(loaf, block(0.07, 0.07, 0.6, 0.03), like("#f0cf94", "grain"), [-0.3 + i * 0.3, 0.6 - Math.abs(i - 1) * 0.05, 0], [0, 0.5, 0]);
  const fuzz = swarm(900, new THREE.ConeGeometry(0.03, 0.13, 5).translate(0, 0.05, 0), like("#8fb56a", "grain")), fuzzEyes = new THREE.Group(); for (const s of [-1, 1]) { add(fuzzEyes, ball(0.11), plain("#ffffff", { roughness: 0.1 }), [s * 0.17, 0.5, 0.42]); add(fuzzEyes, ball(0.055), plain("#17131d"), [s * 0.17, 0.5, 0.51]); }
  const fish = new THREE.Group(), scale = like("#7fa4b0", "grain", { roughness: 0.3 }); add(fish, ball(0.5), scale, [0, 0.3, 0]).scale.set(1.5, 0.55, 0.45); add(fish, new THREE.ConeGeometry(0.32, 0.45, 4), scale, [-0.85, 0.3, 0], [0, 0, -Math.PI / 2]).scale.z = 0.3; add(fish, ball(0.1), plain("#fff"), [0.46, 0.36, 0.19]); for (const a of [0.785, -0.785]) add(fish, block(0.15, 0.03, 0.03, 0.01), plain("#17131d"), [0.46, 0.36, 0.3], [0, 0, a]);
  const stink = swarm(40, ball(0.12), haze("#a5c83c", 0.5, { fog: true }));
  const cat = new THREE.Group(), fur = like("#d9a866", "grain"), stripe = like("#9a6a34", "grain"); add(cat, new THREE.CapsuleGeometry(0.24, 0.5, 8, 18), fur, [0, 0.5, 0], [0, 0, Math.PI / 2 - 0.15]); for (let i = 0; i < 4; i++) add(cat, new THREE.TorusGeometry(0.235, 0.035, 8, 20), stripe, [-0.3 + i * 0.17, 0.49 + i * 0.02, 0], [0, Math.PI / 2, 0]); const catHead = new THREE.Group(); add(catHead, ball(0.27), fur, [0, 0, 0]).scale.set(1, 0.92, 0.95); for (const s of [-1, 1]) { add(catHead, new THREE.ConeGeometry(0.1, 0.26, 4), fur, [s * 0.15, 0.28, 0]); add(catHead, ball(0.075), plain("#c8e04a", { roughness: 0.1 }), [s * 0.1, 0.05, 0.22]); add(catHead, block(0.025, 0.1, 0.03, 0.01), plain("#17131d"), [s * 0.1, 0.05, 0.29]); add(catHead, ball(0.06), plain("#fff1d4"), [s * 0.045, -0.08, 0.25]); } add(catHead, ball(0.03), plain("#d9607a"), [0, -0.03, 0.3]); catHead.position.set(0.52, 0.8, 0.05); cat.add(catHead); for (const [x, z] of [[-0.3, 0.12], [-0.3, -0.12], [0.3, 0.12]]) add(cat, new THREE.CapsuleGeometry(0.06, 0.34, 4, 10), fur, [x, 0.2, z]); const paw = new THREE.Group(); add(paw, new THREE.CapsuleGeometry(0.06, 0.36, 4, 10), fur, [0, -0.2, 0]); paw.position.set(0.34, 0.42, -0.08); cat.add(paw); const tail = new THREE.Group(); add(tail, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(-0.3, 0.1, 0), V(-0.45, 0.45, 0), V(-0.3, 0.8, 0)]), 16, 0.05, 8), fur, [0, 0, 0]); tail.position.set(-0.45, 0.5, 0); cat.add(tail);
  const beeBody = join([new THREE.SphereGeometry(0.5, 16, 12).scale(1.25, 0.85, 0.85)]), beeBands = join([-0.32, 0, 0.3].map((x) => new THREE.SphereGeometry(0.5, 16, 12).scale(0.17, 0.875 * Math.sqrt(1 - (x / 0.64) ** 2), 0.875 * Math.sqrt(1 - (x / 0.64) ** 2)).translate(x, 0, 0)).concat([new THREE.SphereGeometry(0.3, 14, 10).translate(0.68, 0.04, 0)]));
  const many = 130, bodies = swarm(many, beeBody, like("#f7bd2a", "grain")), bands = swarm(many, beeBands, plain("#33211a")), wings = swarm(many * 2, new THREE.SphereGeometry(0.5, 12, 8).scale(0.45, 0.05, 1).translate(0, 0, 0.5), plain("#f4fbff", { transparent: true, opacity: 0.6, roughness: 0.1 }));
  const bee = new THREE.Group(); add(bee, beeBody, like("#f7bd2a", "grain"), [0, 0, 0]); add(bee, beeBands, plain("#33211a"), [0, 0, 0]); add(bee, ball(0.36), like("#f7bd2a", "grain"), [0.68, 0.06, 0]); for (const s of [-1, 1]) { add(bee, ball(0.13), plain("#ffffff", { roughness: 0.1 }), [0.88, 0.14, s * 0.15 + 0.06]); add(bee, ball(0.075), plain("#17131d"), [0.97, 0.14, s * 0.15 + 0.09]); add(bee, stick(V(0.7, 0.35, s * 0.1), V(0.9, 0.75, s * 0.2), 0.025), plain("#33211a"), [0, 0, 0]); add(bee, ball(0.06), plain("#33211a"), [0.9, 0.75, s * 0.2]); } add(bee, new THREE.TorusGeometry(0.1, 0.02, 6, 14, Math.PI), plain("#17131d"), [0.99, -0.06, 0.08], [0, 1.2, Math.PI]); const beeWings = [-1, 1].map((s) => { const g = new THREE.Group(); add(g, ball(0.5), plain("#f4fbff", { transparent: true, opacity: 0.65, roughness: 0.1 }), [0, 0, s * 0.5]).scale.set(0.5, 0.05, 1); g.position.set(-0.05, 0.4, s * 0.1); bee.add(g); return g; });
  const germs = [["#7fc04a", 0.5], ["#9a6ad0", 0.42], ["#3fb0a8", 0.56], ["#d95a8a", 0.4], ["#6a8ae0", 0.48]].map(([tone, r], k) => { const g = new THREE.Group(), skin = like(tone as string, "grain", { roughness: 0.35 }), size = r as number; add(g, ball(size), skin, [0, size, 0]); for (let i = 0; i < 16; i++) { const y = 1 - (i / 15) * 1.7, q = Math.sqrt(1 - y * y), a = i * 2.4, d = V(Math.cos(a) * q, y, Math.sin(a) * q); if (d.z > 0.55) continue; add(g, stick(d.clone().multiplyScalar(size * 0.9), d.clone().multiplyScalar(size * 1.32), 0.07, 0.03), skin, [0, size, 0]); add(g, ball(0.07), skin, [d.x * size * 1.34, size + d.y * size * 1.34, d.z * size * 1.34]); } for (const s of [-1, 1]) { add(g, ball(size * 0.27), plain("#ffffff", { roughness: 0.1 }), [s * size * 0.34, size * 1.2, size * 0.8]); add(g, ball(size * 0.14), plain("#17131d"), [s * size * 0.34, size * 1.17, size * 1.02]); } const frown = add(g, new THREE.TorusGeometry(size * 0.2, 0.025, 6, 14, Math.PI), plain("#17131d"), [0, size * 0.66, size * 0.93], [0.3, 0, 0]), yell = add(g, ball(size * 0.24), plain("#4a1630"), [0, size * 0.74, size * 0.85]); yell.scale.set(1, 1.2, 0.5); return Object.assign(g, { frown, yell, k }); });
  const bubbles = swarm(120, ball(0.1), plain("#fff6d8", { transparent: true, opacity: 0.7, roughness: 0.05 })), dust = swarm(140, ball(0.025), haze("#ffe6b0", 0.6)), drops = swarm(60, new THREE.SphereGeometry(0.06, 10, 8).scale(1, 1.3, 1), plain("#5fc0ee", { roughness: 0.05, transparent: true, opacity: 0.85 })), disc = add(new THREE.Group(), ball(20), glow("#ffdc8a"), [0, 0, 0]), halo = add(new THREE.Group(), ball(29), haze("#ffb45a", 0.28), [0, 0, 0]), birds = swarm(36, new THREE.BoxGeometry(1, 0.05, 0.3).translate(0.5, 0, 0), plain("#fff8ea")), crossed = new THREE.Group(), brush = new THREE.Group(), spoon = new THREE.Group();
  for (const a of [0.785, -0.785]) add(crossed, block(2.3, 0.24, 0.1, 0.04), plain("#e0301e"), [0, 0, 0], [0, 0, a]); add(brush, new THREE.CylinderGeometry(0.045, 0.06, 0.6, 10), like("#a8743f", "wood"), [0, 0.2, 0]); add(brush, block(0.24, 0.3, 0.08, 0.03), like("#f4e2b8", "hair"), [0, -0.22, 0]);
  add(spoon, new THREE.CylinderGeometry(0.05, 0.05, 1.3, 10), like("#8a5a38", "wood"), [0, 0.8, 0]); add(spoon, ball(0.2), plain("#ffab1c", { roughness: 0.04, emissive: "#e07800", emissiveIntensity: 0.5 }), [0, 0.08, 0]).scale.y = 1.2; for (let i = 0; i < 4; i++) add(spoon, new THREE.CylinderGeometry(0.2, 0.2, 0.05, 18), like("#a8743f", "wood"), [0, -0.06 + i * 0.09, 0]);
  const stool = new THREE.Group(), tray = add(new THREE.Group(), block(1.9, 0.14, 0.9, 0.04), like("#9a6a3c", "wood"), [0, 0, 0]); add(stool, block(0.95, 0.12, 0.95, 0.04), like("#9a6a3c", "wood"), [0, 0.69, 0]); for (const x of [-0.36, 0.36]) for (const z of [-0.36, 0.36]) add(stool, block(0.12, 0.64, 0.12, 0.02), like("#7a5230", "wood"), [x, 0.32, z]);
  for (const thing of [stink, bubbles, dust, disc, halo]) thing.castShadow = false;
  w.cast<THREE.Object3D>(city.set, site, tomb.set, comb.set, sea, nub, mina, baby, ...crew, ...bearers, good, left, crusty, old, loaf, fuzz, fuzzEyes, fish, stink, cat, bodies, bands, wings, bee, ...germs, bubbles, dust, drops, disc, halo, birds, crossed, brush, spoon, stool, tray);

  const see = (base: number, from: Vec, to: Vec, fov: number, shake = 0, t = 0) => w.look([base + from[0], from[1], from[2]], [base + to[0], to[1], to[2]], fov, shake, t);
  const begin = (set: THREE.Object3D, base: number, top: string, low: string, sun: string, power: number, from: Vec, fog: [string, number, number]) => { w.reset("day", base); w.clouds.visible = false; set.visible = true; w.sky.material.uniforms.top.value.set(top); w.sky.material.uniforms.low.value.set(low); w["sun"].color.set(sun); w["sun"].intensity = power; w["sun"].position.set(base + from[0], from[1], from[2]); w.scene.fog = new THREE.Fog(...fog); };
  const shadow = (r: number, far = 90) => { const lens = w["sun"].shadow.camera; Object.assign(lens, { left: -r, right: r, top: r, bottom: -r, far }); lens.updateProjectionMatrix(); };
  const flock = (t: number, base: number, x: number, y: number, z: number) => fill(birds, (i) => { const k = i >> 1, side = i % 2 ? 1 : -1; spot.position.set(base + x + (dice(k) * 2 - 1) * 13 + t * 2.5, y + dice(k, 2) * 7 + Math.sin(t + k) * 0.5, z - dice(k, 3) * 14); spot.rotation.set(0, side > 0 ? 0 : Math.PI, Math.sin(t * 9 + k) * 0.5 + 0.15); });
  const motes = (t: number, base: number) => fill(dust, (i) => spot.position.set(base + (dice(i) * 2 - 1) * 6 + Math.sin(t * 0.4 + i) * 0.3, dice(i, 2) * 6, 5 - dice(i, 3) * 12 + Math.sin(t * 0.3 + i) * 0.3));
  const ancient = (t: number) => { begin(city.set, NILE, "#2f93cf", "#d8f0ee", "#fff0cf", 3.7, [13, 24, 13], ["#dcebdc", 80, 430]); shadow(30); city.town.visible = city.near.visible = city.fresh.visible = true; city.worn.visible = false; city.town.position.y = 0; city.town.scale.y = 1; city.boats.forEach((boat, i) => { boat.position.set(((t * (1.8 + i * 0.5) * (i % 2 ? -1 : 1) + [-16, 12, 44, -48][i] + 300) % 150) - 75, -4.3, -69 - i * 5); boat.rotation.y = i % 2 ? Math.PI : 0; }); };
  const sunset = (t: number, low = 0) => { begin(site, DIG, "#4b4aa0", "#ffc08a", "#ffd2a0", 3.6, [-20, 12, 7], ["#e8a478", 50, 430]); shadow(30); disc.visible = halo.visible = true; (disc.material as THREE.MeshBasicMaterial).color.set("#ffe09a"); disc.position.set(DIG + 62, 30 - low * 10, -330); halo.position.copy(disc.position); motes(t, DIG); };
  const inside = (t: number) => { begin(tomb.set, HALL, "#8a6a4a", "#ffcf8a", "#ffdca0", 3.3, [-7, 15, 13], ["#5a3a22", 26, 120]); shadow(22, 80); tomb.table.visible = true; tomb.burn(t); motes(t, HALL); };
  const honeyland = (t: number) => { begin(sea, GOLD, "#e8741a", "#ffc864", "#fff0c8", 3, [-12, 20, 10], ["#f5a93c", 24, 130]); shadow(26); };
  const put = (thing: THREE.Object3D, x: number, y: number, z: number, turn = 0, size = 1) => { thing.visible = true; thing.position.set(x, y, z); thing.rotation.set(0, turn, 0); thing.scale.setScalar(size); };
  /** lid: 0 on, 1 held high and aside; level: how well kept the honey looks. */
  const setJar = (one: typeof good, x: number, y: number, z: number, size: number, lift = 0) => { put(one, x, y, z, 0, size); one.lid.visible = true; one.lid.position.set(lift * 0.55, 1.035 + lift * 0.6, lift * 0.1); one.lid.rotation.set(0, 0, -lift * 0.5); one.top.position.y = 0.93; };
  /** Two taps, at the two moments. */
  const taps = (p: number, a: number, b: number) => Math.max(0, 1 - Math.abs(p - a) / 0.045) + Math.max(0, 1 - Math.abs(p - b) / 0.045);
  /** The right arm (as we see it) hovers over a lid beside them and knocks. */
  const tapper = (who: Actor, knock: number, lift = 1.5) => { who.arms[1].rotation.set(-lift + knock * 0.42, 0, 0.1); who.elbows[1].rotation.x = -0.15 + knock * 0.15; who.arms[0].rotation.set(-0.2, 0, -0.25); who.elbows[0].rotation.x = -0.9; };
  const bench = (x: number, z: number, on: boolean) => { tomb.table.visible = on; tomb.table.position.set(x, 0, z); };
  const swirl = (t: number, base: number, x: number, y: number, z: number, r: number, size = 1) => { const at = (i: number) => { const a = t * (0.5 + dice(i, 2) * 0.5) * (i % 2 ? 1 : -1) + i * 2.4, d = r * (0.35 + dice(i, 3) * 0.9), way = i % 2 ? 1 : -1; spot.position.set(base + x + Math.cos(a) * d, y + (dice(i, 4) - 0.5) * r * 1.1 + Math.sin(t * 3 + i) * 0.3, z + Math.sin(a) * d * 1.3); spot.rotation.set(0, -a - way * Math.PI / 2, 0); spot.scale.setScalar(size * (0.6 + dice(i, 5) * 0.5)); }; fill(bodies, at); fill(bands, at); fill(wings, (i) => { at(i >> 1); const s = i % 2 ? 1 : -1; spot.position.y += 0.33 * spot.scale.x; spot.rotation.order = "YXZ"; spot.rotation.y += s > 0 ? 0 : Math.PI; spot.rotation.x = -0.35 + Math.sin(t * 60 + i) * 0.45; }); spot.rotation.order = "XYZ"; };
  const flap = (t: number) => beeWings.forEach((wing, i) => (wing.rotation.x = (i ? -1 : 1) * (0.35 + Math.sin(t * 55) * 0.5)));
  const germ = (i: number, x: number, z: number, hop: number, shout: boolean, turn = 0) => { const g = germs[i]; put(g, GOLD + x, hop, z, turn); g.frown.visible = !shout; g.yell.visible = shout; };
  const mould = (x: number, y: number, z: number, grow: number, size = 1) => { fill(fuzz, (i) => { const h = dice(i) * 1.15 - 0.15, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - h * h)), d = V(Math.cos(a) * q * 0.65, h * 0.325, Math.sin(a) * q * 0.43); spot.position.set(x + d.x * size, y + (0.3 + d.y) * size, z + d.z * size); spot.quaternion.setFromUnitVectors(V(0, 1, 0), V(d.x, d.y * 2 + 0.15, d.z * 1.5).normalize()); spot.scale.setScalar(size * Math.max(0.01, clamp(grow * 1.6 - dice(i, 3) * 0.6)) * (0.8 + dice(i, 4) * 0.7)); }); };

  return [
    // There's a food in your kitchen that could outlast you.
    (t, p) => {
      sunset(t); setJar(old, DIG + 0.35, -0.42, 2.6, 1.35); old.rotation.z = -0.16; flock(t, DIG, -8, 30, -70); const k = ease(p, 0, 1); crew.forEach((who, i) => who.at(DIG + [-3.4, 3.8, 6][i], [-8.5, -9.5, -4][i], [0.6, -0.8, 2.6][i], 0).run(t + i, 2, 0.15));
      see(DIG, [mix(-3.6, 0.2, k), mix(4.6, 1.5, k), mix(13, 7.2, k)], [mix(-1, 0.1, k), mix(7.5, 2.3, k), -14], 58);
    },
    // Somebody put it in this pot. A very, very long time ago.
    (t, p) => {
      sunset(t); setJar(old, DIG + 0.62, -0.25, 2.1, 1.3); old.rotation.z = -0.1; mina.at(DIG - 0.75, 1.1, 0.55, -0.72).mood(p > 0.55 ? "happy" : "calm"); arms(mina, 1.35, -0.15 + Math.sin(t * 9) * 0.14, 0.35); put(brush, DIG + 0.15 + Math.sin(t * 9) * 0.16, 1.02, 2.35, 0.4); brush.rotation.z = -0.5;
      see(DIG, [0.5, 2, 7.2 - p * 0.9], [0, 1, 0.5], 46);
    },
    // Meet Nub. We made him up.
    (t, p) => {
      ancient(t); flock(t, NILE, -10, 17, -50); nub.at(NILE, 0.4, mix(-0.3, 0.1, p), 0.05 + Math.abs(Math.sin(t * 6)) * 0.1 * (p < 0.5 ? 1 : 0)).mood("laugh"); nub.arms[0].rotation.z = -2.5 + Math.sin(t * 12) * 0.3; nub.arms[1].rotation.z = 0.5;
      const k = ease(p, 0, 0.6); see(NILE, [mix(-9, -0.4, k), mix(25, 5.4, k), mix(4, 9.4, k)], [mix(3, 0.2, k), mix(0, 1.9, k), mix(-62, -6, k)], 60);
    },
    // He packs snacks for the king's tomb.
    (t, p) => {
      inside(t); bench(0, 0.9, true); nub.at(HALL - 0.2, -0.35, 0.15, 0.1).mood("happy"); const k = (t * 1.1) % 1; arms(nub, 1.25 + Math.sin(k * 6.28) * 0.15, 0, 0.4); put(loaf, HALL - 1.15, 0.8, 0.95, 0.3, 0.75); put(fish, HALL + 1.2, 0.8, 1, 0.2, 0.7); setJar(left, HALL + 0.25, 0.8, 1.05, 0.55);
      see(HALL, [mix(1.3, 0.3, p), 3, 9.4 - p * 1.2], [0, 3, -8], 58);
    },
    // And he wants just one snack that never goes bad.
    (t, p) => {
      ancient(t); nub.at(NILE, 1, 0, 0.05).mood("happy"); arms(nub, 2.5, 0.35, 0.2); nub.head.rotation.x = -0.25; fill(dust, (i) => { const a = i * 2.4 + t, r = 0.8 + dice(i) * 0.8; spot.position.set(NILE + Math.cos(a) * r, 2.9 + Math.sin(a) * r * 0.8, 1); spot.scale.setScalar(2.2 * clamp(p * 4 - dice(i, 2))); });
      see(NILE, [0.5 - p, 5.2, 9.4], [0, mix(1.6, 2.2, p), -6], 58);
    },
    // Bread? Fuzzy.
    (t, p) => {
      inside(t); bench(0, 1.3, true); const gone = ease(p, 0.35, 0.7); put(loaf, HALL + 0.55, 0.8, 1.45, 0, 1); mould(HALL + 0.55, 0.8, 1.45, gone); if (p > 0.62) put(fuzzEyes, HALL + 0.55, 0.85, 1.45); nub.at(HALL - 0.62 - gone * 0.1, 0.2, 0.45, 0.3).mood(p > 0.55 ? "scared" : "happy"); arms(nub, p > 0.55 ? 2.2 : 0.9, p > 0.55 ? 0.5 : 0, 0.4);
      see(HALL, [0, 2.5, 7.2 - p * 0.7], [0, 1.35, 0.6], 45);
    },
    // Fish? Oh, no.
    (t, p) => {
      inside(t); bench(0, 1.3, true); put(fish, HALL + 0.6, 0.8, 1.5, 0.1, 0.8); nub.at(HALL - 0.65, 0.2, 0.45, 0.3).mood(p > 0.3 ? "scared" : "happy"); if (p > 0.3) { nub.head.rotation.z = 0.25; nub.head.rotation.y = -0.5; nub.arms[1].rotation.set(-2.2, 0, -0.35); nub.elbows[1].rotation.x = -1.1; } const g = ease(p, 0.15, 0.5); (stink.material as THREE.MeshBasicMaterial).opacity = 0.5 * g; fill(stink, (i) => { const age = (t * 0.45 + i / 40) % 1, k = i % 3; spot.position.set(HALL + 0.1 + k * 0.45 + Math.sin(age * 7 + k * 2 + t) * 0.16, 1.3 + age * 2.2, 1.5); spot.scale.setScalar(0.5 + age * 1.1); });
      see(HALL, [0.1, 2.5, 7.1 - p * 0.4], [0, 1.35, 0.6], 45);
    },
    // But Nub has one good habit. Lid on. Tap, tap.
    (t, p) => {
      ancient(t); const knock = taps(p, 0.73, 0.85), lift = 1 - ease(p, 0.35, 0.56); setJar(good, NILE + 0.62, 0.75, 1.55, 0.78, lift); nub.at(NILE - 0.25, 0.75, 0.25, 0.05).mood(p > 0.68 ? "laugh" : "happy"); tapper(nub, knock, 1.55 + lift * 0.35); stool.visible = true; stool.position.set(NILE + 0.62, 0, 1.55); good.lid.position.y -= knock * 0.012;
      see(NILE, [0.25, 2.9, 7.1 - p * 0.9], [0.15, 1.3, 0.4], 45);
    },
    // Then he peeks inside a beehive.
    (t, p) => {
      begin(comb.set, HIVE, "#ffb83a", "#a8500c", "#ffe0a0", 3.6, [-9, 26, 15], ["#c8701a", 24, 130]); shadow(30); comb.ooze(t); swirl(t, HIVE, 0, 14, -22, 13, 1.2); nub.at(HIVE + 0.2, 2.4, mix(0.5, 2.7, ease(p, 0.15, 0.4)), 0.05).mood("laugh"); arms(nub, p > 0.4 ? 2.4 : 0.3, 0.4, 0.1); put(bee, HIVE - 1.5 + p * 0.5, 2.9 + Math.sin(t * 5) * 0.15, 0.6, -0.3, 0.75); flap(t);
      const k = ease(p, 0.15, 1); see(HIVE, [mix(0.4, -0.5, k), mix(2, 2.6, k), mix(7.4, 11.5, k)], [0, mix(2, 7.3, k), -12], 62);
    },
    // Germs need water to live. And honey has hardly any they can use.
    (t, p) => {
      honeyland(t); [[-1.5, 0.6], [-0.3, 1.5], [1.15, 0.9], [0.45, -0.9], [-1.1, -1.5]].forEach(([x, z], i) => { germ(i, x + (1 - p) * 0.5 - 0.1, z, Math.abs(Math.sin(t * 3.4 + i)) * 0.1, p > 0.62 && i % 2 === 0, -0.25 + Math.sin(t * 1.5 + i) * 0.3); germs[i].rotation.z = Math.sin(t * 3.4 + i) * 0.1; }); fill(drops, (i) => { const k = ease(p, 0.05, 0.2) * (1 - ease(p, 0.48, 0.66)); spot.position.set(GOLD + (i % 2 ? 0.07 : -0.07), 3.4, 0.5); spot.scale.setScalar(i ? 0.001 : 6 * k + 0.001); });
      see(GOLD, [mix(-0.8, 0.5, p), mix(3.4, 2.5, p), 8.8 - p * 1.1], [0, mix(1.7, 1, p), -3], 54);
    },
    // It's also acidic, so most germs can't handle it.
    (t, p) => {
      honeyland(t); const go = ease(p, 0.42, 1); [[-1.35, 0.9], [-0.1, 1.6], [1.2, 0.8], [0.5, -0.7], [-0.9, -1]].forEach(([x, z], i) => germ(i, x + (i % 2 ? 1 : -1) * go * 2.4, z - go * 1.4, Math.abs(Math.sin(t * 9 + i)) * (0.25 + go * 0.9), p > 0.25, Math.sin(t * 17 + i) * 0.25)); fill(bubbles, (i) => { const age = (t * 1.1 + dice(i)) % 1; spot.position.set(GOLD + (dice(i, 2) * 2 - 1) * 3, age * 1.5, 2.6 - dice(i, 3) * 5); spot.scale.setScalar((0.4 + dice(i, 4) * 1.3) * (1 - age * 0.6) * ease(p, 0.15, 0.35) + 0.001); });
      see(GOLD, [0.2, 2.3, 7.9 - p * 0.4], [0, 1, -1], 51, p > 0.4 ? 0.03 : 0, t);
    },
    // And bees add one more trick.
    (t, p) => {
      begin(comb.set, HIVE, "#ffb83a", "#a8500c", "#ffe0a0", 3.6, [-9, 26, 15], ["#c8701a", 24, 130]); shadow(30); comb.ooze(t); swirl(t, HIVE, 1, 12, -18, 9, 1); put(bee, HIVE + mix(-1.1, 0, ease(p, 0, 0.45)), 2.5 + Math.sin(t * 5) * 0.12, 1, -0.95 + Math.sin(t * 2) * 0.1, 1.5); flap(t); fill(drops, (i) => { spot.position.set(HIVE + 1.05, mix(2.3, 0.6, ease(p, 0.55, 1)), 2.1); spot.scale.setScalar(i ? 0.001 : 3.2 * ease(p, 0.4, 0.55) + 0.001); });
      see(HIVE, [0.3, 2.8, 8 - p * 0.9], [0.1, 2.5, 0], 48);
    },
    // It makes a tiny bit of hydrogen peroxide.
    (t, p) => {
      honeyland(t); germ(2, 1.5 + ease(p, 0.55, 1) * 2, 0.2, Math.abs(Math.sin(t * 8)) * 0.4, true, -0.5); put(bee, GOLD - 1, 2.6 + Math.sin(t * 5) * 0.12, 0.2, -0.75, 1.05); flap(t); fill(bubbles, (i) => { const age = (t * 0.55 + dice(i)) % 1, a = i * 2.4, r = 0.2 + dice(i, 2) * 0.6; spot.position.set(GOLD + 0.42 + Math.cos(a) * r * 0.8, 0.05 + age * 2.9, 1.2 + Math.sin(a) * r * 0.7); spot.scale.setScalar((0.5 + dice(i, 4) * 1.4) * (1 - age * 0.5) * ease(p, 0.05, 0.3) + 0.001); });
      see(GOLD, [0.1, 2.5, 7.6 - p * 0.7], [0, 1.6, 0], 48);
    },
    // So Nub fills two pots. Tap, tap.
    (t, p) => {
      inside(t); bench(0, 1.35, true); const knock = taps(p, 0.7, 0.84), on = ease(p, 0.42, 0.58); setJar(left, HALL - 1.02, 0.8, 1.4, 0.72, 0); setJar(good, HALL + 0.72, 0.8, 1.4, 0.72, 1 - on); nub.at(HALL - 0.2, 0.3, 0.2, 0.3).mood(p > 0.6 ? "laugh" : "happy"); tapper(nub, knock, 1.55 + (1 - on) * 0.3); if (p < 0.42) put(spoon, HALL + 0.72, 1.75 + Math.sin(t * 5) * 0.05, 1.45, 0, 0.6);
      see(HALL, [0, 2.6, 7.4 - p * 0.5], [-0.1, 1.4, 0.6], 46);
    },
    // But the cat knocks one lid off.
    (t, p) => {
      inside(t); bench(0, 1.35, true); const hit = ease(p, 0.5, 0.62), fall = clamp((p - 0.56) / 0.3); setJar(left, HALL + 0.6, 0.8, 1.4, 0.8); left.lid.position.set(hit * 0.5 + fall * 0.9, 1.035 + Math.sin(fall * 2.4) * 0.3 - fall * fall * 1.9, fall * 0.25); left.lid.rotation.z = -fall * 5; put(cat, HALL - 0.35, 0.8, 1.35, -0.15, 0.95); catHead.rotation.y = p < 0.42 ? 0.1 + Math.sin(t * 2) * 0.2 : p > 0.75 ? -0.1 : 0.8; paw.rotation.z = p > 0.35 ? 1.5 + Math.sin(p * 30) * 0.15 + hit * 0.3 : 0; tail.rotation.z = Math.sin(t * 4) * 0.3; if (p > 0.66) nub.at(HALL - 0.72, -0.5, 0.3, 0.42).mood("scared"); arms(nub, 2.6, 0.4, 0);
      see(HALL, [0.15, 2.5, 6.1 - p * 0.3], [0.05, 1.2, 0.8], 44);
    },
    // With no lid, honey soaks up water from the air. Then it can spoil.
    (t, p) => {
      inside(t); bench(0, 1.35, true); setJar(left, HALL + 0.35, 0.8, 1.5, 0.95); left.lid.visible = false; const wet = ease(p, 0.55, 0.9), m = left.top.material as THREE.MeshStandardMaterial; m.color.set("#ffab1c").lerp(new THREE.Color("#8a9a3a"), wet); m.emissive.set("#e07800").lerp(new THREE.Color("#3a4a10"), wet); fill(drops, (i) => { const age = (t * 0.55 + dice(i)) % 1, a = i * 2.4, r = mix(0.95, 0.1, age); spot.position.set(HALL + 0.35 + Math.cos(a) * r, mix(2.4 + dice(i, 2) * 1.4, 1.74, age ** 1.4), 1.5 + Math.sin(a) * r * 0.7); spot.scale.setScalar(0.45 + dice(i, 3) * 0.45); }); fill(bubbles, (i) => { const age = (t * 0.7 + dice(i)) % 1, a = i * 2.4; spot.position.set(HALL + 0.35 + Math.cos(a) * 0.21 * (1 + age), 1.7 + Math.sin(age * 3) * 0.28, 1.5 + Math.sin(a) * 0.23 * (1 + age)); spot.scale.setScalar(wet * (0.5 + dice(i, 2)) * 0.8 + 0.001); }); nub.at(HALL - 0.75, 0, 0.3, 0.3).mood("sad"); put(cat, HALL + 1.5, 0.8, 1.1, -0.6, 0.6); catHead.rotation.y = -0.2; paw.rotation.z = 0; tail.rotation.z = Math.sin(t * 3) * 0.2;
      see(HALL, [0.1, 3, 6.8 - p * 0.7], [0, 1.4, 0.9], 45);
    },
    // The other pot goes into the tomb.
    (t, p) => {
      inside(t); bench(0, 0, false); const z = mix(1.5, -6, p); bearers.forEach((who, i) => { who.at(HALL + (i ? 1.05 : -1.05), z, Math.PI, 0.05).run(t, 6, 0.4); arms(who, 2.6, -0.05, 0.1); }); tray.visible = true; tray.position.set(HALL, 3, z - 0.3); setJar(good, HALL, 3.08, z - 0.3, 1); nub.at(HALL + 0.1, z + 2.2, Math.PI, 0.05).run(t, 7, 0.4); nub.arms[0].rotation.z = -2.6;
      see(HALL, [mix(1.4, 0.2, p), mix(3.6, 4.4, p), mix(10.5, 8.6, p)], [0, mix(3.4, 4.7, p), -14], 60);
    },
    // And a few thousand years go by.
    (t, p) => {
      const day = p * 3.2, a = day * Math.PI * 2, lit = clamp(Math.sin(a + 1.2) * 1.2 + 0.35); begin(city.set, NILE, "#2f93cf", "#d8f0ee", "#fff0cf", 0.5 + lit * 3.1, [Math.cos(a + 1.2) * 30, 14 + lit * 14, 13], ["#dcebdc", 80, 430]); shadow(40, 110); const top = new THREE.Color("#10163c").lerp(new THREE.Color("#2f86c4"), lit), low = new THREE.Color("#4a3a6a").lerp(new THREE.Color("#f6dcae"), lit); w.sky.material.uniforms.top.value.copy(top); w.sky.material.uniforms.low.value.copy(low); w.scene.fog = new THREE.Fog(low, 80, 430);
      const sink = ease(p, 0.15, 0.95); city.town.visible = true; city.near.visible = false; city.town.position.y = -sink * 16; city.fresh.visible = p < 0.62; city.worn.visible = p >= 0.62; city.boats.forEach((boat, i) => boat.position.set([-16, 12, 34, -38][i], -4.3, -69 - i * 5)); fill(dust, (i) => { spot.position.set(NILE + ((dice(i) * 40 + t * 26) % 40) - 20, dice(i, 2) * 12, 4 - dice(i, 3) * 26); spot.scale.set(16, 1.4, 1.4); });
      see(NILE, [mix(-4, 4, p), 7.5, 12], [mix(-3, 3, p), 8, -60], 60);
    },
    // Then, somebody finds it. Tap, tap.
    (t, p) => {
      sunset(t, 0.3); const knock = taps(p, 0.74, 0.87); setJar(old, DIG + 0.72, 0, 1.6, 1.15); mina.at(DIG - 0.4, 0.55, 0.3, 0).mood(p > 0.68 ? "laugh" : "calm"); tapper(mina, knock, 1.2); mina.position.y = -0.35; mina.head.rotation.x = 0.1;
      see(DIG, [0.3, 2.2, 7.2 - p * 0.9], [0.1, 1.2, 0], 46);
    },
    // Lid off.
    (t, p) => {
      sunset(t, 0.35); const up = ease(p, 0.12, 0.5); setJar(old, DIG + 0.1, 0, 2.2, 1.3, up); old.lid.position.x = up * 0.85; mina.at(DIG - 0.5, 0.5, 0.2, -0.1).mood(p > 0.5 ? "laugh" : "scared"); arms(mina, p > 0.5 ? 2.3 : 1.1, p > 0.5 ? 0.5 : -0.1, 0.3); const shine = ease(p, 0.35, 0.7); fill(bubbles, (i) => { const age = (t * 0.5 + dice(i)) % 1, a = i * 2.4; spot.position.set(DIG + 0.1 + Math.cos(a) * (0.2 + age * 1.1), 1.3 + age * 0.7, 2.2 + Math.sin(a) * (0.2 + age * 0.5)); spot.scale.setScalar(shine * 0.45 * (1 - age) + 0.001); });
      see(DIG, [0.1, mix(2.6, 3.3, up), mix(7, 5.9, up)], [0, mix(1.2, 1.35, up), 0.9], 46);
    },
    // Nub's pot is our story. This part is real.
    (t, p) => {
      sunset(t, 0.4); flock(t, DIG, -4, 26, -60); mina.at(DIG - 0.1, 1, 0.1, 0).mood("happy"); mina.arms[1].rotation.set(0, 0, 2.1); mina.elbows[1].rotation.z = 0.4; mina.arms[0].rotation.z = -0.3; setJar(old, DIG - 1.35, 0, 1.3, 0.9); old.lid.visible = false; crew.slice(0, 2).forEach((who, i) => who.at(DIG + [2.5, 3.6][i], -3.4 - i, -0.5, 0).mood("laugh"));
      see(DIG, [0.3, 2.2, 8.4 - p], [0, 2, -3], 52);
    },
    // Sealed up tight, honey can stay good for ages. (Never say good honey was found in real tombs: no dig or lab test backs it up.)
    (t, p) => {
      inside(t); w["sun"].intensity = 2.4; bench(0, 0, false); [[0, 1.2, 1.15], [-1.35, 0, 1], [1.4, 0.1, 1.05]].forEach(([x, z, s], i) => { const one = [old, good, left][i]; setJar(one, HALL + x, 0, z, s * 1.2); one.lid.visible = false; const m = one.top.material as THREE.MeshStandardMaterial; m.color.set("#ffab1c"); m.emissive.set("#e07800"); }); fill(bubbles, (i) => { const age = (t * 0.3 + dice(i)) % 1, [x, z] = [[0, 1.2], [-1.35, 0], [1.4, 0.1]][i % 3]; spot.position.set(HALL + x + (dice(i, 2) - 0.5) * 0.9, 1.3 + age * 1.9, z + (dice(i, 3) - 0.5) * 0.6); spot.scale.setScalar(0.3 * (1 - age)); });
      see(HALL, [mix(-0.8, 0.6, p), mix(3.2, 4, p), mix(6, 9.6, ease(p, 0.15, 1))], [0, mix(0.6, 3, ease(p, 0.2, 1)), mix(0, -8, ease(p, 0.15, 1))], 58);
    },
    // One rule, though. Never give honey to a baby under one.
    (t, p) => {
      ancient(t); baby.at(NILE - 0.6, 1.5, 0.25, 0).mood(p > 0.6 ? "calm" : "happy"); baby.scale.multiplyScalar(0.68); sit(baby); arms(baby, 1.5 + Math.sin(t * 8) * 0.15, -0.05, 0.1); nub.at(NILE + 0.75, 0.3, -0.45, 0.05).mood("calm"); nub.arms[0].rotation.set(-1.45, 0, -0.1); nub.arms[1].rotation.z = 0.35; nub.head.rotation.y = Math.sin(t * 9) * 0.25 * (p > 0.3 ? 1 : 0); const away = ease(p, 0.25, 0.5); setJar(good, NILE + mix(0.35, -0.3, away), mix(0.1, 2.35, away), mix(1.9, 0.4, away), 0.62); nub.arms[0].rotation.set(0, 0, -away * 2.5 - 0.2); nub.arms[1].rotation.z = 0.35; crossed.visible = p > 0.5; crossed.position.set(NILE - 0.28, 2.7, 1); crossed.scale.setScalar(0.42 * ease(p, 0.5, 0.58) + 0.001);
      see(NILE, [0.1, 1.9, 7.1 - p * 0.5], [0.2, 1.35, 0], 46);
    },
    // Oh. And they found Nub's bread.
    (t, p) => {
      sunset(t, 0.5); const up = ease(p, 0.42, 0.6); setJar(crusty, DIG + 0.55, 0, 1.8, 1.25, up); mina.at(DIG - 0.75, 0.6, 0.4, 0).mood(p > 0.66 ? "scared" : "happy"); arms(mina, p > 0.66 ? 2.3 : 1, 0.15, 0.5); const rise = ease(p, 0.55, 0.72); mould(DIG + 0.55, 0.72 + rise * 0.35, 1.8, rise, 0.62); if (rise > 0.2) put(fuzzEyes, DIG + 0.55, 0.78 + rise * 0.35, 1.72, 0, 0.72); (stink.material as THREE.MeshBasicMaterial).opacity = 0.28 * rise; fill(stink, (i) => { const age = (t * 0.45 + i / 40) % 1, k = i % 3; spot.position.set(DIG + 0.2 + k * 0.35 + Math.sin(age * 7 + k * 2 + t) * 0.16, 1.6 + age * 1.9, 1.7); spot.scale.setScalar(0.5 + age); });
      see(DIG, [0.1, 2.5, 6.8 - p * 0.5], [0, 1.35, 0.6], 46);
    },
    // Lid on. Tap, tap.
    (t, p) => {
      sunset(t, 0.6); const knock = taps(p, 0.39, 0.51), on = ease(p, 0.05, 0.16); setJar(crusty, DIG + 0.72, 0, 1.6, 1.15, 1 - on); mina.at(DIG - 0.4, 0.55, mix(0.3, 0, ease(p, 0.6, 0.7)), 0).mood(p > 0.3 ? "laugh" : "scared"); tapper(mina, knock, 1.2 + (1 - on) * 0.3); mina.position.y = -0.35; if (p > 0.66) { crusty.rotation.z = Math.sin(t * 30) * 0.05 * (1 - ease(p, 0.8, 0.95)); mina.head.rotation.y = 0.4 * ease(p, 0.68, 0.76); } crew.forEach((who, i) => who.at(DIG + [-3.4, 3.3, 5][i], [-4, -4.4, -6][i], [0.4, -0.4, -0.5][i], 0).mood("laugh")); flock(t, DIG, -6, 30, -70);
      const back = ease(p, 0.55, 1); see(DIG, [0.3, mix(2.2, 3.2, back), mix(6.4, 10.6, back)], [0.1, mix(1.2, 4, back), mix(0, -8, back)], mix(46, 56, back));
    },
  ];
}
