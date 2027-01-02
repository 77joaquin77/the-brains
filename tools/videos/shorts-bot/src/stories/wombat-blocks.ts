// "Wombats poop cubes": Clover wants to leave a mark that stays on her favourite rock, and everything round rolls away.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { arms, clamp, ease, fill, mix, spot, swarm } from "../act";
import { World, add, ball, block, glow, paint, person, picture, type Shot, type Vec } from "../world";

const CLIFF = 14800, WOODS = 16200, HOME = 17400, GUT = 18400, FLOOR = -40;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const plain = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => paint(color, { roughness: 0.5, userData: { finish: "none" }, ...extra });
const like = (color: string, finish: string, extra: THREE.MeshStandardMaterialParameters = {}) => paint(color, { userData: { finish }, ...extra });
const haze = (color: string, opacity: number, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false, ...extra });
/** An even scatter from 0 to 1, the same every time. */
const dice = (i: number, k = 1) => (Math.abs(Math.sin(i * 12.9898 * k + k * 78.233)) * 43758.5453) % 1;
const join = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts.map((part) => { const g = part.index ? part.toNonIndexed() : part; g.deleteAttribute("uv"); return g; }))!;
const stick = (a: THREE.Vector3, b: THREE.Vector3, r: number, tip = r) => new THREE.CylinderGeometry(tip, r, a.distanceTo(b), 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
type High = (x: number, z: number) => number;
/** Ground that follows a height, in small pieces, painted by height and place. */
function land(set: THREE.Object3D, w: number, d: number, piece: number, z: number, high: High, tone: (x: number, y: number, z: number, flat: number) => THREE.Color, finish = "rock", width = 6) {
  const g = new THREE.PlaneGeometry(w, d, Math.round(w / piece), Math.round(d / piece)).rotateX(-Math.PI / 2).translate(0, 0, z), at = g.attributes.position, ink = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) at.setY(i, high(at.getX(i), at.getZ(i)));
  g.computeVertexNormals(); for (let i = 0; i < at.count; i++) tone(at.getX(i), at.getY(i), at.getZ(i), g.attributes.normal.getY(i)).toArray(ink, i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(ink, 3)); const mesh = add(set, g, paint("#ffffff", { vertexColors: true, roughness: 0.95, userData: { finish, width } }), [0, 0, 0]); mesh.castShadow = false; return mesh;
}
/** A lumpy stone. */
const stone = (r: number, detail = 4, rough = 0.1) => { const g = new THREE.IcosahedronGeometry(r, detail), at = g.attributes.position; for (let i = 0; i < at.count; i++) { const x = at.getX(i) / r, y = at.getY(i) / r, z = at.getZ(i) / r, k = 1 + rough * (Math.sin(x * 3.1 + 1) * Math.cos(z * 3.6) + 0.5 * Math.sin(y * 7 + x * 5) + 0.25 * Math.sin(z * 13 + y * 9)); at.setXYZ(i, at.getX(i) * k, at.getY(i) * k, at.getZ(i) * k); } g.computeVertexNormals(); return g; };

// ---- a gum tree: pale bent trunk, open crown of long hanging leaves
const gum = (() => {
  const wood: THREE.BufferGeometry[] = [], tips: THREE.Vector3[] = [];
  const grow = (from: THREE.Vector3, way: THREE.Vector3, long: number, r: number, left: number, seed: number) => { const mid = from.clone().addScaledVector(way, long * 0.5).add(V(Math.sin(seed * 3) * long * 0.06, 0, Math.cos(seed * 2) * long * 0.06)), to = from.clone().addScaledVector(way, long); wood.push(stick(from, mid, r, r * 0.86), stick(mid, to, r * 0.86, r * 0.7), new THREE.IcosahedronGeometry(r * 0.72, 1).translate(to.x, to.y, to.z)); if (!left) { tips.push(to); return; } if (left < 3) tips.push(mid); for (let k = 0; k < (left === 3 ? 4 : 3); k++) { const a = seed + k * 1.9; grow(to, way.clone().multiplyScalar(0.75).add(V(Math.cos(a) * 0.72, 0.28, Math.sin(a) * 0.72)).normalize(), long * (left === 3 ? 0.42 : 0.66), r * 0.55, left - 1, a * 1.7 + 1); } };
  grow(V(0, -0.3, 0), V(0.06, 1, 0.03).normalize(), 6.4, 0.42, 3, 0.7);
  const points: number[] = []; tips.forEach((tip, n) => { for (let i = 0; i < 24; i++) { const k = n * 31 + i, a = k * 2.4, c = dice(k) * 2 - 1, q = Math.sqrt(1 - c * c), r = 0.95 * Math.cbrt(dice(k, 2)), p = V(Math.cos(a) * q * r, c * r * 0.62, Math.sin(a) * q * r).add(tip), down = V((dice(k, 3) - 0.5) * 0.9, -0.8, (dice(k, 4) - 0.5) * 0.9).normalize().multiplyScalar(0.46), side = V(Math.cos(a * 3), 0.2, Math.sin(a * 3)).multiplyScalar(0.085), m = p.clone().addScaledVector(down, 0.45), e = p.clone().add(down); for (const q3 of [p, m.clone().add(side), e, p, e, m.clone().sub(side)]) points.push(q3.x, q3.y, q3.z); } });
  const leaves = new THREE.BufferGeometry(); leaves.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); leaves.computeVertexNormals(); return { wood: join(wood), leaves };
})();
/** Rows are x, y, z, size. */
function gums(set: THREE.Object3D, rows: number[][], shadow = true) {
  for (const [shape, skins] of [[gum.wood, [like("#d8cdb8", "grain", { roughness: 0.8 }), like("#c9a88c", "grain", { roughness: 0.8 })]], [gum.leaves, [plain("#7d9a5c", { side: THREE.DoubleSide }), plain("#5f8a6a", { side: THREE.DoubleSide })]]] as const) skins.forEach((skin, k) => { const mine = rows.filter((_, i) => i % 2 === k); if (!mine.length) return; const many = fill(swarm(mine.length, shape, skin), (i) => { const [x, y, z, s] = mine[i]; spot.position.set(x, y, z); spot.rotation.y = i * 2.3 + k; spot.scale.set(s, s * (0.9 + dice(i, 5) * 0.3), s); }); many.castShadow = shadow; many.receiveShadow = true; set.add(many); });
}
const tuft = join(Array.from({ length: 16 }, (_, i) => new THREE.ConeGeometry(0.03, 0.55 + dice(i) * 0.35, 4).translate(0, 0.3, 0).rotateZ((dice(i, 2) - 0.5) * 1.5).rotateX((dice(i, 3) - 0.5) * 1.5).translate((dice(i, 4) - 0.5) * 0.3, 0, (dice(i, 5) - 0.5) * 0.3)));
function tufts(set: THREE.Object3D, rows: number[][], tones = ["#c9b25a", "#8fa05a"]) { tones.forEach((tone, k) => { const mine = rows.filter((_, i) => i % tones.length === k), many = fill(swarm(mine.length, tuft, plain(tone)), (i) => { const [x, y, z, s] = mine[i]; spot.position.set(x, y, z); spot.rotation.y = i; spot.scale.setScalar(s); }); many.castShadow = many.receiveShadow = true; set.add(many); }); }

// ---- the red gorge, with blue ranges behind
const bendAt = (z: number) => 9 * Math.sin(z * 0.024 + 0.4);
const gorge: High = (x, z) => {
  const rag = Math.sin(x * 0.35 + z * 0.22) * 1.3 + Math.sin(z * 0.6 + x * 0.1) * 0.9, side = clamp((Math.abs(x - bendAt(z)) + rag - 9) / 31), head = clamp((z + 27 + rag * clamp((-z - 7) / 6)) / 20.5), q = Math.max(side, head) * 5, step = Math.min(5, Math.floor(q) + ease(q % 1, 0.55, 0.98));
  const top = Math.max(side, head) >= 1 ? ease(Math.abs(x - bendAt(z)), 46, 90) * (3 + 3 * Math.sin(x * 0.05) * Math.cos(z * 0.04)) * ease(-z, 20, 60) : 0;
  return FLOOR * (1 - step / 5) + top + Math.sin(x * 0.8) * Math.cos(z * 0.7) * 0.06;
};
const BANDS = ["#a8452a", "#c65a32", "#d9774a", "#b04a2c", "#e0905e", "#bd5330", "#cf6a3c", "#9c3d28"].map((c) => new THREE.Color(c));
function cliff() {
  const set = new THREE.Group(), red = (x: number, y: number, z: number, flat: number) => { const k = (y + 60 + Math.sin(x * 0.07 + z * 0.05) * 0.8) * 0.62, one = BANDS[Math.floor(k) % 8].clone().lerp(BANDS[(Math.floor(k) + 1) % 8], ease(k % 1, 0.7, 1)); return flat > 0.9 ? one.lerp(new THREE.Color(y < FLOOR + 3 ? "#9aa05c" : "#cf7d4c"), 0.7) : one; };
  land(set, 250, 260, 1.5, -95, gorge, red, "rock", 7);
  const ridge: High = (x, z) => { const k = ease(-z, 205, 300); return -26 + k * 62 * (0.55 + 0.45 * (1 - Math.abs(Math.sin(x * 0.011 + z * 0.02))) + 0.18 * Math.sin(x * 0.06 + z * 0.03) + 0.07 * Math.sin(x * 0.19 - z * 0.11)) + ease(-z, 205, 215) * 8 * (1 - Math.abs(Math.sin(x * 0.045))); };
  land(set, 640, 170, 5, -300, ridge, (x, y) => new THREE.Color("#4c6f86").lerp(new THREE.Color("#7f8fb8"), clamp(y / 60)), "rock", 22);
  // The river, far below, and trees beside it.
  const water = new THREE.PlaneGeometry(9, 190, 6, 95).rotateX(-Math.PI / 2).translate(0, FLOOR + 0.35, -149), at = water.attributes.position; for (let i = 0; i < at.count; i++) at.setX(i, at.getX(i) + bendAt(at.getZ(i)) - 4); add(set, water, plain("#3f9fb0", { roughness: 0.08 }), [0, 0, 0]).castShadow = false;
  const rows: number[][] = [], low: number[][] = []; for (let i = 0; i < 300; i++) { const z = -32 - dice(i) * 170, x = bendAt(z) + (dice(i, 2) * 2 - 1) * (i % 3 ? 62 : 10), y = gorge(x, z); if (Math.abs(y - gorge(x + 1, z)) > 0.5 || Math.abs(y - gorge(x, z + 1)) > 0.5 || (x - bendAt(z) < 2 && x - bendAt(z) > -10) || (z > -75 && y < -38)) continue; rows.push([x, y, z, 0.7 + dice(i, 3) * 0.7]); }
  for (const [x, z, s] of [[-7.5, -3.6, 0.85], [9.5, -3.5, 1], [-13, 1, 1.1], [15, 2, 1.1]]) rows.push([x, 0, z, s]); gums(set, rows);
  for (let i = 0; i < 260; i++) { const x = (dice(i) * 2 - 1) * 17, z = 9 - dice(i, 2) * 14.5; if (Math.abs(x) < 3.6) continue; low.push([x, gorge(x, z), z, 0.6 + dice(i, 3) * 0.7]); } tufts(set, low);
  set.add(fill(swarm(150, stone(0.16, 1), like("#b9583a", "rock")), (i) => { const x = (dice(i) * 2 - 1) * 13, z = 8 - dice(i, 2) * 13; spot.position.set(x, gorge(x, z), z); spot.scale.set(1 + dice(i, 3) * 1.8, 0.7 + dice(i, 4), 1 + dice(i, 5)); }));
  const rock = add(set, stone(1, 5, 0.07), paint("#cf6a42", { roughness: 0.95, userData: { finish: "rock", width: 4 } }), [0, 0.1, -2.2]); rock.scale.set(2.7, 1.35, 1.7); // its flat top is about 1.4 up
  set.position.x = CLIFF; return { set, rock };
}

// ---- a tall, misty gum forest
const path: High = (x, z) => ease(Math.abs(x - Math.sin(z * 0.09) * 1.6), 2.5, 16) * (2.2 + Math.sin(x * 0.2) * Math.cos(z * 0.16) * 1.2) + Math.sin(x * 0.7 + z * 0.4) * 0.05 + ease(-z, 25, 120) * 9;
function woods() {
  const set = new THREE.Group(), rows: number[][] = [], low: number[][] = [], fern: number[][] = [];
  land(set, 130, 150, 1, -55, path, (x, _y, z) => new THREE.Color("#b98a5c").lerp(new THREE.Color("#6f8a4a"), ease(Math.abs(x - Math.sin(z * 0.09) * 1.6) + Math.sin(x * 2 + z) * 0.4, 1.6, 4)), "grass", 5);
  for (let i = 0; i < 130; i++) { const z = 6 - dice(i) * 110, x = (i % 2 ? 1 : -1) * (5 + dice(i, 2) * (14 - z * 0.3)); rows.push([x, path(x, z), z, 1.1 + dice(i, 3) * 1.1]); } gums(set, rows);
  for (let i = 0; i < 520; i++) { const z = 8 - dice(i, 4) * 60, x = (i % 2 ? 1 : -1) * (2.9 + dice(i, 5) * 15); (i % 3 ? low : fern).push([x, path(x, z), z, 0.6 + dice(i, 6) * 0.8]); } tufts(set, low, ["#9ab05a", "#6f9a52", "#c2b766"]);
  const frond = join(Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.28; return Array.from({ length: 6 }, (_, k) => { const s = (k + 0.5) / 6; return new THREE.SphereGeometry(1, 6, 4).scale(0.13, 0.015, 0.26 * (1 - s * 0.6)).translate(s * 0.95, 0.12 + Math.sin(s * 2.4) * 0.5, 0).rotateY(a); }); }).flat()); const ferns = fill(swarm(fern.length, frond, plain("#4f8a4a")), (i) => { const [x, y, z, s] = fern[i]; spot.position.set(x, y, z); spot.rotation.y = i; spot.scale.setScalar(s * 1.2); }); ferns.castShadow = true; set.add(ferns);
  const log = new THREE.Group(); add(log, new THREE.CylinderGeometry(0.55, 0.62, 5.4, 22, 8), like("#8a6a4c", "bark"), [0, 0.5, 0], [0, 0, Math.PI / 2]); for (const s of [-1, 1]) { add(log, new THREE.CylinderGeometry(0.5, 0.5, 0.02, 22), like("#d8b384", "wood"), [s * 2.71, 0.5, 0], [0, 0, Math.PI / 2]); } for (let i = 0; i < 16; i++) add(log, ball(0.2), like("#6f9a4a", "grass"), [-2.4 + i * 0.32, 0.98 + dice(i) * 0.05, (dice(i, 2) - 0.5) * 0.6]).scale.y = 0.45; set.add(log);
  const shaft = picture(128, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 128, 128); for (let x = 0; x < 128; x++) { const k = Math.sin((x / 127) * Math.PI) ** 2; const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(x, 0, 1, 128); } });
  for (let i = 0; i < 7; i++) add(set, new THREE.PlaneGeometry(3 + dice(i) * 2.4, 24), haze("#fff0c0", 0.2, { map: shaft, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), [-11 + i * 3.6, 9, -9 - dice(i, 2) * 22], [0, 0, -0.45]).castShadow = false;
  set.position.x = WOODS; return { set, log };
}

// ---- the burrow town under the hill
const tiers: High = (x, z) => { const r = Math.hypot(x, Math.min(0, z + 8)), q = Math.max(0, (r - 11) / 6.5); return 3.1 * (Math.floor(q) + ease(q % 1, 0.72, 0.98)) + Math.sin(x * 0.9) * Math.cos(z * 0.8) * 0.06; };
function town() {
  const set = new THREE.Group(), earth = (x: number, y: number, _z: number, flat: number) => flat > 0.8 ? new THREE.Color("#b07a4a") : new THREE.Color("#7a4a32").lerp(new THREE.Color("#94603c"), 0.5 + 0.5 * Math.sin(y * 3 + x * 0.3)); land(set, 110, 110, 0.9, -12, tiers, earth, "sand", 5);
  const shell = new THREE.SphereGeometry(1, 72, 40).scale(50, 30, 50), at = shell.attributes.position; for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), k = 1 + 0.035 * Math.sin(x * 0.3) * Math.cos(y * 0.27 + z * 0.2); at.setXYZ(i, x * k, y * k, z * k); } shell.computeVertexNormals(); const roof = add(set, shell, paint("#a8624e", { side: THREE.BackSide, roughness: 1, userData: { finish: "rock", width: 9 } }), [0, 2, -12]); roof.castShadow = roof.receiveShadow = false;
  // Domed houses with round doors, all lit from inside.
  const homes: number[][] = []; for (let t = 0; t < 4; t++) for (let i = 0; i < 11 + t * 4; i++) { const a = Math.PI * (1.06 + (i / (10 + t * 4)) * 0.88) * 1, r = 11 + t * 6.5 + 2.5, x = Math.cos(a) * r, z = Math.sin(a) * r - 8; if (dice(i + t * 30) < 0.1) continue; homes.push([x, t * 3.1 - 0.05, z, 1.08 + dice(i + t * 20, 2) * 0.35, Math.atan2(-x, -(z + 8))]); }
  const face = (g: THREE.BufferGeometry, skin: THREE.Material) => { const many = fill(swarm(homes.length, g, skin), (i) => { const [x, y, z, s, a] = homes[i]; spot.position.set(x, y, z); spot.rotation.y = a; spot.scale.setScalar(s); }); many.castShadow = many.receiveShadow = true; set.add(many); return many; };
  const domes = face(new THREE.SphereGeometry(1.55, 28, 14, 0, 6.283, 0, 1.58).scale(1, 1.25, 1), paint("#ffffff", { userData: { finish: "sand" } })); homes.forEach((_, i) => domes.setColorAt(i, new THREE.Color(["#c98a56", "#b8704a", "#d9a566", "#a8683f", "#8f9a5a"][i % 5])));
  face(new THREE.TorusGeometry(0.56, 0.1, 10, 26).translate(0, 0.62, 1.5), like("#6b442a", "wood")); face(new THREE.CircleGeometry(0.54, 26).translate(0, 0.62, 1.53), glow("#ffc35a")); face(join([-1, 1].flatMap((s) => [new THREE.CircleGeometry(0.2, 16).rotateY(s * 0.62).translate(s * 0.93, 1.05, 1.3)])), glow("#ffd98a")); face(new THREE.CylinderGeometry(0.16, 0.2, 0.8, 10).translate(0.6, 2, -0.2), like("#7a5236", "rock"));
  // Roots from above, lamps on strings, and glowing mushrooms.
  const roots: THREE.BufferGeometry[] = []; for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 6 + dice(i) * 30; let p = V(Math.cos(a) * r, 29 - r * 0.35, Math.sin(a) * r - 12); for (let k = 0; k < 7; k++) { const q = p.clone().add(V((dice(i * 9 + k) - 0.5) * 2.2, -1.2 - dice(i, 3) * 1.4, (dice(i * 7 + k, 2) - 0.5) * 2.2)); roots.push(stick(p, q, 0.42 * (1 - k / 7.4), 0.42 * (1 - (k + 1) / 7.4))); p = q; } } add(set, join(roots), like("#a87456", "bark"), [0, 0, 0]).castShadow = false;
  const bulbs: THREE.Vector3[] = [], cord: THREE.BufferGeometry[] = []; for (const [a, b] of [[V(-17, 10, -14), V(15, 11, -20)], [V(-21, 14, -22), V(21, 13, -14)], [V(-10, 8, -8), V(19, 9, -12)]]) { let last = a; for (let i = 1; i <= 16; i++) { const q = a.clone().lerp(b, i / 16); q.y -= Math.sin((i / 16) * Math.PI) * 2.6; cord.push(stick(last, q, 0.03)); if (i < 16) bulbs.push(q); last = q; } } add(set, join(cord), plain("#4a3028"), [0, 0, 0]).castShadow = false; set.add(fill(swarm(bulbs.length, ball(0.22), glow("#ffe08a")), (i) => { spot.position.copy(bulbs[i]); spot.position.y -= 0.2; }));
  const caps: number[][] = []; for (let i = 0; i < 90; i++) { const a = Math.PI * (1 + dice(i)), r = i % 3 ? 10 + dice(i, 2) * 1.3 : 23.6 + dice(i, 2) * 1; caps.push([Math.cos(a) * r, 0, Math.sin(a) * r - 8, 0.5 + dice(i, 3) * 0.9]); } for (const [g, skin] of [[new THREE.CylinderGeometry(0.06, 0.09, 0.4, 8).translate(0, 0.2, 0), plain("#f0e4d0")], [new THREE.SphereGeometry(0.26, 16, 8, 0, 6.283, 0, 1.57).translate(0, 0.36, 0), plain("#58d8c8", { emissive: "#1fa89a", emissiveIntensity: 0.9 })]] as const) set.add(fill(swarm(caps.length, g, skin), (i) => { const [x, , z, s] = caps[i]; spot.position.set(x, tiers(x, z), z); spot.scale.setScalar(s); }));
  set.position.x = HOME; return set;
}

// ---- inside: a soft round tunnel with two stiff sides and two stretchy sides
function tunnel() {
  const set = new THREE.Group(), around = 96, along = 110, long = 62, g = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(new Float32Array((around + 1) * (along + 1) * 3), 3), ink = new Float32Array(at.count * 3), index: number[] = [], stiffness = (a: number) => ease(Math.cos(a * 2), -0.16, 0.16);
  for (let j = 0; j <= along; j++) for (let i = 0; i <= around; i++) { const s = stiffness((i / around) * 6.2832); new THREE.Color("#e58ab8").lerp(new THREE.Color("#ef8a3c"), s).multiplyScalar(0.94 + 0.06 * Math.sin(j * 1.9)).toArray(ink, (j * (around + 1) + i) * 3); if (i < around && j < along) { const b = j * (around + 1) + i; index.push(b, b + 1, b + around + 1, b + 1, b + around + 2, b + around + 1); } }
  g.setAttribute("position", at); g.setAttribute("color", new THREE.BufferAttribute(ink, 3)); g.setIndex(index); const mesh = add(set, g, paint("#ffffff", { vertexColors: true, side: THREE.DoubleSide, roughness: 0.32, userData: { finish: "none" } }), [0, 0, 0]); mesh.castShadow = false; mesh.frustumCulled = false; set.position.x = GUT;
  /** fast and slow: how hard each kind of wall squeezes now. Square: how flat the sides are. */
  const squeeze = (t: number, fast: number, slow: number, square = 0) => { for (let j = 0; j <= along; j++) for (let i = 0; i <= around; i++) { const a = (i / around) * 6.2832, z = 9 - (j / along) * long, s = stiffness(a), wave = s * fast * Math.max(0, Math.sin(t * 7 + z * 0.42)) + (1 - s) * slow * Math.max(0, Math.sin(t * 2.2 + z * 0.3)), ribs = 0.13 * Math.sin(z * 3.1) * s + 0.1 * Math.sin(z * 1.1 + a * 3) * (1 - s), flat = mix(1, 0.84 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), square), r = 4.6 * flat - wave * 1.15 + ribs, turn = ease(-z, 8, 50); at.setXYZ(j * (around + 1) + i, Math.cos(a) * r + turn * 5, Math.sin(a) * r + 3.9 - turn * 1.5, z); } at.needsUpdate = true; g.computeVertexNormals(); };
  return { set, squeeze };
}

// ---- a wombat: a furry barrel on short legs
type Mood = "happy" | "sad" | "wow" | "push";
function wombat(coat = "#9a7656", dark = "#7c5b42", pale = "#c9a684") {
  const one = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), fur = like(coat, "grain", { roughness: 0.95 }), shade = like(dark, "grain", { roughness: 0.95 }), cream = like(pale, "grain", { roughness: 0.95 }), black = plain("#1d1514", { roughness: 0.25 });
  add(body, ball(1), fur, [0, 0, 0]).scale.set(0.72, 0.68, 1.06);
  const coatOf = (n: number, rx: number, ry: number, rz: number, keep: (d: THREE.Vector3) => boolean) => { const parts: THREE.BufferGeometry[][] = [[], []]; for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996, d = V(Math.cos(a) * q, y, Math.sin(a) * q); if (!keep(d)) continue; const from = V(d.x * rx, d.y * ry, d.z * rz), out = V(d.x / rx, d.y / ry, d.z / rz).normalize().multiplyScalar(0.45).add(V(0, -0.35, -0.75)).normalize(); parts[i % 2].push(new THREE.ConeGeometry(0.034, 0.17 + dice(i) * 0.08, 4, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), out)).translate(from.x + out.x * 0.05, from.y + out.y * 0.05, from.z + out.z * 0.05)); } return parts.map(join); };
  coatOf(1900, 0.71, 0.67, 1.05, (d) => d.y > -0.75).forEach((g, i) => add(body, g, i ? fur : shade, [0, 0, 0])); body.position.y = 0.92; one.add(body);
  add(head, ball(0.56), fur, [0, 0, 0]).scale.set(1.06, 0.9, 0.95); coatOf(620, 0.585, 0.5, 0.525, (d) => d.z < 0.28).forEach((g, i) => add(head, g, i ? fur : shade, [0, 0, 0])); add(head, ball(0.34), cream, [0, -0.13, 0.36]).scale.set(1.12, 0.78, 0.9); add(head, ball(0.17), black, [0, 0.02, 0.63]).scale.set(1.25, 0.8, 0.65);
  for (const s of [-1, 1]) { add(head, ball(0.2), shade, [s * 0.38, 0.43, -0.06]).scale.set(0.9, 1.15, 0.5); add(head, ball(0.13), plain("#d99a8c"), [s * 0.38, 0.43, 0.03]).scale.set(0.9, 1.15, 0.4); }
  const open = new THREE.Group(), shut = new THREE.Group(), pupils: THREE.Mesh[] = []; for (const s of [-1, 1]) { add(open, ball(0.145), plain("#ffffff", { roughness: 0.1 }), [s * 0.27, 0.17, 0.4]); pupils.push(add(open, ball(0.095), plain("#2a1a14", { roughness: 0.05 }), [s * 0.27, 0.17, 0.478])); add(open, ball(0.03), glow("#ffffff"), [s * 0.27 + 0.035, 0.215, 0.565]); add(shut, new THREE.TorusGeometry(0.1, 0.026, 8, 16, Math.PI), black, [s * 0.27, 0.13, 0.51], [-0.2, s * 0.4, 0]); } head.add(open, shut);
  const brows = [-1, 1].map((s) => add(head, new THREE.CapsuleGeometry(0.03, 0.15, 4, 8), shade, [s * 0.27, 0.36, 0.47], [0, 0, Math.PI / 2])), smile = add(head, new THREE.TorusGeometry(0.11, 0.022, 8, 18, Math.PI), black, [0, -0.16, 0.655], [0.1, 0, Math.PI]), frown = add(head, new THREE.TorusGeometry(0.1, 0.022, 8, 18, Math.PI), black, [0, -0.3, 0.63], [0.3, 0, 0]), oh = add(head, ball(0.1), plain("#5a2430"), [0, -0.23, 0.63]); oh.scale.set(0.9, 1.1, 0.5); head.position.set(0, 1.12, 1.02); one.add(head);
  const legs = [[-0.4, 0.62], [0.4, 0.62], [-0.42, -0.6], [0.42, -0.6]].map(([x, z]) => { const leg = new THREE.Group(); add(leg, new THREE.CapsuleGeometry(0.21, 0.28, 8, 16), shade, [0, -0.2, 0]); add(leg, ball(0.22), shade, [0, -0.4, 0.08]).scale.set(1, 0.5, 1.25); for (const c of [-0.12, 0, 0.12]) add(leg, new THREE.ConeGeometry(0.035, 0.16, 6), plain("#e8dcc4"), [c, -0.43, 0.36], [Math.PI / 2, 0, 0]); leg.position.set(x, 0.52, z); one.add(leg); return leg; });
  /** Put it somewhere. walk: how big the steps are. */
  const at = (x: number, y: number, z: number, turn: number, size = 1, t = 0, walk = 0) => { one.visible = true; one.position.set(x, y + Math.abs(Math.sin(t * 9)) * 0.05 * walk, z); one.rotation.set(0, turn, 0); one.scale.setScalar(size); body.scale.setScalar(1 + Math.sin(t * 2.4) * 0.008); body.rotation.set(0, 0, Math.sin(t * 9) * 0.05 * walk); head.rotation.set(0, 0, 0); head.position.set(0, 1.12, 1.02); legs.forEach((leg, i) => leg.rotation.set(Math.sin(t * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.6 * walk, 0, 0)); return mood("happy", t); };
  const mood = (how: Mood, t = 0) => { const blink = t % 2.7 > 2.58; open.visible = how !== "push" && !blink; shut.visible = !open.visible; smile.visible = how === "happy"; frown.visible = how === "sad" || how === "push"; oh.visible = how === "wow"; brows.forEach((brow, i) => { const s = i ? 1 : -1; brow.position.y = how === "wow" ? 0.42 : how === "push" ? 0.28 : 0.36; brow.rotation.z = Math.PI / 2 + s * (how === "sad" ? -0.4 : how === "push" ? 0.45 : 0.08); }); pupils.forEach((p, i) => p.position.set((i ? 1 : -1) * 0.27, how === "sad" ? 0.14 : 0.17, 0.478)); return api; };
  /** A squeeze of the tummy, 0 to 1. */
  const squish = (k: number) => { body.scale.set(1 - k * 0.14, 1 + k * 0.1, 1 - k * 0.06); head.position.y = 1.12 + k * 0.06; return api; };
  const api = Object.assign(one, { body, head, legs, at, mood, squish }); return api;
}

// ---- a kangaroo
function roo() {
  const one = new THREE.Group(), fur = like("#c98a5c", "grain", { roughness: 0.95 }), pale = like("#ecd0ac", "grain", { roughness: 0.95 }), dark = plain("#241815"), head = new THREE.Group();
  add(one, ball(0.62), fur, [0, 1.25, 0]).scale.set(0.95, 1.35, 0.9); add(one, ball(0.45), pale, [0, 1.2, 0.24]).scale.set(0.95, 1.4, 0.8); add(one, ball(0.4), fur, [0, 2.05, 0.06]).scale.set(0.95, 1.25, 0.85); add(one, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.9, -0.35), V(0, 0.45, -0.95), V(0, 0.16, -1.7), V(0, 0.14, -2.4)]), 20, 0.17, 12), fur, [0, 0, 0]);
  for (const s of [-1, 1]) { add(one, ball(0.42), fur, [s * 0.44, 0.72, 0.1]).scale.set(0.65, 1.1, 1); add(one, new THREE.CapsuleGeometry(0.12, 0.85, 6, 14), fur, [s * 0.44, 0.12, 0.5], [Math.PI / 2, 0, 0]); add(one, stick(V(s * 0.36, 2.2, 0.15), V(s * 0.5, 1.72, 0.5), 0.1, 0.075), fur, [0, 0, 0]); add(one, ball(0.11), dark, [s * 0.5, 1.68, 0.54]); }
  add(head, ball(0.4), fur, [0, 0, 0]).scale.set(0.95, 1, 1); add(head, ball(0.26), pale, [0, -0.13, 0.35]).scale.set(0.95, 0.8, 1.2); add(head, ball(0.1), dark, [0, -0.04, 0.63]).scale.set(1.2, 0.8, 0.7); for (const s of [-1, 1]) { const ear = add(head, ball(0.16), fur, [s * 0.23, 0.58, -0.06], [0, 0, -s * 0.25]); ear.scale.set(0.8, 2.3, 0.45); add(head, ball(0.1), plain("#e0a090"), [s * 0.235, 0.58, 0.01], [0, 0, -s * 0.25]).scale.set(0.8, 2.6, 0.4); add(head, ball(0.12), plain("#ffffff", { roughness: 0.1 }), [s * 0.19, 0.12, 0.3]); add(head, ball(0.072), plain("#1d1514", { roughness: 0.05 }), [s * 0.19, 0.12, 0.372]); } const smile = add(head, new THREE.TorusGeometry(0.1, 0.02, 8, 16, Math.PI), dark, [0, -0.17, 0.64], [0.2, 0, Math.PI]), oh = add(head, ball(0.085), plain("#5a2430"), [0, -0.25, 0.58]); oh.scale.z = 0.6; head.position.set(0, 2.72, 0.16); one.add(head); return Object.assign(one, { head, smile, oh });
}

export default function wombatBlocks(w: World): Shot[] {
  const red = cliff(), bush = woods(), burrow = town(), gut = tunnel(), clover = wombat(), pals = [["#b08a68", "#8f6a4c", "#d9bc98"], ["#8a7a70", "#6a5c55", "#b8a89a"], ["#a8683f", "#85502f", "#d0a078"]].map(([a, b, c]) => wombat(a, b, c)), hopper = roo();
  // Clover's own sign: a little yellow wattle flower by her ear.
  for (let i = 0; i < 9; i++) add(clover.head, ball(0.07), plain("#ffd23a", { emissive: "#a87400", emissiveIntensity: 0.3 }), [0.5 + Math.cos(i * 2.4) * 0.09 * Math.sqrt(i / 2), 0.34 + Math.sin(i * 2.4) * 0.09 * Math.sqrt(i / 2), 0.2]); add(clover.head, ball(0.12), plain("#6f9a52"), [0.58, 0.22, 0.16]).scale.set(1.5, 0.5, 0.4);
  const lab = [["#8a5636", "#1b1210", "bun"], ["#f0c8a0", "#8a4a2a", "short"]].map(([skin, hair, style]) => { const who = person({ bend: true, skin, hair, style: style as "bun", shirt: "#f6f7f4", pants: "#3f5a78", trim: "#58b8a8", outfit: "jacket", size: 0.9 }); for (const s of [-1, 1]) add(who.head, new THREE.TorusGeometry(0.16, 0.022, 8, 22), plain("#2a2430"), [s * 0.2, 0.47, 0.46]); return who; });
  const muck = like("#7a5c38", "grain", { roughness: 0.9 }), box = block(0.42, 0.4, 0.42, 0.055), cubes = Array.from({ length: 3 }, () => add(new THREE.Group(), box, muck, [0, 0, 0])), heap = swarm(100, box, muck); heap.castShadow = heap.receiveShadow = true;
  const nut = new THREE.Group(); add(nut, ball(0.26), like("#8f9a5a", "grain"), [0, 0, 0]); add(nut, new THREE.CylinderGeometry(0.13, 0.17, 0.12, 14), like("#6a5238", "bark"), [0, 0.25, 0]); for (let i = 0; i < 5; i++) add(nut, block(0.035, 0.3, 0.03, 0.01), like("#6a6a3a", "grain"), [Math.cos(i * 1.257) * 0.25, 0, Math.sin(i * 1.257) * 0.25], [0, -i * 1.257, 0]);
  const pebble = add(new THREE.Group(), stone(0.42, 3, 0.05), like("#a8a098", "rock"), [0, 0, 0]), grass = swarm(150, new THREE.ConeGeometry(0.035, 0.85, 5).translate(0, 0.42, 0), plain("#7fae4a")), crumbs = swarm(40, block(0.05, 0.14, 0.03, 0.01), plain("#8fbe52")), stars = swarm(5, new THREE.OctahedronGeometry(0.14), glow("#ffe05a")), puff = swarm(46, ball(0.2), haze("#d98a5c", 0.4, { fog: true })), wind = swarm(60, new THREE.BoxGeometry(1, 0.02, 0.02), haze("#e8f0ff", 0.55)), flock = swarm(44, new THREE.BoxGeometry(1, 0.05, 0.32).translate(0.5, 0, 0), plain("#fff6f2"));
  // A soft lump that turns from a ball into a block.
  const clay = new THREE.IcosahedronGeometry(1, 14), from = clay.attributes.position.clone(), lump = add(new THREE.Group(), clay, like("#8a6a3e", "grain", { roughness: 0.75 }), [0, 0, 0]);
  const shape = (k: number, sx = 1, sy = 1) => { const at = clay.attributes.position, n = mix(2, 9, k); for (let i = 0; i < at.count; i++) { const x = from.getX(i), y = from.getY(i), z = from.getZ(i), r = (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (-1 / n); at.setXYZ(i, x * r * sx, y * r * sy, z * r); } at.needsUpdate = true; clay.computeVertexNormals(); };
  const sign = new THREE.Group(), cross = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(-1.1, -0.95); s.lineTo(1.1, -0.95); s.lineTo(1.1, 0.95); s.lineTo(-1.1, 0.95); s.closePath(); const h = new THREE.Path(); h.moveTo(-0.5, -0.5); h.lineTo(-0.5, 0.5); h.lineTo(0.5, 0.5); h.lineTo(0.5, -0.5); h.closePath(); s.holes.push(h); add(sign, new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), like("#c99a62", "wood"), [0, 2, 0]); add(sign, new THREE.CylinderGeometry(0.09, 0.11, 1.2, 10), like("#8a6240", "wood"), [0, 0.55, 0]); for (const a of [0.785, -0.785]) add(cross, block(2.5, 0.24, 0.12, 0.05), plain("#e0301e"), [0, 0, 0], [0, 0, a]); }
  const ramp = new THREE.Group(); { const g = new THREE.Shape(); g.moveTo(-2.3, 0); g.lineTo(2.3, 0); g.lineTo(2.3, 0.2); g.lineTo(-2.3, 2.25); g.closePath(); add(ramp, new THREE.ExtrudeGeometry(g, { depth: 2, bevelEnabled: false }), like("#c99a62", "wood"), [0, 0, -0.5]); }
  const band = add(new THREE.Group(), new THREE.PlaneGeometry(900, 190), haze("#ffffff", 0.75, { blending: THREE.AdditiveBlending, map: picture(1024, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 130; i++) { const x = dice(i) * 1024, y = 512 + (dice(i, 2) + dice(i, 3) - 1) * 420, r = 60 + dice(i, 4) * 130, g = c.createRadialGradient(x, y, 0, x, y, r), a = 0.11 * (1 - Math.abs(y - 512) / 512); g.addColorStop(0, `rgba(${i % 3 ? "150,140,255" : "255,170,210"},${a})`); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); } for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + dice(i, 5) * 0.7})`; const r = 0.5 + dice(i, 6) * 1.1; c.fillRect(dice(i, 7) * 1024, 512 + (dice(i, 8) + dice(i, 9) - 1) * 480, r, r * 2.4); } }) }), [0, 0, 0]), night = swarm(420, ball(0.5), glow("#fff8e8")), disc = add(new THREE.Group(), ball(15), glow("#fff2d0"), [0, 0, 0]);
  for (const thing of [puff, wind, band, night, disc]) thing.castShadow = false;
  w.cast<THREE.Object3D>(red.set, bush.set, burrow, gut.set, clover, ...pals, hopper, ...lab, ...cubes, heap, nut, pebble, grass, crumbs, stars, puff, wind, flock, lump, sign, ramp, cross, band, night, disc);

  const see = (base: number, a: Vec, b: Vec, fov: number, shake = 0, t = 0) => w.look([base + a[0], a[1], a[2]], [base + b[0], b[1], b[2]], fov, shake, t);
  const begin = (set: THREE.Object3D, base: number, top: string, low: string, sun: string, power: number, at: Vec, fog: [string, number, number], r = 24) => { w.reset("day", base); w.clouds.visible = false; set.visible = true; w.sky.material.uniforms.top.value.set(top); w.sky.material.uniforms.low.value.set(low); w["sun"].color.set(sun); w["sun"].intensity = power; w["sun"].position.set(base + at[0], at[1], at[2]); w.scene.fog = new THREE.Fog(...fog); const lens = w["sun"].shadow.camera; Object.assign(lens, { left: -r, right: r, top: r, bottom: -r, far: 90 }); lens.updateProjectionMatrix(); };
  const birds = (t: number, x: number, y: number, z: number) => fill(flock, (i) => { const k = i >> 1, side = i % 2 ? 1 : -1; spot.position.set(x + (dice(k) * 2 - 1) * 16 - t * 3, y + dice(k, 2) * 9 + Math.sin(t + k) * 0.5, z - dice(k, 3) * 18); spot.rotation.set(0, side > 0 ? 0 : Math.PI, Math.sin(t * 9 + k) * 0.5 + 0.15); });
  const dawn = () => begin(red.set, CLIFF, "#5aa6dc", "#ffd3cf", "#ffe0c0", 3.5, [15, 17, 13], ["#d8b8cc", 70, 440], 26);
  const dark = (t: number) => { begin(red.set, CLIFF, "#0a0f34", "#4a4a9a", "#b4c4ff", 2.5, [-13, 19, 13], ["#353a78", 60, 430], 24); band.visible = true; band.position.set(CLIFF + 20, 165, -335); band.rotation.set(0.25, 0, 0.62); fill(night, (i) => { const a = (dice(i) - 0.5) * 2.5; spot.position.set(CLIFF + Math.sin(a) * 350, 18 + dice(i, 2) * 260, -Math.cos(a) * 350); spot.scale.setScalar((0.5 + dice(i, 3) * 1.5) * (0.8 + 0.2 * Math.sin(t * 3 + i))); }); };
  const forest = () => begin(bush.set, WOODS, "#8fc8d8", "#fff0c8", "#fff0c4", 3.5, [13, 20, 9], ["#dfe6c4", 16, 105], 24);
  const home = () => begin(burrow, HOME, "#3a2430", "#3a2430", "#ffcf94", 2.5, [9, 24, 15], ["#5a3540", 30, 110], 28);
  const inside = (t: number, fast: number, slow: number, square = 0) => { begin(gut.set, GUT, "#ffb0c8", "#ffb0c8", "#fff4ea", 2.7, [3, 9, 15], ["#8a3a68", 12, 50], 16); gut.squeeze(t, fast, slow, square); };
  const put = (thing: THREE.Object3D, x: number, y: number, z: number, turn = 0, size = 1) => { thing.visible = true; thing.position.set(x, y, z); thing.rotation.set(0, turn, 0); thing.scale.setScalar(size); };
  const kanga = (x: number, y: number, z: number, turn: number, shout = false, size = 1) => { put(hopper, x, y, z, turn, size); hopper.smile.visible = !shout; hopper.oh.visible = shout; hopper.head.rotation.set(0, 0, 0); };
  const town2 = (t: number) => pals.forEach((pal, i) => { const a = t * 0.16 * (i % 2 ? 1 : -1) + i * 0.9 - 2.5, x = Math.cos(a) * 9, z = Math.sin(a) * 9 - 8; pal.at(HOME + x, tiers(x, z), z, i % 2 ? -a : Math.PI - a, 0.7, t + i, 1); });
  const meadow = (x: number, z: number, wide: number, left = 1) => fill(grass, (i) => { spot.position.set(x + (dice(i) * 2 - 1) * wide, 0, z + (dice(i, 2) * 2 - 1) * 0.5); spot.rotation.set((dice(i, 3) - 0.5) * 0.5, 0, (dice(i, 4) - 0.5) * 0.6); spot.scale.setScalar((0.6 + dice(i, 5) * 0.6) * left + 0.001); });
  const beat = (p: number, a: number, b: number) => Math.max(0, 1 - Math.abs(p - a) / 0.14) + Math.max(0, 1 - Math.abs(p - b) / 0.14);
  const TOP = 1.5;

  return [
    // This animal poops cubes. Actual little cubes.
    (t, p) => {
      forest(); bush.log.visible = false; clover.at(WOODS - 0.45, 0, -0.5, 0.45, 1, t).mood(p > 0.35 ? "happy" : "wow", t); clover.head.rotation.set(0.08, 0.15, Math.sin(t * 3) * 0.06); cubes.forEach((cube, i) => { const k = ease(p, 0.24 + i * 0.22, 0.34 + i * 0.22); put(cube, WOODS + [0.45, 1.05, 0.75][i], mix(4.5, [0.2, 0.2, 0.61][i], k), 1.9 - (i === 2 ? 0.04 : i * 0.1), 0.3 + i * 0.4, 1.1); cube.visible = k > 0; });
      see(WOODS, [0.9 - p * 0.5, 1.7, 6.6 - p * 0.8], [0.2, 1.15, 0], 46);
    },
    // It's a wombat, from Australia.
    (t, p) => {
      dawn(); birds(t, CLIFF + 8, 6, -50); clover.at(CLIFF + 0.2, TOP, -2.2, 0.3, 0.9, t).mood("happy", t); const k = ease(p, 0, 1); see(CLIFF, [mix(1.5, -6, k), mix(4.4, 17, k), mix(5, 17, k)], [0, mix(2.4, -2, k), mix(-4, -40, k)], 58);
    },
    // This one is Clover. We made her up.
    (t, p) => {
      forest(); bush.log.visible = false; const z = mix(-3.4, 0.4, ease(p, 0, 0.6)), on = p < 0.55 ? 1 : 0; clover.at(WOODS + 0.1, 0, z, 0.1, 1, t, on).mood("happy", t); if (!on) { clover.head.rotation.z = Math.sin(t * 5) * 0.14; clover.position.y = Math.abs(Math.sin(t * 7)) * 0.16; }
      see(WOODS, [-0.5, 1.6, 7.4], [0, 1.9, -2], 50);
    },
    // Clover loves one big rock, high on a cliff.
    (t, p) => {
      dawn(); birds(t, CLIFF - 6, -14, -60); clover.at(CLIFF + 0.3, TOP, -2.2, Math.PI + 0.15, 1, t); const k = ease(p, 0, 1); w["sun"].position.set(CLIFF - 14, 20, -22); see(CLIFF, [mix(5, -2.5, k), mix(-25, 3.6, k), mix(-50, -12.5, k)], [0, mix(-3, 2.6, k), -2.5], mix(64, 52, k));
    },
    // She wants to leave a mark there. One that stays.
    (t, p) => {
      dawn(); clover.at(CLIFF + 1.5, 0, -0.1, -0.55, 1, t).mood("happy", t); clover.head.rotation.set(-0.2, -0.2, 0); fill(stars, (i) => { const a = (i / 5) * 6.28 + t; spot.position.set(CLIFF - 0.7 + Math.cos(a) * 0.5, TOP + 0.6 + Math.sin(a) * 0.5, -1.9); spot.scale.setScalar(ease(p, 0.3, 0.5) + 0.001); });
      see(CLIFF, [-0.3, 2.8, 8.6 - p * 0.7], [0.5, 1.6, -2], 52);
    },
    // She tries a gumnut. It rolls away.
    (t, p) => {
      dawn(); const go = ease(p, 0.42, 1), x = -0.1 - go * 5.2; clover.at(CLIFF + 1.4, 0, 0.1, -0.5, 1, t).mood(p > 0.55 ? "wow" : "happy", t); put(nut, CLIFF + x, p < 0.42 ? TOP + 0.24 : Math.max(0.25, TOP + 0.24 - (go * 2.35) ** 2 * 0.5) + Math.abs(Math.sin(go * 9)) * 0.25 * go, -1.5 + go * 1.2, 0, 1.15); nut.rotation.z = go * 16;
      see(CLIFF, [0.1, 2.8, 9], [mix(0.5, 0.1, ease(p, 0.4, 1)), 1.5, -1.5], 53);
    },
    // She tries a round stone. That rolls away too.
    (t, p) => {
      dawn(); w["sun"].position.set(CLIFF + 12, 22, -46); w["sun"].target.position.set(CLIFF, -24, -20); const k = ease(p, 0.05, 1) ** 1.25, z = mix(-6.5, -45, k), x = bendAt(z) * k + Math.sin(k * 9) * 0.8, y = gorge(x, z) + 1 + Math.abs(Math.sin(k * 17)) * 2.6 * (1 - k * 0.5); put(pebble, CLIFF + x, y, z, 0, 2.6); pebble.rotation.x = -k * 26; fill(puff, (i) => { const back = Math.max(0, k - i * 0.007), bz = mix(-6.5, -45, back), bx = bendAt(bz) * back + Math.sin(back * 9) * 0.8; spot.position.set(CLIFF + bx + (dice(i) - 0.5) * 2, gorge(bx, bz) + 0.6 + dice(i, 2) * 1.2, bz); spot.scale.setScalar(1.5 + i * 0.07 * (1 - i / 60)); }); clover.at(CLIFF + 1, 0, -6.4, Math.PI, 1.1, t).mood("wow", t);
      see(CLIFF, [bendAt(-54) - 3, FLOOR + 5, -55], [mix(0, bendAt(-45), k * 0.6), mix(-12, -28, k), -12], 62);
    },
    // Bonk. Sorry, kangaroo.
    (t, p) => {
      dawn(); w["sun"].position.set(CLIFF + 14, FLOOR + 24, -44); w["sun"].target.position.set(CLIFF, FLOOR, -62); const bx = bendAt(-62) + 2.5, hit = clamp(p / 0.12), y = gorge(bx, -62), after = clamp((p - 0.12) / 0.5); kanga(CLIFF + bx, y - 0.12 - 0.25 * beat(p, 0.14, 2), -62, 0.15, p > 0.1 && p < 0.55); hopper.head.rotation.z = p > 0.12 ? Math.sin(t * 7) * 0.2 * (1 - p * 0.5) : 0; put(pebble, CLIFF + mix(bx - 2, bx, hit) + after * 3.4, p < 0.12 ? mix(y + 7, y + 3.9, hit) : y + 3.9 + Math.sin(after * 2.6) * 1.1 - after * after * 4.3, mix(-57, -61.9, hit) + after * 1.5); pebble.rotation.set(t * 8, 0, t * 5); fill(stars, (i) => { const a = (i / 5) * 6.28 + t * 4; spot.position.set(CLIFF + bx + Math.cos(a) * 0.85, y + 3.75 + Math.sin(a * 2) * 0.08, -61.8 + Math.sin(a) * 0.6); spot.rotation.y = a; spot.scale.setScalar(p > 0.13 ? 1 : 0.001); });
      see(CLIFF, [bx - 0.6, y + 3.3, -54.2 - p * 0.5], [bx, y + 2.3, -66], 50);
    },
    // So Clover goes home.
    (t, p) => {
      home(); town2(t); clover.at(HOME + 0.3, 0, mix(7, 1, p), Math.PI - 0.15, 1, t, 1); const k = ease(p, 0, 1); see(HOME, [mix(0.5, -2, k), mix(3, 10, k), mix(13, 17, k)], [0, mix(3, 4, k), -16], 62);
    },
    // And when Clover is sad, she eats. Munch, munch, munch.
    (t, p) => {
      home(); town2(t); const chew = Math.sin(t * 16); clover.at(HOME, 0, -0.4, 0.15, 1, t).mood("sad", t); clover.head.rotation.x = p > 0.5 ? 0.12 + chew * 0.06 : 0.06; meadow(HOME + 0.15, 1.3, 1.9, mix(1, 0.45, ease(p, 0.5, 1))); if (p > 0.5) fill(crumbs, (i) => { const age = (t * 1.6 + dice(i)) % 1; spot.position.set(HOME + 0.1 + (dice(i, 2) - 0.5) * (0.6 + age * 2), 0.72 + Math.sin(age * 3) * 0.3 - age * 0.6, 1.5 + dice(i, 3) * 0.4); spot.rotation.set(t * 5 + i, i, 0); });
      see(HOME, [0.5 - p * 0.6, 1.7, 6.6 - p * 0.5], [0, 1.3, -1], 48);
    },
    // Then her tummy goes squeeze, squeeze.
    (t, p) => {
      home(); town2(t); const k = beat(p, 0.58, 0.78); clover.at(HOME - 0.55, 0, -0.6, 0.95, 0.95, t).mood(p > 0.5 ? "wow" : "happy", t).squish(k); clover.head.rotation.y = -0.55; fill(wind, (i) => { const a = (i / 60) * 6.28, r = 1.25 + (1 - clamp(k)) * 0.5; spot.position.set(HOME - 0.55 + Math.cos(a) * r, 0.95 + Math.sin(a) * r * 0.8, -0.7); spot.rotation.z = a; spot.scale.set(k > 0.05 && i % 5 === 0 ? 0.28 : 0.001, 2.5, 1); });
      see(HOME, [0.1, 1.7, 6 - p * 0.7], [0, 1.3, -1], 48);
    },
    // Clover's just our story. But this part is real.
    (t, p) => {
      inside(t, 0.25, 0.25); lab.forEach((who, i) => { who.at(GUT + [-0.95, 0.95][i], mix(-4, 0, p) + i * 0.4, [0.12, -0.15][i], 0).run(t, 5, p < 0.9 ? 0.25 : 0).mood(p > 0.5 ? "happy" : "scared"); who.position.y = -0.55; arms(who, i ? 0.3 : 1.2, 0.2, 0.3); }); lab[1].arms[1].rotation.set(0, 0, 2.5 + Math.sin(t * 9) * 0.2);
      see(GUT, [0.2, 2.5, 8.8 - p * 0.6], [0.1, 1.9, -6], 56);
    },
    // Scientists looked at a wombat's gut. Some parts are stiff, and some are stretchy.
    (t, p) => {
      const pull = ease(p, 0.78, 0.96); inside(t, 0.06, 0.12 - pull * 0.6); lab.forEach((who, i) => who.at(GUT + [-1.5, 1.7][i], 0.3, [0.25, -0.3][i], 0).mood("happy")); lab.forEach((who) => (who.position.y = -0.38)); const knock = p > 0.5 && p < 0.76 ? Math.max(0, Math.sin(t * 15)) : 0; lab[0].arms[0].rotation.set(-0.5, 0, -1.25 - knock * 0.25); lab[1].arms[1].rotation.set(-0.5, 0, 1.2 + pull * 0.5); lab[1].arms[0].rotation.set(-0.5, 0, 0.1); if (pull > 0.3) lab[1].mood("laugh");
      see(GUT, [0, 2.6, 8.6 - p * 0.5], [0.1, 2.3, -4], 60);
    },
    // The stiff parts squeeze fast. The stretchy parts squeeze slow.
    (t, p) => {
      const slow = ease(p, 0.42, 0.55); inside(t, 1.15, 0.15 + slow * 1.3); const k = ease(p, 0, 1) * 0.3; shape(k, 1 - 0.1 * Math.max(0, Math.sin(t * 7)), 1 + 0.06 * Math.sin(t * 2.2)); put(lump, GUT + 0.4, 3.5 + Math.sin(t * 3) * 0.1, -3.5, t * 0.25, 1.55);
      see(GUT, [0.1, 3.7, 8.4], [0.6, 3.1, -8], 60);
    },
    // Over and over, that makes flat sides and corners.
    (t, p) => {
      const k = mix(0.3, 1, ease(p, 0, 0.75)); inside(t, 1, 1, k * 0.6); shape(k, 1 - 0.07 * Math.max(0, Math.sin(t * 7)) * (1 - p), 1); put(lump, GUT + 0.25, 3.5, mix(-3, -0.6, p), 0.65 + p * 0.5, 1.5); lump.rotation.x = 0.32; if (p > 0.7) fill(stars, (i) => { const a = i * 1.257 + t; spot.position.set(GUT + 0.25 + Math.cos(a) * 2.5, 3.6 + Math.sin(a) * 2.3, 0); spot.rotation.y = t * 4; });
      see(GUT, [0.1, 3.9, 8.5], [0.4, 3.1, -6], 56);
    },
    // And no, there's no square hole.
    (t, p) => {
      forest(); bush.log.visible = false; put(sign, WOODS + 0.85, 0, -0.3, -0.15, 0.82); clover.at(WOODS - 0.95, 0, 0.3, 0.45, 0.9, t).mood(p > 0.45 ? "wow" : "happy", t); clover.head.rotation.set(-0.1, 0.1, 0.12); const k = ease(p, 0.42, 0.52); cross.visible = k > 0; cross.position.set(WOODS + 0.85, 1.64, 0); cross.rotation.y = -0.15; cross.scale.setScalar(mix(2, 0.75, k));
      see(WOODS, [0.1, 1.9, 7.5 - p * 0.5], [0, 1.45, -1], 48, k > 0 && k < 1 ? 0.05 : 0, t);
    },
    // That night, Clover climbs back to her rock.
    (t, p) => {
      dark(t); clover.at(CLIFF + mix(0.9, 0.2, p), 0, mix(5.2, 0.4, p), Math.PI + 0.25, 0.95, t, 1); see(CLIFF, [mix(-3, -1, p), mix(2.2, 3.4, p), mix(13, 11, p)], [0, mix(7, 4.6, p), -12], 62);
    },
    // Squeeze. Squeeze.
    (t, p) => {
      dark(t); const k = beat(p, 0.14, 0.5) + ease(p, 0.72, 1) * 0.9; clover.at(CLIFF - 0.1, TOP, -2.2, 0.25, 0.95, t).mood(k > 0.15 ? "push" : "wow", t).squish(Math.min(1.1, k)); clover.head.rotation.z = Math.sin(t * 40) * 0.025 * Math.min(1, k); see(CLIFF, [-0.2, 2.8, 4.8 - p * 0.9], [0, 2.55, -2], 48);
    },
    // Plop. A cube!
    (t, p) => {
      dark(t); const drop = ease(p, 0.02, 0.14), hop = p > 0.3 ? Math.abs(Math.sin((p - 0.3) * 16)) * 0.3 * (1 - p) : 0; put(cubes[0], CLIFF - 1.15, mix(TOP + 1.3, TOP + 0.17 + Math.sin(clamp((p - 0.14) / 0.12) * 3.14) * 0.16, drop), -1.5, 0.5, 1.25); clover.at(CLIFF + 0.75, TOP - 0.05 + hop, -2.3, -0.5, 0.95, t).mood(p > 0.45 ? "happy" : "wow", t); clover.head.rotation.set(0.12, -0.35, 0); fill(stars, (i) => { const a = i * 1.257 + t * 1.5; spot.position.set(CLIFF - 1.15 + Math.cos(a) * 0.75, TOP + 0.4 + Math.sin(a) * 0.65, -1.3); spot.scale.setScalar(0.7 * ease(p, 0.4, 0.55) + 0.001); });
      see(CLIFF, [-0.6, 3, 4.6 - p * 0.4], [-0.1, 2.25, -2], 50);
    },
    // The wind blows. The cube stays put.
    (t, p) => {
      dark(t); put(cubes[0], CLIFF - 1.1, TOP + 0.17, -1.5, 0.5 + Math.sin(t * 20) * 0.02 * (p < 0.7 ? 1 : 0), 1.25); clover.at(CLIFF + 1, TOP - 0.1, -2.3, -0.3, 0.95, t).mood(p > 0.6 ? "happy" : "push", t); clover.head.rotation.set(0.05, -0.25, p < 0.6 ? Math.sin(t * 15) * 0.05 : 0); fill(wind, (i) => { const x = ((dice(i) * 22 + t * 19) % 22) - 11; spot.position.set(CLIFF + x, 0.4 + dice(i, 2) * 6, -4 + dice(i, 3) * 5); spot.scale.set((1 + dice(i, 4) * 1.8) * (p < 0.75 ? 1 : 0.001), 1, 1); }); if (p < 0.72) { const k = (p / 0.72) * 12 - 6; put(nut, CLIFF + k, 0.35 + Math.abs(Math.sin(t * 6)) * 0.4, 0.8, 0, 1.2); nut.rotation.z = -t * 12; }
      see(CLIFF, [-0.4, 3, 7 - p * 1.1], [0, 2.2, -3], 54);
    },
    // A wombat can drop up to a hundred of them a day.
    (t, p) => {
      dawn(); const seat: number[][] = []; for (let y = 0, n = 6; n > 0; y++, n--) for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) seat.push([(i - (n - 1) / 2) * 0.66, y * 0.6 + 0.3, (k - (n - 1) / 2) * 0.66]); seat.sort((a, b) => a[1] - b[1]); fill(heap, (i) => { const [x, y, z] = seat[i] ?? [(i - 95.5) * 0.9, 0.3, 3]; if (i >= 91) { spot.position.set(CLIFF + [-3.1, -2.6, 2.7, 3.2, -3.3, 2.9, -2.8, 3.4, 2.6][i - 91], 0.3, 1 + [1.2, 2.1, 1.9, 1, 2.6, 2.8, 0.2, 2.2, 0][i - 91]); } else spot.position.set(CLIFF + x, y, z + 0.4); const k = ease(p, (i / 100) * 0.75, (i / 100) * 0.75 + 0.07); spot.position.y += (1 - k) * 7; spot.rotation.y = (dice(i) - 0.5) * 0.25; spot.scale.setScalar(k > 0 ? 1.45 : 0.0001); });
      clover.at(CLIFF + 0.15, 0, 4, 0.2, 0.85, t).mood(p > 0.75 ? "happy" : "wow", t); clover.head.rotation.set(-0.12, Math.sin(t * 2) * 0.3, 0); red.rock.visible = false; see(CLIFF, [mix(-0.5, 1, p), mix(2.4, 3.6, p), 11.6], [0, mix(0.1, 0.5, p), -2], 58);
    },
    // Why cubes? One idea is that wombats mark their spot on rocks and logs.
    (t, p) => {
      forest(); bush.log.visible = true; bush.log.position.set(0, 0.03, 0); bush.log.rotation.y = 0.12; bush.log.scale.setScalar(0.62); clover.at(WOODS + 1.2, 0.18, -1.75, -0.3, 1, t).mood("happy", t); pals[0].at(WOODS - 1.2, 0.25, -2, 0.3, 0.9, t + 1).mood(p > 0.5 ? "wow" : "happy", t); cubes.forEach((cube, i) => { const k = ease(p, 0.5 + i * 0.14, 0.58 + i * 0.14); put(cube, WOODS + [-0.45, 0.1, 0.65][i], mix(4, 0.8, k), [0.1, 0, -0.1][i], i * 0.5, 0.62); cube.visible = k > 0; });
      see(WOODS, [mix(-1.2, 0.3, p), 2.9, 7.6 - p * 0.7], [0, 1.3, -1], 50);
    },
    // And a cube doesn't roll away as easily.
    (t, p) => {
      dawn(); red.rock.visible = false; ramp.visible = true; ramp.position.set(CLIFF, 0, 0); const k = ease(p, 0.15, 0.75), on = (d: number, r: number): [number, number] => [-2.3 + d * 4.6 + r * 0.42, 2.25 - d * 2.05 + r * 0.9]; const [nx, ny] = on(k, 0.3); put(nut, CLIFF + nx + Math.max(0, p - 0.75) * 9, Math.max(0.3, ny), 1.05, 0, 1.15); nut.rotation.z = -k * 17; const [cx, cy] = on(0.3, 0.28); put(cubes[0], CLIFF + cx, cy, 0.25, 0, 1.35); cubes[0].rotation.z = -0.419; clover.at(CLIFF + 1, 0.35, -2, -0.35, 1, t).mood("happy", t); clover.head.rotation.y = mix(-0.35, 0.3, k);
      see(CLIFF, [0.3, 2.5, 8.2], [0, 1.6, -1], 50);
    },
    // But scientists don't all agree on why.
    (t, p) => {
      dawn(); lab.forEach((who, i) => { who.at(CLIFF + [-1.35, 1.35][i], 0.6, [0.35, -0.35][i], 0).mood(p > 0.5 ? "calm" : "happy"); arms(who, 0.5, 0.55 + Math.sin(t * 6 + i * 2) * 0.12, 0.9); who.head.rotation.z = Math.sin(t * 3 + i * 3) * 0.12; who.head.rotation.y = i ? -0.35 : 0.35; }); clover.at(CLIFF, TOP, -2.2, Math.sin(t * 2) * 0.35, 0.85, t).mood("happy", t); put(cubes[0], CLIFF, 0.27, 1.3, 0.6, 1.3);
      see(CLIFF, [0, 2.6, 8.4 - p * 0.6], [0, 1.9, -2], 52);
    },
    // And that gumnut? Still rolling.
    (t, p) => {
      forest(); bush.log.visible = false; const z = mix(-34, 5, ease(p, 0, 0.9) ** 1.2), x = Math.sin(z * 0.09) * 1.6 * ease(-z, 0, 10); put(nut, WOODS + x, path(x, z) + 0.42 + Math.abs(Math.sin(t * 6)) * 0.35, z, 0, 1.7); nut.rotation.x = t * 11; const look = clamp((z + 12) / 16); clover.at(WOODS - 1.9, path(-1.9, -2), -2, 0.35, 1, t).mood(p > 0.45 ? "wow" : "happy", t); clover.head.rotation.y = mix(0.9, -0.2, look); kanga(WOODS + 2, path(2, -2.6) + Math.abs(Math.sin(t * 5)) * 0.25, -2.6, -0.3, p > 0.45, 0.95); hopper.head.rotation.y = mix(-0.9, 0.2, look);
      see(WOODS, [0, 2, 7.6], [0, 1.9, -4], 54);
    },
  ];
}
