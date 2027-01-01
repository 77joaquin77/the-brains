// Graphics Bot: looks at everything in a story, decides what each thing is made of, and gives it that surface.
// Then it lights the scene from its own sky and finishes every frame with contact shadows, a soft background,
// distance haze, glow and richer colour. Stories need no changes to use it.
// The photos in surfaces/ are from Poly Haven (polyhaven.com), public domain (CC0).
import * as THREE from "three";
import type { World } from "./world";

export type Finish = "cobble" | "grass" | "dirt" | "rock" | "sand" | "floor" | "bark" | "brick" | "siding" | "roof" | "wood" | "stone" | "leaves" | "cloth" | "hair" | "grain" | "none";
type Standard = THREE.MeshStandardMaterial;

const SIZE = 512;
let seed = 11;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const grey = (v: number) => { const n = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${n},${n},${n})`; };

/** Soft blotches and fine dust. Everything is drawn again past each edge so the picture tiles. */
function weather(c: CanvasRenderingContext2D, blotches: number, dust: number, strength: number) {
  for (let i = 0; i < blotches; i++) {
    const x = random() * SIZE, y = random() * SIZE, r = 24 + random() * 70, shade = random() < 0.5 ? 0 : 255;
    for (const dx of [-SIZE, 0, SIZE]) for (const dy of [-SIZE, 0, SIZE]) {
      const spot = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      spot.addColorStop(0, `rgba(${shade},${shade},${shade},${strength})`);
      spot.addColorStop(1, `rgba(${shade},${shade},${shade},0)`);
      c.fillStyle = spot;
      c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    }
  }
  for (let i = 0; i < dust; i++) {
    const shade = random() < 0.5 ? 0 : 255;
    c.fillStyle = `rgba(${shade},${shade},${shade},${strength * 0.9})`;
    c.fillRect(random() * SIZE, random() * SIZE, 1 + random() * 2, 1 + random() * 2);
  }
}

// Each picture is a grey map: middle grey leaves the colour alone, darker is deeper, lighter is raised.
const drawings = {
  leaves: (c: CanvasRenderingContext2D) => {
    c.fillStyle = grey(0.2); c.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 1500; i++) {
      const x = random() * SIZE, y = random() * SIZE, turn = random() * 6.3, tone = 0.25 + (i / 1500) * 0.45 + random() * 0.12;
      for (const dx of [-SIZE, 0, SIZE]) for (const dy of [-SIZE, 0, SIZE]) {
        if (x + dx < -30 || x + dx > SIZE + 30 || y + dy < -30 || y + dy > SIZE + 30) continue;
        c.fillStyle = grey(tone);
        c.beginPath(); c.ellipse(x + dx, y + dy, 17, 8, turn, 0, 7); c.fill();
      }
    }
  },
  hair: (c: CanvasRenderingContext2D) => {
    c.fillStyle = grey(0.46); c.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 420; i++) {
      const at = random() * SIZE, sway = 4 + random() * 12, shade = random() < 0.55 ? 0 : 255;
      for (const dx of [-SIZE, 0, SIZE]) {
        c.strokeStyle = `rgba(${shade},${shade},${shade},${0.07 + random() * 0.16})`; c.lineWidth = 2 + random() * 5;
        c.beginPath();
        for (let y = 0; y <= SIZE; y += 32) c.lineTo(at + dx + Math.sin((y / SIZE) * Math.PI * 2 + at) * sway, y);
        c.stroke();
      }
    }
  },
  grain: (c: CanvasRenderingContext2D) => { c.fillStyle = grey(0.5); c.fillRect(0, 0, SIZE, SIZE); weather(c, 70, 9000, 0.07); },
};

type Drawn = keyof typeof drawings;
type Photo = Exclude<Finish, Drawn | "none">;

/** How big one picture is on the object, how strongly it colours, and how deep it looks. */
const settings: Record<Exclude<Finish, "none">, [width: number, tint: number, depth: number]> = {
  brick: [4.2, 0.95, 1.1], siding: [3.9, 0.7, 1], roof: [4.4, 1, 1.2], wood: [2.9, 0.75, 0.8], floor: [4.2, 0.9, 1], stone: [6, 0.95, 1.2], cobble: [3.9, 1, 1.3],
  grass: [5, 1, 1.1], dirt: [5, 0.9, 1.2], rock: [5, 0.9, 1.1], sand: [6, 0.8, 1], bark: [1.7, 0.9, 1], cloth: [1.25, 0.45, 0.45],
  leaves: [1.5, 1.3, 0.07], hair: [0.8, 0.8, 0.014], grain: [2.4, 0.4, 0.005],
};

declare const require: { context: (folder: string, deep: boolean, match: RegExp) => { (path: string): string | { default: string }; keys: () => string[] } };
const files = require.context("./surfaces", false, /\.jpg$/);
const photos: Record<string, THREE.Texture> = {};

/** Fetch the surface photos. Nothing may be drawn before this is done. */
export const loadSurfaces = () => Promise.all(files.keys().map(async (path) => {
  const file = files(path), texture = await new THREE.TextureLoader().loadAsync(typeof file === "string" ? file : file.default);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  photos[path.slice(2, -4)] = texture;
}));

const pictures: Partial<Record<Drawn, THREE.Texture>> = {};
function drawn(finish: Drawn) {
  return (pictures[finish] ??= (() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    drawings[finish](canvas.getContext("2d")!);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  })());
}

/** The ground and walls that world.ts drew with speckles() say what colour they were meant to be. */
function ground(color: THREE.Color, tiles: boolean, size: THREE.Vector3): Finish {
  if (tiles) return size.y > 1.2 ? "stone" : "cobble";
  const { h, s, l } = color.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace), hue = h * 360;
  if (l > 0.85) return "grain";
  if (hue > 70 && hue < 170 && s > 0.12) return "grass";
  return hue > 28 && hue < 60 && l > 0.58 ? "sand" : "dirt";
}

/** Decide what something is made of from its colour, shape and size. */
export function judge(material: Standard, size: THREE.Vector3, shape: string): Finish {
  if (material.userData.finish) return material.userData.finish;
  if (material.transparent || material.metalness > 0.2 || material.roughness < 0.35) return "none";
  const { h, s, l } = material.color.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
  const hue = h * 360, wide = Math.max(size.x, size.z);
  if (material.map) return "none";
  if (material.emissive.getHex() && material.emissiveIntensity > 0) return "grain";
  if (shape === "ExtrudeGeometry" && size.y > 1.2 && wide > 3) return "roof";
  if ((shape === "ConeGeometry" || shape === "CylinderGeometry") && wide > 3.5 && wide < 20 && size.y > 1.5 && hue !== 0 && l < 0.5 && s < 0.6) return "roof";
  if (hue > 70 && hue < 165 && s > 0.15 && wide > 5 && (size.y < 1 || /Sphere|Plane|Circle/.test(shape))) return "grass"; // Fields and hills.
  if (hue > 75 && hue < 165 && s > 0.2 && material.flatShading) return wide > 6 ? "grain" : "leaves";
  if (hue > 12 && hue < 42 && s > 0.2 && s < 0.7 && l > 0.12 && l < 0.56) return /Sphere|Capsule|Icosa/.test(shape) ? "grain" : shape === "CylinderGeometry" && size.y > wide * 1.5 ? "bark" : wide > 6 && size.y < 0.5 ? "floor" : "wood"; // Nothing round is made of boards.
  if (hue > 75 && hue < 165 && s > 0.2 && l < 0.35 && wide > 3) return "leaves";
  if (!shape.includes("Box")) return "grain"; // Only flat-sided things are built from bricks, boards or blocks.
  if (size.y > 3 && wide > 3) return (hue < 20 || hue > 345) && s > 0.3 && l < 0.6 ? "brick" : s < 0.14 && l < 0.8 ? "stone" : "siding";
  if (s < 0.14 && l > 0.2 && l < 0.75 && wide > 0.8) return "stone";
  return "grain";
}

/** Lay the picture over the object from the side each face points to, so nothing needs unwrapping. */
function dress(material: Standard, finish: Exclude<Finish, "none">, sideways: boolean) {
  const [width, tint, depth] = settings[finish], real = !(finish in drawings);
  const upright = finish === "roof", wide = ["grass", "dirt", "sand", "rock", "cobble"].includes(finish);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      detail: { value: real ? photos[finish as Photo] : drawn(finish as Drawn) }, bumps: { value: real ? photos[`${finish}-bumps`] : null },
      detailAt: { value: new THREE.Vector3(1 / (material.userData.width ?? width), tint, depth) },
    });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 onThing; varying vec3 faces;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nonThing = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); faces = normal;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 onThing; varying vec3 faces; uniform sampler2D detail, bumps; uniform vec3 detailAt;
vec2 detailSpot() {
  vec3 f = abs(faces);
  vec2 at = ${upright ? "f.x > f.z ? onThing.zy : onThing.xy" : "f.y > max(f.x, f.z) ? onThing.xz : f.x > f.z ? onThing.zy : onThing.xy"};
  return ${sideways ? "at.yx" : "at"} * detailAt.x;
}`)
      .replace("#include <map_fragment>", real ? `#include <map_fragment>
vec2 spot = detailSpot(); vec3 photo = texture2D(detail, spot).rgb * 2.;
${wide ? "photo *= mix(1., texture2D(detail, spot * .137 + .37).g * 2., .45);" : ""}
diffuseColor.rgb *= mix(vec3(1.), photo, detailAt.y);`
        : "#include <map_fragment>\nvec2 spot = detailSpot(); float high = texture2D(detail, spot).r;\ndiffuseColor.rgb *= 1. + (high - .5) * detailAt.y * 1.5;")
      .replace("#include <normal_fragment_maps>", real ? `#include <normal_fragment_maps>
{
  vec3 bump = texture2D(bumps, spot).xyz * 2. - 1.;
  vec3 along = dFdx(-vViewPosition), down = dFdy(-vViewPosition); vec2 sx = dFdx(spot), sy = dFdy(spot);
  vec3 a = cross(down, normal), b = cross(normal, along), t = a * sx.x + b * sy.x, u = a * sx.y + b * sy.y;
  float size = max(dot(t, t), dot(u, u)), even = size == 0. ? 0. : inversesqrt(size);
  normal = normalize((t * bump.x + u * bump.y) * even * detailAt.z + normal * max(bump.z, .2));
}` : `#include <normal_fragment_maps>
{
  vec3 along = dFdx(vViewPosition), down = dFdy(vViewPosition);
  float stepX = texture2D(detail, spot + dFdx(spot)).r - high, stepY = texture2D(detail, spot + dFdy(spot)).r - high;
  vec3 a = cross(down, normal), b = cross(normal, along);
  float area = dot(along, a) * faceDirection;
  vec3 slope = sign(area) * (stepX * a + stepY * b) * detailAt.z;
  normal = normalize(abs(area) * normal + slope);
}`);
  };
  material.customProgramCacheKey = () => `graphics-bot ${upright} ${sideways} ${real} ${wide}`;
  material.needsUpdate = true;
}

const quad = "varying vec2 at; void main(){ at = uv; gl_Position = vec4(position.xy, 0., 1.); }";

export class GraphicsBot {
  private frame: THREE.WebGLRenderTarget;
  private shade: THREE.WebGLRenderTarget;
  private page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private stage = new THREE.Scene();
  private flat = new THREE.Camera();
  private shading: THREE.ShaderMaterial;
  private finish: THREE.ShaderMaterial;
  private airs = new Map<string, THREE.Texture>();

  constructor(private renderer: THREE.WebGLRenderer, private world: World, width: number, height: number) {
    this.frame = new THREE.WebGLRenderTarget(width, height, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, colorSpace: THREE.SRGBColorSpace, internalFormat: "RGBA8", depthTexture: new THREE.DepthTexture(width, height, THREE.UnsignedIntType) });
    // three only tone-maps into a target marked this way, and the glow materials rely on tone mapping being per material.
    (this.frame as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true;
    this.shade = new THREE.WebGLRenderTarget(width / 2, height / 2);
    this.shading = new THREE.ShaderMaterial({
      uniforms: { deep: { value: this.frame.depthTexture }, near: { value: 0.1 }, far: { value: 600 }, view: { value: new THREE.Vector2() } },
      vertexShader: quad,
      // Contact shadows: a spot is darker when things close around it stand in front of it.
      fragmentShader: `varying vec2 at; uniform sampler2D deep; uniform float near, far; uniform vec2 view;
float away(vec2 p) { return near * far / (far - texture2D(deep, p).r * (far - near)); }
vec3 place(vec2 p) { float d = away(p); return vec3((p * 2. - 1.) * view * d, -d); }
void main() {
  vec3 here = place(at);
  if (-here.z > 120.) { gl_FragColor = vec4(1.); return; }
  vec2 px = view * 0. + 1. / vec2(textureSize(deep, 0));
  vec3 r = place(at + vec2(px.x, 0.)) - here, l = here - place(at - vec2(px.x, 0.)), u = place(at + vec2(0., px.y)) - here, d = here - place(at - vec2(0., px.y));
  vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
  float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853, dark = 0.;
  for (int i = 0; i < 12; i++) {
    float k = (float(i) + .5) / 12., a = turn + float(i) * 2.3999632;
    vec2 to = at + vec2(cos(a), sin(a)) * sqrt(k) * .55 / view / -here.z;
    vec3 v = place(to) - here; float gap = length(v);
    dark += max(0., dot(n, v) / (gap + .0001) - .12) * smoothstep(1.3, .3, gap);
  }
  gl_FragColor = vec4(vec3(clamp(1. - dark / 12. * 1.9, 0., 1.)), 1.);
}`,
    });
    this.finish = new THREE.ShaderMaterial({
      uniforms: { picture: { value: this.frame.texture }, shade: { value: this.shade.texture }, deep: { value: this.frame.depthTexture }, focus: { value: 10 }, haze: { value: new THREE.Color() }, thick: { value: 0 } },
      vertexShader: quad,
      fragmentShader: `varying vec2 at; uniform sampler2D picture, shade, deep; uniform float focus, thick; uniform vec3 haze;
float away(vec2 p) { return 60. / (600. - texture2D(deep, p).r * 599.9); }
float soft(float d) { return d > 230. ? 0. : clamp((d - focus * 1.45 - 1.5) / (focus * 2.6 + 4.), 0., 1.); }
vec3 bright(vec2 p, float level) { vec3 c = textureLod(picture, p, level).rgb; return c * smoothstep(.72, 1., max(c.r, max(c.g, c.b))); }
void main() {
  vec2 px = 1. / vec2(textureSize(picture, 0)), half2 = 1. / vec2(textureSize(shade, 0));
  vec3 c = texture2D(picture, at).rgb;
  float far = away(at), blur = soft(far);
  // Like a camera: whoever the shot is about is sharp, and what stands far behind them is soft.
  if (blur > .02) {
    float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853, sum = 1.;
    for (int i = 0; i < 18; i++) {
      float a = turn + float(i) * 2.3999632, r = sqrt((float(i) + .5) / 18.) * blur * 2.;
      vec2 to = at + vec2(cos(a), sin(a)) * r * px;
      float w = smoothstep(0., .12, soft(away(to)));
      c += textureLod(picture, to, blur * .4).rgb * w; sum += w;
    }
    c /= sum;
  }
  float dark = 0.;
  for (int x = -1; x <= 2; x++) for (int y = -1; y <= 2; y++) dark += texture2D(shade, at + (vec2(x, y) - .5) * half2).r;
  c *= mix(vec3(.34, .3, .42), vec3(1.), dark / 16.);
  c = mix(c, haze, thick * (1. - exp(-max(0., far - 24.) / 110.)) * step(far, 230.));
  vec3 glow = vec3(0.);
  for (int i = 0; i < 8; i++) {
    vec2 way = vec2(cos(float(i) * .7853982), sin(float(i) * .7853982));
    glow += bright(at + way * px * 9., 3.) * .5 + bright(at + way * px * 30., 5.) * .5;
  }
  c += glow / 8. * .24 * (1. - c * .6);
  float luma = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(luma), c, 1.14);
  c = mix(c, c * c * (3. - 2. * c), .32 * smoothstep(.1, .5, luma)); // Dark scenes keep their detail.
  c *= 1. - .15 * smoothstep(.45, 1., length((at - .5) * vec2(1., 1.25)) * 1.35);
  gl_FragColor = vec4(c, 1.);
}`,
    });
    this.stage.add(this.page);
    this.restyle();
  }

  /** Go through the whole story once and dress every plain material. */
  private restyle() {
    const found = new Map<Standard, { size: THREE.Vector3; shape: string }>();
    this.world.scene.updateMatrixWorld(true);
    this.world.scene.traverse((thing) => {
      if (!(thing instanceof THREE.Mesh) || Array.isArray(thing.material) || !(thing.material instanceof THREE.MeshStandardMaterial)) return;
      thing.geometry.computeBoundingBox();
      const size = thing.geometry.boundingBox!.getSize(new THREE.Vector3()).multiply(thing.getWorldScale(new THREE.Vector3()));
      const before = found.get(thing.material);
      if (!before || size.length() > before.size.length()) found.set(thing.material, { size, shape: thing.geometry.type });
    });
    for (const [material, { size, shape }] of found) {
      if (material.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) continue; // A story already gave it a look of its own.
      const drawnAs = material.map?.userData as { base?: string; tiles?: boolean } | undefined;
      if (drawnAs?.base) {
        material.map = null;
        material.color.set(drawnAs.base);
        material.userData.finish ??= ground(material.color, !!drawnAs.tiles, size);
      }
      const finish = judge(material, size, shape);
      if (material.map && finish === "none") { material.bumpMap = material.map; material.bumpScale = 1.6; }
      if (finish !== "none") dress(material, finish, finish === "wood" && Math.max(size.x, size.z) > size.y);
    }
  }

  private draw(material: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.page.material = material;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.stage, this.flat);
  }

  /** Everything is lit by the sky it stands under, and shiny things mirror it. Each kind of sky is worked out once. */
  private daylight() {
    const { top, low } = this.world.sky.material.uniforms, key = `${top.value.getHex()} ${low.value.getHex()}`;
    if (!this.airs.has(key)) {
      const dome = new THREE.Scene(), sphere = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
        side: THREE.BackSide, uniforms: { top: { value: top.value.clone() }, low: { value: low.value.clone() } },
        vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
        fragmentShader: `varying vec3 p; uniform vec3 top, low;
void main() {
  vec3 d = normalize(p), c = mix(low, mix(top, vec3(dot(top, vec3(.33))), .35), smoothstep(0., .6, d.y));
  c = mix(c, mix(low, vec3(.34, .3, .24), .6) * .55, smoothstep(.03, -.12, d.y));
  gl_FragColor = vec4(c * 1.15 + vec3(1., .9, .75) * 7. * smoothstep(.965, .99, dot(d, normalize(vec3(.6, .7, .5)))), 1.);
}` }));
      dome.add(sphere);
      const maker = new THREE.PMREMGenerator(this.renderer);
      this.airs.set(key, maker.fromScene(dome, 0.02).texture);
    }
    this.world.scene.environment = this.airs.get(key)!;
    this.world.scene.environmentIntensity = 0.42;
  }

  render() {
    const { renderer, world: { scene, camera, sky, clouds, focus } } = this;
    this.daylight();
    this.finish.uniforms.focus.value = focus;
    const fog = scene.fog as THREE.Fog | null;
    this.finish.uniforms.thick.value = fog ? 0.16 : 0;
    if (fog) this.finish.uniforms.haze.value.copy(fog.color).convertLinearToSRGB();
    sky.material.uniforms.cloudy.value = clouds.visible ? 1 : 0.45;
    renderer.setRenderTarget(this.frame);
    renderer.render(scene, camera);
    const tall = Math.tan((camera.fov * Math.PI) / 360);
    this.shading.uniforms.view.value.set(tall * camera.aspect, tall);
    this.draw(this.shading, this.shade);
    this.draw(this.finish, null);
  }
}
