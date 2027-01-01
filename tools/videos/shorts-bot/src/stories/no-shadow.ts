// "Everyone has a shadow except me": one function per scene in the script, in the same order.
// Each gets t (seconds into the scene) and p (0 to 1 through it), and draws that moment from scratch.
import * as THREE from "three";
import { DOOR, KITCHEN, World, beast, duck, giant, monster, person, type Actor, type Shot } from "../world";

const mix = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;

export default function noShadow(w: World): Shot[] {
  const kid = person({ skin: "#d9a066", shirt: "#f2c230", pants: "#3a5a8c", style: "hood", outfit: "hoodie", hair: "#3b2212", backpack: "#d1495b", size: 0.92 });
  kid.traverse((part) => (part.castShadow = false)); // The whole story depends on it.
  const duke = person({ skin: "#f0c090", shirt: "#c0392b", pants: "#2c2c3a", hair: "#8a3d14", style: "spiky", outfit: "jacket", trim: "#f4f1ea", letter: "D", size: 1.12 });
  const mom = person({ skin: "#c98f5c", shirt: "#3fa796", pants: "#4a3a5c", hair: "#2a1712", style: "long", outfit: "stripes", trim: "#e8f5ef", dress: true });
  const grandpa = person({ skin: "#d9a066", shirt: "#6b5b8c", pants: "#4a4038", style: "bald", outfit: "plaid", trim: "#c9b8e8", hair: "#e8e4dc", beard: true, glasses: true });
  const teacher = person({ skin: "#8d5a3b", shirt: "#e8e0d0", pants: "#33415c", hair: "#1b1210", style: "short", outfit: "suit", trim: "#ffffff", glasses: true });
  const girl = person({ skin: "#f3cfa8", shirt: "#e573a5", pants: "#5a4a8c", hair: "#d98a2b", style: "bun", outfit: "overalls", size: 0.9 });
  const boy = person({ skin: "#6f4427", shirt: "#4a90d9", pants: "#3a3a44", hair: "#1b1210", style: "cap", outfit: "stripes", trim: "#f4f1ea", size: 0.95 });
  const wolf = beast("wolf"), bear = beast("bear"), cat = beast("cat"), quack = duck(), big = giant(), beastie = monster();
  w.cast<Actor>(kid, duke, mom, grandpa, teacher, girl, boy, wolf, bear, cat, quack, big, beastie);

  const crowd = (z: number, mood: "happy" | "laugh" | "scared" = "happy") => {
    girl.at(-3.1, z, 0.7).mood(mood);
    boy.at(3.2, z - 0.6, -0.7).mood(mood);
    teacher.at(-3.6, z - 3.4, 0.5).mood(mood);
  };
  const giantEyes = (open: number) => big.head.children.slice(-2).forEach((eye) => (eye.scale.y = Math.max(0.02, open)));
  const cower = (actor: Actor, t: number, i = 0) => {
    actor.mood("scared").reach(2.6);
    actor.position.x += Math.sin(t * 40 + i) * 0.02;
  };

  return [
    // In my town, your shadow protects you.
    (t, p) => {
      w.reset("day");
      kid.at(0, 4 + t * 1.5, 0).mood("sad").run(t, 8, 0.5);
      crowd(1 + t * 0.6);
      cat.at(-2, 1.4 + t * 0.8, 0.3).run(t, 10, 0.4);
      bear.at(-4.6, -5.4, 0.3);
      duke.at(1.7, -1.5, 0).mood("angry");
      wolf.at(3.1, -1.8, -0.15);
      w.look([mix(1.8, 0.4, p), 1.9, 10.5 + t], [0, 1.7, 2 + t], 50);
    },
    // Duke's shadow is a wolf.
    (t) => {
      w.reset("day");
      duke.at(-0.8, 0, 0.15).mood("angry").reach(0.3);
      wolf.at(1.35, -0.6 + ease(t * 2) * 0.8, -0.35);
      wolf.head.rotation.x = -0.15 + Math.sin(t * 14) * 0.08;
      w.look([0.3, 1, 8.2 - t * 0.5], [0.35, 1.7, 0], 52, t < 0.4 ? 0.05 : 0, t);
    },
    // My mom's shadow is a little duck. It does its best.
    (t) => {
      w.reset("room", KITCHEN);
      if (t < 1.5) {
        mom.at(KITCHEN, -1.8).mood("happy").reach(0.9, 2.2 + Math.sin(t * 9) * 0.3);
        quack.at(KITCHEN - 0.9, 0.1, 0.2, 1.62);
        w.look([KITCHEN + 0.4, 2.9, 5.6 - t * 0.4], [KITCHEN - 0.1, 2.2, -1], 48);
      } else {
        quack.at(KITCHEN + Math.sin(t * 5) * 0.25, 0.3, Math.sin(t * 5) * 0.5, 1.62 + Math.abs(Math.sin(t * 11)) * 0.18);
        quack.rotation.z = Math.sin(t * 11) * 0.16;
        w.look([KITCHEN, 2.5, 3.6], [KITCHEN, 2.25, 0.2], 42);
      }
    },
    // And me? I'm the only kid who doesn't have one.
    (t, p) => {
      w.reset("day");
      kid.at(0, 0).mood("sad");
      kid.head.rotation.x = p > 0.35 ? 0.35 : 0;
      if (p < 0.4) w.look([0, 2, 4.6], [0, 1.9, 0], 45);
      else w.look([mix(2.2, 1.2, p), 7.2, 5.2], [0, 0.5, 0], 45);
    },
    // So every day, Duke laughs at me, and his wolf eats my lunch.
    (t, p) => {
      w.reset("day");
      if (p < 0.5) {
        duke.at(-0.1, 0, 0.1).mood("laugh").reach(0.2, 1.5);
        wolf.at(1.7, -1.4, -0.35);
        w.look([0.5, 1.5, 6.6], [0.5, 1.7, 0], 48);
      } else {
        const q = (p - 0.5) * 2;
        kid.at(-1.4, 0, 1.35).mood("scared").reach(1.4);
        wolf.at(mix(3.4, 1.2, ease(q * 2.2)), 0, -Math.PI / 2);
        w.sandwich.visible = q < 0.5;
        w.sandwich.position.set(-0.45, 1.55, 0);
        w.look([0.2, 2, 8.2], [0.3, 1.4, 0], 48, q > 0.45 && q < 0.7 ? 0.07 : 0, t);
      }
    },
    // I asked Grandpa why I have no shadow. He said, You do. It's just too big to see.
    (t, p) => {
      w.reset("dusk");
      grandpa.at(0.6, 0, -0.35).mood(p > 0.5 ? "happy" : "calm").reach(0, ease((p - 0.6) * 4) * 2.8); // He points at the sky.
      grandpa.head.rotation.x = -ease((p - 0.6) * 4) * 0.35;
      kid.at(-0.9, 0.7, 0.9).mood(p > 0.7 ? "scared" : "sad");
      kid.head.rotation.x = -ease((p - 0.72) * 4) * 0.35;
      w.look([-0.2 + t * 0.1, 2, 7 - t * 0.25], [0, 1.75, 0], 46);
    },
    // But our town has one rule. Never open the black door.
    (t) => {
      w.reset("dusk", DOOR);
      kid.at(DOOR + 0.2, 10, Math.PI);
      w.look([DOOR + 0.6, 1.2, 17 - t * 1.4], [DOOR, 4.6, 0], 52);
    },
    // So, to show off, Duke opened it.
    (t, p) => {
      w.reset("dusk", DOOR);
      const pull = ease((p - 0.35) * 1.8);
      duke.at(DOOR + 1.6 - pull * 2.4, 2 + pull * 1.8, p < 0.35 ? 0.2 : Math.PI).mood("laugh").reach(1.5);
      w.open(pull * 0.75);
      w.look([DOOR + 3, 2, 15 - t * 0.5], [DOOR + 0.2, 4, 0], 54, pull > 0 && pull < 0.9 ? 0.05 : 0, t);
    },
    // A monster crawled out. And it was hungry.
    (t, p) => {
      w.reset("red", DOOR);
      w.open(1, Math.sin(t * 30) * 0.01);
      beastie.at(DOOR, mix(-2.5, 4.4, ease(p * 1.3))).run(t, 10, 0.35);
      beastie.head.rotation.x = p > 0.6 ? -0.35 : 0.1;
      w.look([DOOR + 1, 1, 17], [DOOR, 4, 1], 54, 0.05, t);
    },
    // It didn't eat people. It ate their shadows.
    (t, p) => {
      w.reset("red");
      crowd(3, "scared");
      [girl, boy, teacher].forEach((one, i) => cower(one, t, i));
      const q = ease((p - 0.45) * 2.4);
      beastie.at(0, -5 + q * 2).run(t, 12, 0.4);
      cat.at(-0.6, 1 - q * 2.4, Math.PI, q * 2.4).run(t, 26, 0.8);
      cat.scale.multiplyScalar(1 - q * 0.75);
      cat.visible = q < 0.97;
      w.look([mix(1, 0, p), 2.4, 11], [0, 2.4, -2], 54, 0.03, t);
    },
    // Duke's wolf? One bite.
    (t, p) => {
      w.reset("red");
      const q = ease((p - 0.4) * 3);
      beastie.at(-2.4, -1.5, Math.PI / 2 - 0.55).run(t, 9, 0.2);
      beastie.position.x += q * 0.9;
      wolf.at(3.2 - q * 1.6, 0.4, -Math.PI / 2, q * 1.9);
      wolf.scale.multiplyScalar(1 - q * 0.8);
      wolf.visible = q < 0.96;
      wolf.head.rotation.x = -0.3;
      if (q > 0.5) w.puff((p - 0.55) * 1.6, 1.6, 0.8, 0.7);
      w.look([0.8, 2.2, 13], [0.2, 2.6, 0], 54, q > 0 && q < 0.99 ? 0.12 : 0.02, t);
    },
    // My teacher's bear? Two bites.
    (t, p) => {
      w.reset("red");
      const q = p < 0.45 ? 0 : p < 0.7 ? 0.5 : 1;
      teacher.at(2.7, 3, -1).mood("scared").reach(2.6);
      beastie.at(-2.4, -1.5, Math.PI / 2 - 0.55).run(t, 9, 0.2);
      beastie.head.rotation.x = Math.sin(t * 22) * 0.18;
      bear.at(2.6, -0.4, -Math.PI / 2 + 0.3);
      bear.scale.multiplyScalar(1 - q * 0.45);
      bear.visible = q < 1;
      if (q) w.puff(((p - (q < 1 ? 0.45 : 0.7)) * 2) % 1.2, 2.2, 0.8, 0.8);
      w.look([0.8, 2.4, 13], [0.2, 2.6, 0], 54, q ? 0.1 : 0.02, t);
    },
    // Then it turned to my mom.
    (t, p) => {
      w.reset("red");
      mom.at(0.2, 3.4, Math.PI).mood("scared");
      beastie.at(0, -5 + p * 2.2, mix(1.2, 0, ease(p * 2))).run(t, 9, 0.35);
      w.look([1.6, 2.5, 9.6], [0, 2.7, -3], 52, 0.03, t);
    },
    // Her little duck stood in front of her. It was shaking, but it didn't run.
    (t, p) => {
      w.reset("red");
      mom.at(0.2, -1.6).mood("scared").reach(1.3);
      quack.at(Math.sin(t * 55) * 0.035, 1.2);
      if (p < 0.55) w.look([0.9, 1.3, 6], [0, 1.5, 0], 48);
      else w.look([0.1, 0.8, 3.7], [0, 0.75, 1.2], 42);
    },
    // So I stood in front of the duck.
    (t, p) => {
      w.reset("red");
      const q = ease(p * 2);
      kid.at(mix(-3, 0, q), 2.2, mix(1.4, 0, q * q)).mood("angry");
      if (p < 0.5) kid.run(t, 16);
      quack.at(0.75, 0.6);
      mom.at(-0.6, -2).mood("scared");
      w.look([0.3, 0.9, 7.2 - t * 0.5], [0, 1.6, 0], 48);
    },
    // The monster laughed. You don't even have a shadow! Who's going to save you?
    (t, p) => {
      w.reset("red");
      const talk = p > 0.25 ? Math.sin(t * 24) * 0.13 : 0;
      if (p < 0.62) {
        kid.at(1.5, 3, Math.PI + 0.45).mood("scared");
        beastie.at(-0.6, -1.4, 0.35).run(t, 6, 0.12);
        beastie.head.rotation.x = 0.25 + talk;
        w.look([2.6, 2.9, 11], [0, 2.8, 0], 50, 0.02, t);
      } else {
        beastie.at(0, 0).run(t, 6, 0.1);
        beastie.head.rotation.set(talk, 0, Math.sin(t * 5) * 0.2);
        w.look([0.3, 2.6, 9 - t * 0.2], [0, 3.4, 0], 50, 0.03, t);
      }
    },
    // Then it stopped laughing. It was looking up, behind me.
    (t, p) => {
      w.reset("dusk");
      beastie.at(0, 0).run(0);
      beastie.head.rotation.x = -ease((p - 0.35) * 2) * 0.75;
      w.look([0.2, mix(3.4, 5.6, p), 13], [0, 3.4, 0], 50);
    },
    // And I remembered what Grandpa said. Too big to see.
    (t) => {
      w.reset("dusk");
      grandpa.at(0.75, 0, -0.5).mood("happy").reach(0, 2.8); // The same point at the sky, now it makes sense.
      kid.at(-0.75, 0.3, 0.35).mood("scared");
      kid.head.rotation.y = 0.4;
      w.look([0.05, 2.1, 6.8 - t * 0.35], [0, 1.85, 0], 44);
    },
    // I turned around. And the night sky opened its eyes.
    (t, p) => {
      w.reset("dusk");
      if (p < 0.36) {
        kid.at(0, 0).mood("scared");
        kid.head.rotation.x = -0.45;
        w.look([0, 3.6, 5.2], [0, 1.7, 0], 45);
      } else {
        big.at(0, -34, 0, -3);
        const open = ease((p - 0.55) * 5);
        giantEyes(open);
        kid.at(0, 6, Math.PI);
        beastie.at(-1.2, -4, Math.PI);
        w.look([0.8, 1, 17], [0, 9.5, -12], 60, open > 0 && open < 0.99 ? 0.08 : 0, t);
      }
    },
    // That wasn't the sky. That was my shadow.
    (t, p) => {
      w.reset("dusk");
      giantEyes(1);
      big.at(0, -34, 0, -3).reach(0.4);
      big.head.rotation.x = 0.25;
      kid.at(0, 6).mood("calm");
      w.look([0, mix(1.5, 1, p), mix(10.5, 15, ease(p))], [0, mix(2.2, 6.6, ease(p)), 0], 58);
    },
    // I made a fist. So did he.
    (t, p) => {
      w.reset("dusk");
      if (p < 0.5) {
        kid.at(0, 0).mood("angry").reach(ease(p * 4) * 2.9, 0);
        w.look([0.3, 1.6, 6.2], [0, 2.1, 0], 48);
      } else {
        giantEyes(1);
      big.at(0, -34, 0, -3).reach(ease((p - 0.5) * 4) * 2.9, 0);
        beastie.at(0, -3, Math.PI).run(t, 20, 0.2);
        w.look([-1.2, 1, 15], [0, 11.5, -12], 66, 0.05, t);
      }
    },
    // Boom.
    (t, p) => {
      w.reset("dusk");
      const hit = ease(p * 4);
      giantEyes(1);
      big.at(0, -32, 0, -3).reach(mix(2.9, 1.0, hit), 0);
      beastie.at(-2.8, -4, Math.PI).run(t, 20, 0.2);
      beastie.scale.y *= mix(1, 0.08, (p - 0.2) * 8);
      if (p > 0.22) w.puff((p - 0.22) * 1.1, -2.8, -3, 2.6);
      w.look([1, 2, 15], [-0.6, 7, -8], 64, p > 0.2 ? 0.35 * (1 - p) : 0, t);
    },
    // Everyone got their shadows back. And now, Duke's wolf carries my lunch.
    (t, p) => {
      w.reset("day");
      if (p < 0.45) {
        w.puff(t, 0, 0.6, 1.3);
        crowd(1.6, "happy");
        [girl, boy, teacher].forEach((one, i) => { one.reach(2.8 + Math.sin(t * 12 + i) * 0.2); one.position.y = Math.abs(Math.sin(t * 7 + i)) * 0.3; });
        cat.at(-1.5, 2.4, 0.4);
        bear.at(1.2, -2.6, -0.2);
        quack.at(0.6, 2.6, 0, Math.abs(Math.sin(t * 9)) * 0.3);
        mom.at(-0.6, -0.4).mood("happy").reach(2.7);
        w.look([0, 2.4, 11.5], [0, 1.8, 0], 52);
      } else {
        kid.at(-0.8, t * 1.2, 0).mood("happy").run(t, 8, 0.5);
        wolf.at(1, t * 1.2 - 0.4, -0.1).run(t, 9, 0.35);
        w.sandwich.visible = true;
        w.sandwich.position.set(0.9, 1.72, t * 1.2 + 1.55);
        duke.at(2.7, t * 1.2 - 3.2, -0.2).mood("sad").run(t, 8, 0.4);
        w.look([0.3, 1.8, 9.2 + t * 1.2], [0.3, 1.5, t * 1.2], 48);
      }
    },
    // But last night, something else knocked on the black door. And it asked for me.
    (t, p) => {
      w.reset("red", DOOR);
      const knock = [0.12, 0.27, 0.42].some((at) => p > at && p < at + 0.05) ? 1 : 0;
      w.open(0, knock * 0.05);
      const turn = ease((p - 0.6) * 4);
      kid.at(DOOR, 8, Math.PI * (1 - turn)).mood("scared");
      w.look([DOOR + 0.4, 1.6, mix(15, 11.5, p)], [DOOR, mix(4, 2.2, turn), 0], 50, knock * 0.12, t);
    },
  ];
}
