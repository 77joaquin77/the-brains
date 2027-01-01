import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GraphicsBot, loadSurfaces } from "./graphics";
import { Captions, type Word } from "./Short";
import { World, type Shot } from "./world";

// Every file in stories/ is found by its name, so adding one needs no list to update.
declare const require: { context: (folder: string, deep: boolean, match: RegExp) => (path: string) => { default: (world: World) => Shot[] } };
const stories = require.context("./stories", false, /\.ts$/);

export type StoryProps = { audio: string; seconds: number; story: string; dance?: boolean; scenes: { start: number; end: number; words: Word[]; cuts?: [number, number, number?, number?, number?][] }[] };

export const Story: React.FC<StoryProps> = ({ audio, story, dance, scenes }) => {
  const now = useCurrentFrame() / useVideoConfig().fps;
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<THREE.WebGLRenderer>(null);
  const graphics = useRef<GraphicsBot>(null);
  const { world, shots } = useMemo(() => {
    const world = new World();
    const shots = stories(`./${story}.ts`).default(world);
    if (shots.length !== scenes.length) throw new Error(`${story} draws ${shots.length} scenes but the script has ${scenes.length}`);
    return { world, shots };
  }, [story, scenes.length]);

  const [ready, setReady] = useState(false);
  const [waiting] = useState(() => delayRender("Loading surfaces"));
  useEffect(() => { loadSurfaces().then(() => setReady(true)); }, []);

  const index = Math.max(0, scenes.filter((scene) => scene.start <= now + 0.001).length - 1);

  useLayoutEffect(() => {
    if (!ready) return;
    if (!renderer.current) {
      renderer.current = new THREE.WebGLRenderer({ canvas: canvas.current!, antialias: true, preserveDrawingBuffer: true });
      renderer.current.setPixelRatio(1);
      renderer.current.setSize(720, 1280, false); // Drawn smaller and scaled up: without a graphics card, full size takes twice as long.
      renderer.current.shadowMap.enabled = true;
      renderer.current.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.current.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.current.toneMappingExposure = 1.05;
      graphics.current = new GraphicsBot(renderer.current, world, 720, 1280);
    }
    const { start, end } = scenes[index];
    const p = (now - start) / (end - start), cut = scenes[index].cuts?.filter(([at]) => at <= p).pop();
    shots[index](now - start, p);
    if (cut) world.cut(...(cut.slice(1) as [number]));
    graphics.current!.render();
    continueRender(waiting);
  }, [ready, waiting, index, now, scenes, shots, world]);

  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: "Inter, Arial, sans-serif", "--ink": "#fff", "--accent": "#FFD23F" } as React.CSSProperties}>
      {audio ? <Audio src={staticFile(audio)} /> : null}
      <canvas ref={canvas} width={720} height={1280} style={{ width: 1080, height: 1920 }} />
      <div style={{ scale: "1.06", transformOrigin: "540px 1380px", position: "absolute", inset: 0, WebkitTextStroke: "14px #14101c", paintOrder: "stroke fill" }}>
        <Captions words={scenes[index].words} single={!dance} />
      </div>
    </AbsoluteFill>
  );
};
