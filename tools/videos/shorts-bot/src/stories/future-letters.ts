// "Letters from the future": every letter in town is good news, until Milo finds out who writes them.
import * as THREE from "three";
import { arms, clamp, crouch, ease, fill, held, mix, sit, spot, swarm } from "../act";
import { Actor, KITCHEN, World, add, ball, block, glow, house, meadow, paint, person, picture, tree, type Look, type Shot, type Vec } from "../world";

const TOWN = 2400, ROOM = 3000, VAULT = 3600, EDGE = -8, FAR = -46;
const plain = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => paint(color, { roughness: 0.5, userData: { finish: "none" }, ...extra });
const like = (color: string, finish: string) => paint(color, { userData: { finish } });
const words = (lines: string[], back: string, ink: string, size: number, font = "900 %px Inter, Arial", wide = 1) => picture(1024, (c) => {
  c.fillStyle = back; c.fillRect(0, 0, 1024, 1024);
  c.fillStyle = ink; c.font = font.replace("%", `${size}`); c.textAlign = "center"; c.textBaseline = "middle";
  c.translate(512, 512); c.scale(1, wide);
  lines.forEach((line, i) => c.fillText(line, 0, (i - (lines.length - 1) / 2) * size * 1.15));
});
const sign = (text: string, w: number, h: number, back: string, ink: string, size: number) => {
  const board = new THREE.Group();
  add(board, block(w + 0.24, h + 0.24, 0.14, 0.05), plain("#fff4e0"), [0, 0, 0]);
  add(board, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: words([text], back, ink, size, undefined, w / h), roughness: 0.6, userData: { finish: "none" } }), [0, 0, 0.08]).castShadow = false;
  return board;
};

function town() {
  const set = new THREE.Group(), grass = like("#62b548", "grass"), rock = like("#8a7a68", "rock"), wood = like("#9a6b43", "wood"), white = plain("#fbf7ee"), iron = plain("#2b2f3a");
  // Two cliffs with a river far below.
  add(set, new THREE.PlaneGeometry(200, 78), grass, [0, 0, EDGE + 39], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(set, new THREE.BoxGeometry(200, 40, 6), rock, [0, -20.05, EDGE + 3]);
  add(set, new THREE.PlaneGeometry(700, 320), grass, [0, 0, FAR - 160], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(set, new THREE.BoxGeometry(200, 40, 6), rock, [0, -20.05, FAR - 3]);
  for (let i = 0; i < 26; i++) for (const [z, out] of [[EDGE, -1], [FAR, 1]]) add(set, new THREE.IcosahedronGeometry(2.4 + (i % 4) * 0.8, 1), rock, [-46 + i * 3.7, -3.4 - ((i * 5) % 4) * 3, z + out * 0.3]).scale.z = 0.5;
  add(set, new THREE.PlaneGeometry(200, 50), plain("#3fa9d8", { roughness: 0.12 }), [0, -22, -27], [-Math.PI / 2, 0, 0]).castShadow = false;
  for (const [x, z, r] of [[-84, -50, 34], [84, -60, 36], [-60, 40, 26], [62, 44, 26]]) add(set, new THREE.SphereGeometry(r, 30, 14), grass, [x, -r * 0.45, z]);
  for (let i = 0; i < 24; i++) { const green = tree(1.1 + ((i * 3) % 5) * 0.22); green.position.set(-36 + i * 3.2 + (i % 3), 0, FAR - 5 - ((i * 7) % 5) * 3); if (Math.abs(green.position.x) > 4) set.add(green); }
  // A giant city past the far bank, rows of towers fading into the haze, and peaks behind it.
  const windows = (wall: string, pane: string, lit: string) => picture(512, (c) => { c.fillStyle = wall; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x * 7 + y * 13 + x * y) % 9 === 0 ? lit : pane; c.fillRect(x * 64 + 10, y * 32 + 6, 44, 19); } });
  const walls: [string, string, string][] = [["#c9d3df", "#5d86ad", "#ffe7a8"], ["#8fa6bf", "#3f6488", "#ffdf94"], ["#e6d8c6", "#7c93a8", "#fff0c4"], ["#6f8dad", "#a9cfe8", "#ffffff"]];
  walls.forEach((tone, k) => {
    const skin = new THREE.MeshStandardMaterial({ map: windows(...tone), roughness: 0.35, userData: { finish: "none" } });
    const at = (i: number): number[] => { const n = i * 4 + k, x = -150 + ((n * 0.618034) % 1) * 300, z = -98 - ((n * 0.754878) % 1) * 130, middle = Math.exp(-((x / 62) ** 2)); return [x, z, 5 + ((n * 7) % 11) * 0.9 + middle * (5 + ((n * 13) % 17) ** 2 * 0.17), 4 + ((n * 5) % 4) * 1.1]; };
    set.add(fill(swarm(62, new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), skin), (i) => { const [x, z, tall, wide] = at(i); spot.position.set(x, -1, z); spot.scale.set(wide, tall, wide); }));
    set.add(fill(swarm(62, new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), skin), (i) => { const [x, z, tall, wide] = at(i); spot.position.set(x, -1, z); spot.scale.set(wide * 0.62, tall * 1.22, wide * 0.62); }));
    set.add(fill(swarm(62, new THREE.CylinderGeometry(0.1, 0.25, 1, 5).translate(0, 0.5, 0), plain("#dfe5ee")), (i) => { const [x, z, tall] = at(i); spot.position.set(x, -1 + tall * 1.2, z); spot.scale.set(1, i % 3 ? 0.01 : 9, 1); }));
  });
  for (let i = 0; i < 13; i++) add(set, new THREE.ConeGeometry(46 + (i % 3) * 12, 62 + ((i * 7) % 5) * 13, 7), paint(i % 2 ? "#8ea3c4" : "#9db1cf", { flatShading: true, userData: { finish: "none" } }), [-250 + i * 42, 8, -285 - (i % 2) * 18], [0, i, 0]).castShadow = false;
  ["#ff5d73", "#ffd23f", "#8c52ff", "#2fb6a8"].forEach((tone, i) => {
    const balloon = new THREE.Group(); add(balloon, ball(3), plain(tone), [0, 0, 0]).scale.y = 1.12; for (let k = 0; k < 6; k++) add(balloon, new THREE.TorusGeometry(3.01, 0.13, 6, 36), plain("#ffffff"), [0, 0, 0], [0, (k * Math.PI) / 6, 0]).scale.y = 1.12; add(balloon, new THREE.ConeGeometry(1.5, 1.9, 16, 1, true), plain(tone), [0, -3.5, 0], [Math.PI, 0, 0]); add(balloon, block(1.1, 0.9, 1.1, 0.1), wood, [0, -5.4, 0]);
    balloon.position.set([-13, 10, -5, 24][i], [20, 26, 34, 17][i], [-50, -66, -84, -58][i]); set.add(balloon);
  });
  // The road and its houses.
  const cobble = like("#b7a892", "cobble");
  add(set, new THREE.BoxGeometry(7, 0.08, 62), cobble, [0, 0.02, 23]);
  for (const x of [-3.7, 3.7]) add(set, new THREE.BoxGeometry(0.5, 0.24, 60), like("#d9d0c0", "stone"), [x, 0.08, 24]);
  const row: [number, number, string, string][] = [[-1, 12, "#7fb7d6", "#8a3b2e"], [1, 12, "#f4c27a", "#a8442f"], [-1, 23, "#f0a9b8", "#5c4436"], [1, 23, "#a9cf86", "#3c5a80"], [-1, 34, "#f2b84b", "#3c5a80"], [1, 34, "#b48ad0", "#5c4436"], [-1, 45, "#9cc76b", "#8a3b2e"], [1, 45, "#e8806a", "#5c4436"]];
  for (const [side, z, wall, roof] of row) { const home = house(wall, roof); home.position.set(side * 9, 0, z); home.rotation.y = (-side * Math.PI) / 2; set.add(home); }
  for (const [x, z, s] of [[-7, 17.4, 0.95], [7, 17.4, 1.05], [-7, 28.4, 1], [7, 28.4, 0.9], [-15, 4, 1.5], [-16, 12, 1.4], [-15, 20, 1.6], [16, 8, 1.5], [15.5, 18, 1.4], [-10.5, -3, 1.3], [-17, -4, 1.5], [17, -3, 1.4]]) { const green = tree(s); green.position.set(x, 0, z); set.add(green); }
  // Mail: a red box in front of every home.
  for (const [side, z] of row) { add(set, block(0.12, 1, 0.12, 0.02), wood, [side * 4.6, 0.5, z + side * 1.9]); add(set, block(0.5, 0.4, 0.62, 0.14), plain("#d8433c"), [side * 4.6, 1.15, z + side * 1.9]); }
  // Lamps and flower tubs.
  for (const z of [6.5, 17.6, 28.6, 39.6]) for (const side of [-1, 1]) {
    add(set, new THREE.CylinderGeometry(0.07, 0.1, 3.6, 10), iron, [side * 3.95, 1.8, z]); add(set, ball(0.26), glow("#fff0b8"), [side * 3.95, 3.75, z]); add(set, new THREE.ConeGeometry(0.36, 0.26, 12), iron, [side * 3.95, 4.08, z]);
    add(set, new THREE.CylinderGeometry(0.42, 0.32, 0.5, 16), wood, [side * 4.5, 0.3, z + 1]);
    for (let i = 0; i < 7; i++) add(set, ball(0.13), plain(["#ff5d73", "#ffd23f", "#ffffff"][i % 3]), [side * 4.5 + Math.cos(i * 2.4) * 0.26, 0.64 + (i % 2) * 0.08, z + 1 + Math.sin(i * 2.4) * 0.26]);
  }
  meadow(set, [-15, 15, -7, 44], (x, z) => Math.abs(x) < 4.2 || (Math.abs(x) > 5.8 && Math.abs(x) < 12 && z > 8), 1500);
  // The bakery's awning and sign.
  const awning = new THREE.Group();
  for (let i = 0; i < 8; i++) add(awning, block(0.64, 0.1, 1.5, 0.03), cloth(i % 2 ? "#ffffff" : "#e5533d"), [-2.24 + i * 0.64, 0, 0], [0.42, 0, 0]);
  awning.position.set(5.75, 2.75, 12); awning.rotation.y = -Math.PI / 2; set.add(awning);
  const bread = sign("BAKERY", 3.2, 0.8, "#e5533d", "#ffffff", 210); bread.position.set(6.32, 3.72, 12); bread.rotation.y = -Math.PI / 2; set.add(bread);
  // The post office, with a small door for the cat.
  const post = new THREE.Group(), navy = plain("#2f5d9a");
  add(post, block(6.4, 5, 5, 0.06), like("#e9dcc0", "brick"), [0, 2.5, 0]);
  add(post, block(7, 0.5, 5.6, 0.08), navy, [0, 5.1, 0]);
  add(post, block(2.2, 1.9, 2.2, 0.06), like("#e9dcc0", "brick"), [0, 6.2, 0]);
  add(post, new THREE.ConeGeometry(1.9, 1.6, 4), navy, [0, 7.9, 0], [0, Math.PI / 4, 0]);
  add(post, new THREE.CylinderGeometry(0.75, 0.75, 0.08, 28), white, [0, 6.3, 1.13], [Math.PI / 2, 0, 0]);
  add(post, block(0.08, 0.5, 0.06, 0.01), iron, [0, 6.5, 1.2]); add(post, block(0.38, 0.08, 0.06, 0.01), iron, [0.15, 6.3, 1.2]);
  const board = sign("POST OFFICE", 4.6, 0.8, "#2f5d9a", "#ffd23f", 140); board.position.set(0, 4.1, 2.56); post.add(board);
  for (const x of [-2.2, 2.2]) { add(post, block(1.3, 1.5, 0.12, 0.03), white, [x, 2, 2.5]); add(post, block(1.1, 1.3, 0.14, 0.02), plain("#8fd3f4", { roughness: 0.15 }), [x, 2, 2.53]); add(post, block(0.07, 1.3, 0.18, 0.01), white, [x, 2, 2.53]); }
  for (const x of [-1, 1]) add(post, new THREE.CylinderGeometry(0.16, 0.18, 3.2, 14), white, [x, 1.6, 2.9]);
  add(post, block(1.6, 2.9, 0.14, 0.04), navy, [0, 1.45, 2.53]);
  add(post, ball(0.1), plain("#ffd23f", { roughness: 0.2 }), [0.56, 1.5, 2.66]);
  add(post, block(1.02, 0.96, 0.06, 0.05), white, [0, 0.52, 2.6]); add(post, block(0.84, 0.8, 0.08, 0.04), plain("#120c1e"), [0, 0.48, 2.61]);
  post.position.set(9, 0, 0); post.rotation.y = -Math.PI / 2; set.add(post);
  const flap = new THREE.Group(); add(flap, block(0.82, 0.78, 0.05, 0.04), wood, [0, -0.39, 0]); flap.position.set(6.3, 0.88, 0); flap.rotation.order = "YXZ"; flap.rotation.y = -Math.PI / 2; set.add(flap);
  // The well.
  const well = new THREE.Group(), stone = like("#b0a79a", "stone");
  add(well, new THREE.CylinderGeometry(1.15, 1.2, 0.9, 26, 1, true), paint("#b0a79a", { side: THREE.DoubleSide, userData: { finish: "stone" } }), [0, 0.45, 0]);
  add(well, new THREE.TorusGeometry(1.15, 0.14, 8, 28), stone, [0, 0.92, 0], [Math.PI / 2, 0, 0]);
  add(well, new THREE.CircleGeometry(1.1, 26), glow("#06040c"), [0, 0.3, 0], [-Math.PI / 2, 0, 0]);
  for (const x of [-1.2, 1.2]) add(well, block(0.14, 3, 0.14, 0.03), wood, [x, 1.5, 0]);
  add(well, block(3, 0.12, 1, 0.03), plain("#a8442f"), [0, 3.2, 0.4], [0.5, 0, 0]); add(well, block(3, 0.12, 1, 0.03), plain("#a8442f"), [0, 3.2, -0.4], [-0.5, 0, 0]);
  well.position.set(-8, 0, 2); set.add(well);
  // The bridge.
  const bridge = new THREE.Group(), red = plain("#d8433c"), deck = like("#b98a5a", "wood"), middle = (EDGE + FAR) / 2, long = EDGE - FAR;
  const planks = fill(swarm(64, block(4.4, 0.18, 0.54, 0.03), deck), (i) => spot.position.set(0, 0, EDGE + 0.6 - i * 0.62)); planks.castShadow = planks.receiveShadow = true; bridge.add(planks);
  for (const x of [-2.25, 2.25]) { add(bridge, block(0.3, 0.5, long + 2, 0.05), red, [x, -0.12, middle]); add(bridge, block(0.1, 0.1, long + 2, 0.02), white, [x, 1.25, middle]); }
  bridge.add(fill(swarm(64, block(0.07, 1.2, 0.07, 0.01), white), (i) => spot.position.set(i % 2 ? 2.25 : -2.25, 0.65, EDGE + 0.5 - (i >> 1) * 1.24)));
  const towers = [EDGE - 3, FAR + 3].map((z) => {
    const tower = new THREE.Group();
    for (const x of [-2.5, 2.5]) { add(tower, block(0.7, 32, 0.9, 0.08), red, [x, -6, 0]); add(tower, block(0.9, 0.4, 1.1, 0.06), white, [x, 10.2, 0]); }
    for (const y of [8.8, 5.4]) add(tower, block(5.4, 0.7, 0.7, 0.08), red, [0, y, 0]);
    tower.position.z = z; bridge.add(tower); return tower;
  });
  const rope = (k: number) => 2 + 8 * (2 * k - 1) ** 2, span = long - 6;
  bridge.add(fill(swarm(80, new THREE.CylinderGeometry(0.1, 0.1, 1, 6), red), (i) => {
    const k = (i >> 1) / 40, a = rope(k), b = rope(k + 1 / 40);
    spot.position.set(i % 2 ? 2.5 : -2.5, (a + b) / 2, EDGE - 3 - (k + 0.0125) * span); spot.rotation.x = Math.PI / 2 + Math.atan2(b - a, span / 40); spot.scale.y = Math.hypot(b - a, span / 40) * 1.05;
  }));
  bridge.add(fill(swarm(40, new THREE.CylinderGeometry(0.03, 0.03, 1, 5), white), (i) => { const k = ((i >> 1) + 0.5) / 20, y = rope(k); spot.position.set(i % 2 ? 2.5 : -2.5, y / 2, EDGE - 3 - k * span); spot.scale.y = y; }));
  set.add(bridge);
  // Flags over the road for opening day.
  const party = new THREE.Group(), tones = ["#ff5d73", "#ffd23f", "#4fb3e8", "#6fcf6a"];
  for (const z of [-4, 1.5, 7]) { for (const x of [-4.4, 4.4]) add(party, new THREE.CylinderGeometry(0.06, 0.08, 6, 8), white, [x, 3, z]); for (let i = 0; i < 15; i++) add(party, new THREE.ConeGeometry(0.3, 0.6, 3), plain(tones[(i + z + 8) % 4 | 0]), [-4.2 + i * 0.6, 5.6 - Math.sin((i / 14) * Math.PI) * 0.9, z], [Math.PI, 0, 0]).scale.z = 0.12; }
  set.add(party);
  set.position.x = TOWN;
  return { set, flap, bridge, towers, party };
}
const cloth = (color: string) => like(color, "cloth");

/** Mr. Finch's writing room under the post office. */
function room() {
  const set = new THREE.Group(), wood = like("#8a5a38", "wood"), dark = like("#5a3826", "wood"), cream = plain("#f7ecd2"), ink = plain("#2f62d8", { roughness: 0.15 }), brass = plain("#d9a441", { roughness: 0.25 });
  add(set, new THREE.BoxGeometry(14, 0.2, 14), like("#7a4f33", "floor"), [0, -0.1, 0]);
  add(set, new THREE.BoxGeometry(14, 9, 0.3), like("#5f9a90", "siding"), [0, 4.5, -4.5]);
  for (const x of [-6, 6]) add(set, new THREE.BoxGeometry(0.3, 9, 14), like("#54897f", "siding"), [x, 4.5, 0]);
  for (const x of [-4, 0, 4]) add(set, block(0.4, 0.5, 13, 0.05), dark, [x, 8, 0]);
  add(set, new THREE.BoxGeometry(14, 0.2, 14), dark, [0, 8.4, 0]);
  // Shelves of ink and envelopes.
  for (let row = 0; row < 4; row++) {
    add(set, block(4.6, 0.12, 0.7, 0.03), dark, [-3.1, 2.5 + row * 1.2, -4.1]);
    for (let i = 0; i < 9; i++) {
      const x = -5.1 + i * 0.5, y = 2.56 + row * 1.2;
      if ((i + row) % 3) { add(set, new THREE.CylinderGeometry(0.15, 0.17, 0.36, 14), ink, [x, y + 0.18, -4]); add(set, new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10), brass, [x, y + 0.42, -4]); }
      else add(set, block(0.36, 0.5 + (i % 2) * 0.15, 0.46, 0.02), cream, [x, y + 0.28, -4]);
    }
  }
  // Letters drying on strings.
  for (const [y, z] of [[6.6, -2.6], [7.1, -0.8]]) {
    add(set, new THREE.CylinderGeometry(0.02, 0.02, 12, 5), cream, [0, y, z], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 11; i++) { add(set, block(0.72, 0.92, 0.02, 0.01), cream, [-5 + i * 1, y - 0.5, z], [0, (i % 3) * 0.12 - 0.1, (i % 2) * 0.08 - 0.04]); for (let k = 0; k < 4; k++) add(set, block(0.5 - (k % 2) * 0.14, 0.035, 0.03, 0.005), ink, [-5 + i * 1, y - 0.25 - k * 0.15, z + 0.01], [0, (i % 3) * 0.12 - 0.1, 0]); }
  }
  // The desk.
  add(set, block(4.4, 0.2, 1.9, 0.06), wood, [0, 1.5, -0.4]);
  for (const x of [-1.75, 1.75]) { add(set, block(0.8, 1.4, 1.6, 0.05), dark, [x, 0.72, -0.4]); for (const y of [0.45, 0.95]) { add(set, block(0.66, 0.4, 0.06, 0.03), wood, [x, y, 0.42]); add(set, ball(0.05), brass, [x, y, 0.48]); } }
  add(set, block(4.2, 0.7, 0.1, 0.02), dark, [0, 1.05, 0.2]);
  const lamp = new THREE.Group(); add(lamp, new THREE.CylinderGeometry(0.24, 0.28, 0.08, 18), brass, [0, 0.04, 0]); add(lamp, new THREE.CylinderGeometry(0.035, 0.035, 0.8, 8), brass, [0, 0.45, 0]); add(lamp, new THREE.CylinderGeometry(0.2, 0.42, 0.36, 20, 1, true), paint("#2f8a5a", { side: THREE.DoubleSide, userData: { finish: "none" } }), [0, 0.95, 0]); add(lamp, ball(0.15), glow("#fff2c0"), [0, 0.88, 0]);
  lamp.position.set(-1.75, 1.6, -0.6); set.add(lamp);
  add(set, new THREE.CylinderGeometry(0.17, 0.2, 0.34, 16), ink, [-0.95, 1.77, 0.05]); add(set, new THREE.CylinderGeometry(0.19, 0.19, 0.05, 16), brass, [-0.95, 1.95, 0.05]);
  for (const [x, z, r] of [[-0.6, 0.35, 0.13], [-0.35, 0.2, 0.07], [0.2, 0.42, 0.09]]) add(set, new THREE.CylinderGeometry(r, r, 0.012, 16), ink, [x, 1.606, z]);
  for (let i = 0; i < 6; i++) add(set, block(0.72, 0.06, 0.5, 0.01), cream, [0.98 + (i % 2) * 0.03, 1.63 + i * 0.06, -0.8], [0, (i % 3) * 0.14, 0]);
  const bowl = new THREE.Group(), swirl = picture(128, (c) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#e0303a"; for (let i = 0; i < 4; i++) c.fillRect(i * 32, 0, 15, 128); });
  add(bowl, new THREE.SphereGeometry(0.44, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), paint("#bfe4f2", { side: THREE.DoubleSide, roughness: 0.1, userData: { finish: "none" } }), [0, 0.44, 0]);
  for (let i = 0; i < 13; i++) add(bowl, ball(0.145), new THREE.MeshStandardMaterial({ map: swirl, roughness: 0.2, userData: { finish: "none" } }), [Math.cos(i * 2.4) * 0.26 * (i % 3 ? 1 : 0.3), 0.4 + (i % 3) * 0.11, Math.sin(i * 2.4) * 0.26 * (i % 3 ? 1 : 0.3)], [i, i * 2, 0]);
  bowl.position.set(1.55, 1.6, 0.05); set.add(bowl);
  // The iron door.
  const frame = like("#4a4f5c", "stone");
  for (const x of [1.35, 4.25]) add(set, block(0.4, 5, 0.5, 0.05), frame, [x, 2.5, -4.25]);
  add(set, block(3.3, 0.5, 0.5, 0.05), frame, [2.8, 5, -4.25]);
  const beyond = add(set, new THREE.PlaneGeometry(2.6, 4.9), glow("#ff8a4a"), [2.8, 2.45, -4.3]);
  const door = new THREE.Group(), steel = plain("#6d7688", { roughness: 0.35 });
  add(door, block(2.6, 4.8, 0.24, 0.05), steel, [1.3, 2.4, 0]);
  for (let i = 0; i < 12; i++) add(door, ball(0.08), brass, [i < 6 ? 0.2 : 2.4, 0.4 + (i % 6) * 0.8, 0.13]);
  add(door, new THREE.TorusGeometry(0.42, 0.08, 10, 24), brass, [1.3, 2.4, 0.3]); for (const a of [0, 1, 2]) add(door, block(0.84, 0.08, 0.08, 0.02), brass, [1.3, 2.4, 0.3], [0, 0, (a * Math.PI) / 3]);
  door.position.set(1.5, 0, -4.05); set.add(door);
  set.position.x = ROOM;
  return { set, door, beyond };
}

/** The hall with every real letter. */
function vault() {
  const set = new THREE.Group(), dark = like("#4a2f22", "wood"), stone = like("#6d6470", "stone"), brass = plain("#d9a441", { roughness: 0.25 });
  add(set, new THREE.BoxGeometry(16, 0.2, 80), stone, [0, -0.1, -28]);
  add(set, new THREE.BoxGeometry(18, 34, 0.5), stone, [0, 16, -66]);
  for (const side of [-1, 1]) {
    add(set, new THREE.BoxGeometry(0.4, 34, 80), dark, [side * 7, 17, -28]);
    for (let row = 0; row < 16; row++) add(set, new THREE.BoxGeometry(1.5, 0.16, 78), dark, [side * 6.2, 1 + row * 1.9, -28]);
    for (let i = 0; i < 16; i++) add(set, new THREE.BoxGeometry(1.5, 32, 0.24), dark, [side * 6.15, 16, 8 - i * 4.8]);
    for (const z of [-4, -22]) { for (const d of [-0.5, 0.5]) add(set, block(0.14, 22, 0.14, 0.02), brass, [side * 4.7, 10.6, z + d], [0, 0, -side * 0.06]); for (let i = 0; i < 24; i++) add(set, block(0.1, 0.1, 1, 0.02), brass, [side * (4.05 + i * 0.056), 0.8 + i * 0.88, z]); }
  }
  ["#f2e3c2", "#d9503f", "#c9b38a"].forEach((color, c) => set.add(fill(swarm(1900, block(0.3, 1.15, 0.13, 0.01), plain(color)), (i) => {
    const k = i * 3 + c, side = k % 2 ? 1 : -1, row = (k >> 1) % 15, along = Math.floor(k / 30);
    spot.position.set(side * (5.72 + ((k * 7) % 5) * 0.05), 1.7 + row * 1.9, 8 - along * 0.385 - ((k * 3) % 4) * 0.05); spot.rotation.set(((k * 5) % 7) * 0.05 - 0.15, 0, 0); spot.scale.set(1, 0.85 + ((k * 11) % 5) * 0.07, 1.6);
  })));
  for (let i = 0; i < 6; i++) { add(set, new THREE.CylinderGeometry(0.03, 0.03, 14, 5), brass, [0, 20, 2 - i * 11]); add(set, new THREE.ConeGeometry(0.9, 0.7, 18, 1, true), paint("#2f8a5a", { side: THREE.DoubleSide, userData: { finish: "none" } }), [0, 13, 2 - i * 11]); add(set, ball(0.42), glow("#ffe2a0"), [0, 12.7, 2 - i * 11]); }
  set.position.x = VAULT;
  return set;
}

export default function futureLetters(w: World): Shot[] {
  const place = town(), under = room(), archive = vault();
  const one = (look: Look) => person({ bend: true, ...look });
  const hat = (who: Actor, color: string) => { add(who.head, new THREE.ConeGeometry(0.34, 0.78, 18), plain(color), [0, 1.3, 0]); for (let i = 0; i < 6; i++) add(who.head, ball(0.055), plain("#ffffff"), [Math.cos(i * 2.1) * (0.27 - i * 0.028), 1.06 + i * 0.1, Math.sin(i * 2.1) * (0.27 - i * 0.028)]); add(who.head, ball(0.11), plain("#ffd23f"), [0, 1.72, 0]); return who; };
  const milo = hat(one({ skin: "#a8693f", shirt: "#ffc42e", pants: "#3a5a8c", hair: "#1e1512", style: "messy", outfit: "hoodie", trim: "#ffffff", size: 0.72 }), "#ff5d8f");
  const older = one({ skin: "#a8693f", shirt: "#ffc42e", pants: "#3a5a8c", hair: "#e6e2ea", style: "messy", outfit: "jacket", trim: "#fff4e0", beard: true, glasses: true, size: 0.95 });
  const finch = one({ skin: "#f0c39a", shirt: "#2f5d9a", pants: "#27364f", hair: "#27406e", style: "cap", outfit: "jacket", trim: "#ffd23f", backpack: "#9a6b43" });
  const whiskers = plain("#f4f1ea");
  for (const side of [-1, 1]) { add(finch.head, block(0.34, 0.15, 0.14, 0.07), whiskers, [side * 0.16, 0.27, 0.46], [0, 0, side * -0.3]); add(finch.head, block(0.14, 0.34, 0.5, 0.06), whiskers, [side * 0.46, 0.5, -0.1]); }
  add(finch.head, block(0.3, 0.2, 0.05, 0.04), plain("#ffd23f", { roughness: 0.2 }), [0, 0.86, 0.49]);
  finch.elbows.forEach((elbow) => add(elbow, block(0.475, 0.2, 0.495, 0.08), plain("#2f62d8", { roughness: 0.25 }), [0, -0.45, 0])); // Inky fingers.
  const mom = one({ skin: "#a8693f", shirt: "#ff8a3c", pants: "#3d4560", hair: "#1e1512", style: "long", outfit: "jacket", trim: "#ffe14a", size: 0.96 });
  add(mom.head, new THREE.SphereGeometry(0.58, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), plain("#ffd23f", { roughness: 0.25 }), [0, 0.76, 0]); add(mom.head, new THREE.CylinderGeometry(0.7, 0.72, 0.07, 26), plain("#ffd23f", { roughness: 0.25 }), [0, 0.78, 0.06]); add(mom.head, block(0.16, 0.12, 1.1, 0.05), plain("#ffe98a"), [0, 1.3, 0]);
  const baker = one({ skin: "#f3cfa8", shirt: "#ffffff", pants: "#7a8296", hair: "#8a4a20", style: "short", beard: true, outfit: "overalls", trim: "#e5533d" });
  add(baker.head, new THREE.CylinderGeometry(0.44, 0.44, 0.4, 20), plain("#ffffff"), [0, 1, 0]); add(baker.head, ball(0.55), plain("#ffffff"), [0, 1.35, 0]).scale.y = 0.62;
  const girl = hat(one({ skin: "#f3cfa8", shirt: "#8c52ff", pants: "#4a3a7a", hair: "#d98a2b", style: "long", dress: true, size: 0.72 }), "#4fb3e8");
  const folk = [["#e573a5", "#6b3a1c", "bun"], ["#4a90d9", "#1b1210", "short"], ["#6fcf6a", "#d98a2b", "beanie"], ["#d8433c", "#2a1712", "long"], ["#8c52ff", "#eeeaf2", "bun"], ["#2fb6a8", "#5a3524", "spiky"], ["#ffb02e", "#1b1210", "straw"], ["#5b6ee8", "#a8442f", "messy"]].map(([shirt, hair, style], i) =>
    one({ skin: ["#f3cfa8", "#6f4427", "#d9a066"][i % 3], shirt, pants: ["#3a3a54", "#5b4636", "#31406e"][i % 3], hair, style: style as "bun", trim: "#ffffff", outfit: i % 3 === 1 ? "plaid" : "tee", dress: i % 4 === 0, size: 0.84 + (i % 3) * 0.08 }));

  // Things.
  const paper = plain("#fff6e0", { roughness: 0.8 }), envelope = () => { const e = new THREE.Group(); add(e, block(0.74, 0.5, 0.04, 0.01), paper, [0, 0, 0]); add(e, new THREE.ConeGeometry(0.36, 0.28, 3), plain("#ecdcb8"), [0, 0.1, 0.02], [Math.PI, Math.PI, 0]).scale.z = 0.08; add(e, new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), plain("#d8433c"), [0, -0.02, 0.05], [Math.PI / 2, 0, 0]); return e; };
  const mail = envelope(), mail2 = envelope();
  const sheet = (lines: string[], size: number, ink: string, back = "#fff6e0") => { const s = new THREE.Group(); add(s, block(1.5, 1.9, 0.02, 0.005), plain(back), [0, 0, 0]); add(s, new THREE.PlaneGeometry(1.46, 1.86), new THREE.MeshStandardMaterial({ map: words(lines, back, ink, size, "700 %px 'Comic Sans MS', 'DejaVu Sans', Inter", 0.79), roughness: 0.9, userData: { finish: "none" } }), [0, 0, 0.013]).castShadow = false; return s; };
  const notes = { bread: sheet(["You will", "love", "bread!"], 190, "#2f62d8"), bridge: sheet(["Build", "a bridge!"], 190, "#2f62d8"), burned: sheet(["My shop", "burned", "down."], 190, "#8a1f1f", "#e8d3ae"), ribbon: sheet(["Don't let", "Mom cut", "the", "ribbon."], 190, "#8a1f1f", "#e8d3ae") };
  for (const [x, y, r] of [[-0.55, -0.7, 0.1], [-0.38, -0.78, 0.09], [0.58, 0.72, 0.1]]) add(notes.bridge, new THREE.CylinderGeometry(r, r, 0.004, 16), plain("#2f62d8"), [x, y, 0.016], [Math.PI / 2, 0, 0]);
  const bike = new THREE.Group(), tube = plain("#d8433c", { roughness: 0.25 }), tyre = plain("#22222a"), wheels = [-0.95, 0.95].map((z) => { const wheel = new THREE.Group(); add(wheel, new THREE.TorusGeometry(0.58, 0.07, 10, 30), tyre, [0, 0, 0], [0, Math.PI / 2, 0]); for (let i = 0; i < 6; i++) add(wheel, block(0.02, 1.1, 0.03, 0.005), plain("#dfe5ee"), [0, 0, 0], [(i * Math.PI) / 6, 0, 0]); wheel.position.set(0, 0.64, z); bike.add(wheel); return wheel; });
  for (const [y, z, l, tilt] of [[1, 0.1, 1.3, 1.2], [0.85, -0.55, 1, -0.75], [1.05, 0.85, 0.95, -0.25], [0.65, -0.45, 1, 1.5]]) add(bike, new THREE.CylinderGeometry(0.05, 0.05, l, 8), tube, [0, y, z], [tilt, 0, 0]);
  add(bike, block(0.36, 0.12, 0.5, 0.05), tyre, [0, 1.28, -0.35]); add(bike, new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), tyre, [0, 1.55, 0.75], [0, 0, Math.PI / 2]);
  add(bike, block(0.95, 0.5, 0.6, 0.05), like("#b98a56", "wood"), [0, 1.3, 1.25]); for (let i = 0; i < 8; i++) add(bike, block(0.6, 0.42, 0.03, 0.01), paper, [(i % 3) * 0.1 - 0.1, 1.62, 1.05 + i * 0.055], [0.15, 0, (i % 3) * 0.14 - 0.14]);
  const loaf = new THREE.Group(); add(loaf, new THREE.CapsuleGeometry(0.42, 2.1, 8, 18), plain("#d9923f", { roughness: 0.7 }), [0, 0, 0]); for (let i = 0; i < 5; i++) add(loaf, block(0.5, 0.09, 0.2, 0.04), plain("#f6d79a"), [0, -0.85 + i * 0.42, 0.36], [0, 0, 0.5]);
  const cake = new THREE.Group(); add(cake, new THREE.CylinderGeometry(0.68, 0.7, 0.5, 28), plain("#ff9fc2"), [0, 0.25, 0]); add(cake, new THREE.CylinderGeometry(0.7, 0.7, 0.12, 28), plain("#ffffff"), [0, 0.52, 0]); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; add(cake, new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), plain(i % 2 ? "#4fb3e8" : "#ffd23f"), [Math.cos(a) * 0.48, 0.72, Math.sin(a) * 0.48]); add(cake, ball(0.05), glow("#ffb02e"), [Math.cos(a) * 0.48, 0.92, Math.sin(a) * 0.48]).scale.y = 1.7; }
  const quill = new THREE.Group(); add(quill, new THREE.CylinderGeometry(0.02, 0.035, 1, 8), plain("#e9dcc0"), [0, 0.3, 0]); add(quill, block(0.24, 0.75, 0.03, 0.01), plain("#ffffff"), [0.05, 0.6, 0], [0, 0, -0.1]);
  const oven = new THREE.Group(), brick = like("#b5533c", "brick"); add(oven, block(3, 1.3, 2, 0.05), brick, [0, 0.65, 0]); add(oven, new THREE.SphereGeometry(1.45, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), brick, [0, 1.3, 0]).scale.z = 0.72; add(oven, block(0.8, 2.4, 0.8, 0.05), brick, [0, 3.4, -0.3]); add(oven, block(1.35, 1, 0.3, 0.12), plain("#1a0e0c"), [0, 1.72, 0.95]); const coals = add(oven, block(1.1, 0.5, 0.1, 0.1), glow("#ff7a2e"), [0, 1.58, 1.08]);
  const spanner = new THREE.Group(); add(spanner, block(0.13, 1.1, 0.07, 0.03), plain("#dfe5ee", { roughness: 0.2 }), [0, 0.3, 0]); add(spanner, new THREE.TorusGeometry(0.17, 0.07, 8, 16, 4.6), plain("#dfe5ee", { roughness: 0.2 }), [0, 0.98, 0], [0, 0, 2.4]);
  const lid = new THREE.Group(); add(lid, new THREE.CylinderGeometry(1.34, 1.34, 0.18, 26), like("#b98a56", "wood"), [0, 0, 0]); for (const z of [-0.5, 0.5]) add(lid, block(2.2, 0.1, 0.24, 0.02), like("#7a4f33", "wood"), [0, 0.13, z]);
  const piano = new THREE.Group(), black = plain("#17131d", { roughness: 0.12 }); add(piano, block(2.9, 2.3, 1.1, 0.06), black, [0, 1.35, 0]); add(piano, block(2.9, 0.24, 0.9, 0.05), black, [0, 1.15, 0.8]); add(piano, block(2.6, 0.1, 0.5, 0.02), plain("#ffffff"), [0, 1.3, 0.92]); for (let i = 0; i < 12; i++) if (i % 7 !== 2 && i % 7 !== 6) add(piano, block(0.1, 0.1, 0.3, 0.02), black, [-1.15 + i * 0.21, 1.38, 0.82]);
  const shears = new THREE.Group(), blades = [-1, 1].map((side) => { const half = new THREE.Group(); add(half, block(0.15, 1.2, 0.05, 0.02), plain("#ffd95a", { roughness: 0.15 }), [0, 0.6, side * 0.03]); add(half, new THREE.TorusGeometry(0.2, 0.06, 8, 20), plain("#d8433c"), [side * 0.13, -0.28, 0]); shears.add(half); return half; });
  const silk = plain("#e0303a", { roughness: 0.3 }), ribbons = [-1, 1].map((side) => { const half = new THREE.Group(); add(half, block(2.6, 0.34, 0.04, 0.01), silk, [side * -1.3, 0, 0]); return half; });
  const bow = new THREE.Group(); for (const side of [-1, 1]) { add(bow, new THREE.TorusGeometry(0.28, 0.1, 8, 20), silk, [side * 0.3, 0.06, 0.05], [0, 0, 0]).scale.set(1, 0.7, 0.8); add(bow, block(0.2, 0.7, 0.04, 0.01), silk, [side * 0.2, -0.4, 0.04], [0, 0, side * 0.3]); } add(bow, ball(0.14), silk, [0, 0.05, 0.1]);
  const cracks = new THREE.Group(), gap = glow("#0c0710"); [[0, 0], [-1.2, -2.6], [1.1, -5], [0.1, -8]].forEach(([x, z], k) => { let a = x, b = z; for (let i = 0; i < 7; i++) { const nx = a + (k % 2 ? -0.45 : 0.45) * (i % 2 ? 1 : 0.5), nz = b + (i % 2 ? 0.5 : -0.6); const bit = add(cracks, block(Math.hypot(nx - a, nz - b) + 0.1, 0.03, 0.2 - i * 0.02, 0.005), gap, [(a + nx) / 2, 0.12, (b + nz) / 2], [0, Math.atan2(-(nz - b), nx - a), 0]); bit.userData.at = (k * 7 + i) / 28; a = nx; b = nz; } });
  const part = add(new THREE.Group(), new THREE.PlaneGeometry(1, 0.3), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, map: (() => { const m = picture(1024, (c) => { c.font = "900 200px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = 44; c.strokeStyle = "#14101c"; c.strokeText("PART 2?", 512, 512); c.fillStyle = "#ffffff"; c.fillText("PART 2?", 512, 512); }); m.repeat.set(1, 0.3); m.offset.set(0, 0.35); return m; })() }), [0, 0, 0]);
  part.castShadow = false; part.renderOrder = 99;

  const flock = swarm(140, block(0.5, 0.34, 0.03, 0.01), paper), flames = ["#ff5a1e", "#ffb52e"].map((c) => swarm(26, new THREE.ConeGeometry(0.42, 1.5, 7), glow(c))), sparks = swarm(30, ball(0.05), glow("#ffe08a")), drops = swarm(8, new THREE.SphereGeometry(0.07, 8, 6), plain("#8fdcff", { roughness: 0.1 })), chips = swarm(50, block(0.5, 0.2, 0.3, 0.03), like("#b98a5a", "wood")), twinkle = swarm(40, block(0.12, 0.02, 0.08, 0.005), glow("#ffd23f"));
  w.cast<THREE.Object3D>(place.set, under.set, archive, milo, older, finch, mom, baker, girl, ...folk, mail, mail2, ...Object.values(notes), bike, loaf, cake, quill, oven, spanner, lid, piano, shears, ...ribbons, bow, cracks, part, flock, ...flames, sparks, drops, chips, twinkle);

  const T = (x: number) => TOWN + x, R = (x: number) => ROOM + x, V = (x: number) => VAULT + x, K = (x: number) => KITCHEN + x;
  const colors = (top: string, low: string, sun: number, tint?: string) => { w.sky.material.uniforms.top.value.set(top); w.sky.material.uniforms.low.value.set(low); w["sun"].intensity = sun; if (tint) w["sun"].color.set(tint); };
  const see = (base: number, from: Vec, to: Vec, fov: number, shake = 0, t = 0) => w.look([base + from[0], from[1], from[2]], [base + to[0], to[1], to[2]], fov, shake, t);
  const outside = (z = 10, time: "day" | "gold" | "night" = "day") => {
    w.reset("day", TOWN, z); w.clouds.visible = false; place.set.visible = true; place.party.visible = true; place.flap.rotation.x = 0;
    place.bridge.position.y = 0; place.bridge.rotation.set(0, 0, 0); place.towers.forEach((tower) => tower.rotation.set(0, 0, 0));
    if (time === "gold") colors("#4f86d8", "#ffd9a0", 3, "#ffe0a8");
    if (time === "night") colors("#141a44", "#4a4f8a", 1.1, "#9fb4ff");
    w.scene.fog = new THREE.Fog(time === "day" ? "#cfe4f5" : time === "gold" ? "#f6d9b4" : "#3a3a66", 60, 300);
  };
  const inside = () => { w.reset("room", ROOM); under.set.visible = true; under.door.rotation.y = 0; under.beyond.visible = false; colors("#8a98a0", "#f0cf9c", 4.2, "#ffe6bc"); w["sun"].position.set(R(-3), 7, 9); };
  const baking = (night = false) => { w.reset("room", KITCHEN); if (night) { colors("#1a2048", "#5a5f98", 1.1, "#a8b8ff"); w["sun"].position.set(K(-4), 9, 8); } };
  /** Places in front of a building on the left (-1) or right (1) of the road: a sideways, d out from its wall. */
  const front = (side: number, z: number) => {
    const at = (a: number, y: number, d: number): Vec => [side * (6.5 - d), y, z + side * a];
    return { at, put: (who: Actor, a: number, d: number, turn = 0, y = 0) => { const [x, , q] = at(a, y, d); return who.at(T(x), q, (-side * Math.PI) / 2 + turn, y); }, see: (from: Vec, to: Vec, fov: number, shake = 0, t = 0) => see(TOWN, at(...from), at(...to), fov, shake, t) };
  };
  const home = front(-1, 12), shop = front(1, 12), office = front(1, 0);
  const show = (note: THREE.Group, at: Vec, turn: Vec = [0, 0, 0], size = 1) => { note.visible = true; note.position.set(...at); note.rotation.set(...turn); note.scale.setScalar(size); };
  const ride = (x: number, z: number, turn: number, t: number) => {
    bike.visible = true; bike.position.set(T(x), 0.05, z); bike.rotation.set(0, turn, Math.sin(t * 5) * 0.03); wheels.forEach((wheel) => (wheel.rotation.x = t * 9));
    finch.at(T(x) - Math.sin(turn) * 0.35, z - Math.cos(turn) * 0.35, turn, 0.42); finch.legs.forEach((leg, i) => { const a = t * 9 + i * Math.PI; leg.rotation.x = -1.1 + Math.sin(a) * 0.4; finch.knees[i].rotation.x = 1.2 + Math.cos(a) * 0.4; });
    arms(finch, 1.15, 0, 0.25); return finch;
  };
  const gather = (t: number, excited = 0.4) => folk.forEach((who, i) => {
    const side = i % 2 ? 1 : -1, back = i >> 1;
    who.at(T(side * (2.9 + (back % 2) * 1)), EDGE + 1.6 + back * 1.35, side * -1.9, 0).mood(excited > 0.5 ? "happy" : "calm");
    who.arms.forEach((arm, k) => { arm.rotation.x = -(1.1 + excited) + Math.sin(t * 11 + i) * 0.25; who.elbows[k].rotation.set(-0.9, 0, (k ? -1 : 1) * (0.5 + Math.sin(t * 11 + i) * 0.2)); });
  });
  const ribbon = (cut: number) => { ribbons.forEach((half, i) => { const side = i ? 1 : -1; half.visible = true; half.position.set(T(side * 2.5), 1.45 - cut * 0.15, EDGE + 0.2); half.rotation.set(0, 0, side * cut * 1.3); }); bow.visible = cut === 0; bow.position.set(T(0), 1.45, EDGE + 0.28); bow.rotation.set(0, 0, 0); };
  const snap = (open: number) => blades.forEach((half, i) => (half.rotation.z = (i ? -1 : 1) * open));
  const tears = (who: Actor, t: number) => { who.updateMatrixWorld(true); fill(drops, (i) => { const age = (t * 0.9 + i / 8) % 1; who.head.localToWorld(spot.position.set((i % 2 ? 1 : -1) * 0.2, 0.4 - age * 0.9, 0.5 + age * 0.05)); spot.scale.set(1, 1.4, 1); }); };
  const write = (who: Actor, t: number, x: number, z: number) => { arms(who, 0.95, -0.12, 0.75); who.arms[1].rotation.x = -1 + Math.sin(t * 9) * 0.06; who.arms[1].rotation.z = -0.25 + Math.sin(t * 5) * 0.12; who.head.rotation.x = 0.28; held(who, 1, quill, [0.2, 0, -0.35 + Math.sin(t * 9) * 0.12], 0.55); void x; void z; };

  return [
    // In my town, everyone gets one letter from the future.
    (t, p) => {
      outside(16);
      fill(flock, (i) => {
        const fall = (t * (1.1 + (i % 5) * 0.18) + i * 0.37) % 9;
        spot.position.set(T(-9 + ((i * 0.618) % 1) * 18) + Math.sin(t * 2 + i) * 0.7, 15 - fall * 1.6, 2 + ((i * 0.377) % 1) * 40); spot.rotation.set(Math.sin(t * 3 + i) * 0.9, i, Math.cos(t * 2.3 + i) * 0.7); spot.scale.setScalar(1.5);
      });
      folk.slice(0, 5).forEach((who, i) => { who.at(T(-2.4 + i * 1.2), 24 + (i % 2) * 2.4, 0.2 * (i - 2)).mood("happy"); arms(who, 2.5 + Math.sin(t * 6 + i) * 0.2, 0.3, 0.2); });
      const down = ease(p, 0, 1); see(TOWN, [mix(4, 0.6, down), mix(26, 7.5, down), mix(54, 42, down)], [0, mix(13, 6.2, down), mix(-20, 4, down)], 58);
    },
    // It comes on your tenth birthday.
    (t, p) => {
      baking(); cake.visible = true; cake.position.set(K(0.2), 1.62, 0.3); cake.scale.setScalar(0.85);
      girl.at(K(-1.0), -1.5, 0.3, 0.4).mood(p > 0.4 ? "laugh" : "happy"); arms(girl, 1.9 + Math.sin(t * 8) * 0.15, 0.2, 0.6);
      finch.at(K(1.35), -1.4, -0.75).mood("happy"); const give = ease(p, 0.1, 0.4); finch.arms[0].rotation.set(-1.45 * give, 0, 0.1); finch.elbows[0].rotation.x = -0.25; held(finch, 0, mail, [0, 0.1, 0.1], 0.62);
      fill(twinkle, (i) => { const a = (t * 2 + i * 0.3) % 5; spot.position.set(K(-2.6 + ((i * 0.618) % 1) * 5.2), 6.5 - a, -1.6 + ((i * 0.377) % 1) * 2.6); spot.rotation.set(t * 4 + i, i, 0); });
      see(KITCHEN, [0.3, 3, 8.6 - p * 0.8], [0, 2.7, -0.5], 46);
    },
    // And the person who wrote it is you. When you're old.
    (t, p) => {
      baking(); older.at(K(0), -1.3, 0, 0.25).mood(p > 0.7 ? "laugh" : "happy"); write(older, t, 0, 0);
      show(notes.bread, [K(0.1), 1.64, 0], [-Math.PI / 2, 0, 0], 0.5); if (p > 0.68) older.head.rotation.x = 0; if (p > 0.72) older.arms[0].rotation.set(-2.6, 0, -0.3 + Math.sin(t * 12) * 0.25);
      see(KITCHEN, [-0.5 + p * 0.5, 3, 6.8 - p * 0.8], [0, 2.75, -1], 44);
    },
    // I'm Milo. I turn ten today.
    (t, p) => {
      outside(12); const jump = Math.abs(Math.sin(t * 7)) * (p > 0.4 ? 0.35 : 0.06);
      home.put(milo, 0, 2.6, 0, jump).mood(p > 0.4 ? "laugh" : "happy"); if (p > 0.4) arms(milo, 0, 2.6, 0); else arms(milo, 0.2, 0.7, 0.2);
      fill(twinkle, (i) => { const age = clamp((p - 0.42) * 2.4), a = i * 2.399, [x, y, z] = home.at(Math.cos(a) * age * (1.4 + (i % 4) * 0.5), 2.6 + Math.sin(a) * age * 2 - age * age * 1.2, 2.3); spot.position.set(T(x), y, z); spot.rotation.set(t * 5 + i, i, 0); spot.scale.setScalar(p > 0.42 ? 1.4 : 0); });
      home.see([0.5, 2.1, 9.4 - p * 1.6], [0, 2.1, 0], 46);
    },
    // That's Mr. Finch. He brings the letters.
    (t, p) => {
      outside(20); ride(0.6, 15 + p * 6.5, 0.05, t).mood("happy"); finch.arms[0].rotation.set(-2.4, 0, -0.5 + Math.sin(t * 9) * 0.25); finch.elbows[0].rotation.x = -0.3;
      folk.slice(0, 3).forEach((who, i) => { who.at(T(i === 1 ? 4.4 : -4.5), 14 + i * 2.6, i === 1 ? -0.8 : 0.9).mood("happy"); who.arms[1].rotation.z = 2.5 + Math.sin(t * 10 + i) * 0.3; });
      see(TOWN, [-1.5, 2.2, 31 - p * 1.2], [0.2, 2.3, 18], 42);
    },
    // His fingers are always blue, and he smells like peppermint.
    (t, p) => {
      outside(20); finch.at(T(0), 20, 0).mood(p > 0.55 ? "laugh" : "happy"); arms(finch, 1.75, 0.25, 1.1); finch.elbows.forEach((elbow, i) => (elbow.rotation.z = (i ? -1 : 1) * (0.1 + Math.sin(t * 6) * 0.12)));
      const pop = ease(p, 0.55, 0.7); under; bike.visible = true; bike.position.set(T(2), 0.05, 18); bike.rotation.set(0, -0.6, 0.1);
      finch.head.rotation.z = Math.sin(t * 3) * 0.06 * pop;
      see(TOWN, [0.3 - p * 0.5, 2.9, 25.4 - p * 0.7], [0, 2.35, 20], 42);
    },
    // Every letter is good news.
    (t, p) => {
      outside(20); [0, 1, 3, 5, 7].forEach((k, i) => { const who = folk[k]; who.at(T(-2.8 + i * 1.4), 19 + (i % 2) * 1.5, (2 - i) * 0.12, Math.abs(Math.sin(t * 7 + i)) * 0.25).mood("laugh"); arms(who, 2.7, 0.35, 0.1); });
      fill(flock, (i) => { const who = folk[[0, 1, 3, 5, 7][i % 5]]; if (i > 4) return spot.scale.setScalar(0); who.updateMatrixWorld(true); who.elbows[1].localToWorld(spot.position.set(0, -0.6, 0)); spot.rotation.set(0, 0, Math.sin(t * 8 + i) * 0.3); spot.scale.setScalar(1.3); });
      see(TOWN, [0, 2.6, 30.5 - p * 1.5], [0, 2.6, 20], 46);
    },
    // The baker's letter said, you will love bread.
    (t, p) => {
      outside(12); const hug = ease(p, 0.5, 0.7); shop.put(baker, 0.35, 2.2, 0).mood(hug > 0.5 ? "laugh" : "happy"); arms(baker, 1.25, -0.2, 0.9); baker.rotation.z = Math.sin(t * 4) * 0.07 * hug; baker.head.rotation.z = -0.3 * hug;
      const [x, , z] = shop.at(0.35, 0, 2.95); loaf.visible = true; loaf.position.set(T(x), 1.4, z); loaf.rotation.set(0, -Math.PI / 2, 1.05 + Math.sin(t * 4) * 0.07 * hug, "YXZ"); loaf.scale.setScalar(0.8);
      const [a, b, c] = shop.at(-0.95, 2.75, 3.3); if (p < 0.62) show(notes.bread, [T(a), b, c], [0, -Math.PI / 2 + 0.15, 0], 0.62 * ease(p, 0.05, 0.18));
      shop.see([0.5 - p * 0.4, 2.4, 9 - p * 0.7], [-0.15, 2.3, 0], 46);
    },
    // My mom's letter said, build a bridge.
    (t, p) => {
      outside(0); place.party.visible = false; const rise = ease(p, 0.42, 0.75); place.bridge.position.y = -16 * (1 - rise); // Up it comes.
      mom.at(T(-0.65), 1.2, mix(0.15, 0.5, rise)).mood(rise > 0.5 ? "laugh" : "happy"); mom.arms[1].rotation.set(-0.3, 0, 0.3 + rise * 2.1); mom.arms[0].rotation.z = -0.6; mom.elbows[0].rotation.z = 1.7;
      if (p < 0.5) show(notes.bridge, [T(0.95), 2.2, 1.6], [0, -0.12, 0.04], 0.62 * ease(p, 0.05, 0.18));
      see(TOWN, [0.6, 3, 9.8 - p * 0.5 + rise * 3], [0.1, 3 + rise * 3.2, -8], 50, rise > 0.1 && rise < 0.95 ? 0.07 : 0, t);
    },
    // It opens today. The whole town is going.
    (t, p) => {
      outside(4); ribbon(0);
      folk.forEach((who, i) => { who.at(T((i % 2 ? 1.5 : -1.5) + (i % 3) * 0.3), 10.5 - (i >> 1) * 2.5 - p * 4.5, Math.PI).mood("happy").run(t, 9, 0.55); });
      baker.at(T(0.1), 12 - p * 4.5, Math.PI).run(t, 9, 0.5);
      see(TOWN, [0.8 - p, 5.4, 20 - p * 2], [0, 5.6, -6], 54);
    },
    // But first, I waited for my letter.
    (t, p) => {
      outside(12); home.put(milo, 0, 3.2, 0, -0.32).mood("happy"); sit(milo); arms(milo, 0.6, 0.05, 1.1); milo.head.rotation.y = Math.sin(t * 2.2) * 0.55;
      milo.knees.forEach((knee, i) => (knee.rotation.x = 1.3 + Math.sin(t * 8 + i * 3) * 0.25));
      home.see([-0.6 + p * 0.5, 1.7, 8.8 - p], [0, 1.7, 0], 46);
    },
    // Mr. Finch rode right past me.
    (t, p) => {
      outside(12); const go = ease(p, 0.12, 0.85); home.put(milo, 1.3, 2.3, 0).mood(go > 0.55 ? "sad" : "happy"); milo.rotation.y += mix(0.9, -1.1, go);
      milo.arms[1].rotation.z = go < 0.5 ? 2.5 + Math.sin(t * 11) * 0.3 : mix(2.5, 0.1, clamp((go - 0.5) * 4));
      const [x, , z] = home.at(mix(-5, 6, go), 0, 4.6); ride(x, z, Math.PI, t).mood("sad"); finch.head.rotation.y = -0.1;
      home.see([0, 2.4, 11.5], [0.1, 2.2, 0], 48);
    },
    // Nothing for you, kid, he said. But he was crying.
    (t, p) => {
      outside(4, "gold"); const close = ease(p, 0.35, 0.8); ride(0, 6, 0.12, 0).mood("sad"); finch.legs.forEach((leg) => (leg.rotation.x = -0.25)); finch.knees.forEach((knee) => (knee.rotation.x = 0.3)); finch.head.rotation.x = 0.12; if (p > 0.45) tears(finch, t);
      milo.at(T(-0.9), 2.4, 0.25).mood("sad");
      see(TOWN, [mix(-1.4, 0.2, close), mix(2.6, 2.9, close), mix(13.5, 10.9, close)], [mix(-0.3, 0, close), mix(2.3, 2.75, close), 5], 42);
    },
    // Everybody gets a letter. Everybody.
    (t, p) => {
      outside(12, "gold"); home.put(milo, 0, 2.8, 0).mood(p > 0.55 ? "angry" : "sad"); milo.head.rotation.x = p > 0.55 ? 0 : 0.2; arms(milo, 0.15, 0.15 + (p > 0.55 ? 0.3 : 0), p > 0.55 ? 0.9 : 0.1);
      home.see([0.2, 2, 7.2 - p * 2], [0, 1.85, 0], 42);
    },
    // So I followed him.
    (t, p) => {
      outside(4, "gold"); ride(1.2, 9 - p * 6, Math.PI - 0.25, t); const sneak = ease(p, 0.5, 0.95);
      // From tub to tub.
      milo.at(T(-3.1 + sneak * 1.5), 14 - sneak * 3, Math.PI - 0.2).mood("calm"); crouch(milo, 0.55); milo.legs.forEach((leg, i) => (leg.rotation.x += Math.sin(t * 9 + i * 3) * 0.35 * (sneak > 0 && sneak < 1 ? 1 : 0))); arms(milo, 1.1, -0.1, 1);
      see(TOWN, [-1.6, 2.6, 21 - p * 1.5], [0.4, 2.3, 4], 46);
    },
    // He locked the door. I used the cat door.
    (t, p) => {
      outside(0, "gold"); const crawl = ease(p, 0.5, 0.95), [fx] = office.at(0, 0, 0); void fx;
      if (p < 0.36) office.put(finch, 0.2, 1.2, 2.9 - ease(p, 0, 0.14) * 0).mood("sad"), (finch.arms[1].rotation.x = -1.2);
      else {
        // On all fours, feet waving as Milo squeezes in.
        office.put(milo, 0, 1.9 - crawl * 2.1, Math.PI, 0.42); milo.rotation.order = "YXZ"; milo.rotation.x = 1.45; milo.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 15 + i * 3) * 0.55)); arms(milo, 2.9, 0, 0); milo.rotation.z = Math.sin(t * 12) * 0.06;
        place.flap.rotation.x = -1.3 + Math.sin(t * 10) * 0.1;
      }
      office.see([0.9, 2, 8.2 - p * 1.4], [0, 1.9 - ease(p, 0.36, 0.6) * 0.5, 0], 46);
    },
    // Downstairs, I found a desk. Blue ink. And a bowl of peppermints.
    (t, p) => {
      inside(); milo.at(R(mix(-3.2, -0.2, ease(p, 0, 0.3))), mix(-1.8, -1.75, p), mix(1.2, 0.2, ease(p, 0.25, 0.4)), 0.35).mood("calm"); if (p < 0.3) milo.run(t, 9, 0.5); else { milo.arms[1].rotation.x = -1.1; milo.head.rotation.x = 0.2; milo.head.rotation.y = p > 0.7 ? 0.5 : -0.4; }
      const to = ease(p, 0.38, 0.5), mint = ease(p, 0.66, 0.78); see(ROOM, [mix(mix(0.6, -0.4, to), 1.2, mint), mix(3.4, 3, to), mix(mix(10.4, 5.8, to), 4.6, mint)], [mix(mix(0, -0.5, to), 1.2, mint), mix(3, 2.1, Math.max(to, mint)), -0.4], 44);
    },
    // Wait. Mom's letter smells like peppermint.
    (t, p) => {
      inside(); milo.at(R(0), 1.8, 0).mood(p > 0.55 ? "scared" : "calm"); arms(milo, 1.65, -0.22, 1.15); const sniff = p < 0.5 ? Math.sin(t * 16) * 0.03 : 0; milo.head.rotation.x = p < 0.5 ? 0.16 + sniff : -0.05;
      show(notes.bridge, [R(0), 1.28 - ease(p, 0.5, 0.65) * 0.2, 2.75], [-0.35, Math.PI * 0, 0], 0.5);
      see(ROOM, [0.3, 2.3, 7 - p * 1.3], [0, 1.95, 1.5], 38);
    },
    // Mr. Finch wrote it. He wrote all of them.
    (t, p) => {
      inside(); finch.at(R(0), -1.75, 0).mood("sad"); write(finch, t, 0, 0); show(notes.bridge, [R(0.1), 1.62, 0.05], [-Math.PI / 2, 0, 0], 0.42);
      const burst = ease(p, 0.5, 1); fill(flock, (i) => { const a = i * 2.399, far = burst * (1.6 + (i % 6) * 0.7); spot.position.set(R(Math.cos(a) * far), 1.9 + burst * (1 + (i % 7) * 0.62), -0.6 + Math.sin(a) * far * 0.7); spot.rotation.set(t * 2 + i, i, t + i); spot.scale.setScalar(burst > 0.02 ? 1 : 0); });
      see(ROOM, [0.5 - p, 3.3 + burst * 0.4, 6.6 + burst * 3], [0, 2.8 + burst * 0.5, -1], 44);
    },
    // You lied to everybody, I yelled.
    (t, p) => {
      inside(); finch.at(R(0.75), -1.75, -0.5).mood("sad"); finch.head.rotation.x = 0.2; arms(finch, 0.35, 0.1, 0.6);
      milo.at(R(-0.95), 1.9, 2.1).mood("angry"); milo.rotation.y = 1.15; milo.arms[1].rotation.set(-1.6 + Math.sin(t * 13) * 0.14, 0, 0); arms(milo, 0.2, 0.3, 1); milo.arms[1].rotation.x = -1.6 + Math.sin(t * 13) * 0.14; milo.elbows[1].rotation.x = -0.1; milo.position.y = Math.abs(Math.sin(t * 9)) * 0.12;
      see(ROOM, [0.2, 2.8, 9.4 - p * 0.6], [0, 2.4, -0.5], 44, 0.02, t);
    },
    // He didn't yell back. He just opened a door.
    (t, p) => {
      inside(); const open = ease(p, 0.52, 0.95); under.door.rotation.y = -open * 1.75; under.beyond.visible = true; (under.beyond.material as THREE.MeshBasicMaterial).color.set("#ffb56a").multiplyScalar(0.25 + open * 0.9);
      const go = ease(p, 0.05, 0.4); finch.at(R(mix(1.4, 1.1, go)), mix(-1.9, -2.9, go), mix(0.3, 2.3, go)).mood("sad"); if (go < 1) finch.run(t, 7, 0.35); finch.arms[1].rotation.x = -1.3 * go; finch.elbows[1].rotation.x = -0.2;
      milo.at(R(3.1), 1.1, Math.PI + 0.15).mood("calm"); milo.position.z += open * -0.5;
      see(ROOM, [1.3, 3, 9 - p * 1.4], [2, 2.7, -3], 44);
    },
    // Behind it were the real letters. Thousands of them.
    (t, p) => {
      w.reset("room", VAULT); archive.visible = true; colors("#3a3550", "#d99a62", 2.6, "#ffd29a"); w["sun"].position.set(V(2), 30, 22);
      const walk = p * 3; finch.at(V(0.75), 2 - walk, Math.PI).run(t, 7, 0.35); milo.at(V(-0.75), 2.6 - walk, Math.PI).run(t, 7, 0.3); milo.head.rotation.x = -0.45;
      fill(flock, (i) => { spot.position.set(V(-4 + ((i * 0.618) % 1) * 8), 16 - ((t * 0.8 + i * 0.31) % 14), 2 - ((i * 0.377) % 1) * 34); spot.rotation.set(Math.sin(t * 2 + i), i, Math.cos(t * 2 + i)); });
      const up = ease(p, 0.1, 1); see(VAULT, [0, mix(2.2, 5, up), mix(7.5, 12, up)], [0, mix(3, 8, up), -12], 58);
    },
    // The baker's real letter said, my shop burned down.
    (t, p) => {
      outside(12, "night"); colors("#2a1430", "#c8502e", 1.5, "#ff9a5a"); place.party.visible = false; shop.put(baker, 0.7, 3, 0.2).mood("scared"); arms(baker, 2.6, 0.25, 1.2); baker.rotation.z = Math.sin(t * 9) * 0.06;
      flames.forEach((mesh, k) => fill(mesh, (i) => { const flick = 0.75 + Math.abs(Math.sin(t * 9 + i * 1.7 + k)) * 0.6, up = i < 14, [x, y, z] = shop.at(up ? -2.4 + i * 0.37 : ((i % 2) * 2 - 1) * 1.6 + ((i >> 1) % 3) * 0.3 - 0.3, up ? 4.5 + (i % 3) * 0.5 : i > 19 ? 3.3 : 1.5, up ? 0.1 - (i % 4) * 0.6 : 0.3); spot.position.set(T(x) - k * 0.15, y + flick * 0.4, z); spot.scale.set(1 - k * 0.35, flick * (1 - k * 0.3) * (up ? 1.5 : 0.8), 1 - k * 0.35); }));
      const [a, b, c] = shop.at(-0.95, 2.7, 4); show(notes.burned, [T(a), b, c], [0, -Math.PI / 2 + 0.12, 0.05], 0.62 * ease(p, 0.04, 0.16));
      shop.see([0.3, 2.5, 11 - p * 0.8], [0, 2.9, 0], 48, 0.03, t);
    },
    // So Mr. Finch fixed the oven the night before.
    (t, p) => {
      baking(true); oven.visible = true; oven.position.set(K(-0.6), 0, -1.6); oven.scale.setScalar(1); coals.visible = Math.sin(t * 30) > -0.3;
      finch.at(K(1.5), 0.9, -2.3).mood(p > 0.75 ? "happy" : "calm"); crouch(finch, 0.4); const turn = Math.sin(t * 9); arms(finch, 1.25, -0.1, 0.5); finch.arms[1].rotation.x = -1.3 + turn * 0.22; held(finch, 1, spanner, [0, 0, 1.1 + turn * 0.35], 0.55); if (p > 0.75) finch.rotation.y = -0.5;
      if (turn > 0) fill(sparks, (i) => { const age = (t * 3 + i / 30) % 1, a = i * 2.399; spot.position.set(K(0.35 + Math.cos(a) * age * 1.3), 2.1 + Math.sin(a) * age * 1.1 - age * age, -0.1 + age * 0.6); });
      cake.visible = false; see(KITCHEN, [0.4, 3.2, 9.4 - p * 0.8], [0.2, 2.5, -1], 46);
    },
    // Another one said, I fell in the well. So he built a lid.
    (t, p) => {
      outside(2); place.party.visible = false; const slam = ease(p, 0.52, 0.62), stroll = ease(p, 0.05, 1);
      const over = clamp(1 - Math.abs(stroll - 0.9) * 3.6); girl.at(T(mix(-12.6, -7.4, stroll)), 2, Math.PI / 2 - 0.35, mix(0, 1.06, ease(over, 0.05, 0.4)) + Math.abs(Math.sin(t * 8)) * 0.07).mood("laugh").run(t, 8, 0.6); arms(girl, 1.5, 0.1, 1.2); // Nose in a letter.
      held(girl, 1, mail, [0, 0, 0], 0.4);
      lid.visible = true; lid.position.set(T(mix(-7, -8, slam)), mix(4.2, 1.1, slam), mix(3, 2, slam)); lid.rotation.set(mix(0.9, 0, slam), 0, 0);
      finch.at(T(-6.3), 4.1, -2.3).mood("calm"); arms(finch, mix(2.7, 1.1, slam), 0, 0.2); if (p > 0.72) finch.at(T(-6.6), 4.4, -0.3).mood("laugh"), finch.arms[1].rotation.set(0, 0, 2.5);
      if (slam > 0.9) w.puff((p - 0.6) * 3.5, T(-8), 3, 0.6);
      see(TOWN, [-8.4, 3.3, 13.6 - p * 0.6], [-8, 2.2, 2], 48, slam > 0.8 && p < 0.7 ? 0.1 : 0, t);
    },
    // For forty years, he read every bad thing. Then he stopped it.
    (t, p) => {
      outside(20); const fall = clamp((p - 0.3) / 0.38) ** 2, pull = ease(p, 0.5, 0.64), land = p > 0.68;
      const victim = folk[6]; victim.at(T(mix(0, -2, pull)), 19.6, 0.2).mood(land ? "scared" : "happy"); if (pull > 0 && pull < 1) victim.rotation.z = 0.5; if (!land) { arms(victim, 1.3, 0, 1); held(victim, 1, mail2, [0, 0, 0], 0.5); }
      finch.at(T(mix(-5.5, -3.2, ease(p, 0.34, 0.5)) - pull * 0.2), 19.8, 1.35).mood(land ? "happy" : "angry"); if (p < 0.5) finch.run(t, 20, 1); else { arms(finch, 1.5, 0, 0.1); if (land) finch.rotation.y = 0.5; }
      piano.visible = true; const bounce = land ? Math.abs(Math.sin((p - 0.68) * 22)) * Math.max(0, 0.9 - p) * 1.2 : 0; piano.position.set(T(0.5), land ? -0.35 + bounce : 13 * (1 - fall), 19.3); piano.rotation.set(0, 0.1, land ? 0.16 : Math.sin(t * 3) * 0.2);
      if (land) { w.puff((p - 0.68) * 3.4, T(0.5), 19.8, 1); fill(chips, (i) => { const age = (p - 0.68) * 3.6, a = i * 2.399; spot.position.set(T(0.5) + Math.cos(a) * age * (1.5 + (i % 4) * 0.5), Math.max(0.1, 1 + age * 4 - age * age * 6 + (i % 3) * 0.2), 19.8 + Math.sin(a) * age * 1.6); spot.rotation.set(age * 6 + i, i, age * 4); spot.scale.setScalar(0.5); }); }
      see(TOWN, [-0.9, 2.8, 29.8 - p * 0.8], [-0.9, 2.9, 19], 48, land && p < 0.8 ? 0.16 : 0, t);
    },
    // And he wrote everyone something nice instead.
    (t, p) => {
      inside(); finch.at(R(0), -1.75, 0).mood("happy"); write(finch, t, 0, 0); show(notes.bread, [R(0.1), 1.62, 0.05], [-Math.PI / 2, 0, 0], 0.42);
      fill(flock, (i) => { const k = (t * 0.4 + i / 140) % 1, a = k * 7 + (i % 3) * 2; spot.position.set(R(Math.cos(a) * (0.9 + k * 2.3)), 1.9 + k * 6, -0.9 + Math.sin(a) * (0.9 + k * 1.2)); spot.rotation.set(0.3, -a, Math.sin(t * 5 + i) * 0.4); spot.scale.setScalar(i < 46 ? 0.9 : 0); });
      see(ROOM, [-0.5 + p * 0.9, 3.2, 8.2 - p * 1.1], [0, 3, -1], 44);
    },
    // But your letter is my fault, he said. I told her to build it.
    (t, p) => {
      inside(); under.door.rotation.y = -1.75; under.beyond.visible = true; (under.beyond.material as THREE.MeshBasicMaterial).color.set("#ffb56a");
      finch.at(R(0.8), 0.9, -0.75).mood("sad"); crouch(finch, 0.5); const give = ease(p, 0.05, 0.3); finch.arms[0].rotation.set(-1.35 * give, 0, 0.15); finch.elbows[0].rotation.x = -0.2; held(finch, 0, mail, [0.1, 0.25, 0.08], 0.62); if (p > 0.5) tears(finch, t);
      milo.at(R(-0.95), 1.5, 1.05).mood("sad");
      see(ROOM, [0.1 + p * 0.4, 2.3, 8 - p * 1.5], [0.05, 2, 0.5], 42);
    },
    // My hands were shaking. I opened it.
    (t, p) => {
      inside(); milo.at(R(0), 1.5, 0).mood("scared"); const shake = Math.sin(t * 40) * 0.02; arms(milo, 1.5, -0.2, 0.85); milo.head.rotation.x = 0.22;
      const open = ease(p, 0.62, 0.78); if (open < 0.3) { mail.visible = true; mail.position.set(R(shake), 1.45 + shake, 2.55); mail.rotation.set(-0.3, 0, shake * 2); mail.scale.setScalar(0.9); } else show(notes.ribbon, [R(shake), 1.3, 2.6], [-0.3, Math.PI, 0], 0.5);
      see(ROOM, [0.25, 2.5, 7.2 - p * 1.4], [0, 1.85, 1.5], 38);
    },
    // It said, don't let Mom cut the ribbon.
    (t, p) => {
      inside(); milo.at(R(0), -1.6, Math.PI).mood("scared"); const shake = Math.sin(t * 36) * 0.012; show(notes.ribbon, [R(shake), 3.3, 1.5], [0, 0, shake], 0.98); milo.visible = false;
      under.door.rotation.y = -1.75; see(ROOM, [0.15 - p * 0.15, 3, 6 - p * 1.3], [0, 2.9, 1.5], 40);
    },
    // I ran.
    (t, p) => {
      outside(6, "gold"); milo.at(T(0.3), 22 - p * 15, 0).mood("scared"); milo.rotation.y = Math.PI; milo.run(t, 22, 1); milo.head.rotation.y = 0;
      // Front first, then over the shoulder.
      if (p < 0.5) { milo.at(T(0.3), 25 - p * 14, Math.PI).mood("scared").run(t, 22, 1); see(TOWN, [-0.9, 1.9, 11.2 - p * 14], [0.2, 1.9, 25 - p * 14], 46, 0.05, t); }
      else { ribbon(0); gather(t, 0.8); mom.at(T(0), EDGE + 1.1, 0).mood("happy"); see(TOWN, [-0.2, 3.3, 30 - p * 15], [0.1, 3, -6], 46, 0.06, t); }
    },
    // Mom was already holding the scissors.
    (t, p) => {
      outside(-4, "gold"); ribbon(0); gather(t, 0.9); mom.at(T(-0.55), EDGE + 1, 0.25).mood("laugh"); arms(mom, 1.3, -0.1, 0.5); snap(0.4 - p * 0.1); held(mom, 1, shears, [0.25, 0, -0.85], 0.55); mom.arms[0].rotation.set(0, 0, -2.5); mom.elbows[0].rotation.x = 0;
      see(TOWN, [0.4, 2.5, 3.4 - p * 2.4], [0, 2.5, EDGE], 46);
    },
    // Snip.
    (t, p) => {
      outside(-4, "gold"); const cut = ease(p, 0.08, 0.2), split = ease(p, 0.3, 0.62); ribbon(Math.max(0.001, cut)); gather(t, 0); folk.forEach((who) => who.mood(p > 0.32 ? "scared" : "happy"));
      mom.at(T(-0.55), EDGE + 1, mix(0.25, 2.5, ease(p, 0.34, 0.46))).mood(p > 0.3 ? "scared" : "laugh"); arms(mom, 1.3, -0.1, 0.5); snap(0.3 * (1 - cut)); held(mom, 1, shears, [0.25, 0, -0.85], 0.55);
      if (p > 0.28) { cracks.visible = true; cracks.position.set(T(0), 0, EDGE - 0.4); cracks.children.forEach((bit) => (bit.visible = bit.userData.at < split)); }
      place.towers[0].rotation.z = split * 0.1; place.towers[0].rotation.x = -split * 0.05; place.bridge.rotation.z = Math.sin(t * 17) * 0.012 * split;
      if (p > 0.36) fill(chips, (i) => { const age = (t * 0.7 + i / 50) % 1; spot.position.set(T((i % 2 ? 1 : -1) * (1.6 + (i % 5) * 0.3)), 9 - age * 12, EDGE - 3 - (i % 7) * 0.8); spot.rotation.set(t * 6 + i, i, t * 4); spot.scale.setScalar(0.7); });
      if (p > 0.62) { milo.at(T(0.75), -0.2, Math.PI).mood("scared"); milo.arms[1].rotation.set(-2.2, 0, 0); milo.arms[0].rotation.set(-1.4, 0, 0); }
      const back = ease(p, 0.26, 0.6); see(TOWN, [mix(0.4, 1.6, back), mix(2.5, 4.4, back), mix(1, 6, back)], [0, mix(2.5, 3.4, back), EDGE - 1], 50, p > 0.3 ? 0.07 + split * 0.06 : 0, t);
      if (p > 0.74) { part.visible = true; part.quaternion.copy(w.camera.quaternion); part.position.copy(w.camera.position).add(new THREE.Vector3(0, 0.02, -2).applyQuaternion(w.camera.quaternion)); part.scale.setScalar(0.95 * (0.8 + 0.2 * ease(p, 0.74, 0.79))); }
    },
  ];
}
