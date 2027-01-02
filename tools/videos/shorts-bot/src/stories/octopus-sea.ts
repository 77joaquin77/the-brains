// "An octopus has three hearts": Dot counts hers all day, until one goes quiet in the middle of a race.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp, ease, fill, mix, spot, swarm } from "../act";
import { World, add, ball, block, glow, paint, picture, type Shot, type Vec } from "../world";

const REEF = 6000, DROP = 6900, KELP = 7800, SHIP = 8700;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const plain = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => paint(color, { roughness: 0.5, userData: { finish: "none" }, ...extra });
const like = (color: string, finish: string, extra: THREE.MeshStandardMaterialParameters = {}) => paint(color, { userData: { finish }, ...extra });
const light = (color: string, opacity: number, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false, ...extra });
/** An even scatter from 0 to 1, the same every time. */
const dice = (i: number, k = 1) => (Math.abs(Math.sin(i * 12.9898 * k + k * 78.233)) * 43758.5453) % 1;
const join = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts.map((part) => { const g = part.index ? part.toNonIndexed() : part; g.deleteAttribute("uv"); return g; }))!;
const stick = (a: THREE.Vector3, b: THREE.Vector3, r: number, tip = r) => new THREE.CylinderGeometry(tip, r, a.distanceTo(b), 7).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);

/** Sea floor in small pieces that follows a height. */
function floor(wide: number, deep: number, high: (x: number, z: number) => number, color = "#c2a672") {
  const g = new THREE.PlaneGeometry(wide, deep, Math.round(wide / 2), Math.round(deep / 2)).rotateX(-Math.PI / 2), at = g.attributes.position;
  for (let i = 0; i < at.count; i++) at.setY(i, high(at.getX(i), at.getZ(i)));
  g.computeVertexNormals();
  const set = new THREE.Group(); add(set, g, like(color, "sand"), [0, 0, 0]).castShadow = false; add(set, g, ripple, [0, 0.06, 0]).castShadow = false;
  return set;
}
/** The dancing net of light that waves throw on the sand. */
const net = picture(512, (c) => {
  c.fillStyle = "#000"; c.fillRect(0, 0, 512, 512); c.lineJoin = "round";
  const n = 7, at = (x: number, y: number) => { const i = ((x + n) % n) * 13 + ((y + n) % n) * 7 + 3; return [(x + dice(i) * 0.9) * (512 / n), (y + dice(i, 2) * 0.9) * (512 / n)]; };
  for (const [wide, ink] of [[13, "rgba(255,255,255,.14)"], [5, "rgba(255,255,255,.4)"], [2, "rgba(255,255,255,.8)"]] as const) { c.lineWidth = wide; c.strokeStyle = ink; for (let x = -1; x <= n; x++) for (let y = -1; y <= n; y++) { const [a, b] = at(x, y); for (const [i, j] of [[1, 0], [0, 1]]) { const [d, e] = at(x + i, y + j); c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + (dice(x * 5 + y + 90) - 0.5) * 50, (b + e) / 2 + (dice(x + y * 9 + 50) - 0.5) * 50, d, e); c.stroke(); } } }
}, [46, 46]);
const ripple = light("#d8fff6", 0.2, { map: net, blending: THREE.AdditiveBlending, fog: true });

/** Shapes that reefs are made of. Each is about one unit tall. */
const shapes = {
  branch: (() => { const parts: THREE.BufferGeometry[] = []; const grow = (from: THREE.Vector3, way: THREE.Vector3, long: number, r: number, left: number, seed: number) => { const to = from.clone().addScaledVector(way, long); parts.push(stick(from, to, r, r * 0.72), new THREE.IcosahedronGeometry(r * 0.78, 1).translate(to.x, to.y, to.z)); if (left) for (let k = 0; k < 3; k++) { const a = seed + k * 2.1; grow(to, way.clone().multiplyScalar(0.9).add(V(Math.cos(a) * 0.62, 0.25, Math.sin(a) * 0.62)).normalize(), long * 0.76, r * 0.7, left - 1, a * 1.7 + 1); } }; grow(V(0, 0, 0), V(0, 1, 0), 0.32, 0.085, 3, 0.4); return join(parts); })(),
  brain: (() => { const g = new THREE.SphereGeometry(0.6, 34, 22), at = g.attributes.position; for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), k = 1 + 0.045 * Math.sin(x * 30 + Math.sin(z * 17) * 2.2) * Math.cos(y * 24 + Math.sin(x * 15) * 2); at.setXYZ(i, x * k, y * k * 0.85 + 0.25, z * k); } g.computeVertexNormals(); return join([g]); })(),
  table: join([new THREE.CylinderGeometry(0.1, 0.24, 0.5, 9).translate(0, 0.25, 0), new THREE.CylinderGeometry(1, 0.3, 0.22, 22).translate(0, 0.58, 0), new THREE.CylinderGeometry(0.62, 0.2, 0.18, 18).translate(0.25, 0.86, 0.1), new THREE.CylinderGeometry(0.08, 0.1, 0.3, 8).translate(0.25, 0.7, 0.1)]),
  tubes: join([[0, 0, 1], [0.28, 0.1, 0.7], [-0.24, 0.14, 0.82], [0.05, -0.27, 0.55], [-0.16, -0.2, 0.42]].flatMap(([x, z, h]) => [new THREE.CylinderGeometry(0.15, 0.1, h, 12, 1, true).translate(x, h / 2, z), new THREE.TorusGeometry(0.15, 0.035, 7, 14).rotateX(Math.PI / 2).translate(x, h, z), new THREE.CircleGeometry(0.14, 12).rotateX(-Math.PI / 2).translate(x, h - 0.08, z)])),
  fan: (() => { const parts: THREE.BufferGeometry[] = []; for (let k = 0; k < 9; k++) { const a = mix(-1.1, 1.1, k / 8), tip = V(Math.sin(a) * 0.8, 0.2 + Math.cos(a) * 0.8, 0); parts.push(stick(V(0, 0, 0), tip, 0.03, 0.014)); for (let j = 2; j < 7; j++) { const q = tip.clone().multiplyScalar(j / 7); if (k < 8) { const b = mix(-1.1, 1.1, (k + 1) / 8); parts.push(stick(q, V(Math.sin(b) * 0.8, 0.2 + Math.cos(b) * 0.8, 0).multiplyScalar((j + 0.5) / 7), 0.013)); } } } return join(parts); })(),
  grass: join(Array.from({ length: 9 }, (_, i) => new THREE.ConeGeometry(0.045, 0.6 + dice(i) * 0.4, 5).translate(0, 0.35, 0).rotateZ((dice(i, 2) - 0.5) * 0.7).rotateX((dice(i, 3) - 0.5) * 0.7).translate((dice(i, 4) - 0.5) * 0.4, 0, (dice(i, 5) - 0.5) * 0.4))),
  rock: (() => { const g = new THREE.IcosahedronGeometry(0.8, 3), at = g.attributes.position; for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), k = 1 + 0.16 * Math.sin(x * 5 + 1) * Math.cos(z * 6) + 0.09 * Math.sin(y * 11 + x * 7); at.setXYZ(i, x * k, y * k * 0.7 + 0.2, z * k); } g.computeVertexNormals(); return join([g]); })(),
  fish: join([new THREE.SphereGeometry(0.5, 12, 8).scale(1, 0.52, 0.26), new THREE.ConeGeometry(0.3, 0.45, 4).rotateZ(-Math.PI / 2).scale(1, 1, 0.16).translate(-0.62, 0, 0), new THREE.ConeGeometry(0.2, 0.34, 4).scale(1, 1, 0.14).translate(-0.05, 0.3, 0)]),
};
type Kind = keyof typeof shapes;
/** Plant many of one kind: each row is x, y, z, size. */
function plant(set: THREE.Object3D, kind: Kind, color: string, rows: number[][], finish = "grain", shadow = true) {
  const many = fill(swarm(rows.length, shapes[kind], like(color, finish, { side: kind === "tubes" ? THREE.DoubleSide : THREE.FrontSide, roughness: 0.75 })), (i) => { const [x, y, z, s] = rows[i]; spot.position.set(x, y, z); spot.rotation.y = dice(i, 7) * 6.28; spot.scale.set(s, s * (0.85 + dice(i, 8) * 0.4), s); });
  many.castShadow = shadow; many.receiveShadow = true; set.add(many); return many;
}
const PAINT: [Kind, string][] = [["branch", "#ff7a5c"], ["branch", "#f2c14b"], ["branch", "#e86aa6"], ["brain", "#8fbf5a"], ["brain", "#d99a4e"], ["table", "#5fb8a8"], ["table", "#b98bd6"], ["tubes", "#f0a03c"], ["tubes", "#8c6be0"], ["fan", "#e0455e"], ["fan", "#f08ac0"], ["grass", "#4fa35a"], ["rock", "#8b8378"]];
/** A garden of every kind, on the height given, wherever allowed. */
function garden(set: THREE.Object3D, count: number, place: (i: number) => [number, number], high: (x: number, z: number) => number, ok: (x: number, z: number) => boolean, size = 1) {
  const rows = PAINT.map(() => [] as number[][]);
  for (let i = 0; i < count; i++) { const [x, z] = place(i); if (ok(x, z)) rows[Math.floor(dice(i, 3) * PAINT.length)].push([x, high(x, z) - 0.06, z, size * (0.7 + dice(i, 4) * 1.4)]); }
  rows.forEach((mine, k) => mine.length && plant(set, PAINT[k][0], PAINT[k][1], mine, PAINT[k][0] === "rock" ? "rock" : "grain"));
}

const flatNear = (x: number, z: number, r: number, soft: number) => ease(Math.hypot(x, z * 0.8), r, r + soft);
const reefHigh = (x: number, z: number) => { const lane = ease(Math.abs(x), 6, 26), back = ease(-z, 12, 130); return flatNear(x, z, 9, 20) * (lane * (2.4 + 2.2 * Math.sin(x * 0.11 + 1) * Math.cos(z * 0.09)) + back * (3 + lane * 13) + Math.sin(x * 0.31) * Math.cos(z * 0.27) * 0.5); };

/** The reef city: towers of coral rock with lit round doorways, street after street. */
function reef() {
  const set = floor(420, 340, reefHigh);
  const profile = (k: number) => new THREE.LatheGeometry(Array.from({ length: 26 }, (_, i) => { const y = i / 25; return new THREE.Vector2(Math.max(0.001, (0.5 - 0.2 * y) * (1 + 0.2 * Math.sin(y * (13 + k * 4) + k)) * Math.sqrt(Math.max(0, 1 - y ** (6 + k * 3)))), y); }), 26);
  const tones = ["#d98a72", "#c9a36a", "#a97fb5", "#6fa79a", "#d9778f"], towers: number[][][] = tones.map(() => []), all: number[][] = [];
  for (let i = 0; i < 230; i++) { const z = -20 - dice(i) * 135, x = (dice(i, 2) * 2 - 1) * (40 + -z * 0.85); if (Math.abs(x) < 9 + dice(i, 5) * 5) continue; const tall = (5 + dice(i, 3) ** 2 * 27) * (0.7 + -z / 190), fat = 2.6 + dice(i, 4) * 3.4 + tall * 0.1, one = [x, reefHigh(x, z) - 0.6, z, tall, fat]; towers[i % 5].push(one); all.push(one); }
  tones.forEach((tone, k) => { const mine = towers[k], many = fill(swarm(mine.length, profile(k), like(tone, "rock", { roughness: 0.9 })), (i) => { const [x, y, z, tall, fat] = mine[i]; spot.position.set(x, y, z); spot.rotation.y = i * 2; spot.scale.set(fat, tall, fat); }); many.castShadow = many.receiveShadow = true; set.add(many); });
  // Doorways and windows that glow, on the side that faces the lane and us.
  const doors: number[][] = []; all.forEach(([x, y, z, tall, fat], i) => { const rows = Math.min(7, Math.floor(tall / 2.3)); for (let r = 0; r < rows; r++) for (let k = 0; k < 2; k++) { if (dice(i * 9 + r * 3 + k, 6) < 0.25) continue; const h = (r + 0.7 + k * 0.3) / (rows + 1), a = (x > 0 ? 2.1 : 1.05) + (dice(i + r * 7 + k * 31) - 0.5) * 1.7, out = fat * (0.5 - 0.2 * h) * 0.97; doors.push([x + Math.cos(a) * out, y + h * tall, z + Math.sin(a) * out, a, 0.3 + dice(i + r, 9) * 0.25]); } });
  const face = (i: number, grow: number) => { const [x, y, z, a, s] = doors[i]; spot.position.set(x, y, z); spot.rotation.y = Math.PI / 2 - a; spot.scale.set(s * grow, s * 1.25 * grow, s * 1.6); };
  set.add(fill(swarm(doors.length, new THREE.CylinderGeometry(1, 1, 0.5, 14).rotateX(Math.PI / 2), glow("#ffd98a")), (i) => face(i, 0.72)), fill(swarm(doors.length, new THREE.TorusGeometry(1, 0.22, 8, 16), like("#f0dcc0", "grain")), (i) => face(i, 0.8)));
  // Corals grow on the towers' heads and all over the hills.
  all.forEach(() => 0); [0, 1, 2, 5, 6, 9].forEach((kind, k) => plant(set, PAINT[kind][0], PAINT[kind][1], all.filter((_, i) => i % 6 === k).map(([x, y, z, tall, fat]) => [x, y + tall * 0.93, z, fat * 0.62])));
  garden(set, 1500, (i) => [(dice(i) * 2 - 1) * 70, 12 - dice(i, 2) * 105], reefHigh, (x, z) => Math.abs(x) > 4.6 + Math.sin(z * 0.3) * 0.8, 1.15);
  garden(set, 260, (i) => [(dice(i) * 2 - 1) * 15, 8 - dice(i, 2) * 26], reefHigh, (x, z) => Math.abs(x) > 3.7 || z < -40, 0.62);
  // The finish arch.
  const arch = new THREE.Group(); for (const side of [-1, 1]) { add(arch, new THREE.CylinderGeometry(0.28, 0.5, 5.4, 12), like("#d98a72", "rock"), [side * 3.1, 2.7, 0]); for (let k = 0; k < 5; k++) add(arch, shapes.branch, like(["#ff7a5c", "#f2c14b", "#e86aa6"][k % 3], "grain"), [side * (3.1 + (k % 2 ? 0.25 : -0.2)), 0.1 + k * 1.1, 0.25], [0, k, side * (k % 2 ? -0.5 : 0.5)]).scale.setScalar(1.05); }
  const sign = picture(1024, (c) => { c.fillStyle = "#fff1d0"; c.fillRect(0, 0, 1024, 1024); c.fillStyle = "#b8404e"; c.font = "900 190px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("REEF RACE", 512, 512, 900); }); sign.repeat.set(1, 0.25); sign.offset.set(0, 0.375);
  add(arch, block(6.6, 1.5, 0.18, 0.1), like("#e8b04a", "wood"), [0, 5.3, 0]); add(arch, new THREE.PlaneGeometry(6.1, 1.2), new THREE.MeshStandardMaterial({ map: sign, roughness: 0.8, userData: { finish: "none" } }), [0, 5.3, 0.11]).castShadow = false;
  arch.position.z = -4; set.add(arch); set.position.x = REEF; return { set, arch };
}

/** The edge of everything: a reef wall that falls away into blue. */
const dropHigh = (x: number, z: number) => { const edge = -2.6 + Math.sin(x * 0.17) * 1.6 + Math.sin(x * 0.53) * 0.5, over = edge - z; return over < 0 ? Math.sin(x * 0.4) * 0.15 * clamp(-over - 2) + ease(-over, 9, 30) * 5 : -52 * (1 - Math.exp(-over / 6.5)) + Math.sin(x * 0.5 + z) * Math.min(2, over * 0.25); };
function drop() {
  const set = floor(260, 200, dropHigh, "#b9a274");
  garden(set, 700, (i) => [(dice(i) * 2 - 1) * 60, 14 - dice(i, 2) * 34], dropHigh, (x, z) => !(Math.abs(x) < 26 && z > -1.9 + Math.sin(x * 0.17) * 1.6 && z < 9), 1);
  for (const [x, z, tall, fat] of [[-17, -48, 56, 15], [21, -66, 66, 20], [-38, -92, 74, 26], [58, -70, 62, 22]]) { const g = new THREE.CylinderGeometry(0.34, 0.62, 1, 40, 40), at = g.attributes.position; for (let i = 0; i < at.count; i++) { const a = Math.atan2(at.getZ(i), at.getX(i)), y = at.getY(i), k = 1 + 0.13 * Math.sin(a * 5 + y * 9) + 0.07 * Math.sin(a * 11 - y * 23) + 0.05 * Math.sin(y * 50); at.setX(i, at.getX(i) * k); at.setZ(i, at.getZ(i) * k); } g.computeVertexNormals(); add(set, g, like("#8d8a86", "rock", { userData: { finish: "rock", width: 12 } }), [x, -52 + tall / 2, z]).scale.set(fat, tall, fat); garden(set, 40, (i) => [x + Math.cos(i * 2.4) * fat * 0.3 * Math.sqrt(dice(i)), z + Math.sin(i * 2.4) * fat * 0.3 * Math.sqrt(dice(i))], () => -52 + tall, () => true, 2); }
  set.position.x = DROP; return set;
}

const kelpHigh = (x: number, z: number) => flatNear(x, z, 7, 16) * (Math.sin(x * 0.2) * Math.cos(z * 0.23) * 0.9 + 0.6);
function kelp() {
  const set = floor(220, 220, kelpHigh, "#b5a067");
  const leaf = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.5, 0.5, 1.3, 0.42, 2.3, -0.5); s.bezierCurveTo(1.4, -0.3, 0.6, -0.35, 0, 0); return new THREE.ShapeGeometry(s, 6); })();
  const bend = (y: number) => V(Math.sin(y * 0.21) * 0.9, y, Math.cos(y * 0.17) * 0.7 - 0.7), parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 15; i++) parts.push(stick(bend(i * 2.2), bend(i * 2.2 + 2.25), 0.085));
  for (let i = 0; i < 84; i++) { const at = bend(1 + i * 0.385); parts.push(leaf.clone().rotateX(0.5 + dice(i, 2) * 0.7).rotateZ(-0.35 + dice(i) * 0.8).rotateY(i * 2.4).translate(at.x, at.y, at.z), new THREE.SphereGeometry(0.13, 7, 5).translate(at.x + Math.cos(i * 2.4) * 0.16, at.y, at.z - Math.sin(i * 2.4) * 0.16)); }
  const rows: number[][] = []; for (let i = 0; i < 260; i++) { const x = (dice(i) * 2 - 1) * 62, z = 16 - dice(i, 2) * 100; if (Math.abs(x - Math.sin(z * 0.12) * 2) > 3.4 && !(z > 3 && Math.abs(x) < 8)) rows.push([x, kelpHigh(x, z), z, 0.72 + dice(i, 3) * 0.4]); }
  const stems = swarm(rows.length, join(parts), plain("#9a9a34", { side: THREE.DoubleSide, roughness: 0.6 })); stems.castShadow = true; stems.receiveShadow = true; set.add(stems);
  const sway = (t: number) => fill(stems, (i) => { const [x, y, z, s] = rows[i]; spot.position.set(x, y - 0.1, z); spot.rotation.set(Math.sin(t * 0.8 + x * 0.2) * 0.035, i * 1.9, Math.sin(t * 0.9 + z * 0.15) * 0.06); spot.scale.setScalar(s); });
  garden(set, 420, (i) => [(dice(i) * 2 - 1) * 34, 9 - dice(i, 2) * 50], kelpHigh, (x, z) => Math.abs(x) > 2.9, 0.75);
  set.position.x = KELP; return { set, sway };
}

const shipHigh = (x: number, z: number) => flatNear(x, z, 30, 30) * (2 + Math.sin(x * 0.12) * Math.cos(z * 0.1) * 2.5);
/** An old wooden ship, tipped over, with a hole you can walk through. */
function wreck() {
  const set = floor(260, 260, shipHigh, "#bca678"), ship = new THREE.Group(), wood = like("#b08a63", "wood", { side: THREE.DoubleSide }), dark = like("#7a5d44", "wood"), rope = like("#8a7a5c", "cloth");
  const skin = (u: number, v: number) => { const x = mix(-17, 17, u), full = Math.sin(clamp(u * 0.97 + 0.05) * Math.PI) ** 0.42, a = mix(-1, 1, v) * 1.62, lift = ((u - 0.5) * 2) ** 2 * 2.3; return V(x * (1 + 0.06 * Math.abs(v - 0.5)), lift + 5.2 - Math.cos(a) * 5.2 * (0.55 + full * 0.45), Math.sin(a) * 4.5 * full); };
  const nu = 60, nv = 26, at: number[] = [], faces: number[] = []; for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) at.push(...skin(i / nu, k / nv).toArray());
  const gone = (i: number, k: number) => { const hole = ((i - 34) / 6.6) ** 2 + ((k - 20) / 5.6) ** 2 < 0.85 + dice(i * 31 + k) * 0.35, small = ((i - 14) / 2.6) ** 2 + ((k - 20) / 2.2) ** 2 < 1; return hole || small || (k > 22 && dice(i * 7 + k, 2) < 0.16); };
  for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) if (!gone(i, k)) { const a = i * (nv + 1) + k, b = a + nv + 1; faces.push(a, b, a + 1, b, b + 1, a + 1); }
  const hull = new THREE.BufferGeometry(); hull.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); hull.setIndex(faces); hull.computeVertexNormals(); add(ship, hull, wood, [0, 0, 0]);
  // Ribs, rails, a broken deck.
  for (let i = 2; i < 30; i++) { const rib: THREE.BufferGeometry[] = []; for (let k = 0; k < (i > 13 && i < 21 ? 7 : 12); k++) { const a = skin(i / 30, k / 12), b = skin(i / 30, (k + 1) / 12); for (const q of [a, b]) { q.z *= 0.97; q.y = mix(q.y, 5.2, 0.03); } rib.push(stick(a, b, 0.13)); } add(ship, join(rib), dark, [0, 0, 0]); }
  for (const v of [0.02, 0.98, 0.84, 0.16, 0.7]) { const rail: THREE.BufferGeometry[] = []; for (let i = 0; i < 30; i++) { if ((v === 0.7 || v === 0.84) && i > 13 && i < 21) continue; const a = skin(i / 30, v), b = skin((i + 1) / 30, v); a.z *= 1.02; b.z *= 1.02; rail.push(stick(a, b, 0.19)); } add(ship, join(rail), dark, [0, 0, 0]); }
  for (let i = 0; i < 34; i++) { if (dice(i, 4) < 0.3) continue; const u = (i + 1.5) / 36, a = skin(u, 0.1), b = skin(u, 0.9); add(ship, block(0.75, 0.16, (b.z - a.z) * (dice(i) < 0.3 ? 0.55 : 0.97), 0.03), wood, [a.x, 6.4 + ((u - 0.5) * 2) ** 2 * 2, dice(i) < 0.3 ? -1.6 : 0]); }
  for (const [x, tall, lean] of [[-7, 15, 0.1], [4, 19, -0.06], [12, 9, 0.5]]) { const mast = new THREE.Group(); add(mast, new THREE.CylinderGeometry(0.2, 0.4, tall, 12), dark, [0, tall / 2, 0]); if (tall > 10) for (const y of [0.58, 0.85]) { add(mast, new THREE.CylinderGeometry(0.13, 0.13, 8 * (1.3 - y), 8), dark, [0, tall * y, 0], [Math.PI / 2, 0.1, 0]); const s = new THREE.Shape(); const w = 3.4 * (1.3 - y); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w * 0.8, -1.4); s.lineTo(w * 0.5, -1.1); s.lineTo(w * 0.3, -3.1); s.lineTo(-w * 0.1, -1.7); s.lineTo(-w * 0.5, -3.6); s.lineTo(-w * 0.7, -1.5); s.closePath(); add(mast, new THREE.ShapeGeometry(s), like("#b5b193", "cloth", { side: THREE.DoubleSide }), [0.16, tall * y, 0], [0, Math.PI / 2, 0]); } add(mast, stick(V(0, tall * 0.95, 0), V(-5, 1, 4), 0.045), rope, [0, 0, 0]); add(mast, stick(V(0, tall * 0.95, 0), V(5, 1, 4), 0.045), rope, [0, 0, 0]); mast.position.set(x, 5.6, 0); mast.rotation.z = lean; ship.add(mast); }
  add(ship, stick(V(16, 7.5, 0), V(24, 11, 0), 0.34, 0.16), dark, [0, 0, 0]);
  for (let i = 0; i < 8; i++) { const a = skin(0.16 + i * 0.05 + (i > 4 ? 0.28 : 0), 0.79); add(ship, new THREE.TorusGeometry(0.34, 0.09, 8, 18), like("#a98c4a", "grain"), [a.x, a.y, a.z + 0.05]); add(ship, new THREE.CircleGeometry(0.32, 18), plain("#16242c"), [a.x, a.y, a.z + 0.06]); }
  PAINT.slice(0, 11).forEach(([kind, color], k) => plant(ship, kind, color, Array.from({ length: 4 }, (_, i) => { const u = 0.05 + dice(i * 5 + k) * 0.9, a = skin(u, 0.975 + dice(i, 3) * 0.02); return [a.x, a.y - 0.1, a.z, 0.5 + dice(i + k, 4) * 0.7]; })));
  ship.rotation.set(-0.1, 0.12, 0.04); ship.position.set(-2, -1.5, -8.5); set.add(ship);
  garden(set, 620, (i) => [(dice(i) * 2 - 1) * 46, 10 - dice(i, 2) * 62], shipHigh, (x, z) => (z > -2.4 ? Math.abs(x) > 5.5 || z > 8 : z > -19 && Math.abs(x) < 22 ? false : true), 0.9);
  const gold = like("#e9b93c", "none", { metalness: 0.6, roughness: 0.25 }); set.add(fill(swarm(70, new THREE.CylinderGeometry(0.13, 0.13, 0.03, 14), gold), (i) => { const a = i * 2.4, r = Math.sqrt(dice(i)) * 1.1; spot.position.set(4.1 + Math.cos(a) * r, 0.05 + (1.1 - r) * 0.35 * dice(i, 2), 1.3 + Math.sin(a) * r * 0.7); spot.rotation.set(dice(i, 3), i, dice(i, 4)); }));
  set.position.x = SHIP; return set;
}

const heartShape = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.95); s.bezierCurveTo(-0.35, -0.5, -1, -0.1, -1, 0.4); s.bezierCurveTo(-1, 1, -0.25, 1.1, 0, 0.5); s.bezierCurveTo(0.25, 1.1, 1, 1, 1, 0.4); s.bezierCurveTo(1, -0.1, 0.35, -0.5, 0, -0.95); return new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 4, curveSegments: 14 }).center(); })();
type Mood = "happy" | "worry" | "shock" | "tired" | "proud";
type Way = "walk" | "jet" | "limp" | "cheer";
const RINGS = 22, SIDES = 9;
/** Dot. Her arms are soft tubes drawn again every frame; her three hearts show through her skin. */
function octopus() {
  const one = new THREE.Group(), top = new THREE.Group(), skin = like("#a8477f", "grain", { roughness: 0.42 }), pale = like("#f0b9c8", "grain", { roughness: 0.55 }), ink = plain("#17131d", { roughness: 0.2 });
  const bulb = new THREE.SphereGeometry(0.66, 48, 34), at = bulb.attributes.position; for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), k = 1 + 0.022 * Math.sin(x * 17 + y * 5) * Math.cos(z * 15 + y * 9), low = y < 0 ? 1 - 0.22 * (y / 0.66) ** 2 : 1; at.setXYZ(i, x * k * low, y * 1.14 * k, z * k * 0.95 * low); } bulb.computeVertexNormals();
  const mantle = add(top, bulb, skin, [0, 1.92, -0.08], [-0.1, 0, 0]), glass = add(top, bulb, paint("#e79ac4", { transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false, userData: { finish: "none" } }), [0, 1.92, -0.08], [-0.1, 0, 0]); glass.castShadow = false;
  const spots = new THREE.Group(); for (let i = 0; i < 20; i++) { const a = 0.5 + i * 2.4, h = 0.05 + dice(i) * 0.62, r = Math.sqrt(1 - h * h); add(spots, ball(0.045 + dice(i, 2) * 0.05), pale, [Math.cos(a) * r * 0.65, 1.92 + h * 0.75, Math.sin(a) * r * 0.62 - 0.05]).scale.z = 0.5; } top.add(spots);
  add(top, ball(0.5), skin, [0, 1.15, 0]).scale.set(1.06, 0.92, 0.95); add(top, ball(0.43), skin, [0, 0.79, 0]).scale.set(1.02, 0.66, 1.02); add(top, new THREE.CylinderGeometry(0.1, 0.14, 0.34, 14), skin, [0.5, 1.0, 0.12], [0.5, 0, -1.1]); add(top, new THREE.TorusGeometry(0.1, 0.03, 8, 16), pale, [0.65, 1.07, 0.2], [0.5, 1.1, 0]);
  const lids: THREE.Group[] = [], pupils: THREE.Group[] = [];
  for (const side of [-1, 1]) { add(top, ball(0.27), skin, [side * 0.3, 1.33, 0.24]); add(top, ball(0.215), plain("#fffdf6", { roughness: 0.08 }), [side * 0.3, 1.34, 0.36]); const look = new THREE.Group(); look.position.set(side * 0.3, 1.34, 0.36); add(look, ball(0.13), plain("#e8a13a", { roughness: 0.15 }), [0, 0, 0.15]).scale.z = 0.62; add(look, block(0.17, 0.095, 0.05, 0.04), ink, [0, 0, 0.222]); add(look, ball(0.026), glow("#ffffff"), [0.05, 0.055, 0.24]); top.add(look); pupils.push(look); const lid = new THREE.Group(); lid.position.copy(look.position); add(lid, new THREE.SphereGeometry(0.236, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin, [0, 0, 0]); top.add(lid); lids.push(lid); }
  const smile = add(top, new THREE.TorusGeometry(0.12, 0.022, 8, 20, Math.PI), ink, [0, 1.07, 0.49], [0.12, 0, Math.PI]), frown = add(top, new THREE.TorusGeometry(0.09, 0.02, 8, 20, Math.PI), ink, [0, 0.98, 0.485], [0.15, 0, 0]), oh = add(top, ball(0.09), plain("#4a1630"), [0, 1.02, 0.46]), grin = add(top, new THREE.SphereGeometry(0.2, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), plain("#4a1630"), [0, 1.1, 0.43]); add(grin, ball(0.11), plain("#ff8fa3"), [0, -0.13, 0.05]).scale.set(1, 0.6, 1); oh.scale.set(0.9, 1.25, 0.5); grin.scale.set(1, 0.9, 0.5);
  // Three hearts: one by each gill, and the big one in the middle.
  const hearts = [[-0.36, 1.78, 0.5, 0.115], [0.36, 1.78, 0.5, 0.115], [0, 2.14, 0.58, 0.19]].map(([x, y, z, s]) => { const m = glow("#46c8ff"), h = add(top, heartShape, m, [x, y, z]); h.castShadow = false; return { h, m, s, home: V(x, y, z) }; });
  const inside = new THREE.Group(), gill = plain("#8fd6ee", { roughness: 0.3 }), pipe = plain("#3f7fd8", { roughness: 0.2 }); for (const side of [-1, 1]) for (let i = 0; i < 9; i++) add(inside, new THREE.CapsuleGeometry(0.022, 0.2 - Math.abs(i - 4) * 0.022, 4, 8), gill, [side * (0.44 - Math.abs(i - 4) * 0.01), 1.6 + i * 0.062, 0.14], [0, 0, side * 0.9]);
  const routes = [[V(-0.36, 1.78, 0.42), V(-0.5, 1.95, 0.2), V(-0.3, 2.2, 0.3), V(0, 2.14, 0.45)], [V(0.36, 1.78, 0.42), V(0.5, 1.95, 0.2), V(0.3, 2.2, 0.3), V(0, 2.14, 0.45)], [V(0, 2.14, 0.45), V(0.05, 1.8, 0.3), V(-0.08, 1.4, 0.45), V(0, 0.95, 0.3)], [V(0, 2.14, 0.45), V(0.1, 2.45, 0.3), V(-0.1, 2.55, 0), V(0, 2.4, -0.3)]].map((r) => new THREE.CatmullRomCurve3(r));
  routes.forEach((r) => add(inside, new THREE.TubeGeometry(r, 20, 0.022, 7), pipe, [0, 0, 0])); const drops = swarm(48, ball(0.036), glow("#9becff")); inside.add(drops); inside.position.z = -0.38; top.add(inside); one.add(top);
  const count = 8 * (RINGS + 1) * SIDES, mesh = new THREE.BufferGeometry(), place = new Float32Array(count * 3), index: number[] = []; for (let a = 0; a < 8; a++) for (let r = 0; r < RINGS; r++) for (let k = 0; k < SIDES; k++) { const b = (a * (RINGS + 1) + r) * SIDES, n = (k + 1) % SIDES; index.push(b + k, b + SIDES + k, b + n, b + n, b + SIDES + k, b + SIDES + n); }
  mesh.setAttribute("position", new THREE.BufferAttribute(place, 3)); mesh.setIndex(index); const limbs = add(one, mesh, skin, [0, 0, 0]); limbs.frustumCulled = false; const cups = swarm(8 * 14, new THREE.SphereGeometry(1, 9, 6), pale); one.add(cups);
  const p = V(0, 0, 0), q = V(0, 0, 0), dir = V(0, 0, 0), side = V(0, 0, 0), up = V(0, 0, 0);
  /** s runs from the head (0) to the tip (1). */
  const arm = (i: number, s: number, t: number, way: Way, sink: number, reach: Record<number, Vec>, out: THREE.Vector3) => {
    const a = ((i + 0.5) / 8) * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a), root = 0.74 - sink * 0.8, wave = Math.sin(t * 2.2 + i * 1.3 - s * 4);
    if (reach[i]) { const [x, y, z] = reach[i], n = 1 - s, ox = cx * 1.15, oz = Math.max(0.35, cz * 0.9 + 0.3); return out.set(n ** 3 * cx * 0.3 + 3 * n * n * s * ox + 3 * n * s * s * (x + cx * 1.15) + s ** 3 * x, n ** 3 * root + 3 * n * n * s * (root - 0.15) + 3 * n * s * s * (y + 0.25) + s ** 3 * y + wave * 0.02, n ** 3 * cz * 0.3 + 3 * n * n * s * oz + 3 * n * s * s * (z + 0.15) + s ** 3 * z); }
    if (way === "jet") { const open = Math.max(0, Math.sin(t * 5)) ** 2, r = 0.3 + Math.sin(s * 3) * (0.1 + open * 0.3); return out.set(cx * r + wave * 0.07 * s, root - s * 2.3, cz * r + Math.cos(t * 3 + i) * 0.05 * s); }
    if (way === "cheer" && Math.abs(cx) > 0.6) { const r = 0.3 + s * 1.05; return out.set(cx * r + Math.sin(t * 7 + i + s * 3) * 0.14 * s, root - Math.sin(s * 2.2) * 0.25 + s * s * 1.9, cz * r * 0.7); }
    const step = way === "walk" ? t * 5 + i * 2.36 : i, lift = way === "walk" ? Math.max(0, Math.sin(step)) * 0.3 * s : 0, slide = way === "walk" ? Math.cos(step) * 0.24 * s : 0, r = 0.3 + s * 1.25 + (way === "limp" ? s * 0.2 : 0), turn = a + Math.sin(s * 3.4 + i * 1.7 + (way === "limp" ? 0 : t * 0.7)) * 0.3 * s;
    return out.set(Math.cos(turn) * r + slide, 0.09 - s * 0.045 + (root - 0.09) * (1 - s) ** 2.1 + lift * Math.sin(s * 2.9) + Math.max(0, s - 0.82) * (way === "limp" ? 0 : 0.9), Math.sin(turn) * r);
  };
  type Pose = { way?: Way; mood?: Mood; sink?: number; reach?: Record<number, Vec>; gaze?: [number, number]; beat?: [number, number, number]; xray?: boolean; flow?: [boolean, boolean]; tone?: string };
  const pose = (t: number, { way = "walk", mood = "happy", sink = 0, reach = {}, gaze = [0, 0], beat = [0, 0, 0], xray = false, flow = [true, true], tone = "#a8477f" }: Pose = {}) => {
    one.visible = true; skin.color.set(tone); top.position.y = -sink + Math.sin(t * 2.4) * 0.02; const squash = way === "jet" ? 1 - 0.1 * Math.max(0, Math.sin(t * 5)) : 1 + Math.sin(t * 2.4) * 0.012; mantle.scale.set(squash, 2 - squash, squash); glass.scale.copy(mantle.scale);
    for (let i = 0; i < 8; i++) for (let r = 0; r <= RINGS; r++) {
      const s = r / RINGS; arm(i, s, t, way, sink, reach, p); arm(i, Math.min(1, s + 0.02), t, way, sink, reach, q); if (s === 1) { q.copy(p); arm(i, 0.98, t, way, sink, reach, dir); dir.subVectors(q, dir).normalize(); } else dir.subVectors(q, p).normalize();
      side.crossVectors(dir, Math.abs(dir.y) > 0.94 ? up.set(1, 0, 0) : up.set(0, 1, 0)).normalize(); up.crossVectors(side, dir).normalize(); const fat = (0.175 * (1 - s) ** 0.8 + 0.022) * (r === RINGS ? 0.3 : 1);
      for (let k = 0; k < SIDES; k++) { const a = (k / SIDES) * Math.PI * 2, c = Math.cos(a) * fat, d = Math.sin(a) * fat, o = ((i * (RINGS + 1) + r) * SIDES + k) * 3; place[o] = p.x + side.x * c + up.x * d; place[o + 1] = p.y + side.y * c + up.y * d; place[o + 2] = p.z + side.z * c + up.z * d; }
      if (r >= 5 && r < 19) { const w = i * 14 + r - 5; spot.position.copy(p).addScaledVector(up, -fat * 0.72).addScaledVector(side, (r % 2 ? 1 : -1) * fat * 0.55); spot.rotation.set(0, 0, 0); spot.scale.setScalar(fat * 0.36); spot.updateMatrix(); cups.setMatrixAt(w, spot.matrix); }
    }
    cups.instanceMatrix.needsUpdate = mesh.attributes.position.needsUpdate = true; mesh.computeVertexNormals();
    const blink = t % 3.1 > 2.97, open = { happy: -0.95, worry: -0.75, shock: -1.5, tired: 0.15, proud: -0.62 }[mood]; lids.forEach((lid, i) => { lid.rotation.set(blink ? 1.1 : open, 0, (i ? 1 : -1) * (mood === "worry" ? -0.35 : mood === "proud" ? -0.15 : 0)); }); pupils.forEach((eye) => { eye.visible = !blink; eye.rotation.set(-gaze[1], gaze[0], 0); eye.children.forEach((part, k) => k < 2 && (part.scale.x = part.scale.y = mood === "shock" ? 0.72 : 1)); });
    smile.visible = mood === "happy"; grin.visible = mood === "proud"; frown.visible = mood === "worry" || mood === "tired"; oh.visible = mood === "shock";
    mantle.visible = spots.visible = !xray; glass.visible = inside.visible = xray; hearts.forEach(({ h, m, s, home }, i) => { const b = beat[i]; h.visible = xray || b > 0.02; h.position.copy(home); if (xray) h.position.z -= 0.34; const still = xray && b < 0; m.color.set(still ? "#56606e" : "#46c8ff"); h.scale.setScalar(s * (xray ? 1 + Math.max(0, b) * 0.28 : 0.3 + Math.min(1, b) * 0.9)); });
    if (xray) fill(drops, (i) => { const k = i % 4, on = k < 2 ? flow[0] : flow[1], at = routes[k].getPoint((dice(i) + (on ? t * 0.55 : 0)) % 1); spot.position.copy(at); spot.scale.setScalar(on ? 1 : 0.01); });
  };
  return { one, pose, top };
}

const eye = (head: THREE.Object3D, x: number, y: number, z: number, r: number, out = 1) => { add(head, ball(r), plain("#ffffff", { roughness: 0.1 }), [x, y, z]); add(head, ball(r * 0.6), plain("#17131d", { roughness: 0.1 }), [x + r * 0.2, y, z + out * r * 0.55]); };
/** A racing fish, nose along +x. */
function racer(color: string, stripe: string) {
  const g = new THREE.Group(), body = like(color, "grain", { roughness: 0.35 }), fin = like(stripe, "grain"); add(g, ball(0.6), body, [0, 0, 0]).scale.set(1.25, 0.72, 0.42); for (const x of [-0.28, 0.12]) add(g, ball(0.6), fin, [x, 0, 0]).scale.set(0.13, 0.715 - Math.abs(x) * 0.12, 0.435);
  const tail = new THREE.Group(); for (const s of [-1, 1]) add(tail, ball(0.3), fin, [-0.22, s * 0.18, 0], [0, 0, -s * 0.7]).scale.set(1.1, 0.42, 0.14); tail.position.x = -0.72; g.add(tail); add(g, ball(0.3), fin, [-0.1, 0.46, 0], [0, 0, 0.35]).scale.set(1.3, 0.5, 0.12); add(g, ball(0.2), fin, [0.1, -0.08, 0.28], [0.5, 0, 0.5]).scale.set(1.1, 0.5, 0.15);
  for (const s of [-1, 1]) eye(g, 0.44, 0.12, s * 0.2, 0.11, s); add(g, new THREE.TorusGeometry(0.09, 0.016, 6, 14, Math.PI), plain("#17131d"), [0.56, -0.1, 0.13], [0, 0.9, Math.PI]); return Object.assign(g, { tail });
}
function seaTurtle() {
  const g = new THREE.Group(), skin = like("#7fa35c", "grain"), shell = like("#7a5a36", "grain", { roughness: 0.4 }), plate = like("#a8803f", "grain", { roughness: 0.4 }); add(g, ball(0.9), shell, [0, 0, 0]).scale.set(1.2, 0.48, 0.95); add(g, ball(0.88), like("#e8d9a4", "grain"), [0, -0.09, 0]).scale.set(1.15, 0.36, 0.9);
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i / 13) * 0.72; add(g, new THREE.CylinderGeometry(0.17, 0.22, 0.08, 6), plate, [Math.cos(a) * r * 1.15, 0.43 * Math.sqrt(1 - r * r), Math.sin(a) * r * 0.9], [Math.sin(a) * r * 0.5, 0, -Math.cos(a) * r * 0.5]); }
  add(g, ball(0.34), skin, [1.28, 0.12, 0]).scale.set(1.15, 0.9, 0.85); for (const s of [-1, 1]) eye(g, 1.42, 0.22, s * 0.2, 0.1, s); add(g, new THREE.TorusGeometry(0.1, 0.018, 6, 14, Math.PI), plain("#17131d"), [1.56, 0.03, 0.17], [0, 0.8, Math.PI]);
  const flip = [[0.7, 1, 1], [0.7, -1, 1], [-0.8, 1, 0.6], [-0.8, -1, 0.6]].map(([x, s, k]) => { const f = new THREE.Group(); add(f, ball(0.6 * k), skin, [-0.15, 0, s * 0.5 * k], [0, s * 0.5, 0]).scale.set(0.45, 0.13, 1.1); f.position.set(x, -0.08, s * 0.66); g.add(f); return f; }); return Object.assign(g, { flap: (t: number) => flip.forEach((f, i) => (f.rotation.x = Math.sin(t * 3.4 + (i > 1 ? 1 : 0)) * 0.5 * (i % 2 ? -1 : 1))) });
}
function crab() {
  const g = new THREE.Group(), shell = like("#3f7fc0", "grain", { roughness: 0.4 }), pale = like("#e8dcc0", "grain"); add(g, ball(0.5), shell, [0, 0.55, 0]).scale.set(1.25, 0.72, 0.85); add(g, ball(0.46), pale, [0, 0.46, 0.08]).scale.set(1.1, 0.55, 0.82); for (const s of [-1, 1]) { add(g, stick(V(s * 0.18, 0.8, 0.2), V(s * 0.22, 1.12, 0.25), 0.04), shell, [0, 0, 0]); eye(g, s * 0.22, 1.16, 0.26, 0.11); for (let i = 0; i < 3; i++) { add(g, stick(V(s * 0.5, 0.5, 0.2 - i * 0.22), V(s * 0.95, 0.62, 0.3 - i * 0.32), 0.05), shell, [0, 0, 0]); add(g, stick(V(s * 0.95, 0.62, 0.3 - i * 0.32), V(s * 1.15, 0, 0.35 - i * 0.38), 0.045, 0.02), shell, [0, 0, 0]); } }
  add(g, new THREE.TorusGeometry(0.12, 0.022, 6, 14, Math.PI), plain("#17131d"), [0, 0.68, 0.43], [0, 0, Math.PI]); const claws = [-1, 1].map((s) => { const c = new THREE.Group(); add(c, stick(V(0, 0, 0), V(s * 0.35, 0.3, 0.1), 0.06), shell, [0, 0, 0]); add(c, ball(0.24), shell, [s * 0.4, 0.5, 0.1]).scale.set(0.75, 1.1, 0.6); add(c, ball(0.12), pale, [s * 0.3, 0.76, 0.1]).scale.set(0.5, 1.2, 0.6); add(c, ball(0.12), shell, [s * 0.52, 0.76, 0.1]).scale.set(0.5, 1.2, 0.6); c.position.set(s * 0.5, 0.6, 0.2); g.add(c); return c; }); return Object.assign(g, { claws });
}
function bigWhale() {
  const g = new THREE.Group(), back = like("#41596e", "grain", { roughness: 0.6 }), belly = like("#c6d2d6", "grain"), line = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return new THREE.Vector2(Math.max(0.01, 2.5 * Math.sin(Math.min(1, u * 1.9 + 0.06) * Math.PI * 0.5) ** 0.8 * (1 - ease(u, 0.38, 1) * 0.92)), u * 22 - 11); });
  const body = new THREE.LatheGeometry(line, 36).rotateZ(Math.PI / 2); add(g, body, back, [0, 0, 0]); add(g, body, belly, [0.35, -0.3, 0]).scale.set(0.93, 0.93, 0.93); for (let i = 0; i < 9; i++) { const a = mix(-0.75, 0.75, i / 8); add(g, new THREE.CapsuleGeometry(0.05, 6.5, 4, 8), like("#8fa3ad", "grain"), [6.2, -0.3 - Math.cos(a) * 2.29, Math.sin(a) * 2.3], [0, 0, Math.PI / 2 + 0.03]); }
  const tail = new THREE.Group(); for (const s of [-1, 1]) add(tail, ball(1.7), back, [-0.9, 0, s * 1.5], [0, s * 0.55, 0]).scale.set(0.5, 0.1, 1.15); tail.position.x = -10.8; g.add(tail); const fins = [-1, 1].map((s) => { const f = new THREE.Group(); add(f, ball(1.9), back, [-0.8, -0.3, s * 1.7], [s * 0.3, s * 0.5, 0]).scale.set(0.36, 0.1, 1.15); f.position.set(4.6, -1.3, s * 1.9); g.add(f); return f; }); add(g, ball(0.6), back, [-4.2, 1.9, 0]).scale.set(1.3, 0.8, 0.25);
  for (const s of [-1, 1]) { add(g, ball(0.17), plain("#10151c", { roughness: 0.1 }), [7.3, -0.35, s * 2.12]); add(g, ball(0.05), glow("#ffffff"), [7.35, -0.26, s * 2.28]); } return Object.assign(g, { tail, fins });
}

export default function octopusSea(w: World): Shot[] {
  const city = reef(), cliff = drop(), woods = kelp(), old = wreck(), dot = octopus(), fast = [racer("#f2c531", "#2f5fa8"), racer("#35b8a6", "#f4f0dc"), racer("#e88a3a", "#5a3a8a")], shelly = seaTurtle(), judge = crab(), whale = bigWhale();
  const fans = [["#e0658a", "#fff0d0"], ["#5a8fe0", "#f2c531"], ["#8fcf5a", "#3a5a8a"], ["#c98bff", "#ffe0f0"], ["#f0a03c", "#7a3a5a"], ["#4fc3d8", "#e0455e"]].map(([a, b]) => racer(a, b));
  const shoals = [["#f7d154", 90], ["#ff8f6b", 70], ["#9fd8f5", 110]].map(([c, n]) => swarm(n as number, shapes.fish, plain(c as string, { roughness: 0.3 })));
  const bubbles = swarm(90, ball(0.07), new THREE.MeshStandardMaterial({ color: "#dffaff", transparent: true, opacity: 0.5, roughness: 0.05, depthWrite: false })), motes = swarm(160, ball(0.02), light("#eaffff", 0.45)), confetti = swarm(130, block(0.16, 0.1, 0.03, 0.01), plain("#ffffff"));
  const beam = picture(256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#fff"); g.addColorStop(0.55, "#777"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); const s = c.createLinearGradient(0, 0, 256, 0); s.addColorStop(0, "#000"); s.addColorStop(0.5, "rgba(0,0,0,0)"); s.addColorStop(1, "#000"); c.fillStyle = s; c.fillRect(0, 0, 256, 256); });
  const rays = new THREE.Group(); for (let i = 0; i < 11; i++) add(rays, new THREE.PlaneGeometry(1, 60), light("#d6fbff", 0.2, { map: beam, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), [0, 26, 0]).castShadow = false;
  const red = add(new THREE.Group(), ball(0.55), plain("#d8323a", { roughness: 0.08 }), [0, 0, 0]), blue = add(new THREE.Group(), ball(0.55), plain("#2f7fe0", { roughness: 0.08 }), [0, 0, 0]), iron = add(new THREE.Group(), block(0.5, 0.5, 0.5, 0.08), like("#6d7178", "none", { metalness: 0.6, roughness: 0.35 }), [0, 0, 0]), copper = add(new THREE.Group(), block(0.5, 0.5, 0.5, 0.08), like("#d9793f", "none", { metalness: 0.6, roughness: 0.3 }), [0, 0, 0]);
  for (const drop of [red, blue]) add(drop, new THREE.ConeGeometry(0.43, 0.75, 24), drop.material as THREE.Material, [0, 0.58, 0]); for (let i = 0; i < 130; i++) confetti.setColorAt(i, new THREE.Color(["#ffd23f", "#ff6b81", "#7fe3ff", "#b6f27a"][i % 4]));
  for (const thing of [bubbles, motes, confetti]) thing.castShadow = false;
  w.cast<THREE.Object3D>(city.set, cliff, woods.set, old, dot.one, ...fast, shelly, judge, whale, ...fans, ...shoals, bubbles, motes, confetti, rays, red, blue, iron, copper);

  const see = (base: number, from: Vec, to: Vec, fov: number, shake = 0, t = 0) => w.look([base + from[0], from[1], from[2]], [base + to[0], to[1], to[2]], fov, shake, t);
  /** Under water: everything fades into blue, and the light comes from above in moving bars. */
  const under = (set: THREE.Object3D, base: number, t: number, top = "#7fdcf0", low = "#2288b4", power = 3.4) => {
    w.reset("day", base); w.clouds.visible = false; set.visible = true; w.sky.material.uniforms.top.value.set(top); w.sky.material.uniforms.low.value.set(low); w["sun"].color.set("#e6fbff"); w["sun"].intensity = power; w["sun"].position.set(base + 7, 34, 15); w.scene.fog = new THREE.Fog(low, 10, 150); net.offset.set(Math.sin(t * 0.5) * 0.02 + t * 0.006, Math.cos(t * 0.4) * 0.02);
    rays.visible = true; rays.children.forEach((ray, i) => { ray.position.set(base + (dice(i) * 2 - 1) * 24 + Math.sin(t * 0.4 + i) * 0.6, 24, -8 - dice(i, 2) * 42); ray.rotation.z = -0.28; ray.scale.x = (1.6 + dice(i, 3) * 4) * (1 + Math.sin(t * 1.1 + i * 2) * 0.25); ((ray as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.16 + 0.09 * Math.sin(t * 1.3 + i * 1.7); });
    fill(motes, (i) => spot.position.set(base + (dice(i) * 2 - 1) * 7 + Math.sin(t * 0.5 + i) * 0.2, dice(i, 2) * 7 + Math.sin(t * 0.4 + i * 2) * 0.2, 6 - dice(i, 3) * 14));
  };
  const school = (t: number, base: number, rows: Vec[], size = 1, r = 5) => shoals.forEach((many, k) => { if (!rows[k]) return; const [x, y, z] = rows[k]; fill(many, (i) => { const a = t * (0.45 + k * 0.08) * (k % 2 ? -1 : 1) + i * 0.09 + dice(i) * 0.9, d = r * (0.75 + dice(i, 2) * 0.6), way = k % 2 ? -1 : 1; spot.position.set(base + x + Math.cos(a) * d, y + Math.sin(a * 2 + k) * 0.8 + (dice(i, 3) - 0.5) * 2.4, z + Math.sin(a) * d * 0.7); spot.rotation.set(0, -a - way * Math.PI / 2 + Math.sin(t * 9 + i) * 0.12, 0); spot.scale.setScalar(size * (0.7 + dice(i, 4) * 0.5)); }); });
  const puffs = (t: number, x: number, y: number, z: number, way: Vec = [0, 1, 0], wide = 0.35) => fill(bubbles, (i) => { const age = (t * 0.8 + dice(i)) % 1; spot.position.set(x + way[0] * age * 3.4 + (dice(i, 2) - 0.5) * wide * (1 + age * 3), y + way[1] * age * 3.4 + age * age * 1.2 + (dice(i, 3) - 0.5) * wide * (1 + age * 2), z + way[2] * age * 3.4 + (dice(i, 4) - 0.5) * wide * (1 + age * 2)); spot.scale.setScalar((0.4 + dice(i, 5) * 1.3) * (1 - age * 0.4)); });
  const put = (thing: THREE.Object3D, x: number, y: number, z: number, turn = 0, size = 1, roll = 0) => { thing.visible = true; thing.position.set(x, y, z); thing.rotation.set(0, turn, roll); thing.scale.setScalar(size); };
  const swim = (fish: ReturnType<typeof racer>, t: number, x: number, y: number, z: number, turn = 0, size = 1) => { put(fish, x, y + Math.sin(t * 3 + x) * 0.08, z, turn + Math.sin(t * 8) * 0.06, size); fish.tail.rotation.y = Math.sin(t * 12 + x) * 0.5; };
  const at = (base: number, x: number, y: number, z: number, turn = 0, roll = 0, size = 1) => { dot.one.position.set(base + x, y, z); dot.one.rotation.set(0, turn, roll); dot.one.scale.setScalar(size); };
  const thump = (t: number, shift = 0) => Math.max(0, Math.sin(t * 6.5 + shift)) ** 3;
  const bang = (p: number, a: number) => clamp((p - a) / 0.06) * (1 + 0.5 * Math.max(0, 1 - Math.abs(p - a - 0.07) / 0.07));
  const crowd = (t: number, z = -4.4) => fans.forEach((fish, i) => { const s = i % 2 ? 1 : -1; swim(fish, t + i, REEF + s * (2.5 + (i >> 1) * 0.55), 1.2 + (i >> 1) * 1.1 + Math.abs(Math.sin(t * 5 + i)) * 0.25, z + 1.4 - (i >> 1) * 0.5, s > 0 ? Math.PI + 0.7 : -0.7, 0.72); });
  /** A reach target on her own skin, over heart i. */
  const touch: Vec[] = [[-0.44, 1.72, 0.66], [0.44, 1.72, 0.66], [0.13, 2.06, 0.78]];

  return [
    // An octopus has three hearts. And blue blood.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; const go = ease(p, 0, 1); school(t, REEF, [[-10, 15, -34], [13, 21, -46], [3, 12, -22]], 1.1, 6);
      at(REEF, mix(-3, -0.2, go), mix(15, 15.5, go), 11.5, 0.1, -0.7, 1.25); dot.pose(t, { way: "jet", beat: [0.7 + thump(t) * 0.5, 0.7 + thump(t) * 0.5, 0.7 + thump(t, 1) * 0.5] }); puffs(t, dot.one.position.x - 1.5, dot.one.position.y - 1.1, 11, [-1, -0.4, 0]);
      see(REEF, [mix(-3, 1, go), 18.5, mix(23, 20, go)], [mix(-1, 0.5, go), 12.6, -12], 60);
    },
    // This is Dot. She's made up. The hearts aren't.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; school(t, REEF, [[-9, 8, -20], [9, 11, -28]]); at(REEF, 0, 0, 1); const b = ease(p, 0.62, 0.72); dot.pose(t, { mood: p > 0.6 ? "proud" : "happy", reach: { 0: [1.35 + Math.sin(t * 8) * 0.2, 2.2, 0.5] }, way: "limp", beat: [b * (0.8 + thump(t)), b * (0.8 + thump(t)), b * (0.8 + thump(t))] });
      see(REEF, [-0.3, 2.3, 8.4 - p * 1.2], [0, 1.6, 0], 46);
    },
    // Dot has a funny habit. She counts them.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; school(t, REEF, [[9, 7, -18]]); at(REEF, 0, 0, 1, mix(-0.35, 0, p)); dot.pose(t, { way: "limp", gaze: [0.1, 0.5], reach: { 0: [0.42, 1.95 + Math.abs(Math.sin(t * 5)) * 0.14, 0.74] } }); swim(fans[1], t, REEF - 1.75, 2.7, -0.4, -0.4, 0.8);
      see(REEF, [0.5 - p * 0.5, 2.2, 6.6 - p * 0.7], [0, 1.45, 0.6], 46);
    },
    // One. Two. Three.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; at(REEF, 0, 0, 1); const n = p < 0.3 ? 0 : p < 0.56 ? 1 : 2; dot.pose(t, { way: "limp", mood: p > 0.62 ? "proud" : "happy", gaze: [[-0.3, 0.3, 0][n], 0.55], beat: [bang(p, 0.06), bang(p, 0.33), bang(p, 0.59)], reach: n === 0 ? { 3: touch[0] } : { 0: touch[n] } });
      see(REEF, [0, 2.15, 6 - p * 0.4], [0, 1.42, 0.8], 44);
    },
    // And she has one dream. To finish the Great Reef Race.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = true; crowd(t); school(t, REEF, [[-14, 14, -40], [12, 19, -50]], 1, 7); at(REEF, 0, 0, 0.6, 0.25); dot.pose(t, { way: "cheer" }); put(judge, REEF + 1.95, 0, -2.4, -0.3, 0.8);
      see(REEF, [0.4, 3 + p * 0.9, 10.6 + p * 1.6], [0, 2.9 + p * 0.3, -4], 58);
    },
    // Every year, she jets off first.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = true; const go = ease(p, 0.15, 1); at(REEF, mix(-0.7, 0.9, go), mix(0.5, 2, go), mix(-3, 4.4, go), 0.1, -0.5 * go); dot.pose(t, { way: "jet", mood: "proud" }); puffs(t, dot.one.position.x - 0.6, dot.one.position.y - 0.7, dot.one.position.z - 0.7, [-0.3, -0.4, -1]);
      fast.forEach((fish, i) => swim(fish, t, REEF - 1.9 + i * 1.7, 2.5 - i * 0.2, mix(-4.5, -1.2, go) - i * 0.5, -Math.PI / 2 + 0.3, 0.75)); put(shelly, REEF + 1.8, 0.7, mix(-5, -3.6, go), -Math.PI / 2 + 0.2, 0.75); shelly.flap(t); crowd(t, -6);
      see(REEF, [-0.3, 2.3, 11], [0.1, 2.8, -2], 52, 0.02, t);
    },
    // Every year, she never makes it.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; const down = ease(p, 0.1, 0.45); at(REEF, -0.1, mix(3.2, 0, down), 1, 0.2, mix(-0.5, 0, down)); dot.pose(t, { way: "limp", mood: "tired", sink: 0.52 * ease(p, 0.4, 0.58), tone: "#b98aa2" }); if (p < 0.6) puffs(t, REEF, dot.one.position.y + 1, 1);
      put(shelly, REEF + mix(-4.5, 2.4, p), 3.35, -0.6, 0, 0.85); shelly.flap(t); see(REEF, [0.1, 2.2, 8.2 - p * 0.6], [0, 1.9, 0], 46);
    },
    // So this time, halfway there, she counts.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; rays.position.x = 0; const x = mix(-2, 0.4, p); school(t, REEF, [[-8, 9, -24], [10, 7, -18], [0, 15, -36]], 1, 5); at(REEF, x, 3.6, 2, 0.15, -0.75); dot.pose(t, { way: "jet", gaze: [0, 0.5], beat: [0, 0, 0] }); puffs(t, REEF + x - 1.7, 2.3, 2, [-1, -0.5, 0]); swim(fast[0], t, REEF + 1.5 - p * 0.4, 6.3, -2.5, 0.1, 0.9); swim(fast[1], t, REEF - 1.6 + p * 0.6, 7, -4, 0.1, 0.9);
      see(REEF, [0, 4.4, 10.4 - p], [0, 4.7, 0], 50);
    },
    // One. Two.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; school(t, REEF, [[-7, 8, -18]]); at(REEF, -0.35, 2.4, 1, 0, -0.3); dot.pose(t, { way: "jet", mood: p > 0.55 ? "worry" : "happy", gaze: [0, 0.55], beat: [bang(p, 0.05), bang(p, 0.28), 0], reach: p < 0.26 ? { 3: touch[0] } : { 0: touch[p < 0.5 ? 1 : 2] } }); puffs(t, REEF - 0.9, 2.2, 0.6, [-0.3, -1, 0]);
      see(REEF, [0.1, 4.3, 7.6 - p * 1], [0.1, 4, 0.8], 44);
    },
    // Um. Where's three?
    (t, p) => {
      under(city.set, REEF, t, "#5fc0dc", "#1a6c98"); city.arch.visible = false; const s = Math.sin(t * 16) * 0.02; at(REEF, s, 1.2, 1); dot.pose(t, { way: "limp", mood: "shock", gaze: [Math.sin(t * 5) * 0.5, 0.2], tone: "#d8b4c6", reach: { 0: [0.72, 1.5, 0.3], 3: [-0.72, 1.5, 0.3] } });
      see(REEF, [0, 3, mix(6.4, 4.4, ease(p, 0.1, 0.9))], [0, mix(2.6, 2.25, p), 1], 48);
    },
    // Two hearts push blood through the gills, to pick up oxygen.
    (t, p) => {
      under(city.set, REEF, t, "#4fb0d0", "#175f8a"); city.arch.visible = false; at(REEF, 0, 0, 1); dot.pose(t, { way: "limp", xray: true, beat: [thump(t) + 0.3, thump(t) + 0.3, 0.05], flow: [true, false] }); fill(bubbles, (i) => { const s = i % 2 ? 1 : -1, age = (t * 0.5 + dice(i)) % 1; spot.position.set(REEF + s * mix(1.5, 0.48, age), 1.5 + dice(i, 2) * 0.9, 1.25 + dice(i, 3) * 0.3); spot.scale.setScalar(0.55 * (1 - age * 0.6)); });
      see(REEF, [Math.sin(p * 2 - 1) * 0.5, 2.25, 4.7 - p * 0.5], [0, 1.5, 1], 46);
    },
    // The third one sends it everywhere else.
    (t, p) => {
      under(city.set, REEF, t, "#4fb0d0", "#175f8a"); city.arch.visible = false; at(REEF, 0, 0, 1); dot.pose(t, { way: "cheer", xray: true, beat: [0.05, 0.05, thump(t) * 1.4 + 0.2], flow: [false, true] });
      see(REEF, [mix(0.4, -0.4, p), 2.35, mix(4.6, 6.8, ease(p, 0.35, 1))], [0, 1.55, 1], 46);
    },
    // But when an octopus jets, that main heart stops for a moment.
    (t, p) => {
      under(city.set, REEF, t, "#4fb0d0", "#175f8a"); city.arch.visible = false; const stop = p > 0.62; at(REEF, mix(-0.9, -0.2, ease(p, 0, 0.7)), 2, 1, 0, -0.35); dot.pose(t, { way: "jet", mood: stop ? "shock" : "happy", gaze: [0, 0.4], xray: true, beat: [thump(t) + 0.2, thump(t) + 0.2, stop ? -1 : thump(t, 1)], flow: [true, !stop] }); puffs(t, REEF - 1.2, 1.6, 0.8, [-0.5, -1, 0]);
      see(REEF, [0, 3.9, mix(7.8, 6.3, ease(p, 0.45, 0.75))], [0.3, 3.35, 1], 46);
    },
    // Just a moment. She's okay.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; const on = p > 0.35; at(REEF, 0, 0, 1); dot.pose(t, { way: "limp", mood: on ? "proud" : "worry", gaze: [0, on ? 0 : 0.5], beat: [0.7 + thump(t) * 0.4, 0.7 + thump(t) * 0.4, on ? 0.8 + thump(t, 1) * 0.5 : 0], reach: { 0: on ? [1.1, 2.3, 0.6] : [0.13, 2.06, 0.78] } }); swim(fans[3], t, REEF - 1.6, 1.9, 0, -0.3, 0.8);
      see(REEF, [0.1, 2.2, 6.7 - p * 0.5], [0, 1.5, 0.6], 46);
    },
    // And her blood is blue because it uses copper. Ours uses iron.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; at(REEF, 0, 0, -0.2); dot.pose(t, { way: "limp", gaze: [p > 0.68 ? 0.5 : -0.5, 0.35] }); const a = ease(p, 0.15, 0.3), b = ease(p, 0.66, 0.78), bob = Math.sin(t * 2.5) * 0.08; put(blue, REEF - 1.02, 3.55 + bob, 0.6, t, a * 0.85 + 0.001); put(copper, REEF - 1.02, 2.35 + bob, 0.8, t * 0.9, ease(p, 0.4, 0.52) * 0.9 + 0.001); put(red, REEF + 1.02, 3.55 - bob, 0.6, t, b * 0.85 + 0.001); put(iron, REEF + 1.02, 2.35 - bob, 0.8, t * 0.9, ease(p, 0.8, 0.9) * 0.9 + 0.001);
      see(REEF, [0, 2.7, 8], [0, 2, 0], 47);
    },
    // Copper isn't usually as good at carrying oxygen. So the extra hearts help.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; const help = p > 0.62; at(REEF, 0.25, 0, 0.6, -0.15); dot.pose(t, { way: help ? "cheer" : "limp", mood: help ? "proud" : "worry", gaze: [-0.5, 0.1], beat: help ? [0.8 + thump(t) * 0.5, 0.8 + thump(t) * 0.5, 0.8 + thump(t, 1) * 0.5] : [0, 0, 0] });
      if (!help) { const lift = Math.abs(Math.sin(t * 3)) * 0.2; put(copper, REEF - 1.02, 0.45 + lift, 1.7, 0.3, 1.1); fill(bubbles, (i) => { const k = i % 9; spot.position.set(REEF - 1.02 + ((k % 3) - 1) * 0.28, 1.1 + lift * (1 - k * 0.06) + Math.floor(k / 3) * 0.24 + Math.max(0, Math.sin(t * 3 + k)) * 0.2, 1.7); spot.scale.setScalar(i < 9 ? 1.9 : 0.01); }); } else puffs(t, REEF, 0.4, 0, [0, 1, 0], 2.4);
      see(REEF, [0, 2.3, 7.9 - p * 0.9], [-0.05, 1.5, 0.4], 47);
    },
    // So Dot quits jetting. And she walks.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; const land = ease(p, 0.05, 0.35), x = mix(-1.3, 1.1, ease(p, 0.45, 1)); school(t, REEF, [[-9, 9, -22], [8, 12, -30]]); at(REEF, x, mix(2.6, 0, land), 1.6, mix(0, 0.45, p), mix(-0.45, 0, land)); dot.pose(t, { way: p > 0.4 ? "walk" : p > 0.25 ? "limp" : "jet", mood: p > 0.5 ? "proud" : "happy" });
      fast.forEach((fish, i) => swim(fish, t, REEF - 2 + i * 1.5 + p * 5, 4.3 + i * 0.5, -2, 0, 0.8)); see(REEF, [0, 2.1, 9], [0, 1.9, 0], 50);
    },
    // Past the drop-off.
    (t, p) => {
      under(cliff, DROP, t, "#55b8dc", "#0f4f80", 3.2); w.scene.fog = new THREE.Fog("#0f4f80", 14, 175); put(whale, DROP + mix(-5, 3, p), 10.5 + Math.sin(t * 0.7) * 0.4, -27, -0.45, 0.85, 0.05); whale.tail.rotation.z = Math.sin(t * 1.6) * 0.3; whale.fins.forEach((f, i) => (f.rotation.x = (i ? 1 : -1) * (0.3 + Math.sin(t * 1.2) * 0.2)));
      at(DROP, mix(-1.7, 1.2, p), 0.05, 1.2, 0.5); dot.pose(t, { way: "walk", mood: "happy", gaze: [-0.4, 0.3] }); school(t, DROP, [[13, 1, -22], [-15, 4, -30]], 1, 4); see(DROP, [mix(1, -0.6, p), 4.6, 12.6], [0, 2.9, -6], 60);
    },
    // Through the kelp.
    (t, p) => {
      under(woods.set, KELP, t, "#b6e6a0", "#3f8f86", 3.8); w.scene.fog = new THREE.Fog("#3f8f86", 8, 75); woods.sway(t); at(KELP, mix(-0.9, 0.5, p), 0, mix(-1.5, 1.8, p), 0.2); dot.pose(t, { way: "walk", gaze: [0.2, 0.4] }); school(t, KELP, [[-4, 8, -12], [5, 11, -18]], 0.9, 3); swim(fans[2], t, KELP + 1.7 - p, 3.9, -1.5, Math.PI, 0.7);
      see(KELP, [0.5, 1.9, 10.2], [0, mix(3.9, 3.3, p), -3], 64);
    },
    // Right through a sunken ship.
    (t, p) => {
      under(old, SHIP, t, "#66c4d8", "#1f7496", 3.6); w.scene.fog = new THREE.Fog("#1f7496", 16, 120); school(t, SHIP, [[-9, 10, -10], [9, 14, -14]], 0.9, 4); at(SHIP, mix(-2.4, 0.3, ease(p, 0, 0.6)), 0, mix(2.6, -5.4, ease(p, 0.05, 1)), mix(0.6, 2.9, ease(p, 0.3, 0.6))); dot.pose(t, { way: "walk", gaze: [0.3, 0.3] });
      see(SHIP, [mix(-5, 0, p), mix(7, 3.4, p), mix(25, 9, ease(p, 0.1, 1))], [0, mix(6.6, 2.8, p), -6], 58);
    },
    // One. Two. Three. All there.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; at(REEF, 0, 0, 1, 0.15); const n = p < 0.24 ? 0 : p < 0.42 ? 1 : 2; dot.pose(t, { way: "walk", mood: p > 0.62 ? "proud" : "happy", gaze: [0, 0.5], beat: [bang(p, 0.05), bang(p, 0.24), bang(p, 0.43)], reach: p > 0.62 ? {} : n === 0 ? { 3: touch[0] } : { 0: touch[n] } });
      see(REEF, [0.2, 2.2, 6 - p * 0.3], [0, 1.45, 0.8], 46);
    },
    // Real octopuses would rather crawl, too. Maybe that's why.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = false; school(t, REEF, [[-10, 9, -24], [10, 13, -34], [0, 17, -44]], 1, 5); at(REEF, mix(1, -0.5, p), 0, mix(-1, 2.2, p), -0.35); dot.pose(t, { way: "walk", beat: [0.5 + thump(t) * 0.5, 0.5 + thump(t) * 0.5, 0.5 + thump(t, 1) * 0.5] }); see(REEF, [-0.6, 1.5, 9.6], [0, 3.4, -4], 54);
    },
    // The fish came in first. The turtle, second.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = true; crowd(t); const go = ease(p, 0, 0.42), slow = ease(p, 0.35, 1); swim(fast[0], t, REEF + mix(0.2, -0.95, go), mix(2.6, 2.9, go), mix(-12, 2.2, go), -Math.PI / 2 + 0.55, 0.95); put(shelly, REEF + 0.75, 1.75, mix(-15, 0.6, slow), -Math.PI / 2 - 0.25, 0.85); shelly.flap(t); put(judge, REEF + 1.9, 0, -1.9, -0.25, 0.8); judge.claws.forEach((c, i) => (c.rotation.z = (i ? 1 : -1) * 0.3 * Math.sin(t * 9)));
      see(REEF, [0, 2.6, 9.6 - p * 0.6], [0, 3.3, -3], 54);
    },
    // And then, for the first time ever.
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = true; crowd(t, -4); at(REEF, 0, 0, mix(-12, -5, p)); dot.pose(t, { way: "walk", mood: "happy", beat: [thump(t), thump(t), thump(t, 1)] }); school(t, REEF, [[-12, 13, -34], [11, 17, -44]], 1, 6);
      see(REEF, [0, 1.5, 8.4 - p * 1.6], [0, 2.6, -6], 54);
    },
    // Three!
    (t, p) => {
      under(city.set, REEF, t); city.arch.visible = true; crowd(t, -3.6); at(REEF, 0, Math.abs(Math.sin(t * 4.5)) * 0.3, mix(-1, 0.6, ease(p, 0, 0.2))); dot.pose(t, { way: "cheer", mood: "proud", beat: [0.8 + thump(t) * 0.6, 0.8 + thump(t) * 0.6, 0.9 + thump(t, 1) * 0.6] });
      put(shelly, REEF - 1.95, 0.6, -0.9, -0.9, 0.6); shelly.flap(t); put(judge, REEF + 1.75, 0, -0.4, -0.25, 0.8); judge.claws.forEach((c, i) => (c.rotation.z = (i ? 1 : -1) * (0.2 + 0.3 * Math.sin(t * 9))));
      fill(confetti, (i) => { const age = clamp(t * 0.32 - dice(i, 5) * 0.12); spot.position.set(REEF + (dice(i) * 2 - 1) * (1 + Math.sqrt(age) * 3), 1.5 + Math.sin(Math.sqrt(age) * 2.6) * (3 + dice(i, 2) * 3), -1.2 - dice(i, 3) * 3); spot.rotation.set(t * 3 + i, t * 2 + i, i); spot.scale.setScalar(age > 0 ? 1.1 : 0.01); });
      see(REEF, [0, 2.4, mix(7.6, 9.2, ease(p, 0.1, 0.9))], [0, mix(2.2, 3.1, ease(p, 0.1, 0.9)), 0], 52);
    },
  ];
}
