// "Who danced best?": a dance-off with no narrator. Everything moves on the beat: 120 a minute, so two a second.
import * as THREE from "three";
import { World, add, ball, block, duck, glow, paint, person, type Actor, type Shot } from "../world";
import { fridge, penguin } from "./fridge-goalie";
import { dragon, goat } from "./goat-king";

const BEAT = 0.5, FLOOR = 0.62, BACK = -3;
const colors = ["#ff3d7f", "#ffd23f", "#2fd6ff", "#8c52ff", "#3dff9a"].map((color) => new THREE.Color(color));
const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** Snaps into each beat, then eases: what makes a move look danced and not floated. */
const snap = (b: number) => Math.floor(b) + 1 - (1 - (b % 1)) ** 3;
/** Left, right, left, right, landing on the beat. */
const swing = (b: number) => Math.cos(snap(b) * Math.PI);
const hop = (b: number) => Math.sin((b % 1) * Math.PI);

type Move = "floss" | "point" | "wave" | "pump" | "spin";
/** Any figure with arms and legs can do every move. b counts beats. */
function dance(actor: Actor, move: Move, b: number, lively = 1) {
  const s = swing(b), h = hop(b), [left, right] = actor.arms, legs = actor.legs;
  actor.position.y += h * 0.16 * lively;
  actor.head.rotation.set(-0.08 + h * 0.16, s * 0.16, s * -0.1);
  if (move === "floss") {
    left.rotation.set(Math.sin(b * Math.PI) * 0.35, 0, s * 0.95);
    right.rotation.set(-Math.sin(b * Math.PI) * 0.35, 0, s * 0.95);
    actor.rotation.z += s * -0.07;
    actor.position.x += s * -0.16;
  }
  if (move === "point") {
    const up = Math.floor(b) % 2;
    right.rotation.set(0, 0, up ? 2.45 : 0.5);
    left.rotation.set(-0.5, 0, up ? -0.4 : -0.9);
    actor.rotation.y += s * 0.3;
    actor.rotation.z += s * 0.08;
  }
  if (move === "wave") {
    left.rotation.z = -1.55 + Math.sin(b * Math.PI) * 0.75;
    right.rotation.z = 1.55 + Math.sin(b * Math.PI) * 0.75;
    actor.position.x += Math.sin(b * Math.PI) * 0.2;
    actor.rotation.z += Math.sin(b * Math.PI) * 0.06;
  }
  if (move === "pump") {
    left.rotation.x = right.rotation.x = -2.5 + h * 0.8;
    actor.position.y += h * 0.22 * lively;
  }
  if (move === "spin") {
    actor.rotation.y += snap(b / 2) * Math.PI * 2;
    left.rotation.z = -1.5; right.rotation.z = 1.5;
    actor.position.y += h * 0.3 * lively;
  }
  legs.forEach((leg, i) => {
    const side = i % 2 ? 1 : -1;
    leg.rotation.x = (move === "floss" ? 0.1 : 0.42) * s * side;
    leg.rotation.z = move === "pump" ? side * h * 0.3 : side * 0.06;
  });
}

export default function townDance(w: World): Shot[] {
  const stage = new THREE.Group(), dark = paint("#262035"), steel = paint("#8d93a6", { metalness: 0.5, roughness: 0.35 });
  add(stage, block(10.4, 0.5, 7, 0.08), dark, [0, 0.28, BACK]);
  const tiles: THREE.MeshStandardMaterial[] = [];
  for (let x = 0; x < 8; x++) for (let z = 0; z < 5; z++) {
    const light = paint("#1a1626", { roughness: 0.3, emissive: "#ffffff", emissiveIntensity: 0.6 });
    add(stage, block(1.18, 0.1, 1.28, 0.05), light, [-4.34 + x * 1.24, 0.56, BACK - 2.68 + z * 1.34]).castShadow = false;
    tiles.push(light);
  }
  const bulbs: THREE.MeshBasicMaterial[] = [];
  for (let i = 0; i < 20; i++) { const bulb = glow("#ffd23f"); add(stage, ball(0.1), bulb, [-4.95 + i * 0.521, 0.34, BACK + 3.55]).castShadow = false; bulbs.push(bulb); }
  const cones: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const x = side * 4.45, y = 1.4 + i * 1.75;
      add(stage, block(1.5, 1.7, 1.2, 0.08), dark, [x, y, BACK - 2.5]);
      for (const [cy, r] of [[-0.25, 0.48], [0.48, 0.24]]) {
        add(stage, new THREE.CylinderGeometry(r + 0.06, r + 0.06, 0.08, 28), steel, [x, y + cy, BACK - 1.88], [Math.PI / 2, 0, 0]);
        cones.push(add(stage, new THREE.SphereGeometry(r, 24, 12), paint("#4a4460"), [x, y + cy, BACK - 1.88]));
      }
    }
    add(stage, block(0.22, 7.6, 0.22, 0.03), steel, [side * 5.3, 3.8, BACK - 2.6]);
    for (let i = 0; i < 9; i++) add(stage, block(0.1, 0.9, 0.1, 0.02), steel, [side * 5.3, 0.9 + i * 0.8, BACK - 2.42], [0, 0, i % 2 ? 0.8 : -0.8]);
  }
  add(stage, block(10.9, 0.26, 0.26, 0.03), steel, [0, 7.5, BACK - 2.6]);
  // Spotlights: a lamp on the bar and a see-through beam that swings with the music.
  const beams = [-3.6, -1.2, 1.2, 3.6].map((x, i) => {
    const beam = new THREE.Group(), light = new THREE.MeshBasicMaterial({ color: colors[i], transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
    add(beam, new THREE.ConeGeometry(1.25, 8.5, 26, 1, true), light, [0, -4.25, 0]).castShadow = false;
    add(beam, new THREE.CylinderGeometry(0.2, 0.28, 0.5, 14), dark, [0, 0, 0]);
    beam.position.set(x, 7.25, BACK - 2.4);
    stage.add(beam);
    return { beam, light };
  });
  const mirror = new THREE.Group();
  add(mirror, new THREE.IcosahedronGeometry(0.72, 2), paint("#e8f0ff", { metalness: 0.7, roughness: 0.15, flatShading: true, emissive: "#8fb4ff", emissiveIntensity: 0.35 }), [0, 0, 0]);
  add(mirror, new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), steel, [0, 1.1, 0]);
  mirror.position.set(0, 6, BACK - 1.2);
  stage.add(mirror);
  const key = new THREE.PointLight("#ffffff", 60, 22, 1.5);
  key.position.set(0, 7, 1);
  stage.add(key);

  const kid = person({ skin: "#d9a066", shirt: "#f2c230", pants: "#3a5a8c", style: "hood", outfit: "hoodie", hair: "#3b2212", size: 0.92 });
  const quack = duck(), kevin = fridge(), pip = penguin(), red = dragon(), king = goat();
  const fans = [["#e573a5", "#d98a2b", "bun"], ["#4a90d9", "#1b1210", "short"], ["#6fcf6a", "#8a3d14", "spiky"], ["#ff8a3c", "#2a1712", "messy"], ["#8c52ff", "#1b1210", "long"]].map(([shirt, hair, style], i) =>
    person({ skin: ["#f3cfa8", "#6f4427", "#d9a066"][i % 3], shirt, pants: "#3a3a54", hair, style: style as "bun", size: 0.95 }));
  const confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.02, 0.1), new THREE.MeshBasicMaterial({ toneMapped: false }), 260);
  for (let i = 0; i < 260; i++) confetti.setColorAt(i, colors[i % 5]);
  const rings = [0, 1, 2].map(() => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
    ring.rotation.x = -Math.PI / 2;
    return ring;
  });
  const sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.045), new THREE.MeshBasicMaterial({ toneMapped: false }), 70);
  for (let i = 0; i < 70; i++) sparks.setColorAt(i, colors[i % 5].clone().lerp(new THREE.Color("#ffffff"), 0.5));
  confetti.frustumCulled = sparks.frustumCulled = false;
  w.cast<THREE.Object3D>(stage, kid, quack, kevin, pip, red, king, confetti, sparks, ...rings, ...fans);

  const tint = new THREE.Color(), spot = new THREE.Object3D();
  /** The lights, the floor and the crowd, all on the beat. */
  const party = (t: number, from: number, around = true) => {
    const b = from + t / BEAT, step = Math.floor(b), hit = 1 - (b % 1);
    w.reset("dusk");
    w.sky.material.uniforms.top.value.set("#0d0b2e");
    w.sky.material.uniforms.low.value.set("#5a2f86");
    stage.visible = true;
    tiles.forEach((tile, i) => {
      const x = Math.floor(i / 5), z = i % 5, on = (x + z + step) % 3 === 0;
      tile.emissive.copy(colors[(x * 2 + z * 3 + step) % 5]);
      tile.emissiveIntensity = on ? 0.55 + hit * 0.75 : 0.14;
    });
    bulbs.forEach((bulb, i) => bulb.color.copy((i + step) % 2 ? colors[1] : tint.set("#7a4a20")));
    cones.forEach((cone, i) => cone.scale.setScalar(1 + hit * 0.16 * (i % 2 ? 0.6 : 1)).setZ(0.45 + hit * 0.35));
    beams.forEach(({ beam, light }, i) => {
      beam.rotation.set(-0.5 + Math.sin(b * 0.8 + i) * 0.12, 0, Math.sin(b * Math.PI / 4 + i * 1.3) * 0.42);
      light.color.copy(colors[(i + Math.floor(b / 2)) % 5]);
      light.opacity = 0.05 + hit * 0.05;
    });
    mirror.rotation.y = b * 0.5;
    key.color.copy(tint.set("#ffffff").lerp(colors[Math.floor(b / 2) % 5], 0.25));
    key.intensity = 45 + hit * 30;
    // The crowd dances along at the back corners, clear of whoever has the floor.
    fans.forEach((fan, i) => {
      if (!around && i > 3) return;
      const side = i % 2 ? 1 : -1, row = Math.floor(i / 2);
      fan.at(side * (2.35 + row * 1.15), BACK - 1.1 - row * 0.5, side * -0.22, FLOOR).mood(i % 3 ? "happy" : "laugh");
      if (i > 3) fan.visible = false;
      dance(fan, (["wave", "pump", "floss", "point"] as const)[(Math.floor(b / 8) + row) % 4], b, 0.7);
    });
    // Rings of light run out from the dancer on every beat.
    rings.forEach((ring, i) => {
      const out = ((b + i) % 3) / 3;
      ring.visible = true;
      ring.position.set(0, FLOOR + 0.03, -1.7);
      ring.scale.setScalar(0.7 + out * 2.6);
      (ring.material as THREE.MeshBasicMaterial).color.copy(colors[(Math.floor((b + i) / 3) + i) % 5]);
      (ring.material as THREE.MeshBasicMaterial).opacity = (1 - out) * 0.85;
    });
    sparks.visible = true;
    for (let i = 0; i < 70; i++) {
      const up = (t * (0.5 + (i % 5) * 0.14) + i * 0.618) % 1;
      spot.position.set(-4.6 + ((i * 0.377) % 1) * 9.2, 0.7 + up * 5.5, BACK - 2 + ((i * 0.731) % 1) * 4);
      spot.rotation.set(0, 0, 0);
      spot.scale.setScalar(Math.sin(up * Math.PI) * (0.6 + (i % 3) * 0.3));
      spot.updateMatrix();
      sparks.setMatrixAt(i, spot.matrix);
    }
    spot.scale.setScalar(1);
    sparks.instanceMatrix.needsUpdate = true;
    return b;
  };
  const rain = (t: number) => {
    confetti.visible = true;
    for (let i = 0; i < 260; i++) {
      const fall = (t * (1.5 + (i % 7) * 0.2) + (i * 0.618) % 1 * 9) % 9;
      spot.position.set(-5 + ((i * 0.377) % 1) * 10 + Math.sin(t * 2 + i) * 0.3, 9 - fall, BACK - 2 + ((i * 0.731) % 1) * 7);
      spot.rotation.set(t * 5 + i, t * 3 + i * 2, 0);
      spot.updateMatrix();
      confetti.setMatrixAt(i, spot.matrix);
    }
    confetti.instanceMatrix.needsUpdate = true;
  };
  /** The shadow duck has wings for neither arms nor legs, so it dances with its whole body. */
  const waddle = (x: number, z: number, b: number, size: number, turn = 0) => {
    quack.at(x, z, turn, FLOOR);
    quack.scale.setScalar(size * (1 + hop(b) * 0.05));
    quack.position.y += hop(b) * 0.4 * size;
    quack.rotation.z = swing(b) * 0.28;
    quack.head.rotation.set(hop(b) * -0.35, swing(b) * 0.4, swing(b) * -0.3);
    quack.legs.forEach((leg, i) => (leg.rotation.x = swing(b) * (i ? 0.8 : -0.8)));
  };
  const clap = (b: number, x: number, z: number, size = 1) => {
    kevin.at(x, z, swing(b) * 0.16, FLOOR);
    kevin.scale.set(size * (1 + hop(b) * 0.04), size * (1 - hop(b + 0.5) * 0.07), size);
    kevin.position.y += hop(b) * 0.3 * size;
    kevin.rotation.z = swing(b) * 0.13;
  };
  const roar = (b: number, x: number, z: number, size: number) => {
    red.at(x, z, swing(b / 2) * 0.25, FLOOR);
    red.angry.visible = false; red.soft.visible = true;
    red.scale.setScalar(size);
    red.position.y += hop(b) * 0.25 * size;
    red.rotation.z = swing(b) * 0.07;
    red.arms.forEach((arm, i) => arm.rotation.set(-1.7 - swing(b + i) * 0.75, 0, (i ? 1 : -1) * 0.3));
    red.legs.forEach((leg, i) => (leg.rotation.x = -clamp(swing(b) * (i ? 1 : -1)) * 0.55));
    red.head.rotation.set(0.1 + hop(b) * 0.28, swing(b) * 0.3, swing(b) * 0.18);
    red.wings.forEach((wing, i) => (wing.rotation.y = (i ? -1 : 1) * hop(b) * 0.7));
    red.neck.rotation.z = swing(b) * -0.14;
  };
  /** The king stands up on his back legs to dance. */
  const royal = (b: number, x: number, z: number, size: number, turn = 0) => {
    king.at(x, z, turn, FLOOR);
    king.scale.setScalar(size);
    king.rotation.order = "YXZ";
    king.rotation.x = -1.02;
    king.position.y += (0.42 + hop(b) * 0.28) * size;
    king.rotation.z = swing(b) * 0.16;
    king.head.rotation.set(1.02 + hop(b) * 0.16, 0, swing(b) * 0.24);
    king.legs.forEach((leg, i) => (leg.rotation.x = i < 2 ? -0.55 + swing(b) * (i ? 0.8 : -0.8) : 0.98 + swing(b) * (i % 2 ? 0.3 : -0.3)));
    king.jaw.rotation.x = hop(b * 2) * 0.3;
  };

  return [
    // Who dances best?
    (t, p) => {
      const b = party(t, 0);
      kid.at(0, -1.2, 0, FLOOR).mood("happy");
      dance(kid, "point", b);
      w.look([Math.sin(p * 2) * 0.8, 3.3, 10.6 - p * 4.2], [0, 2.7, -2], 54);
    },
    // #1 The Duck.
    (t, p) => {
      const b = party(t, 4);
      waddle(Math.sin(b * Math.PI / 4) * 0.45, -1.4, b, 1.3, p > 0.5 ? snap(b / 2) * Math.PI * 2 : 0);
      w.look([Math.sin(t * 1.2) * 0.7, 1.9, 5.8 - p * 0.9], [0, 2.1, -1.4], 50, b % 4 < 0.3 ? 0.05 : 0, t);
    },
    // #2 The Fridge.
    (t, p) => {
      const b = party(t, 12), inside = clamp((b - 16) * 2);
      clap(b, 0, -2, 1.05);
      kevin.door.rotation.y = -inside * (1.75 + swing(b) * 0.25);
      if (inside > 0) {
        pip.at(Math.sin(b * Math.PI / 2) * 0.35, -2 + inside * 1.9, 0, FLOOR);
        pip.scale.setScalar(1.35);
        dance(pip, Math.floor(b) % 8 < 2 ? "pump" : "wave", b);
      }
      w.look([Math.sin(t) * 0.9, 2.5, 7.4 - p], [0, 2.7, -2], 52, b % 4 < 0.3 ? 0.05 : 0, t);
    },
    // #3 The Dragon.
    (t, p) => {
      const b = party(t, 20);
      roar(b, 0, -3.1, 0.98);
      w.look([Math.sin(t * 0.9) * -1.2, 1.7, 9.2 - p * 1.2], [0, 3.9, -2.6], 56, b % 1 < 0.35 ? 0.06 : 0, t);
    },
    // #4 The King.
    (t, p) => {
      const b = party(t, 28);
      royal(b, 0, -1.9, 1.3, p > 0.5 ? snap(b / 4) * Math.PI * 2 : swing(b / 2) * 0.35);
      w.look([Math.sin(t) * 0.8, 2.2, 6.6 - p * 1.1], [0, 2.9, -1.6], 52, b % 4 < 0.3 ? 0.06 : 0, t);
    },
    // Everybody dance! Who won? Comment your number!
    (t, p) => {
      const b = party(t, 36, false);
      rain(t);
      kid.at(0, 0.1, 0, FLOOR).mood("laugh");
      dance(kid, (["floss", "pump", "point", "wave"] as const)[Math.floor(b / 4) % 4], b);
      waddle(-1.55, 0.2, b, 0.8);
      pip.at(1.5, 0.3, 0, FLOOR);
      dance(pip, "wave", b);
      clap(b, -2.45, -2.2, 0.72);
      kevin.door.rotation.y = 0;
      roar(b, 0.3, -4.2, 0.78);
      royal(b, 2.25, -1.5, 0.95, -0.2);
      w.look([Math.sin(t * 0.7) * 1.3, 2.1 + p * 0.4, 7.4 + p * 1.1], [0, 2.7, -2], 64, b % 1 < 0.2 ? 0.04 : 0, t);
    },
  ];
}
