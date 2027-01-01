// "My echo talks before I do": one function per scene in the script, in the same order.
import * as THREE from "three";
import { Actor, World, add, ball, block, glow, paint, person, speckles, type Shot, type Vec } from "../world";

const clamp = (p: number) => Math.min(1, Math.max(0, p));
const mix = (a: number, b: number, p: number) => a + (b - a) * clamp(p);
const ease = (p: number) => 1 - (1 - clamp(p)) ** 3;
const X = 600; // Every set stands here, one shown at a time.
const spot = (i: number, k: number) => (i * k) % 1; // Scatter that is the same in every tab.

function explorerHat() {
  const hat = new THREE.Group(), felt = paint("#b07a42", { roughness: 0.8 });
  add(hat, new THREE.CylinderGeometry(1.02, 1.06, 0.09, 30), felt, [0, 0, 0]);
  add(hat, new THREE.CylinderGeometry(0.42, 0.52, 0.5, 24), felt, [0, 0.27, 0]);
  add(hat, new THREE.CylinderGeometry(0.525, 0.535, 0.13, 24), paint("#e8463f"), [0, 0.11, 0]);
  return hat;
}

/** As big as a truck, all mossy blocks. */
function stoneCat() {
  const cat = new Actor(), rock = paint("#8d94a0", { flatShading: true, roughness: 0.95 }), dark = paint("#727987", { flatShading: true, roughness: 0.95 }), moss = paint("#5fae3f", { roughness: 1 });
  const trunk = new THREE.Group();
  cat.add(trunk);
  add(trunk, block(3, 2.6, 4.7, 0.3), rock, [0, 0.6, 2]);
  for (const [x, y, z, s] of [[-1.35, 1.1, 3.2, 1.1], [1.35, 0.3, 2.6, 1.3], [-1.35, 0.2, 1.2, 1.2], [1.35, 1.2, 0.8, 1]]) add(trunk, block(0.5, s, s * 1.2, 0.15), dark, [x, y, z]);
  for (let i = 0; i < 7; i++) add(trunk, block(0.9 + (i % 3) * 0.3, 0.3, 0.9, 0.13), moss, [(spot(i, 0.618) - 0.5) * 2.2, 1.93, 0.1 + i * 0.6]);
  const tail = new THREE.Group();
  tail.position.set(0, 1.4, -0.2);
  for (let i = 0; i < 4; i++) add(tail, block(0.75 - i * 0.07, 0.95, 0.75 - i * 0.07, 0.15), i % 2 ? dark : rock, [0, 0.4 + i * 0.8, -0.4 - Math.sin(i * 0.9) * 0.5]);
  add(tail, block(0.6, 0.35, 0.6, 0.15), moss, [0, 3.3, -0.65]);
  trunk.add(tail);
  for (const z of [1.4, -1.7]) for (const x of [-0.95, 0.95]) {
    const leg = new THREE.Group();
    leg.position.set(x, 2, z);
    add(leg, block(0.95, 2, 1, 0.18), z > 0 ? rock : dark, [0, -0.95, 0]);
    add(leg, block(1.12, 0.5, 1.35, 0.18), dark, [0, -1.74, 0.15]);
    for (const k of [-0.33, 0, 0.33]) add(leg, block(0.24, 0.3, 0.2, 0.07), rock, [k, -1.78, 0.82]);
    cat.add(leg);
    cat.legs.push(leg);
  }
  cat.add(cat.head);
  const head = cat.head;
  add(head, block(2.9, 2.3, 2.1, 0.35), rock, [0, 0, 0]);
  add(head, block(1.5, 0.85, 0.6, 0.22), paint("#a9b0ba", { flatShading: true }), [0, -0.55, 1.05]);
  add(head, block(0.5, 0.32, 0.2, 0.1), paint("#e88a9a"), [0, -0.24, 1.36]);
  for (const s of [-1, 1]) {
    add(head, block(0.42, 0.09, 0.08, 0.03), glow("#3a4050"), [s * 0.22, -0.62, 1.36], [0, 0, s * 0.45]);
    for (const k of [-1, 1]) add(head, block(1.1, 0.06, 0.06, 0.02), paint("#e8edf2"), [s * 1.25, -0.5 + k * 0.13, 1.2], [0, s * -0.3, k * s * 0.13]);
  }
  add(head, block(1.5, 0.3, 1.4, 0.14), moss, [0.35, 1.2, -0.1]);
  add(head, block(0.6, 0.6, 0.3, 0.12), moss, [-1.25, 0.6, 0.95]);
  const eyes: THREE.Group[] = [], lids: THREE.Mesh[] = [], ears: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(s * 0.72, 0.28, 1.05);
    add(eye, ball(0.48), new THREE.MeshBasicMaterial({ color: "#4dff6a", toneMapped: false }), [0, 0, 0]).scale.z = 0.35;
    add(eye, ball(0.33), glow("#0d2413"), [0, 0, 0.12]).scale.set(0.4, 1.15, 0.3);
    add(eye, ball(0.1), glow("#ffffff"), [0.13, 0.18, 0.21]);
    head.add(eye);
    eyes.push(eye);
    lids.push(add(head, block(1.05, 0.26, 0.3, 0.1), dark, [s * 0.72, 0.75, 1.12]));
    const ear = new THREE.Group();
    ear.position.set(s * 0.95, 1.05, 0);
    add(ear, new THREE.ConeGeometry(0.62, 1.15, 4), rock, [0, 0.5, 0], [0, Math.PI / 4, 0]);
    add(ear, new THREE.ConeGeometry(0.34, 0.75, 4), paint("#e88a9a"), [0, 0.42, 0.25], [0, Math.PI / 4, 0]);
    head.add(ear);
    ears.push(ear);
  }
  const hat = explorerHat();
  hat.position.set(0, 1.4, 0.1);
  hat.scale.setScalar(1.35);
  head.add(hat);
  /** sit: 0 on four legs, 1 on its bottom. cross: 1 angry, 0 friendly. flat: ears down. */
  const pose = (sit: number, cross: number, flat = 0, hatted = false) => {
    trunk.rotation.x = -0.7 * sit;
    trunk.position.set(0, mix(2, 1.1, sit), -2);
    head.position.set(0, mix(4.2, 5.4, sit), mix(2.6, 0.5, sit));
    cat.legs.forEach((leg, i) => {
      const front = i < 2;
      leg.position.set(front ? leg.position.x : (i % 2 ? 1 : -1) * mix(0.95, 1.5, sit), front ? mix(2, 3.3, sit) : mix(2, 0.95, sit), front ? mix(1.4, 0.75, sit) : mix(-1.7, -1, sit));
      leg.scale.y = front ? mix(1, 1.65, sit) : mix(1, 0.48, sit);
      if (!front && sit > 0) leg.rotation.x = 0;
    });
    ears.forEach((ear, i) => (ear.rotation.z = (i ? -1 : 1) * flat * 1.25));
    lids.forEach((lid, i) => { lid.rotation.z = (i ? 1 : -1) * mix(-0.15, 0.4, cross); lid.position.y = mix(0.88, 0.68, cross); });
    eyes.forEach((eye) => eye.scale.set(1, 1, 1));
    tail.rotation.set(0, 0, 0);
    hat.visible = hatted;
  };
  return { cat, pose, tail, eyes };
}

export default function echoFirst(w: World): Shot[] {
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

  const makeGirl = () => {
    const kid = put(person({ skin: "#b87c52", shirt: "#ffb52e", pants: "#3f8f8a", hair: "#2b1810", style: "messy", outfit: "tee", backpack: "#2f8fe0", size: 0.95 }));
    const curl = paint("#2b1810", { roughness: 0.5 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(kid.head, ball(0.2), curl, [s * (0.5 + (i % 2) * 0.07), 0.6 - i * 0.18, -0.12 - (i % 2) * 0.12]);
    for (let i = 0; i < 5; i++) add(kid.head, ball(0.21), curl, [-0.4 + i * 0.2, 0.15 + (i % 2) * 0.15, -0.44]);
    const red = paint("#e8322f");
    add(kid.head, block(1.06, 0.19, 1.02, 0.07), red, [0, 0.72, 0]);
    for (const s of [-1, 1]) add(kid.head, block(0.14, 0.36, 0.09, 0.04), red, [0.5, 0.6, -0.5], [0, 0, 0.3 + s * 0.35]);
    add(kid, block(0.98, 0.34, 0.4, 0.15), paint("#ff7a4a"), [0, 2.03, -0.6]);
    add(kid, block(1.02, 1.1, 0.3, 0.12), paint("#2f8fe0"), [0, 1.42, -0.62]);
    return kid;
  };
  const girl = makeGirl(), twin = makeGirl();
  const aunt = put(person({ skin: "#ad7349", shirt: "#e8d2a0", pants: "#8a6a42", hair: "#2b1810", style: "bun", outfit: "jacket", trim: "#ffffff", glasses: true, size: 1.2 }));
  const auntHat = explorerHat();
  auntHat.position.set(0, 0.9, 0);
  aunt.head.add(auntHat);
  const { cat, pose, tail, eyes: catEyes } = stoneCat();
  put(cat);
  const hero = (x: number, z: number, turn = 0, y = 0) => girl.at(x, z, turn, y);
  const guide = (x: number, z: number, turn = 0, y = 0, hatted = true) => { auntHat.visible = hatted; return aunt.at(x, z, turn, y); };
  /** The cat walking or running on all fours. */
  const prowl = (x: number, z: number, turn: number, t: number, speed: number, reach: number, cross = 1, size = 1) => {
    pose(0, cross);
    cat.at(x, z, turn);
    if (reach) cat.run(t, speed, reach);
    cat.scale.setScalar(size);
    tail.rotation.z = Math.sin(t * speed * 0.5) * 0.25;
    return cat;
  };

  // Rings of sound.
  const hoops = Array.from({ length: 24 }, () => put(new THREE.Mesh(new THREE.TorusGeometry(1, 0.055, 8, 44), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false }))));

  /** Rings travel from one place to another, growing. q is how far the first has got; first is where in the pool they start. */
  const sound = (from: Vec, to: Vec, q: number, color: string, sizes: [number, number] = [0.3, 2], n = 5, first = 0, gap = 0.16) => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    for (let i = 0; i < n; i++) {
      const hoop = hoops[first + i], s = q - i * gap;
      hoop.visible = s > 0 && s < 1;
      hoop.position.lerpVectors(a, b, clamp(s));
      hoop.lookAt(new THREE.Vector3(b.x + X, b.y, b.z).add(b.clone().sub(a)));
      hoop.scale.setScalar(mix(sizes[0], sizes[1], s));
      (hoop.material as THREE.MeshBasicMaterial).color.set(color);
      (hoop.material as THREE.MeshBasicMaterial).opacity = Math.min(1, s * 6, (1 - s) * 4) * 0.9;
    }
  };

  const banana = put(new THREE.Group());
  add(banana, new THREE.TorusGeometry(0.42, 0.13, 10, 18, 2.3), paint("#ffd92e", { roughness: 0.35 }), [0, 0, 0], [0, 0, 3.55]);
  for (const a of [3.55, 5.85]) add(banana, ball(0.1), paint("#6b4a1f"), [Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0]);
  const notes = put(new THREE.Group());
  add(notes, block(0.85, 0.09, 1.05, 0.03), paint("#c8402f"), [0, 0, 0]);
  add(notes, block(0.76, 0.05, 0.95, 0.02), paint("#fffaf0"), [0, 0.06, 0]);
  for (let i = 0; i < 5; i++) add(notes, block(0.55 - (i % 2) * 0.15, 0.01, 0.05, 0.003), glow("#4a5a8a"), [-0.03, 0.09, -0.32 + i * 0.16]);
  const pencil = put(new THREE.Group());
  add(pencil, new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), paint("#ffb52e"), [0, 0.35, 0]);
  add(pencil, new THREE.ConeGeometry(0.05, 0.13, 6), paint("#33261a"), [0, 0, 0], [Math.PI, 0, 0]);

  // The jungle: a path towards us between walls of leaves.
  const jungle = put(new THREE.Group());
  add(jungle, new THREE.PlaneGeometry(150, 106), new THREE.MeshStandardMaterial({ map: speckles("#4fae45", ["#43a03a", "#5cc050", "#3a9234"], [30, 22]), roughness: 1 }), [0, 0, -39], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(jungle, new THREE.PlaneGeometry(6.4, 106), new THREE.MeshStandardMaterial({ map: speckles("#c98f56", ["#bb8049", "#d69e66", "#b07642"], [2, 30]), roughness: 1 }), [0, 0.02, -39], [-Math.PI / 2, 0, 0]).castShadow = false;
  const barks = [paint("#8a5a38", { userData: { finish: "bark", width: 3 } }), paint("#75492c", { userData: { finish: "bark", width: 3 } })], greens = ["#2f9a48", "#46b84e", "#7fd04a", "#1f8a5a"].map((color) => paint(color, { roughness: 0.7 }));
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1, x = side * (5.6 + spot(i, 0.618) * 6), z = 9 - i * 2.1, tall = 11 + spot(i, 0.37) * 6, r = 0.55 + spot(i, 0.71) * 0.45;
    add(jungle, new THREE.CylinderGeometry(r * 0.8, r * 1.25, tall, 9), barks[i % 2], [x, tall / 2, z]);
    for (let k = 0; k < 3; k++) add(jungle, ball(2.4 + spot(i + k, 0.43) * 1.2), greens[(i + k) % 4], [x + Math.sin(k * 2.1 + i) * 1.8, tall + (k % 2) * 1.2, z + Math.cos(k * 2.1 + i) * 1.8]).scale.y = 0.55;
  }
  // Big flat leaves in clumps, as one mesh for each green.
  const clumps: Vec[] = Array.from({ length: 56 }, (_, i) => [(i % 2 ? 1 : -1) * (4.3 + spot(i, 0.618) * 5.5), 0, 10 - i * 0.98]);
  const leafShape = new THREE.SphereGeometry(1, 10, 6).scale(0.5, 0.07, 1.15).translate(0, 0, 1.05);
  const leaves = greens.map((material, g) => {
    const mesh = new THREE.InstancedMesh(leafShape, material, 14 * 7), it = new THREE.Object3D();
    clumps.filter((_, i) => i % 4 === g).forEach(([x, , z], i) => {
      const s = 1 + spot(i + g, 0.53) * 0.8;
      for (let k = 0; k < 7; k++) {
        it.position.set(x, 0.3 + (k % 3) * 0.3 * s, z);
        it.rotation.set(-0.35 - (k % 3) * 0.32, (k * Math.PI * 2) / 7 + i, 0, "YXZ");
        it.scale.setScalar(s);
        it.updateMatrix();
        mesh.setMatrixAt(i * 7 + k, it.matrix);
      }
    });
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    jungle.add(mesh);
    return mesh;
  });
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1, x = side * (3.9 + spot(i, 0.7) * 1.4), z = 2 - i * 3.2;
    add(jungle, new THREE.CylinderGeometry(0.07, 0.07, 9, 6), greens[3], [x, 10.4, z], [0, 0, side * 0.06]);
    for (let k = 0; k < 4; k++) add(jungle, ball(0.22), greens[(i + k) % 3], [x + (k % 2 ? 0.18 : -0.18), 6.6 + k * 1.3, z]);
  }
  for (let i = 0; i < 20; i++) {
    const x = (i % 2 ? 1 : -1) * (3.7 + spot(i, 0.618) * 1.6), z = 7 - i * 2.2, color = ["#ff5aa0", "#ffd23f", "#ff7a3a", "#b46ae0"][i % 4];
    for (let k = 0; k < 5; k++) add(jungle, ball(0.17), paint(color), [x + Math.sin(k * 1.257) * 0.24, 0.75, z + Math.cos(k * 1.257) * 0.24]);
    add(jungle, ball(0.14), paint("#fff27a"), [x, 0.82, z]);
    add(jungle, block(0.07, 0.75, 0.07, 0.02), greens[0], [x, 0.37, z]);
  }
  const root = put(new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.2, 8, 18, Math.PI), barks[1]));
  // A thick dark bush for things that look back.
  const bush = put(new THREE.Group());
  add(bush, ball(3.4), paint("#0f3a26"), [0, 1.6, -0.8]).scale.set(1.3, 0.9, 0.6);
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4, r = 1.6 + spot(i, 0.618) * 2.3, y = 2 + Math.cos(a) * r * 0.75;
    if (Math.abs(Math.sin(a) * r) < 1.7 && Math.abs(y - 2.4) < 0.75) continue;
    add(bush, new THREE.SphereGeometry(1, 10, 6), greens[i % 4], [Math.sin(a) * r * 1.15, Math.max(0.2, y), 0.9 + spot(i, 0.37) * 0.7], [0.6 + spot(i, 0.3), 0, a]).scale.set(0.42, 0.9, 0.09);
  }
  const stare = [-1, 1].map((s) => {
    const eye = put(new THREE.Group());
    add(eye, ball(0.5), new THREE.MeshBasicMaterial({ color: "#4dff6a", toneMapped: false }), [0, 0, 0]).scale.z = 0.35;
    add(eye, ball(0.34), glow("#0d2413"), [0, 0, 0.12]).scale.set(0.4, 1.15, 0.3);
    add(eye, ball(0.1), glow("#ffffff"), [0.13, 0.18, 0.21]);
    eye.userData.side = s;
    return eye;
  });
  const birds = Array.from({ length: 9 }, (_, i) => {
    const bird = put(new THREE.Group()), wings: THREE.Group[] = [], skin = paint(["#ff4f4f", "#3f8fff", "#ffc21f"][i % 3]);
    add(bird, ball(0.32), skin, [0, 0, 0]).scale.set(0.85, 0.85, 1.4);
    add(bird, ball(0.24), skin, [0, 0.18, 0.42]);
    add(bird, new THREE.ConeGeometry(0.09, 0.26, 6), paint("#ffb52e"), [0, 0.15, 0.7], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) { const wing = new THREE.Group(); wing.position.x = s * 0.22; add(wing, block(0.85, 0.07, 0.42, 0.03), paint("#7fe0c0"), [s * 0.42, 0, 0]); bird.add(wing); wings.push(wing); }
    return { bird, wings };
  });

  // The rope bridge, over a gap full of mist.
  const bridge = put(new THREE.Group()), woods = [paint("#b07a48"), paint("#96633a")], rope = paint("#e0c08a");
  const sag = (z: number) => -1.5 * (1 - (z / 13) ** 2);
  for (let i = 0; i < 37; i++) add(bridge, block(3.6, 0.16, 0.55, 0.04), woods[i % 2], [Math.sin(i * 5) * 0.08, sag(-13 + i * 0.72) - 0.08, -13 + i * 0.72], [0, Math.sin(i * 3) * 0.05, 0]);
  for (const x of [-1.85, 1.85]) for (let i = 0; i < 13; i++) {
    const z = -13 + i * 2.1, slope = (sag(z + 2.1) - sag(z)) / 2.1;
    add(bridge, block(0.13, 1.6, 0.13, 0.04), rope, [x, sag(z) + 0.8, z]);
    if (i < 12) for (const y of [1.6, 0.8]) add(bridge, new THREE.CylinderGeometry(0.06, 0.06, 2.16, 7), rope, [x, (sag(z) + sag(z + 2.1)) / 2 + y, z + 1.05], [Math.PI / 2 - Math.atan(slope), 0, 0]);
  }
  const cliff = put(new THREE.Group());
  for (const s of [-1, 1]) {
    add(cliff, new THREE.BoxGeometry(60, 40, 24), paint("#9a7a5a", { flatShading: true }), [0, -20.1, s * 25.2]);
    add(cliff, new THREE.BoxGeometry(60, 0.6, 24.3), paint("#5cc050"), [0, -0.28, s * 25.2]);
  }
  for (let i = 0; i < 16; i++) {
    const x = (i % 2 ? 1 : -1) * (4 + spot(i, 0.618) * 14), z = -16 - spot(i, 0.37) * 10;
    add(cliff, new THREE.CylinderGeometry(0.5, 0.8, 12, 8), barks[i % 2], [x, 6, z]);
    for (let k = 0; k < 3; k++) add(cliff, ball(2.6), greens[(i + k) % 4], [x + (k - 1) * 1.9, 11 + (k % 2) * 1.5, z]).scale.y = 0.6;
    add(cliff, ball(1.5), greens[i % 4], [x * 0.8 + 1, 0.6, -14.5]).scale.y = 0.8;
  }
  const mist = Array.from({ length: 18 }, (_, i) => put(new THREE.Mesh(ball(3.2 + (i % 3)), new THREE.MeshBasicMaterial({ color: i % 2 ? "#ffffff" : "#e2f5f0", transparent: true, opacity: 0.75, fog: false }))));

  // The cave. The mouth is towards +z, the wall with the ear at z = -5.
  const cave = put(new THREE.Group()), stone = new THREE.MeshStandardMaterial({ map: speckles("#6a6480", ["#5d5773", "#777090", "#524d68"], [4, 4]), roughness: 1, side: THREE.DoubleSide }), lump = paint("#625c7a", { flatShading: true });
  add(cave, new THREE.PlaneGeometry(26, 24), new THREE.MeshStandardMaterial({ map: speckles("#7a6f80", ["#6c6274", "#887d8e", "#5f5668"], [6, 6]), roughness: 1 }), [0, 0, 6.9], [-Math.PI / 2, 0, 0]).castShadow = false;
  /** An ear, seen from the front: round at the top, small at the lobe. */
  const ear = (s: number, at: [number, number]) => {
    const path = new THREE.Path(), q = (x: number, y: number): [number, number] => [at[0] + x * s, at[1] + y * s];
    path.moveTo(...q(-0.55, -0.6));
    path.bezierCurveTo(...q(-0.5, -0.4), ...q(-0.12, -0.35), ...q(-0.2, -0.05));
    path.bezierCurveTo(...q(-0.28, 0.2), ...q(-0.7, 0.2), ...q(-0.68, 0.65));
    path.bezierCurveTo(...q(-0.65, 1.5), ...q(0.95, 1.6), ...q(0.98, 0.55));
    path.bezierCurveTo(...q(1, 0), ...q(0.5, -0.25), ...q(0.42, -0.75));
    path.bezierCurveTo(...q(0.35, -1.4), ...q(-0.6, -1.35), ...q(-0.55, -0.6));
    return path;
  };
  const EAR: Vec = [0, 3.1, -5];
  const wall = new THREE.Shape([[-13, 0], [13, 0], [13, 12], [-13, 12]].map(([x, y]) => new THREE.Vector2(x, y)));
  wall.holes.push(ear(1.35, [0, 3.1]));
  const wallSkin = new THREE.MeshStandardMaterial({ color: "#6a6480", roughness: 1 });
  add(cave, new THREE.ExtrudeGeometry(wall, { depth: 0.8, bevelEnabled: false, curveSegments: 20 }), wallSkin, [0, 0, -5.8]);
  const rimSkin = new THREE.MeshStandardMaterial({ color: "#9a94c0", roughness: 0.8, emissive: "#3fa8ff", emissiveIntensity: 0.5 });
  const rim = new THREE.Shape(ear(1.62, [0, 3.1]).getPoints(20));
  rim.holes.push(ear(1.33, [0, 3.1]));
  add(cave, new THREE.ExtrudeGeometry(rim, { depth: 0.25, bevelEnabled: false }), rimSkin, [0, 0, -5]);
  const bend = new THREE.CatmullRomCurve3([[-0.36, 0.72], [-0.1, 1.05], [0.4, 0.98], [0.62, 0.55], [0.42, 0.08], [0.12, -0.3], [0.05, -0.65]].map(([x, y]) => new THREE.Vector3(x * 1.35, 3.1 + y * 1.35, -5.15)));
  const fold = put(new THREE.Mesh(new THREE.TubeGeometry(bend, 40, 0.13, 8), rimSkin)); // The ridge inside an ear.
  const arch = new THREE.Shape([[-13, -0.2], [13, -0.2], [13, 12], [-13, 12]].map(([x, y]) => new THREE.Vector2(x, y))), gap = new THREE.Path();
  [[-3.4, -0.1], [-4, 2.4], [-3.2, 5], [-1.4, 6.5], [1.1, 6.7], [3.3, 5.2], [4.1, 2.6], [3.5, -0.1]].forEach(([x, y], i) => (i ? gap.lineTo(x, y) : gap.moveTo(x, y)));
  gap.closePath();
  arch.holes.push(gap);
  add(cave, new THREE.ExtrudeGeometry(arch, { depth: 1.4, bevelEnabled: false }), wallSkin, [0, 0, 13]);
  for (const s of [-1, 1]) add(cave, new THREE.PlaneGeometry(20, 12), stone, [s * 6.4, 6, 4], [0, s * -Math.PI / 2, 0]);
  add(cave, new THREE.PlaneGeometry(14, 20), stone, [0, 9, 4], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 44; i++) {
    const s = i % 2 ? 1 : -1, z = -4.6 + spot(i, 0.618) * 17, high = i % 3 === 0, r = 0.7 + spot(i, 0.43) * 1.1;
    add(cave, new THREE.IcosahedronGeometry(r, 0), lump, high ? [(spot(i, 0.77) - 0.5) * 11, 9, z] : [s * (6.3 + spot(i, 0.2) * 0.4), spot(i, 0.31) * 8, z], [i, i * 2, 0]);
  }
  for (let i = 0; i < 10; i++) add(cave, new THREE.ConeGeometry(0.4, 1.8 + (i % 3) * 0.6, 7), lump, [(spot(i, 0.618) - 0.5) * 10, 8, -3 + i * 1.6], [Math.PI, 0, 0]);
  const plug = put(new THREE.Group()); // Before anyone has noticed the hole, it is only wall.
  add(plug, new THREE.BoxGeometry(7, 6.6, 0.4), wallSkin, [0, 3.3, -4.6]);
  for (let i = 0; i < 9; i++) add(plug, new THREE.IcosahedronGeometry(0.8 + (i % 3) * 0.3, 0), lump, [-3 + (i % 3) * 3, 1 + Math.floor(i / 3) * 2.2, -4.5], [i, i, 0]);
  const shine = put(new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: "#7fd8ff", toneMapped: false })));
  const blue = put(new THREE.PointLight("#5fc0ff", 0, 26, 1.4)), green = put(new THREE.PointLight("#5fff7a", 0, 24, 1.4)), lantern = put(new THREE.PointLight("#ffd9a0", 0, 26, 1.2));

  // Where the jungle ends and the water starts.
  const shore = put(new THREE.Group());
  add(shore, new THREE.PlaneGeometry(200, 40), new THREE.MeshStandardMaterial({ map: speckles("#f4dca0", ["#ecd090", "#fbe8b8", "#e6c884"], [30, 6]), roughness: 1 }), [0, 0, 14], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(shore, new THREE.PlaneGeometry(400, 200), paint("#2fb0d8", { roughness: 0.15 }), [0, -0.12, -100], [-Math.PI / 2, 0, 0]).castShadow = false;
  const foam = Array.from({ length: 26 }, (_, i) => add(shore, ball(0.8), paint("#ffffff"), [(i - 12.5) * 1.1, -0.05, -5.8]));
  for (let i = 0; i < 24; i++) add(shore, block(1.8 + (i % 3), 0.05, 0.12, 0.02), glow("#a8ecff"), [(spot(i, 0.618) - 0.5) * 46, -0.05, -10 - i * 2.4]).castShadow = false;
  for (const [x, z, r] of [[-24, -70, 9], [20, -84, 13]]) add(shore, ball(r), greens[1], [x, -1, z]).scale.y = 0.5;
  const boat = put(new THREE.Group()), hull = paint("#e8463f", { roughness: 0.45 });
  add(boat, block(4.4, 0.3, 6.6, 0.1), paint("#c98a4a"), [0, 0.1, 0]);
  for (const x of [-1, 1]) { add(boat, block(0.3, 1.5, 6.6, 0.1), hull, [x * 2.25, 0.5, 0], [0, 0, x * -0.18]); add(boat, block(0.4, 0.2, 6.7, 0.07), paint("#ffffff"), [x * 2.4, 1.25, 0]); }
  add(boat, block(4.8, 1.5, 0.3, 0.1), hull, [0, 0.5, 3.3]);
  add(boat, block(5, 0.2, 0.42, 0.07), paint("#ffffff"), [0, 1.25, 3.35]);
  add(boat, block(4.6, 1.5, 0.3, 0.1), hull, [0, 0.5, -3.3]);

  const air = (top: string, low: string, sun: string, power: number, fill: number, near = 14, far = 75) => {
    w.reset("day", X);
    w.clouds.visible = false;
    w.sky.material.uniforms.top.value.set(top);
    w.sky.material.uniforms.low.value.set(low);
    w["sun"].color.set(sun);
    w["sun"].intensity = power;
    w["fill"].intensity = fill;
    w.scene.fog = new THREE.Fog(low, near, far);
  };
  /** Sunlight down the path from our side, so the trees do not shade the faces. */
  const along = () => {
    w["sun"].position.set(X + 3, 17, 30);
    w["sun"].target.position.set(X, 0, -4);
  };
  const wild = (uneasy = 0) => {
    if (uneasy) air("#3f8f9a", "#a8d8b0", "#e8f4d0", 2.1, 1.35);
    else air("#4fb8e8", "#d8f4b8", "#fff0c0", 2.7, 1.45);
    along();
    lay(jungle, [0, 0, 0]);
    leaves.forEach((mesh) => mesh.position.set(0, 0, 0));
  };
  const rustle = (t: number, much: number) => leaves.forEach((mesh, i) => mesh.position.set(Math.sin(t * 34 + i * 2) * 0.09 * much, Math.sin(t * 41 + i) * 0.05 * much, 0));
  /** bright: the hole is shining. */
  const inside = (bright: number, closed = false) => {
    air("#4fb8e8", "#d8f4b8", "#c8d0ff", 1, 0.85, 30, 90);
    cave.visible = true;
    plug.visible = closed;
    rimSkin.emissiveIntensity = 0.15 + bright * 0.9;
    shine.visible = fold.visible = !closed;
    shine.position.set(0, 3.1, -6.4);
    (shine.material as THREE.MeshBasicMaterial).color.set("#1d3a5a").lerp(new THREE.Color("#8fe0ff"), bright);
    blue.visible = green.visible = lantern.visible = true;
    blue.position.set(0, 3.2, -3.4);
    blue.intensity = bright * 26;
    green.intensity = 0;
    lantern.position.set(1.5, 5, 6);
    lantern.intensity = 26;
  };
  /** Trees outside the cave mouth. */
  const jungleBeyond = () => lay(jungle, [0, 0, 29], [0, Math.PI, 0]);
  const CYAN = "#7ff0ff", GOLD = "#ffe45a", RED = "#ff5a5a", PINK = "#ff8ad0";

  return [
    // In this jungle, you hear your echo before you talk.
    (t, p) => {
      wild();
      const go = clamp(p * 2.2), z = mix(-8, -2, go);
      hero(0, z).mood(p > 0.5 ? "scared" : "happy");
      if (go < 1) girl.run(t, 9, 0.55);
      else girl.head.rotation.set(0, Math.sin(t * 5) * 0.3, 0.15);
      sound([-5, 4.4, -12], [0.4, 2.3, 1.5], (p - 0.3) * 1.7, CYAN, [0.4, 2.7], 6);
      look([mix(1.6, 0.4, p), 2.4, 7 - p * 0.6], [0, 2.3, -3], 52);
    },
    // "Ouch," said the jungle, in my voice. Then I hit my toe.
    (t, p) => {
      wild();
      if (p < 0.56) {
        rustle(t, p < 0.35 ? 1 : 0.3);
        hero(0, mix(-6.5, -2.5, p * 1.8)).mood("calm").run(t, 8, 0.5);
        girl.head.rotation.y = 0.35;
        sound([5, 4.2, -12], [-0.5, 2.4, 1.5], p * 2.3, RED, [0.4, 2.7], 6);
        look([-1.2, 2.3, 6], [0, 2.3, -3], 52, p < 0.35 ? 0.04 : 0, t);
      } else {
        const hop = Math.abs(Math.sin(t * 8.5));
        lay(root, [-1.25, 0, -0.5], [0, 0.5, 0]);
        hero(0.1, 0.2, 0.25, hop * 0.5).mood("scared").reach(1.15, 1.35);
        girl.legs[1].rotation.x = -1.35;
        girl.arms[0].rotation.z = 0.4;
        girl.rotation.z = Math.sin(t * 8.5) * 0.09;
        look([0.8, 1.9, 6.6 - p * 0.6], [-0.1, 1.9, 0], 50);
      }
    },
    // "The echoes here come first," said my aunt.
    (t, p) => {
      wild();
      guide(0, 0, 0.1).mood("happy").reach(1.25, 1.45);
      aunt.arms[0].rotation.z = 0.5;
      aunt.arms[1].rotation.z = -0.55 + Math.sin(t * 22) * 0.1;
      aunt.head.rotation.set(p > 0.5 ? 0.22 : -0.1, p > 0.5 ? 0 : Math.sin(t * 5) * 0.45, 0);
      lay(notes, [-0.15, 1.85, 1.2], [0.75, 0, 0], 1);
      lay(pencil, [0.22 + Math.sin(t * 22) * 0.12, 1.98, 1.32], [0.3, 0, -0.5]);
      hero(-2.1, -1.8, 0.5).mood("calm");
      look([mix(-0.7, 0.4, p), 3, mix(6.4, 5.2, p)], [-0.15, 2.55, 0], 50);
    },
    // "Yum, banana," it said. A banana fell on my head.
    (t, p) => {
      wild();
      if (p < 0.72) {
        const fall = clamp((p - 0.4) * 6), off = clamp((p - 0.567) * 7);
        rustle(t, p < 0.3 ? 0.8 : 0);
        sound([-4.6, 5.5, -9], [0.3, 2.5, 2], p * 2.4, GOLD, [0.4, 2.5], 6);
        hero(0, 0, 0, off > 0 ? Math.sin(off * Math.PI) * -0.12 : 0).mood(off > 0 ? "scared" : "calm").reach(off * 0.5);
        girl.head.rotation.set(p < 0.4 ? -0.2 : off * 0.2, p < 0.4 ? -0.4 : 0, 0);
        if (p > 0.4) lay(banana, [off * 0.55, fall < 1 ? mix(8, 3.35, fall * fall) : 3.35 + Math.sin(off * Math.PI * 0.8) * 0.8, 0.2 + off * 0.6], [0, 0, t * 7], 1.1);
        look([0.5, 2.7, 6.4], [0, 2.7, 0], 50);
      } else {
        const bite = Math.sin(t * 13);
        hero(0, 0, 0.1).mood("laugh").reach(0.2, 1.75 + bite * 0.05);
        girl.arms[1].rotation.z = -0.5;
        girl.head.rotation.x = bite * 0.07;
        lay(banana, [0.42, 2.02 + bite * 0.04, 0.98], [0, -0.3, 0.9], 0.95);
        look([0.4, 2.5, 4.9], [0, 2.3, 0], 46);
      }
    },
    // "Bad kitty!" it said. But we don't have a kitty.
    (t, p) => {
      wild();
      const ask = p > 0.48, up = ease((p - 0.5) * 5);
      hero(-1.05, 0, ask ? 0.75 : 0.1).mood(ask ? "calm" : "scared");
      guide(1.1, -0.2, ask ? -0.75 : -0.1).mood(ask ? "calm" : "scared");
      if (!ask) { sound([0, 5.5, -14], [0, 2.8, 2.5], p * 2.6, PINK, [0.4, 3.2], 6); rustle(t, 0.8); for (const who of [girl, aunt]) who.head.rotation.y = Math.sin(t * 7) * 0.4; }
      else for (const who of [girl, aunt]) {
        who.reach(0.75 * up);
        who.arms[0].rotation.z = -0.85 * up;
        who.arms[1].rotation.z = 0.85 * up;
        who.head.rotation.z = Math.sin(t * 3) * 0.12 + 0.12;
        who.position.y = Math.max(0, Math.sin((p - 0.5) * 22)) * 0.06;
      }
      look([mix(-0.6, 0.4, p), 2.5, ask ? 6.6 : 7.8], [0, 2.4, 0], 52);
    },
    // Then it screamed. "Run!"
    (t, p) => {
      wild(1);
      const go = clamp((p - 0.18) * 1.3);
      rustle(t, p > 0.15 ? 2 : 0);
      sound([0, 5, -16], [0, 2.8, 4.5], (p - 0.12) * 2.1, RED, [0.6, 5], 7, 0, 0.11);
      birds.forEach(({ bird, wings }, i) => {
        if (go <= 0) return;
        const s = i % 2 ? 1 : -1;
        lay(bird, [s * mix(5.5, 1 + (i % 4) * 0.9, go), mix(5, 5.4 + (i % 3) * 1.2, go) + Math.sin(t * 9 + i) * 0.2, mix(-10 - i, 4 + (i % 3), go)], [-0.15, s * -0.3, 0], 1.05);
        wings.forEach((wing, k) => (wing.rotation.z = (k ? 1 : -1) * Math.sin(t * 34 + i) * 0.8));
      });
      const stiff = Math.sin(t * 40) * 0.025;
      hero(-0.95 + stiff, 0.2, 0.1).mood("scared").reach(p > 0.15 ? 1.3 : 0.3);
      guide(1 - stiff, -0.3, -0.1).mood("scared").reach(p > 0.15 ? 1.2 : 0.3);
      look([0.3, 2.3, 8.4 - p], [0, 2.9, 0], 54, p > 0.15 && p < 0.5 ? 0.16 : 0.02, t);
    },
    // We looked at the bushes. The bushes looked back.
    (t, p) => {
      wild(1);
      lay(bush, [0, 0, -7]);
      const open = p < 0.55 ? 0 : p > 0.82 && p < 0.86 ? 0.1 : ease((p - 0.55) * 9);
      stare.forEach((eye, i) => { lay(eye, [(i ? 1 : -1) * 0.72, 2.4, -5.9]); eye.scale.set(1, Math.max(0.03, open), 1); eye.visible = p > 0.55; eye.rotation.y = Math.sin(t * 3) * 0.2; });
      if (p < 0.5) {
        hero(-1.15, 0, Math.PI - 0.2).mood("scared");
        guide(1.2, -0.2, Math.PI + 0.2).mood("scared");
        girl.head.rotation.z = Math.sin(t * 4) * 0.12;
        look([0.2, 3.1, 7.4 - t * 0.7], [0, 2.4, -4], 52);
      } else look([mix(0.8, 0, (p - 0.5) * 2), 2.5, mix(1.4, -0.8, ease((p - 0.5) * 1.8))], [0, 2.3, -7], 50);
    },
    // Out came a stone cat, as big as a truck.
    (t, p) => {
      wild(1);
      lay(bush, [4.4, 0, -13], [0, -0.4, 0], 1.3);
      const go = ease(p * 1.25), beat = Math.abs(Math.sin(t * 5));
      prowl(mix(3.4, 0.2, go), mix(-13, -4.5, go), mix(-0.8, 0, go), t, 5, p < 0.8 ? 0.45 : 0);
      rustle(t, 1 - beat);
      hero(-1.4, 3, Math.PI - 0.35).mood("scared").reach(0.6);
      if (p > 0.3) w.puff(((p - 0.3) * 2.4) % 1, X + cat.position.x, cat.position.z + 2, 1.6);
      look([mix(-0.9, 0.2, p), 1.9, 9], [0.2, 3.1, -4], 56, beat < 0.25 ? 0.2 : 0.02, t);
    },
    // "Run!" I yelled. Right on time.
    (t, p) => {
      wild(1);
      if (p < 0.34) {
        hero(-0.85, 0, mix(Math.PI, 0, ease(p * 5))).mood("angry").reach(2.1);
        guide(1.1, -0.4, mix(Math.PI, 0, ease((p - 0.06) * 5))).mood("scared").reach(1.7);
        prowl(0, -8.5, 0, t, 6, 0.4);
        look([-0.3, 2.4, 5.2], [0, 2.7, -2], 54, 0.05, t);
      } else {
        const z = -14 + (t - 0.8) * 8;
        hero(-1, z + 1.2).mood("scared").run(t, 19, 1.15);
        guide(1.05, z).mood("scared").run(t + 0.08, 17, 1.1);
        prowl(0, z - 6.2, 0, t, 10, 0.75);
        rustle(t, 1);
        look([0.4, 1.6, z + 8.8], [0, 2.9, z - 2], 58, 0.1, t);
      }
    },
    // I listened for my next echo.
    (t, p) => {
      air("#5fc0e0", "#e2f5e8", "#fff0d0", 2.5, 1.3, 26, 90);
      const swing = Math.sin(t * 5) * 0.09, z = mix(-5, 5, p);
      lay(bridge, [0, 0, 0], [0, 0, swing]);
      cliff.visible = true;
      mist.forEach((one, i) => { lay(one, [(spot(i, 0.618) - 0.5) * 44 + t, -12 + (i % 3) * 1.3, -10 + spot(i, 0.37) * 20]); });
      hero(-0.75, z, 0, sag(z)).mood("scared").run(t, 17, 1.05);
      girl.arms[1].rotation.set(-2.7, 0, 0.12);
      girl.head.rotation.set(0, 0.3, -0.25);
      guide(0.85, z - 1.7, 0, sag(z - 1.7)).mood("scared").run(t, 16, 1);
      prowl(0, z - 9, 0, t, 9, 0.6, 1, 0.8);
      cat.position.y += sag(z - 9);
      look([mix(2.2, 0.6, p), sag(z) + 2.9, z + 7.6], [0, sag(z) + 2.2, z - 2], 56, 0.08, t);
      w.camera.rotateZ(swing * 0.6);
    },
    // There wasn't one.
    (t, p) => {
      wild(1);
      const slow = 1 - clamp(p * 1.6), z = mix(-5, -0.5, ease(p * 1.4));
      hero(0, z).mood("scared").run(t, 11, 0.8 * slow);
      girl.arms[1].rotation.set(-2.6, 0, 0.12);
      girl.head.rotation.set(0, Math.sin(t * 2.4) * 0.35, 0);
      // Rings that stop in the air, thin out and are gone.
      sound([-3.5, 4.6, -9], [1.5, 2.8, 2], Math.min(p * 2, 0.62), CYAN, [0.4, 2.6], 4);
      hoops.forEach((hoop) => ((hoop.material as THREE.MeshBasicMaterial).opacity *= 1 - clamp((p - 0.3) * 3)));
      look([0.5, 2.5, 7.6 - p * 0.8], [0, 2.3, -1.5], 52);
    },
    // Did that mean I was never going to talk again?
    (t, p) => {
      wild(1);
      hero(0, 0, mix(-0.9, 0.6, p)).mood("sad").reach(0.1, 1.95);
      girl.arms[1].rotation.z = -0.62;
      girl.head.rotation.set(-0.22, Math.sin(t * 2) * 0.2, 0);
      const a = mix(-0.55, 0.35, p);
      look([Math.sin(a) * 5.6, mix(4.2, 2.6, p), Math.cos(a) * 5.6], [0, 2.4, 0], 52);
    },
    // We hid in a cave. It had no way out.
    (t, p) => {
      inside(0, true);
      if (p < 0.52) {
        const z = mix(11, 2.6, p * 1.9);
        jungleBeyond();
        hero(-0.9, z, Math.PI).mood("scared").run(t, 17, 1);
        guide(1, z + 1.1, Math.PI).mood("scared").run(t, 16, 1);
        look([mix(-1.4, -0.4, p), 2.7, -3.6], [0, 2.5, 8], 60, 0.04, t);
      } else {
        const pat = Math.sin(t * 14) * 0.25;
        hero(-1.1, -3.1, Math.PI).mood("scared").reach(1.7 + pat, 1.7 - pat);
        guide(1.2, -3.2, Math.PI).mood("scared").reach(1.9 - pat, 1.9 + pat);
        if (p > 0.8) { girl.rotation.y = 0.2; girl.reach(0.4); }
        look([0.5, 2.8, mix(5, 3.9, p)], [0, 2.6, -4], 54);
      }
    },
    // The green eyes came closer.
    (t, p) => {
      inside(0, true);
      jungleBeyond();
      const near = ease(p * 1.1);
      lantern.intensity = 14;
      prowl(0, mix(26, 13.6, near), Math.PI, t, 5, 0.35, 1, 1.08);
      green.position.set(0, 4, 10.5);
      green.intensity = near * 26;
      catEyes.forEach((eye) => eye.scale.setScalar(1 + near * 0.25));
      hero(-1.5, 2.8, 0).mood("scared").reach(0.6 + Math.sin(t * 30) * 0.05);
      guide(1.6, 2.6, 0).mood("scared").reach(0.6);
      look([mix(-0.5, 0.2, p), 3, -3.2], [0, 3.5, 12], 58, 0.03, t);
    },
    // Then I saw a hole in the wall. It was shaped like an ear.
    (t, p) => {
      const on = ease((p - 0.15) * 2.2);
      inside(on);
      green.position.set(-3, 3, 8);
      green.intensity = 14;
      const back = p > 0.42;
      if (!back) {
        hero(0.9, 1.2, mix(0, -0.9, ease((p - 0.24) * 6))).mood("scared").reach(0.4);
        guide(-2.6, 0, 0.3).mood("scared");
        look([1.1, 2.6, 6.8 - p * 0.8], [0, 2.7, -2], 52);
      } else {
        hero(-1.5, -2.8, Math.PI - 0.6).mood("calm").reach(0.2, 1.2);
        look([mix(1, 0.2, p), 3.1, mix(4.8, 3, ease((p - 0.42) * 1.6))], [-0.25, 3, -5], 54);
      }
    },
    // I looked in. And I saw me, this morning.
    (t, p) => {
      inside(0.55);
      shine.visible = fold.visible = false;
      jungle.visible = true;
      jungle.position.set(0, 0.6, -21);
      w["sun"].intensity = 2;
      twin.at(0.1, mix(-13.5, -17.5, p), Math.PI + (p > 0.6 ? 0.5 : 0), 0.6).mood("happy").run(t, 9, 0.55);
      if (p > 0.6) twin.head.rotation.y = 0.7;
      const inch = ease(p * 1.3);
      hero(-1.35, -3.3, Math.PI - 0.35).mood("scared").reach(1.2);
      look([mix(1.1, 0.25, inch), 3.2, mix(2.2, -1.5, inch)], [0, 3, -8], 50);
    },
    // The jungle never made those echoes. It was me, warning myself.
    (t, p) => {
      inside(0.8);
      const turn = ease((p - 0.45) * 3.4);
      hero(mix(-0.2, 0.55, ease(p * 2)), mix(-3.4, -1.2, ease(p * 1.6)), mix(Math.PI + 0.3, 0, turn)).mood(p > 0.68 ? "happy" : "scared").reach(p > 0.72 ? 1.5 : 0.2, 0.2);
      if (p > 0.72) girl.arms[0].rotation.z = 0.95;
      blue.position.set(-1.2, 3.8, -2);
      lantern.position.set(1, 3.6, 5);
      look([mix(-0.9, 0.3, p), 2.8, mix(5.8, 3.9, p)], [mix(0, 0.35, p), 2.65, -2], 50);
    },
    // So I shouted into it. "Ouch! Yum, banana! Run!"
    (t, p) => {
      inside(1);
      const word = p < 0.52 ? 0 : p < 0.76 ? 1 : 2, since = p - [0.33, 0.52, 0.78][word], color = [RED, GOLD, CYAN][word];
      if (p < 0.52) {
        // From the side, so the mouth and the hole are both in the picture.
        hero(1.3, -3.1, Math.PI + 0.75).mood(p > 0.3 ? "angry" : "calm").reach(p > 0.28 ? 2 : 0.5);
        girl.arms[0].rotation.z = 0.3;
        girl.arms[1].rotation.z = -0.3;
        sound([0.8, 2.6, -3.6], [-0.05, 3.1, -5.8], since * 4.5, color, [0.25, 1.25], 6, 0, 0.13);
        look([mix(-3.8, -3.2, p), 2.9, mix(3, 2, p)], [0.55, 2.75, -3.8], 52);
      } else {
        hero(-0.15, -1.3, Math.PI + (word === 1 ? 0.35 : -0.25)).mood("angry").reach(2.05);
        girl.arms[0].rotation.z = 0.35;
        girl.arms[1].rotation.z = -0.35;
        girl.rotation.x = -0.08 * Math.sin(clamp(since * 8) * Math.PI);
        sound([-0.1, 2.7, -2], [0.05, 3.1, -6], since * 4.2, color, [0.3, 1.45], 6, 0, 0.12);
        look([mix(2.8, 1.8, p), 3.4, mix(5, 4, p)], [0, 2.9, -4], 54, word === 2 ? 0.09 : 0.02, t);
      }
    },
    // One echo left. I turned around. "Bad kitty!"
    (t, p) => {
      inside(1);
      if (p < 0.45) {
        const turn = ease((p - 0.18) * 4);
        prowl(0, 30, Math.PI, t, 1, 0);
        cat.visible = false;
        hero(0.2, -1.6, mix(Math.PI, 0, turn)).mood("angry").reach(0.2);
        green.position.set(0, 4, 4);
        green.intensity = 22;
        look([0.2, 2.6, mix(4.4, 2.8, p * 2)], [0.15, 2.6, -2], 50);
      } else {
        const q = (p - 0.45) / 0.55, shout = clamp((q - 0.12) * 1.3);
        jungleBeyond();
        prowl(0.5, 9.2, Math.PI, t, 2, 0, mix(1, 0.2, shout));
        green.position.set(0.5, 5, 4);
        green.intensity = 9;
        lantern.position.set(-3, 5, 1);
        hero(-0.95, 2.4, 0.35).mood("angry").reach(0.2, 1.62);
        for (let k = 0; k < 4; k++) sound(k ? [[-5, 1, 6], [5, 2, 3], [-4, 7, 8]][k - 1] as Vec : [-0.6, 2.6, 3.2], k ? [[4, 7, 7], [-4, 6, 6], [4, 3, 4]][k - 1] as Vec : [0.5, 4.2, 8], shout * 1.6 - (k ? 0.3 : 0), [PINK, GOLD, CYAN, RED][k], [0.35, 1.5], 5, k * 5, 0.12);
        look([mix(1.4, 0.8, q), 2.9, -4], [-0.1, 3.5, 7], 60, shout > 0 ? 0.1 : 0, t);
      }
    },
    // And the cat sat down.
    (t, p) => {
      inside(0.8);
      const down = clamp((p - 0.12) * 3.2), sit = down * down;
      cat.at(0.3, 0.4, 0);
      pose(sit, mix(0.6, 0, down), ease((p - 0.3) * 4));
      cat.position.y = p > 0.43 && p < 0.55 ? Math.sin((p - 0.43) * 26) * 0.2 : 0;
      cat.head.rotation.x = 0.1 + sit * 0.08;
      cat.head.rotation.z = Math.sin(t * 3) * 0.06 * sit;
      tail.rotation.z = Math.sin(t * 6) * 0.3;
      if (p > 0.43) w.puff((p - 0.43) * 1.9, X, 1.4, 1.2);
      hero(-2.1, 3.4, 0.5).mood("scared").reach(0.2, 1.2);
      lantern.position.set(2, 6, 9.5);
      lantern.intensity = 60;
      w["fill"].intensity = 1.1;
      look([mix(1.2, 0.3, p), 3.2, 12.2], [-0.1, 3.7, 1], 56, p > 0.43 && p < 0.62 ? 0.3 : 0, t);
    },
    // It purred all the way to our boat.
    (t, p) => {
      wild();
      const z = -5 + t * 2.2, buzz = Math.sin(t * 60) * 0.02;
      hero(-1.1, z + 1.4, 0.05).mood("laugh").run(t, 9, 0.6);
      guide(1.2, z + 0.7, -0.05).mood("happy").run(t, 8, 0.55);
      prowl(buzz, z - 5.2, 0, t, 9, 0.5, 0);
      cat.head.rotation.z = Math.sin(t * 4.5) * 0.14;
      catEyes.forEach((eye) => (eye.scale.y = 0.35));
      look([mix(1.4, -0.4, p), 2.6, z + 9.4], [0, 3, z - 2], 54);
    },
    // Then the jungle spoke again. My voice. But very old.
    (t, p) => {
      air("#8a6ac0", "#ffc89a", "#ffc08a", 2.3, 1.2, 14, 70);
      along();
      lay(jungle, [0, 0, 0]);
      leaves.forEach((mesh) => mesh.position.set(0, 0, 0));
      if (p < 0.5) {
        hero(0.1, 1.4, mix(0.3, Math.PI, ease(p * 4))).mood("scared").reach(0.1);
        sound([0, 4.4, -22], [0, 3, 3], p * 1.9, "#ffe0a0", [0.8, 4.6], 5, 0, 0.17);
        look([mix(1.5, 0.6, p), 2.7, 8.4 - p], [0, 3, -5], 54);
      } else {
        hero(0, 0, mix(0.5, 0.05, p)).mood("scared").reach(0.1, p > 0.7 ? 1.9 : 0.2);
        if (p > 0.7) girl.arms[1].rotation.z = -0.6;
        sound([0, 4, -14], [0, 2.7, 3], (p - 0.42) * 1.9, "#ffe0a0", [0.8, 3.8], 5, 0, 0.17);
        look([0.3, 2.6, mix(6.4, 4.4, p)], [0, 2.4, 0], 48);
      }
    },
    // "Whatever you do," it said, "don't take the cat home."
    (t, p) => {
      air("#8a6ac0", "#ffc89a", "#ffc08a", 2.4, 1.3, 50, 200);
      shore.visible = true;
      foam.forEach((one, i) => { one.scale.set(1, 0.25, 0.5); one.position.z = -5.8 + Math.sin(i * 0.9 + t * 2) * 0.3; });
      const bob = Math.sin(t * 2.4) * 0.12, turn = ease((p - 0.36) * 2.6), near = ease((p - 0.6) * 2.4);
      lay(boat, [0, 0.1 + bob, -10], [0, 0, Math.sin(t * 2) * 0.03], 1);
      cat.at(0, -10.1, 0, 0.3 + bob);
      pose(1, 0, 0, true);
      cat.scale.setScalar(0.88);
      cat.head.rotation.z = Math.sin(t * 2.5) * 0.1;
      tail.rotation.z = Math.sin(t * 4) * 0.35;
      hero(-2.1, 0.4, mix(0.25, Math.PI - 0.35, turn)).mood("scared");
      guide(2.2, 0.2, mix(-0.25, -Math.PI + 0.35, turn), 0, false).mood("scared").reach(p > 0.6 ? 2.4 : 0.1);
      aunt.arms[0].rotation.z = p > 0.6 ? 0.3 : 0;
      look([mix(-0.5, 0.2, p), mix(3, 3.6, near), mix(9.6, 2.4, near)], [0, mix(2.9, 4, near), -6], 56);
    },
  ];
}
