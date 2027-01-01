import "./drawing.css";
import { Story, type StoryProps } from "./Story";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type Word = { text: string; start: number; end: number };
type Scene = {
  title: string;
  start: number;
  end: number;
  words: Word[];
  svg?: string;
  number?: { value: string; label: string };
  bars?: { label: string; text: string; value: number }[];
};
type Props = {
  audio: string;
  seconds: number;
  palette: keyof typeof palettes;
  scenes: Scene[];
};

const FPS = 30;
const palettes = {
  sunset: { bg: "#3A1430", panel: "#54203F", ink: "#FFF3E2", accent: "#FFB224", accent2: "#FF6B57" },
  ocean: { bg: "#0B2F4A", panel: "#12446A", ink: "#F1FAFF", accent: "#FFD23F", accent2: "#4CC9F0" },
  forest: { bg: "#12382C", panel: "#1C5141", ink: "#F6FBEF", accent: "#F9C74F", accent2: "#7BD389" },
  candy: { bg: "#FFE9D6", panel: "#FFD2B8", ink: "#33172B", accent: "#D7263D", accent2: "#1B7F8C" },
  night: { bg: "#191633", panel: "#2A2552", ink: "#F7F5FF", accent: "#8CF27B", accent2: "#A78BFA" },
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Visual: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (scene.svg) {
    return (
      <svg
        className="drawing"
        viewBox="0 0 1000 800"
        width={1000}
        height={800}
        style={{ "--t": `${frame / fps}s`, overflow: "visible" } as React.CSSProperties}
        dangerouslySetInnerHTML={{ __html: scene.svg }}
      />
    );
  }
  if (scene.number) {
    const { value, label } = scene.number;
    return (
      <div style={{ textAlign: "center", scale: spring({ frame: frame - 4, fps, config: { damping: 12 } }) }}>
        <div style={{ fontSize: Math.min(360, 1500 / value.length), fontWeight: 900, lineHeight: 1, color: "var(--accent)" }}>
          {value}
        </div>
        <div style={{ fontSize: 58, fontWeight: 700, marginTop: 30 }}>{label}</div>
      </div>
    );
  }
  const bars = scene.bars ?? [];
  const most = Math.max(...bars.map((bar) => bar.value));
  return (
    <div style={{ width: 920, display: "grid", gap: 56 }}>
      {bars.map((bar, index) => (
        <div key={bar.label}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 50, fontWeight: 800, marginBottom: 16 }}>
            <span>{bar.label}</span>
            <span>{bar.text}</span>
          </div>
          <div style={{ height: 84, borderRadius: 16, background: "var(--panel)" }}>
            <div
              style={{
                height: "100%",
                borderRadius: 16,
                background: index % 2 ? "var(--accent2)" : "var(--accent)",
                width: `${(bar.value / most) * 100 * spring({ frame: frame - 6 - index * 10, fps, config: { damping: 20 } })}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const SceneView: React.FC<{ scene: Scene; first: boolean }> = ({ scene, first }) => {
  const frame = useCurrentFrame();
  // The first frame is the preview people see, so the hook is on screen from the start.
  const shown = first ? 1 : interpolate(frame, [0, 7], [0, 1], clamp);
  return (
    <>
      <div
        style={{
          position: "absolute", top: 190, left: 70, right: 70, height: 290,
          display: "grid", placeItems: "center", textAlign: "center", textWrap: "balance",
          fontSize: scene.title.length > 26 ? 84 : 104, fontWeight: 900, lineHeight: 1.05, letterSpacing: -2,
          opacity: shown, translate: `0px ${(1 - shown) * 40}px`,
        }}
      >
        {scene.title}
      </div>
      <div style={{ position: "absolute", top: 500, left: 40, width: 1000, height: 800, display: "grid", placeItems: "center", opacity: shown }}>
        <Visual scene={scene} />
      </div>
    </>
  );
};

export const Captions: React.FC<{ words: Word[]; single?: boolean }> = ({ words, single }) => {
  const now = useCurrentFrame() / useVideoConfig().fps;
  const groups: Word[][] = [[]];
  for (const word of words) {
    const group = groups[groups.length - 1];
    const text = [...group, word].map((item) => item.text).join(" ");
    const sentenceEnded = /[.!?]"?$/.test(group[group.length - 1]?.text ?? "");
    if (group.length && (single || group.length === 4 || text.length > 24 || sentenceEnded)) groups.push([word]);
    else group.push(word);
  }
  const current = groups.filter((group) => group[0].start <= now).pop() ?? groups[0];
  if (single) {
    const [word] = current, age = now - word.start;
    if (age < 0 || now > word.end + 0.35) return null; // Nothing on screen while nobody talks.
    return (
      <div style={{ position: "absolute", top: 1320, left: 70, right: 70, textAlign: "center", fontSize: 92, fontWeight: 900, color: "var(--accent)", scale: `${Math.min(1, 0.7 + age * 4)}` }}>
        {word.text.replace(/[.,]$/, "")}
      </div>
    );
  }
  return (
    // Kept above the bottom strip, where YouTube and TikTok draw their own buttons and text.
    <div style={{ position: "absolute", top: 1340, left: 70, right: 70, textAlign: "center", fontSize: 68, fontWeight: 900, lineHeight: 1.15 }}>
      {current.map((word, index) => (
        <span key={index} style={{ color: word.start <= now && now < word.end ? "var(--accent)" : "var(--ink)" }}>
          {word.text}{" "}
        </span>
      ))}
    </div>
  );
};

const Short: React.FC<Props> = ({ audio, seconds, palette, scenes }) => {
  const frame = useCurrentFrame();
  const vars = Object.fromEntries(Object.entries(palettes[palette]).map(([name, value]) => [`--${name}`, value]));
  return (
    <AbsoluteFill style={{ ...vars, background: "var(--bg)", color: "var(--ink)", fontFamily: "Inter, Arial, sans-serif" } as React.CSSProperties}>
      {audio ? <Audio src={staticFile(audio)} /> : null}
      <div style={{ position: "absolute", top: 0, left: 0, height: 14, width: `${(frame / (seconds * FPS)) * 100}%`, background: "var(--accent)" }} />
      {scenes.map((scene, index) => {
        const from = Math.round(scene.start * FPS);
        return (
          <Sequence key={index} from={from} durationInFrames={Math.max(1, Math.round(scene.end * FPS) - from)}>
            <SceneView scene={scene} first={index === 0} />
          </Sequence>
        );
      })}
      {scenes.length ? <Captions words={scenes.flatMap((scene) => scene.words)} /> : null}
    </AbsoluteFill>
  );
};

const size = { width: 1080, height: 1920, fps: FPS, durationInFrames: 1 };
const length = ({ props }: { props: { seconds: number } }) => ({ durationInFrames: Math.max(1, Math.round(props.seconds * FPS)) });

export const Root: React.FC = () => (
  <>
    <Composition id="Short" component={Short} {...size} calculateMetadata={length}
      defaultProps={{ audio: "", seconds: 1, palette: "ocean", scenes: [] } as Props} />
    <Composition id="Story" component={Story} {...size} fps={24} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.round(props.seconds * 24)) })}
      defaultProps={{ audio: "", seconds: 1, story: "no-shadow", scenes: [] } as StoryProps} />
  </>
);
