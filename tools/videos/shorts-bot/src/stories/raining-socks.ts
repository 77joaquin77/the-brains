// "It rains lost things in my city": one function per scene in the script, in the same order.
import * as THREE from "three";
import { World, add, ball, block, glow, paint, person, picture, speckles, type Actor, type Shot, type Vec } from "../world";

const clamp = (p: number) => Math.min(1, Math.max(0, p));
const mix = (a: number, b: number, p: number) => a + (b - a) * clamp(p);
const ease = (p: number) => 1 - (1 - clamp(p)) ** 3;
const X = 600; // Both sets stand here, one shown at a time.

function sock(color: string, stripe: string) {
  const group = new THREE.Group();
  add(group, block(0.5, 0.95, 0.42, 0.14), paint(color), [0, 0.35, 0]);
  add(group, block(0.5, 0.42, 0.95, 0.16), paint(color), [0, -0.2, 0.27]);
  for (const y of [0.18, 0.46]) add(group, block(0.53, 0.13, 0.45, 0.05), paint(stripe), [0, y, 0]);
  add(group, block(0.55, 0.2, 0.47, 0.07), paint(stripe), [0, 0.78, 0]);
  add(group, block(0.52, 0.38, 0.3, 0.14), paint(stripe), [0, -0.2, 0.62]);
  return group;
}

function keys() {
  const group = new THREE.Group(), gold = paint("#f2b91d", { metalness: 0.5, roughness: 0.3 });
  add(group, new THREE.TorusGeometry(0.3, 0.05, 8, 24), paint("#c9d2da", { metalness: 0.6, roughness: 0.3 }), [0, 0.5, 0]);
  for (const [x, turn] of [[-0.2, -0.35], [0.2, 0.35]]) {
    const key = new THREE.Group();
    add(key, new THREE.TorusGeometry(0.18, 0.07, 8, 20), gold, [0, 0, 0]);
    add(key, block(0.12, 0.75, 0.09, 0.03), gold, [0, -0.5, 0]);
    for (const y of [-0.6, -0.8]) add(key, block(0.22, 0.09, 0.09, 0.02), gold, [0.12, y, 0]);
    key.position.x = x;
    key.rotation.z = turn;
    group.add(key);
  }
  return group;
}

function glove(color: string) {
  const group = new THREE.Group(), wool = paint(color);
  add(group, block(0.75, 0.7, 0.28, 0.12), wool, [0, 0, 0]);
  for (let i = 0; i < 4; i++) add(group, block(0.17, 0.5, 0.24, 0.08), wool, [-0.28 + i * 0.187, 0.52, 0]);
  add(group, block(0.18, 0.45, 0.24, 0.08), wool, [0.46, 0.08, 0], [0, 0, -0.7]);
  add(group, block(0.8, 0.24, 0.34, 0.08), paint("#fff4e0"), [0, -0.42, 0]);
  return group;
}

function pencil(color: string) {
  const group = new THREE.Group();
  add(group, new THREE.CylinderGeometry(0.13, 0.13, 1.5, 6), paint(color), [0, 0, 0]);
  add(group, new THREE.ConeGeometry(0.13, 0.32, 6), paint("#f3cfa8"), [0, 0.9, 0]);
  add(group, new THREE.CylinderGeometry(0.135, 0.135, 0.2, 8), paint("#e573a5"), [0, -0.82, 0]);
  return group;
}

function tower(color: string, trim: string, wide: number, tall: number) {
  const group = new THREE.Group();
  add(group, block(wide, tall, 5, 0.08), paint(color), [0, tall / 2, 0]);
  add(group, block(wide + 0.5, 0.5, 5.5, 0.1), paint(trim), [0, tall, 0]);
  add(group, block(1.3, 2.3, 0.2, 0.05), paint("#5a3524"), [0, 1.15, 2.5]);
  add(group, block(wide * 0.8, 0.16, 1.1, 0.05), paint(trim), [0, 2.75, 2.9], [0.25, 0, 0]);
  const pane = paint("#ffe9a8", { emissive: "#c98a2a", emissiveIntensity: 0.35 });
  for (let y = 4.2; y < tall - 0.8; y += 2.1) for (const x of [-wide / 4, wide / 4]) {
    add(group, block(1.25, 1.35, 0.14, 0.04), paint(trim), [x, y, 2.5]);
    add(group, block(0.98, 1.08, 0.18, 0.02), pane, [x, y, 2.52]);
  }
  return group;
}

/** A sneaker nine steps long, toe towards +x. */
function sneaker() {
  const group = new THREE.Group(), red = paint("#ff5a4e", { userData: { finish: "cloth" } }), white = paint("#fffaf0", { userData: { finish: "grain" } });
  add(group, block(9, 0.9, 3.8, 0.4), white, [0, 0.45, 0]);
  add(group, block(8.6, 0.24, 3.9, 0.1), paint("#2f6fd0"), [0, 0.55, 0]);
  add(group, block(4.6, 3.6, 3.4, 0.7), red, [-1.8, 2.3, 0]);
  add(group, block(5, 2.1, 3.5, 0.9), red, [1.4, 1.7, 0]);
  add(group, block(2.2, 1.7, 3.6, 0.8), white, [3.2, 1.45, 0]);
  add(group, block(3.4, 0.5, 2.5, 0.2), paint("#4a2330"), [-1.9, 4.05, 0]);
  for (let i = 0; i < 3; i++) add(group, block(0.32, 0.25, 2.6, 0.1), white, [0.7 + i * 0.65, 3.35 - i * 0.28, 0], [0, 0, -0.35]);
  for (const side of [-1, 1]) add(group, new THREE.CylinderGeometry(0.75, 0.75, 0.12, 5), paint("#ffd23f"), [-1.9, 2.3, side * 1.72], [Math.PI / 2, 0.2, 0]);
  return group;
}

/** A child's hand reaching down out of a yellow sleeve; fingers point down and curl away from us. */
function bigHand() {
  const hand = new THREE.Group(), skin = paint("#f3c49a", { roughness: 0.5, userData: { finish: "grain" } }), nail = paint("#ffdfd2", { roughness: 0.3 });
  add(hand, block(6.4, 5.6, 2.3, 0.9), skin, [0, 0, 0]);
  add(hand, block(5.2, 4, 2.9, 0.6), skin, [0, 4, 0]);
  add(hand, block(6.8, 1.4, 4.2, 0.5), paint("#fff4e0"), [0, 5.4, 0]);
  add(hand, block(6.4, 40, 3.8, 0.8), paint("#ffd23f", { userData: { finish: "cloth" } }), [0, 26, 0]);
  const joints: THREE.Group[][] = [];
  for (let i = 0; i < 4; i++) {
    const low = new THREE.Group(), tip = new THREE.Group(), long = [2.3, 2.7, 2.5, 1.9][i];
    low.position.set(-2.4 + i * 1.6, -2.5, 0);
    add(low, block(1.45, long + 0.6, 1.7, 0.6), skin, [0, -long / 2, 0]);
    tip.position.y = -long;
    add(tip, block(1.35, long + 0.4, 1.55, 0.6), skin, [0, -long / 2, 0]);
    add(tip, block(0.85, 0.95, 0.2, 0.1), nail, [0, -long * 0.72, 0.75]);
    low.add(tip);
    hand.add(low);
    joints.push([low, tip]);
  }
  const thumb = new THREE.Group();
  thumb.position.set(-3, 0.6, 0);
  add(thumb, block(1.6, 4.4, 1.8, 0.7), skin, [0, -1.8, 0]);
  add(thumb, block(0.95, 1, 0.2, 0.1), nail, [0, -3.1, 0.88]);
  hand.add(thumb);
  /** curl: 0 open, 1 fist. point keeps the first finger straight. */
  const pose = (curl: number, point = false) => {
    joints.forEach(([low, tip], i) => {
      const bend = point ? (i === 0 ? 0 : 1) : curl;
      low.rotation.set(bend * 1.35, 0, (i - 1.5) * 0.09 * (1 - bend));
      tip.rotation.set(bend * 1.5, 0, 0);
    });
    thumb.rotation.set(curl * 0.5, 0, mix(-0.75, 0.15, curl));
  };
  return { hand, pose };
}

export default function rainingSocks(w: World): Shot[] {
  const stage = new THREE.Group();
  stage.position.x = X;
  w.scene.add(stage);
  const put = <T extends THREE.Object3D>(thing: T) => (w.cast(thing), stage.add(thing), thing);
  const look = (from: Vec, to: Vec, fov = 50, shake = 0, t = 0) => w.look([from[0] + X, from[1], from[2]], [to[0] + X, to[1], to[2]], fov, shake, t);

  const boy = put(person({ skin: "#f3cfa8", shirt: "#2f7fe0", pants: "#35406b", hair: "#ff8a2a", style: "messy", outfit: "stripes", trim: "#ffffff", size: 1 }));
  const gus = put(person({ skin: "#e0a878", shirt: "#3fa75c", pants: "#6b4a34", hair: "#5a3420", style: "beanie", outfit: "plaid", trim: "#ffd23f", size: 1.2 }));
  for (const side of [-1, 1]) add(gus.head, block(0.32, 0.15, 0.16, 0.06), paint("#5a3420"), [side * 0.15, 0.25, 0.46], [0, 0, side * -0.25]);
  const baker = put(person({ skin: "#8d5a3b", shirt: "#ff9ec2", pants: "#ffffff", hair: "#ffffff", style: "beanie", outfit: "overalls", trim: "#f4f1ea", size: 1.05 }));
  const girl = put(person({ skin: "#f3c49a", shirt: "#ffd23f", pants: "#ffd23f", hair: "#6b3a1e", outfit: "stripes", trim: "#fff4e0" }));
  for (const side of [-1, 1]) {
    add(girl.head, ball(0.27), paint("#6b3a1e", { roughness: 0.42 }), [side * 0.42, 1.05, -0.08]);
    add(girl.head, new THREE.TorusGeometry(0.17, 0.06, 8, 18), paint("#ff5a8a"), [side * 0.34, 0.92, -0.05], [Math.PI / 2, side * -0.6, 0]);
  }

  // The city: toy buildings on giant floorboards, under a sky that is really cloth.
  const city = put(new THREE.Group()), town = new THREE.Group(), ground = new THREE.Group(), cloth = new THREE.Group();
  city.add(town, ground, cloth);
  const planks = picture(512, (c) => {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ["#c98f58", "#bd8450", "#d29a63", "#c48a53"][i];
      c.fillRect(i * 128, 0, 128, 512);
      c.fillStyle = "rgba(90,50,20,.18)";
      for (let k = 0; k < 7; k++) c.fillRect(i * 128 + 12 + k * 16, (k * 97) % 300, 3, 200);
      c.fillStyle = "#7d4f2a";
      c.fillRect(i * 128, 0, 5, 512);
      c.fillRect(i * 128, (i * 211) % 512, 128, 5);
    }
  }, [7, 7]);
  add(ground, new THREE.PlaneGeometry(220, 220), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.9 }), [0, 0, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(town, new THREE.BoxGeometry(8.5, 0.12, 60), new THREE.MeshStandardMaterial({ map: speckles("#6d7390", ["#7b82a3", "#666c8a", "#858cad"], [3, 20], true), roughness: 1 }), [0, 0.02, -4]);
  for (const x of [-4.9, 4.9]) add(town, new THREE.BoxGeometry(1.3, 0.3, 60), paint("#e6dccb"), [x, 0.08, -4]);
  const homes: THREE.Group[] = [];
  const colors = ["#ff7a6b", "#3fb8af", "#ffc145", "#8f7ae0", "#5aa9f0", "#ff9ec2", "#7cc95a", "#ffa552"];
  for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
    const home = tower(colors[(i * 2 + (side > 0 ? 1 : 0)) % 8], i % 2 ? "#fff4e0" : "#ffe08a", 5.2, 7 + ((i * 3 + (side > 0 ? 2 : 0)) % 4) * 1.7);
    home.position.set(side * 8.6, 0, -18 + i * 6.4);
    home.rotation.y = (-side * Math.PI) / 2;
    town.add(home);
    homes.push(home);
  }
  const bakery = new THREE.Group();
  add(bakery, block(8, 4.8, 5, 0.1), paint("#ffb3c7"), [0, 2.4, 0]);
  add(bakery, block(8.4, 0.4, 5.4, 0.1), paint("#fffaf0"), [0, 4.8, 0]);
  add(bakery, block(1.5, 2.4, 0.2, 0.05), paint("#7a4a2b"), [2.6, 1.2, 2.5]);
  add(bakery, block(3.8, 1.8, 0.2, 0.05), paint("#ffe9a8", { emissive: "#c98a2a", emissiveIntensity: 0.4 }), [-1.3, 1.6, 2.5]);
  for (let i = 0; i < 3; i++) add(bakery, ball(0.36), paint("#d9903f"), [-2.4 + i * 1.1, 1.05, 2.7]).scale.set(1.3, 0.8, 0.8);
  for (let i = 0; i < 8; i++) add(bakery, block(0.95, 0.14, 1.5, 0.05), paint(i % 2 ? "#ff5a4e" : "#fffaf0"), [-3.33 + i * 0.95, 2.95, 3.1], [0.4, 0, 0]);
  const sign = picture(512, (c) => {
    c.fillStyle = "#7a3b2e"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#fff4e0"; c.font = "900 104px Inter, Arial"; c.textAlign = "center"; c.fillText("BAKERY", 256, 294);
  });
  sign.repeat.set(1, 0.26); sign.offset.set(0, 0.36);
  add(bakery, new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshStandardMaterial({ map: sign }), [0, 4, 2.56]);
  bakery.position.set(0, 0, -24);
  town.add(bakery);
  add(town, new THREE.CylinderGeometry(0.12, 0.18, 5, 8), paint("#2b2f48"), [-4.3, 2.5, 3]);
  add(town, block(1.5, 0.14, 0.14, 0.04), paint("#2b2f48"), [-3.7, 5, 3]);
  add(town, ball(0.38), glow("#ffe9a0"), [-3.1, 4.75, 3]);
  const weave = picture(256, (c) => {
    c.fillStyle = "#9aa3b4"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(255,255,255,.10)"; for (let i = 0; i < 256; i += 16) { c.fillRect(i, 0, 7, 256); c.fillRect(0, i, 256, 7); }
    c.fillStyle = "#7d8698"; c.fillRect(0, 0, 256, 6);
  }, [9, 9]);
  const lid = add(cloth, new THREE.PlaneGeometry(260, 260), new THREE.MeshBasicMaterial({ map: weave, fog: false }), [0, 36, 0], [Math.PI / 2, 0, 0]);
  const hem = add(cloth, new THREE.BoxGeometry(1.6, 3, 260), new THREE.MeshBasicMaterial({ color: "#5c6478", fog: false }), [0, 35.5, 0]);
  const lamplight = add(cloth, new THREE.PlaneGeometry(500, 500), new THREE.MeshBasicMaterial({ color: "#fff0bd", fog: false }), [0, 90, 0], [Math.PI / 2, 0, 0]);
  for (const part of [lid, hem, lamplight]) part.castShadow = false;

  const shoe = put(sneaker());
  const { hand, pose } = bigHand();
  put(hand);
  const swirl = picture(256, (c) => {
    c.fillStyle = "#3fd0c9"; c.fillRect(0, 0, 256, 256);
    ["#ffffff", "#ff7ab8", "#2f6fd0", "#ffd23f"].forEach((color, i) => {
      c.strokeStyle = color; c.lineWidth = 20; c.beginPath();
      for (let x = 0; x <= 256; x += 8) c.lineTo(x, 45 + i * 56 + Math.sin((x / 256) * Math.PI * 4 + i) * 24);
      c.stroke();
    });
  });
  const marble = put(new THREE.Group());
  add(marble, ball(3), new THREE.MeshStandardMaterial({ map: swirl, roughness: 0.12, metalness: 0.1, emissive: "#0d4a55", emissiveIntensity: 0.4 }), [0, 0, 0]);
  const shade = put(new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: "#0c0a18", transparent: true, opacity: 0.6, depthWrite: false })));
  shade.rotation.x = -Math.PI / 2;
  const redSock = put(sock("#e8322f", "#ffffff")), greenSock = put(sock("#2fae4f", "#ffe08a")), mate = put(sock("#e8322f", "#ffffff"));
  const key = put(keys()), mitt = put(glove("#e85aa0"));
  const items = [sock("#8f5ae0", "#ffd23f"), keys(), glove("#2f9fe0"), pencil("#ffc21f"), sock("#ff8a2a", "#ffffff"), glove("#e8463f"), pencil("#35b86b"), sock("#ff6fae", "#5a2a6b"), sock("#2fb8c9", "#ffffff"), keys(), pencil("#e8463f"), sock("#ffd23f", "#e8463f")].map(put);
  const pile = put(new THREE.Group());
  for (let i = 0; i < 34; i++) {
    const one = sock(colors[i % 8], colors[(i * 3 + 2) % 8]), ring = i < 16 ? 1.7 : i < 27 ? 1.05 : 0.4;
    one.position.set(Math.sin(i * 2.4) * ring, i < 16 ? 0.35 : i < 27 ? 0.95 : 1.55, Math.cos(i * 2.4) * ring * 0.75);
    one.rotation.set(1.2 + (i % 3) * 0.3, i * 1.9, i * 0.7);
    pile.add(one);
  }
  const hideout = put(sock("#8f5ae0", "#ffd23f")), foot = put(new THREE.Group());
  add(foot, block(0.52, 0.9, 0.53, 0.05), paint("#35406b"), [0, -0.3, 0]);
  add(foot, block(0.54, 0.26, 0.56, 0.05), paint("#f4f1ea"), [0, 0.28, 0]);

  // The bedroom, at the girl's own size.
  const room = put(new THREE.Group());
  const floor = planks.clone();
  floor.repeat.set(2.4, 2.4);
  add(room, new THREE.BoxGeometry(16, 0.2, 14), new THREE.MeshStandardMaterial({ map: floor, roughness: 0.8 }), [0, -0.1, 0]);
  const paper = picture(256, (c) => {
    c.fillStyle = "#6fc3d8"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#8fd6e6"; for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 30, 256);
    c.fillStyle = "#fff4c2"; for (const [x, y] of [[48, 60], [176, 190], [112, 128], [240, 20]]) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); }
  }, [5, 3]);
  add(room, new THREE.BoxGeometry(16, 9, 0.3), new THREE.MeshStandardMaterial({ map: paper }), [0, 4.5, -4.6]);
  for (const x of [-7, 7]) add(room, new THREE.BoxGeometry(0.3, 9, 14), paint("#5bb0c6"), [x, 4.5, 0]);
  add(room, new THREE.BoxGeometry(16, 0.5, 0.4), paint("#fffaf0"), [0, 0.25, -4.45]);
  add(room, new THREE.CylinderGeometry(2.5, 2.5, 0.06, 40), paint("#ff8fb0"), [0, 0.03, 1.2]);
  add(room, new THREE.CylinderGeometry(1.8, 1.8, 0.07, 40), paint("#ffe9a8"), [0, 0.035, 1.2]);
  const sofa = paint("#e8743f"), deep = paint("#c95a2c");
  add(room, block(6.6, 0.75, 2.3, 0.2), sofa, [0, 1.35, -2.4]);
  add(room, block(6.6, 2.1, 0.7, 0.25), sofa, [0, 2.3, -3.3]);
  for (const x of [-3.25, 3.25]) add(room, block(0.75, 1.6, 2.5, 0.25), deep, [x, 1.75, -2.4]);
  for (const x of [-1.45, 1.45]) add(room, block(2.7, 0.35, 2, 0.14), paint("#ff9560"), [x, 1.85, -2.2]);
  for (const x of [-3.2, 3.2]) for (const z of [-3.3, -1.4]) add(room, new THREE.CylinderGeometry(0.14, 0.1, 1, 10), paint("#5a3524"), [x, 0.5, z]);
  add(room, new THREE.BoxGeometry(6.6, 1, 0.1), glow("#1a1226"), [0, 0.5, -3.7]);
  add(room, new THREE.PlaneGeometry(6.4, 2.2), glow("#2b1c30"), [0, 0.012, -2.5], [-Math.PI / 2, 0, 0]);
  add(room, block(2.8, 2.6, 0.14, 0.05), paint("#fffaf0"), [0.2, 5.6, -4.4]);
  const pane = add(room, block(2.4, 2.2, 0.18, 0.02), glow("#bfe9ff"), [0.2, 5.6, -4.38]);
  for (const x of [-1.5, 1.9]) add(room, block(0.7, 3, 0.25, 0.1), paint("#ffd23f"), [x, 5.6, -4.25]);
  add(room, block(2, 5, 0.9, 0.08), paint("#fffaf0"), [-5.2, 2.5, -4]);
  for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) add(room, block(0.22, 0.75 + ((i * 3 + s) % 3) * 0.08, 0.3, 0.03), paint(colors[(i + s * 3) % 8]), [-5.95 + i * 0.29, 0.7 + s * 1.15, -3.5]);
  add(room, new THREE.CylinderGeometry(0.06, 0.06, 4, 8), paint("#caa33a"), [4.9, 2, -3.3]);
  add(room, new THREE.CylinderGeometry(0.5, 0.95, 1, 20), glow("#ffe6a0"), [4.9, 4.3, -3.3]);
  const bulb = put(new THREE.PointLight("#ffc46b", 30, 16, 1.6));
  const palm = put(new THREE.Group());
  for (const side of [-1, 1]) add(palm, block(0.5, 0.22, 1.4, 0.09), paint("#f3c49a"), [side * 0.26, -0.02, 0]);

  type Opts = { gap?: number; items?: boolean; squash?: number; hop?: number; roofed?: boolean };
  /** Sets every movable part of the city. gap: 0 the sky is shut, 1 it has slid well past us. */
  const street = ({ gap = 0, hop = 0, squash = 0, roofed = false }: Opts = {}) => {
    w.reset("day", X);
    w.clouds.visible = false;
    w.sky.material.uniforms.top.value.set(gap ? "#ffe9b0" : "#9aa3b4");
    w.sky.material.uniforms.low.value.set(gap ? "#e8c89a" : "#b9c0cc");
    w["sun"].intensity = mix(2.1, 2.9, gap);
    w["sun"].color.set(gap ? "#ffe2a8" : "#fff6ea");
    w["fill"].intensity = mix(1.5, 1.2, gap);
    w.scene.fog = new THREE.Fog(gap ? "#e8c89a" : "#aab2c0", 45, 150);
    city.visible = true;
    city.scale.setScalar(1);
    city.position.set(0, 0, 0);
    ground.visible = cloth.visible = true;
    lid.position.x = mix(0, -170, gap);
    hem.position.x = lid.position.x + 130;
    homes.forEach((home, i) => (home.position.y = hop * (0.4 + (i % 3) * 0.3)));
    bakery.position.y = hop * 0.5;
    bakery.scale.set(1 + squash * 0.08, 1 - squash * 0.35, 1);
    if (roofed) {
      shoe.visible = true;
      shoe.position.set(0, 3.2 + hop * 0.5, -24);
      shoe.rotation.set(0, 0, 0);
      shoe.scale.setScalar(1);
    }
  };
  /** Things tumbling down on a loop, always the same for the same t. */
  const rain = (t: number, count = 12, near = 0) => items.slice(0, count).forEach((one, i) => {
    const y = 15 - ((t * (7 + (i % 3) * 1.2) + i * 5.3) % 16);
    one.visible = y > 0.3;
    one.position.set(((i * 2.63) % 7) - 3.4, y, near - ((i * 3.7) % 12));
    one.rotation.set(t * 2 + i, i, t * 1.6 + i * 2);
    one.scale.setScalar(1.1);
  });
  const lay = (thing: THREE.Object3D, at: Vec, turn: Vec = [0, 0, 0], size = 1) => {
    thing.visible = true;
    thing.position.set(...at);
    thing.rotation.set(...turn);
    thing.scale.setScalar(size);
  };
  const bounce = (q: number) => (q < 0 ? -q * 12 : Math.abs(Math.sin(Math.min(q, 1) * Math.PI * 2)) * 0.8 * (1 - clamp(q)));
  const home = (light: "day" | "night" = "day") => {
    w.reset("room", X);
    room.visible = bulb.visible = true;
    bulb.position.set(4, 4.4, -1.6);
    bulb.intensity = 30;
    const night = light === "night";
    w["sun"].intensity = night ? 0.9 : 2.3;
    w["sun"].color.set(night ? "#9fb4ff" : "#ffe6c0");
    w["fill"].intensity = night ? 0.65 : 1.2;
    pane.material = night ? dark : light2;
  };
  const dark = glow("#1d2560"), light2 = glow("#bfe9ff");
  const small = (x: number, y: number, z: number, turn = 0, size = 0.2) => {
    boy.at(x, z, turn, y);
    boy.scale.setScalar(size);
    return boy;
  };
  const cup = (who: Actor, up: number) => {
    who.reach(up);
    who.arms[0].rotation.z = 0.62;
    who.arms[1].rotation.z = -0.62;
  };

  return [
    // Look out! It's raining socks again.
    (t) => {
      street();
      rain(t + 1, 12, -3);
      const q = ease((t - 0.35) * 2.2);
      boy.at(mix(0, 1.3, q), 0, 0.15 - q * 0.5, Math.sin(q * Math.PI) * 0.7).mood("scared").reach(0.6 + q * 2);
      boy.legs[0].rotation.z = -Math.sin(q * Math.PI) * 0.5;
      lay(redSock, [-0.55, 0.4 + bounce((t - 0.75) * 1.6), 0.5], [0.3, 0.6 + t, 1.2], 1.25);
      look([-0.3, 1.7, 8.4 - t * 0.5], [0.2, 1.8, 0], 50);
    },
    // In my city, lost things fall from the sky.
    (t, p) => {
      street();
      rain(t + 4, 12, 2);
      boy.at(0, 1 + t, 0).mood("happy").run(t, 8, 0.5);
      gus.at(2.7, -8, -0.4).mood("happy").reach(2.6);
      look([mix(-1.6, 0.6, p), mix(1.2, 2.4, p), 11], [0, mix(6, 4.4, p), -8], 58);
    },
    // Keys. Gloves. Once, half a sandwich.
    (t, p) => {
      street();
      if (p < 0.32) {
        lay(key, [0, 0.75 + bounce(p * 5 - 0.35), 0], [0.2, t * 2.5, 0.3 + t], 1.2);
        look([0, 1.5, 4.6 - t * 0.5], [0, 1, 0], 48);
      } else if (p < 0.55) {
        const q = (p - 0.32) / 0.23;
        lay(mitt, [-0.5, 0.75 + bounce(q * 1.7 - 0.35), 0], [-0.5 + q * 0.3, 0.3, 0.2], 1.1);
        lay(items[2], [0.65, 0.7 + bounce(q * 1.7 - 0.6), -0.3], [-0.4, -0.4, -0.3], 1.1);
        look([0.2, 1.6, 4.8 - q * 0.3], [0, 0.95, 0], 48);
      } else {
        const q = (p - 0.55) / 0.45;
        boy.at(0, 0, 0).mood(q > 0.35 ? "laugh" : "happy").reach(1.75);
        boy.arms[0].rotation.z = 0.45;
        boy.arms[1].rotation.z = -0.45;
        w.sandwich.visible = true;
        w.sandwich.position.set(X, 2.25 + Math.max(0, 0.35 - q) * 14, 1.05);
        look([0.6, 2.2, 5.8 - q * 0.5], [0, 1.75, 0], 48);
      }
    },
    // My neighbor Gus collects socks. He's never found two that match.
    (t, p) => {
      street();
      const show = p > 0.45;
      lay(pile, [0, 0, -1.6], [0, 0.3, 0], show ? 1 : 1.35);
      gus.at(0, 0.6).mood(show ? "sad" : "happy").reach(show ? 1.9 : 2.3 + Math.sin(t * 9) * 0.25);
      gus.head.rotation.y = show ? Math.sin(t * 4) * 0.4 : 0;
      const y = show ? 2.6 : 3.75 + Math.sin(t * 9) * 0.08, z = show ? 1.8 : 1.45;
      lay(redSock, [-0.98, y, z], [0, 0.6, 0], 1);
      lay(greenSock, [0.98, y, z], [0, -0.6, 0], 1);
      if (show) look([0, 2.8, 8.5 - p], [0, 2.1, 0], 46);
      else look([mix(-1.4, -0.2, p * 2), 2, 10], [0, 1.9, 0], 48);
    },
    // It's a nice city. But nobody remembers how they got here.
    (t, p) => {
      street();
      if (p < 0.42) {
        boy.at(0.6, 3, Math.PI).mood("happy").reach(0.2, 2.6 + Math.sin(t * 9) * 0.3);
        baker.at(-1.6, -13, 0.2).mood("happy").reach(0.3, 2.6 + Math.sin(t * 8) * 0.3);
        gus.at(2.2, -7, -0.3).run(t, 7, 0.4);
        look([0.4, 3.4, 11 - t * 0.6], [0, 2.7, -8], 52);
      } else {
        boy.at(0, 0, 0).mood("calm").reach(0, 2.75 + Math.sin(t * 16) * 0.12);
        boy.arms[1].rotation.z = 0.25;
        boy.head.rotation.set(0, Math.sin(t * 2) * 0.3, 0.14);
        look([0.4, 2.3, 6 - p], [0, 1.85, 0], 46);
      }
    },
    // Then the lost things got bigger.
    (t, p) => {
      street();
      w["sun"].intensity = mix(2.1, 1.2, p);
      shade.visible = true;
      shade.position.set(0, 0.14, 0);
      shade.scale.set(mix(0.6, 5.6, ease(p)), mix(0.6, 3.6, ease(p)), 1);
      boy.at(0, 0.4, 0).mood(p > 0.3 ? "scared" : "calm");
      boy.head.rotation.x = -0.6 * ease(p * 3);
      if (p > 0.45) boy.reach(1.2);
      look([mix(2.2, 0.4, p), mix(8, 6.4, p), 8], [0, 0.9, 0], 48);
    },
    // A shoe landed on the bakery. It fit.
    (t, p) => {
      const hit = clamp((p - 0.28) * 14);
      street({ squash: hit });
      shoe.visible = true;
      shoe.scale.setScalar(1);
      shoe.position.set(0, mix(22, 3.2, (p / 0.31) ** 2), -24);
      shoe.rotation.set(0, 0, mix(-0.4, 0, p / 0.31));
      if (p > 0.3) w.puff((t - 0.3 * (t / p)) * 0.9, X, -20.8, 1.3);
      baker.at(-2.6, -18.6, 0.4).mood("scared").reach(p > 0.3 ? 2.8 : 0.4);
      const after = p > 0.68;
      if (after) baker.mood("calm").reach(0.3, 0.3);
      look(after ? [1.6, 3.2, -8.5 - p] : [mix(-1.5, 0, p), 2.2, -4.5], [0, after ? 3.2 : 3.9, -24], 50, p > 0.3 && p < 0.5 ? 0.18 : 0, t);
    },
    // A marble rolled by, as big as a bus.
    (t) => {
      street({ squash: 1, roofed: true });
      const go = t * 4.2;
      boy.at(-0.95, 0 + go, 0.05).mood("scared").run(t, 17, 1.1);
      gus.at(1.2, -0.7 + go, -0.05).mood("scared").run(t + 0.1, 16, 1);
      lay(marble, [Math.sin(t * 2) * 0.4, 3.05, -7.5 + go * 1.15], [0, 0, 0]);
      marble.rotation.x = t * 1.7;
      look([0.5, 1.5, 7.6 + go], [0, 2.4, go - 2], 54, 0.05, t);
    },
    // Then the whole sky shook. Boom. Boom. Boom.
    (t, p) => {
      const beat = [0.42, 0.62, 0.82].reduce((all, at) => all + (p > at && p < at + 0.14 ? Math.sin(((p - at) / 0.14) * Math.PI) : 0), 0);
      street({ squash: 1, roofed: true, hop: beat });
      boy.at(-0.9, 0, 0.3, beat * 0.7).mood("scared").reach(1 + beat * 1.8);
      gus.at(1.3, -0.8, -0.3, beat * 0.55).mood("scared").reach(1 + beat * 1.8);
      for (const who of [boy, gus]) who.head.rotation.x = -0.35;
      if (p > 0.42) w.puff((((p - 0.42) / 0.2) % 1) * 0.9, X, -8, 1.6);
      lid.position.y = 36 - beat * 1.6;
      look([0, mix(1.6, 1.1, p), 10], [0, 3.4, -4], 54, beat * 0.3, t);
      lid.position.y = 36;
    },
    // And the sky slid open.
    (t, p) => {
      street({ gap: mix(0.62, 0.86, ease(p * 1.2)), squash: 1, roofed: true });
      boy.at(-0.4, 3, Math.PI).mood("scared").reach(0.6, 2.4);
      boy.head.rotation.x = -0.4;
      look([1.2, 1, 9.5 - t * 0.3], [0.4, 8.6, -14], 64, 0.06, t);
    },
    // A hand came in. It was bigger than the park.
    (t, p) => {
      street({ gap: 0.9, squash: 1, roofed: true });
      hand.visible = true;
      hand.scale.setScalar(1.15);
      hand.position.set(0.6, mix(38, 17, ease(p * 1.3)), -11);
      hand.rotation.set(-0.12, 0.15, Math.sin(t * 2) * 0.05);
      pose(0.12 + Math.sin(t * 5) * 0.1);
      boy.at(-0.8, 4, Math.PI + 0.2).mood("scared").reach(2.2);
      gus.at(1.4, 2.6, Math.PI - 0.2).mood("scared").reach(2.4);
      look([0.4, 1.2, 12 - t * 0.4], [0.2, 8, -8], 62, 0.05, t);
    },
    // It picked up the shoe. Then it stopped.
    (t, p) => {
      const lift = ease((p - 0.28) * 2.4), down = ease(p * 4);
      street({ gap: 0.9, squash: 1 - lift * 0.6 });
      const y = mix(3.2, 12, lift);
      shoe.visible = hand.visible = true;
      shoe.scale.setScalar(1);
      shoe.position.set(0, y, -24);
      shoe.rotation.set(0, 0, Math.sin(t * 6) * 0.08 * lift * (1 - clamp((p - 0.7) * 6)));
      hand.scale.setScalar(1);
      hand.position.set(-1.2, y + mix(16, 8, down), -23.6);
      hand.rotation.set(0, 0, 0);
      pose(mix(0, 0.32, (p - 0.18) * 7));
      baker.at(2.4, -17.6, Math.PI - 0.3).mood("scared").reach(2.6);
      look([mix(2.4, 0.6, p), 4, 0.5 - t * 0.4], [-0.3, mix(7, 10.4, lift), -24], 58);
    },
    // It was pointing at me.
    (t, p) => {
      street({ gap: 0.9, squash: 1 });
      hand.visible = true;
      hand.scale.setScalar(0.8);
      pose(1, true);
      if (p < 0.5) {
        hand.position.set(2.6, 14.4, -5);
        hand.rotation.set(-0.35 * ease(p * 5), 0, -0.05);
        boy.at(0, 1.5, Math.PI + 0.3).mood("scared");
        look([-1.4, 1.5, 10], [0.5, 5.6, -3], 58);
      } else {
        const q = ease((p - 0.5) * 3);
        hand.position.set(1.9, mix(15, 9.6, q), 0.3);
        hand.rotation.set(0, 0, 0);
        boy.at(0, 0.4).mood("scared").reach(0.5, 1.5);
        boy.arms[1].rotation.z = -0.8;
        boy.head.rotation.x = -0.35;
        look([0, 2.1, 8.2 - p], [0, 2.6, 0], 50, 0.03, t);
      }
    },
    // I hid under Gus's biggest sock. My foot stuck out.
    (t, p) => {
      street({ gap: 0.9, squash: 1 });
      const shiver = Math.sin(t * 48) * 0.03;
      lay(hideout, [0.95 + shiver, 0.75, 0], [0, 0.12, Math.PI / 2], 2.8);
      hideout.scale.x = 2.8 + Math.sin(t * 9) * 0.12;
      lay(foot, [-1.6 + shiver, 0.4, 0.2], [0, 0.12, Math.PI / 2 + Math.sin(t * 20) * 0.08], 1);
      gus.at(1.9, -2.6, -0.35).mood("calm").reach(0.2);
      gus.head.rotation.y = Math.sin(t * 3) * 0.7;
      shade.visible = true;
      shade.position.set(0, 0.14, 0);
      shade.scale.set(4.5, 3, 1);
      if (p < 0.6) look([0.4, 2.8, 9.8 - t * 0.5], [0.2, 1, 0], 50);
      else look([-1.9, 1.3, 4.4], [-1.1, 0.6, 0.2], 50);
    },
    // Up I went.
    (t, p) => {
      const y = mix(4, 26, p * p * 0.6 + p * 0.4);
      street({ gap: 1, squash: 1 });
      boy.at(0, 0, 0.2, y + 2.7).mood("scared").reach(2.6 + Math.sin(t * 18) * 0.3, 2.6 - Math.sin(t * 18) * 0.3);
      boy.rotation.z = Math.PI + Math.sin(t * 7) * 0.2;
      hand.visible = true;
      hand.scale.setScalar(0.62);
      hand.position.set(0.5, y + 6.4, -0.5);
      hand.rotation.set(0, 0, 0);
      pose(0.36);
      gus.at(1.4, -7, 0).mood("scared").reach(2.8);
      look([1.2, y + 5, 10.4], [0, y + 0.6, 0], 56, 0.05, t);
    },
    // Then a giant voice said, "There you are!"
    (t, p) => {
      home();
      const talk = p > 0.45 ? "laugh" : "happy";
      girl.at(-0.22, 0).mood(talk).reach(0.2, 2.5);
      girl.arms[1].rotation.z = -0.12;
      girl.head.rotation.set(0.05, 0.1, Math.sin(t * 5) * 0.06);
      small(0.48, 2.62, 0.95, 0.1, 0.17).mood("scared").reach(2.8);
      boy.rotation.z = Math.PI + Math.sin(t * 5) * 0.15;
      boy.arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 0.3));
      look([0.1, 2.35, mix(3.4, 4.7, ease(p * 1.6))], [0.05, 2.1, 0], 44);
    },
    // I knew that voice. I knew that face.
    (t, p) => {
      home();
      const q = ease((p - 0.25) * 2);
      if (p < 0.6) {
        girl.at(0, -1.2, Math.PI);
        girl.visible = false;
        small(0, 2.13, 0.9, 0).mood(q > 0.7 ? "calm" : "scared").reach(mix(2.75, 0.2, q));
        boy.arms[0].rotation.z = 0.5 * (1 - q);
        boy.arms[1].rotation.z = -0.5 * (1 - q);
        palm.visible = true;
        palm.position.set(0, 2.03, 0.9);
        look([0.06, 2.55, 2.55 - p * 0.3], [0, 2.4, 0.9], 40);
      } else {
        girl.at(0, 0).mood("happy");
        girl.head.rotation.set(0.12, 0, Math.sin(t * 3) * 0.08);
        look([0, 2.3, 2.9 - p * 0.3], [0, 2.25, 0], 44);
      }
    },
    // I never lived in a city of lost things. I was a lost thing.
    (t, p) => {
      home();
      const q = ease((p - 0.35) * 1.8);
      girl.at(0, 0).mood("happy");
      girl.head.rotation.x = 0.28;
      cup(girl, 1);
      small(0, 1.62, 0.78, 0, 0.2).mood(p > 0.75 ? "happy" : "calm").reach(0.2, p > 0.75 ? 2.6 + Math.sin(t * 12) * 0.3 : 0.2);
      look([mix(0.1, 0.5, q), mix(1.95, 2.7, q), mix(2.1, 6.2, q)], [0, mix(1.85, 1.8, q), mix(0.8, 0.2, q)], 44);
    },
    // I'm a toy. Her favorite one. Two years ago, I fell under the couch.
    (t, p) => {
      home();
      w["sun"].color.set("#ffc890");
      const q = clamp((p - 0.42) / 0.4), slip = clamp((p - 0.42) / 0.1);
      if (p < 0.4) {
        girl.at(0, -0.6, 0).mood("laugh");
        girl.reach(2.95);
        girl.arms[0].rotation.z = 0.12;
        girl.arms[1].rotation.z = -0.12;
        girl.head.rotation.x = -0.1;
        small(0, 2.95 + Math.abs(Math.sin(t * 6)) * 0.3, 0.32, Math.sin(t * 3) * 0.4, 0.26).mood("laugh").reach(2.8);
        look([0.3, 2.5, 6.6 - t * 0.2], [0, 2.3, 0], 46);
      } else {
        small(0.2, mix(2.05, 0.05, q * q), mix(-1.35, -1, slip) - clamp((q - 0.8) * 5) * 0.6, 0.2, 0.3).mood("scared").reach(2.7);
        boy.rotation.x = Math.sin(q * Math.PI) * 0.9;
        boy.scale.y = 0.3;
        look([0.5, mix(2, 1.4, q), 3.2], [0.15, mix(1.9, 0.8, q), -1.6], 46);
      }
    },
    // And that's where our city is. The sky was the couch.
    (t, p) => {
      home();
      const q = ease(p * 1.25);
      city.visible = true;
      ground.visible = cloth.visible = false;
      city.scale.setScalar(0.055);
      city.position.set(0, 0.02, -1.95);
      homes.forEach((one) => (one.position.y = 0));
      bakery.position.y = 0;
      bakery.scale.set(1.08, 0.65, 1);
      bulb.position.set(0, 0.7, -1.3);
      bulb.intensity = 0.5;
      look([mix(0.9, 0.1, q), mix(3.6, 0.52, q), mix(5.6, 0.75, q)], [0, mix(1.4, 0.36, q), -2.2], 48);
    },
    // She hugged me so hard, my arm squeaked.
    (t, p) => {
      home();
      const squeeze = Math.max(0, Math.sin(t * 5));
      girl.at(0, 0, Math.sin(t * 2.5) * 0.12).mood("laugh");
      girl.head.rotation.set(0.1, 0, -0.2);
      cup(girl, 1.3 + squeeze * 0.08);
      small(0.24, 1.62, 0.62, 0.1, 0.25).mood(squeeze > 0.4 ? "laugh" : "happy").reach(1.2, 2.7 + Math.sin(t * 24) * 0.4);
      boy.scale.set(0.27 * (1 - squeeze * 0.15), 0.27 * (1 + squeeze * 0.08), 0.27);
      look([0.2, 2.2, 4.9 - p * 0.7], [0.05, 1.9, 0], 44);
    },
    // That night, I kicked a red sock under the couch. For Gus.
    (t, p) => {
      home("night");
      const kick = clamp((p - 0.4) * 9), q = ease((p - 0.46) * 2.2);
      small(-0.35, 0.07, mix(0.9, 0.35, ease(p * 2.6)), Math.PI * 0.78, 0.3).mood("happy");
      if (p < 0.38) boy.run(t, 12, 0.7);
      boy.legs[1].rotation.x = -Math.sin(kick * Math.PI) * 1.4;
      lay(redSock, [mix(0.02, 0.35, q), 0.14 + Math.sin(q * Math.PI) * 0.35, mix(0.05, -2.3, q)], [q * 5, 0.8, 1.2], 0.32);
      girl.at(5.2, -1, -0.6);
      girl.visible = false;
      look([mix(-0.9, 0.5, p), 0.85, 2.8], [0, 0.6, -0.8], 46);
    },
    // Look out, Gus! This one matches.
    (t, p) => {
      street();
      const land = ease(p * 1.5), won = p > 0.62;
      gus.at(0, 0, 0, won ? Math.abs(Math.sin(t * 9)) * 0.4 : 0).mood(won ? "laugh" : "calm").reach(won ? 2.6 : 1.8);
      gus.arms[0].rotation.z = 0.12;
      gus.head.rotation.x = won ? 0 : -0.35 * (1 - p);
      const up = gus.position.y + (won ? 4 : 2.45), z = won ? 1.15 : 1.35;
      lay(redSock, [-0.9, up, z], [0, 0.6, 0], 1.05);
      lay(mate, [won ? 0.9 : 0.9 + Math.sin(t * 4) * 0.4 * (1 - land), won ? up : mix(8, 2.5, land), z], [won ? 0 : (1 - land) * 2, 0.6 - (won ? 1.2 : 0), 0], 1.05);
      lay(pile, [0.4, 0, -3], [0, 0.6, 0], 1.3);
      rain(t + 2, 6, -6);
      look([0.5, 2.1, 9 - t * 0.6], [0, 2.2, 0], 50);
    },
  ];
}
