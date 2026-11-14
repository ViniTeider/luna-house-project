import * as THREE from "three";

// Tileable surfaces generated per pixel on load. Color maps stay light so
// material.color sets the tone; the bump map carries the relief of the same pixels.

export interface Surface {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

// Deterministic generator: textures look the same on every load.
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const wrap = (v: number) => ((v % 1) + 1) % 1;

// A tileable value-noise field, computed once and sampled bilinearly at any scale.
// Values sit roughly in [-0.5, 0.5].
class NoiseField {
  private readonly data: Float32Array;

  constructor(
    private readonly size: number,
    seed: number,
    octaves = 4,
  ) {
    const rand = rng(seed);
    this.data = new Float32Array(size * size);
    let amp = 1;
    let total = 0;
    let period = 8;
    for (let o = 0; o < octaves; o++) {
      const lattice = Float32Array.from({ length: period * period }, rand);
      for (let y = 0; y < size; y++) {
        const fy = (y / size) * period;
        const y0 = Math.floor(fy);
        const y1 = (y0 + 1) % period;
        const ty = smooth(fy - y0);
        for (let x = 0; x < size; x++) {
          const fx = (x / size) * period;
          const x0 = Math.floor(fx);
          const x1 = (x0 + 1) % period;
          const tx = smooth(fx - x0);
          const top = lerp(lattice[y0 * period + x0], lattice[y0 * period + x1], tx);
          const bottom = lerp(lattice[y1 * period + x0], lattice[y1 * period + x1], tx);
          this.data[y * size + x] += (lerp(top, bottom, ty) - 0.5) * amp;
        }
      }
      total += amp;
      amp *= 0.5;
      period *= 2;
    }
    for (let i = 0; i < this.data.length; i++) this.data[i] /= total;
  }

  at(u: number, v: number) {
    const s = this.size;
    const x = wrap(u) * s;
    const y = wrap(v) * s;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const tx = x - x0;
    const ty = y - y0;
    const x1 = (x0 + 1) % s;
    const y1 = (y0 + 1) % s;
    const d = this.data;
    const top = d[y0 * s + x0] * (1 - tx) + d[y0 * s + x1] * tx;
    const bottom = d[y1 * s + x0] * (1 - tx) + d[y1 * s + x1] * tx;
    return top * (1 - ty) + bottom * ty;
  }
}

interface Pixel {
  r: number;
  g: number;
  b: number;
  h: number;
}

function paint(
  size: number,
  metersPerRepeat: number,
  shade: (x: number, y: number, out: Pixel) => void,
): Surface {
  const color = document.createElement("canvas");
  const height = document.createElement("canvas");
  color.width = color.height = height.width = height.height = size;
  const colorCtx = color.getContext("2d")!;
  const heightCtx = height.getContext("2d")!;
  const colorData = colorCtx.createImageData(size, size);
  const heightData = heightCtx.createImageData(size, size);
  const c = colorData.data;
  const h = heightData.data;
  const px: Pixel = { r: 1, g: 1, b: 1, h: 0.5 };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      shade(x, y, px);
      const i = (y * size + x) * 4;
      c[i] = clamp01(px.r) * 255;
      c[i + 1] = clamp01(px.g) * 255;
      c[i + 2] = clamp01(px.b) * 255;
      c[i + 3] = 255;
      const hv = clamp01(px.h) * 255;
      h[i] = h[i + 1] = h[i + 2] = hv;
      h[i + 3] = 255;
    }
  }
  colorCtx.putImageData(colorData, 0, 0);
  heightCtx.putImageData(heightData, 0, 0);

  const texture = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.repeat.setScalar(1 / metersPerRepeat);
    return tex;
  };
  return { map: texture(color, true), bump: texture(height, false) };
}

/* Wood */

interface Plank {
  tone: number;
  rings: number;
  phase: number;
  warp: number;
  nx: number;
  ny: number;
}

function plank(rand: () => number): Plank {
  return {
    tone: 0.86 + rand() * 0.14,
    rings: 5 + rand() * 7,
    phase: rand(),
    warp: 1.2 + rand() * 1.6,
    nx: rand(),
    ny: rand(),
  };
}

// Grain of one plank at (along, across) in plank-widths, with the edge groove
// `edge` pixels away. Returns tone and height.
function woodPixel(
  noise: NoiseField,
  p: Plank,
  along: number,
  across: number,
  edge: number,
  out: Pixel,
) {
  // Cathedral rings: parallel lines bent by a slow warp along the plank
  const warp = noise.at(along * 0.22 + p.nx, across * 0.4 + p.ny);
  const g = across * p.rings + warp * p.warp + p.phase;
  const ring = Math.pow(0.5 + 0.5 * Math.cos(g * Math.PI * 2), 3);
  const streak = noise.at(along * 2.5 + p.nx * 7, across * 9 + p.ny * 3);
  const pores = noise.at(along * 14 + p.ny, across * 60 + p.nx);
  let v = p.tone - ring * 0.13 - streak * 0.1 - Math.max(0, pores) * 0.08;
  let h = 0.55 + ring * 0.18 + streak * 0.2 + pores * 0.08;
  if (edge < 2.5) {
    const dip = 1 - edge / 2.5;
    v -= dip * 0.25;
    h -= dip * 0.45;
  }
  out.r = v;
  out.g = v * 0.985;
  out.b = v * 0.955;
  out.h = h;
}

// Boards with staggered joints; the pattern wraps on both axes.
export function plankSurface(): Surface {
  const rand = rng(11);
  const noise = new NoiseField(512, 5);
  const size = 1536;
  const rows = 12;
  const rowH = size / rows;
  const row = Array.from({ length: rows }, () => {
    const lengths: number[] = [];
    let total = 0;
    while (total < 1) {
      const l = 0.4 + rand() * 0.28;
      lengths.push(l);
      total += l;
    }
    const cuts = [0];
    lengths.forEach((l) => cuts.push(cuts[cuts.length - 1] + l / total));
    return {
      stagger: rand(),
      cuts,
      planks: lengths.map(() => plank(rand)),
    };
  });

  return paint(size, 2.16, (x, y, out) => {
    const r = Math.floor(y / rowH);
    const { stagger, cuts, planks } = row[r];
    const t = wrap(x / size - stagger);
    let k = 0;
    while (t >= cuts[k + 1]) k++;
    const local = t - cuts[k];
    const length = cuts[k + 1] - cuts[k];
    const across = (y - r * rowH) / rowH;
    const edge = Math.min(
      across * rowH,
      (1 - across) * rowH,
      local * size,
      (length - local) * size,
    );
    woodPixel(noise, planks[k], (t * size) / rowH, across, edge, out);
  });
}

// Short boards meeting at an angle in alternating columns.
export function chevronSurface(): Surface {
  const rand = rng(17);
  const noise = new NoiseField(512, 9);
  const size = 1024;
  const cols = 8;
  const colW = size / cols;
  const boardW = size / 16;
  const planks = new Map<string, Plank>();
  const plankAt = (c: number, k: number) => {
    const key = `${c}:${((k % 16) + 16) % 16}`;
    let p = planks.get(key);
    if (!p) planks.set(key, (p = plank(rand)));
    return p;
  };

  return paint(size, 1.2, (x, y, out) => {
    const c = Math.floor(x / colW);
    const dir = c % 2 ? 1 : -1;
    const along = (x - c * colW) / colW;
    const shifted = y - dir * along * colW;
    const k = Math.floor(shifted / boardW);
    const across = shifted / boardW - k;
    const edge = Math.min(
      across * boardW,
      (1 - across) * boardW,
      along * colW,
      (1 - along) * colW,
    );
    woodPixel(noise, plankAt(c, k), along * 2 + c * 2, across, edge, out);
  });
}

// Straight veneer grain running along u, for cabinet fronts and shelves.
export function veneerSurface(): Surface {
  const noise = new NoiseField(512, 23);
  const size = 1024;
  const p: Plank = { tone: 0.97, rings: 1, phase: 0, warp: 1, nx: 0.3, ny: 0.7 };
  return paint(size, 1.2, (x, y, out) => {
    const u = x / size;
    const v = y / size;
    const warp = noise.at(u * 0.6 + p.nx, v * 2 + p.ny);
    const g = v * 28 + warp * 2.2;
    const ring = Math.pow(0.5 + 0.5 * Math.cos(g * Math.PI * 2), 2);
    const streak = noise.at(u * 3 + 0.2, v * 40);
    const tone = p.tone - ring * 0.07 - streak * 0.06;
    out.r = tone;
    out.g = tone * 0.985;
    out.b = tone * 0.96;
    out.h = 0.5 + ring * 0.12 + streak * 0.12;
  });
}

/* Stone and ceramic */

// Large rectified porcelain tiles with a thin grout line.
export function tileSurface(tiles = 2): Surface {
  const rand = rng(37);
  const noise = new NoiseField(512, 31);
  const size = 1024;
  const t = size / tiles;
  const grout = 2.5;
  const tones = Array.from({ length: tiles * tiles }, () => 0.9 + rand() * 0.08);
  return paint(size, 1.2, (x, y, out) => {
    const i = Math.floor(x / t);
    const j = Math.floor(y / t);
    const lx = x - i * t;
    const ly = y - j * t;
    const edge = Math.min(lx, t - lx, ly, t - ly);
    const veins = noise.at(x / size + i * 0.37, y / size + j * 0.61);
    const speck = noise.at((x / size) * 9, (y / size) * 9);
    let v = tones[j * tiles + i] + veins * 0.08 + speck * 0.03;
    let h = 0.6 + speck * 0.04;
    if (edge < grout) {
      v = 0.62;
      h = 0.2;
    } else if (edge < grout + 1.5) {
      const bevel = (edge - grout) / 1.5;
      v = lerp(0.7, v, bevel);
      h = lerp(0.35, h, bevel);
    }
    out.r = v;
    out.g = v;
    out.b = v * 0.99;
    out.h = h;
  });
}

// Exposed brick: each brick its own tone, with recessed mortar.
export function brickSurface(): Surface {
  const rand = rng(41);
  const noise = new NoiseField(512, 43);
  const size = 512;
  const rows = 8;
  const bh = size / rows;
  const bw = size / 4;
  const mortar = 3;
  const tones = Array.from({ length: rows * 5 }, () => 0.78 + rand() * 0.3);
  return paint(size, 0.6, (x, y, out) => {
    const r = Math.floor(y / bh);
    const shift = r % 2 ? bw / 2 : 0;
    const c = Math.floor((x + shift) / bw);
    const lx = (x + shift) % bw;
    const ly = y - r * bh;
    const edge = Math.min(lx, bw - lx, ly, bh - ly);
    const grain = noise.at((x / size) * 3, (y / size) * 3);
    const pits = noise.at((x / size) * 11 + 0.5, (y / size) * 11);
    if (edge < mortar) {
      const v = 0.58 + grain * 0.12 + pits * 0.06;
      out.r = v;
      out.g = v * 0.96;
      out.b = v * 0.9;
      out.h = 0.25 + pits * 0.1;
      return;
    }
    const tone = tones[r * 5 + (c % 5)] + grain * 0.18 + Math.min(0, pits) * 0.2;
    out.r = 0.6 * tone;
    out.g = 0.35 * tone;
    out.b = 0.27 * tone;
    out.h = 0.6 + pits * 0.2 + Math.min(1, (edge - mortar) / 2) * 0.15;
  });
}

/* Soft surfaces */

// Upholstery weave: a fine basket pattern with a little fuzz.
export function fabricSurface(): Surface {
  const noise = new NoiseField(256, 53);
  const size = 512;
  const pitch = 6;
  return paint(size, 0.3, (x, y, out) => {
    const wx = Math.sin((x / pitch) * Math.PI);
    const wy = Math.sin((y / pitch) * Math.PI);
    const weave = 0.5 + 0.5 * wx * wy;
    const fuzz = noise.at((x / size) * 7, (y / size) * 7);
    const v = 0.9 + weave * 0.08 + fuzz * 0.05;
    out.r = out.g = out.b = v;
    out.h = 0.4 + weave * 0.35 + fuzz * 0.15;
  });
}

// Painted plaster: nearly flat, with a faint trowel texture.
export function plasterSurface(): Surface {
  const noise = new NoiseField(512, 61);
  const size = 512;
  return paint(size, 1, (x, y, out) => {
    const u = x / size;
    const v = y / size;
    const coarse = noise.at(u, v);
    const fine = noise.at(u * 6, v * 6);
    const tone = 0.985 + coarse * 0.03;
    out.r = out.g = out.b = tone;
    out.h = 0.5 + coarse * 0.5 + fine * 0.3;
  });
}
