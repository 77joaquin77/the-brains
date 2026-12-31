import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions, type Word } from "./Short";
import { noShadow, type Shot } from "./stories/no-shadow";
import { World } from "./world";

const stories: Record<string, (world: World) => Shot[]> = { "no-shadow": noShadow };

export type StoryProps = { audio: string; seconds: number; story: string; scenes: { start: number; end: number; words: Word[] }[] };

export const Story: React.FC<StoryProps> = ({ audio, story, scenes }) => {
  const now = useCurrentFrame() / useVideoConfig().fps;
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<THREE.WebGLRenderer>(null);
  const { world, shots } = useMemo(() => {
    const world = new World();
    const shots = stories[story](world);
    if (shots.length !== scenes.length) throw new Error(`${story} draws ${shots.length} scenes but the script has ${scenes.length}`);
    return { world, shots };
  }, [story, scenes.length]);

  const index = Math.max(0, scenes.filter((scene) => scene.start <= now + 0.001).length - 1);

  useLayoutEffect(() => {
    if (!renderer.current) {
      renderer.current = new THREE.WebGLRenderer({ canvas: canvas.current!, antialias: true, preserveDrawingBuffer: true });
      renderer.current.setPixelRatio(1);
      renderer.current.setSize(1080, 1920, false);
      renderer.current.shadowMap.enabled = true;
      renderer.current.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.current.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.current.toneMappingExposure = 1.05;
    }
    const { start, end } = scenes[index];
    shots[index](now - start, (now - start) / (end - start));
    renderer.current.render(world.scene, world.camera);
  }, [index, now, scenes, shots, world]);

  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: "Inter, Arial, sans-serif", "--ink": "#fff", "--accent": "#FFD23F" } as React.CSSProperties}>
      {audio ? <Audio src={staticFile(audio)} /> : null}
      <canvas ref={canvas} width={1080} height={1920} style={{ width: 1080, height: 1920 }} />
      <div style={{ scale: "1.12", transformOrigin: "540px 1380px", position: "absolute", inset: 0, WebkitTextStroke: "14px #14101c", paintOrder: "stroke fill" }}>
        <Captions words={scenes[index].words} />
      </div>
    </AbsoluteFill>
  );
};
