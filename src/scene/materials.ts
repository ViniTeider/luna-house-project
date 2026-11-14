import * as THREE from 'three';
import {
  brickSurface,
  chevronSurface,
  fabricSurface,
  plankSurface,
  plasterSurface,
  tileSurface,
  veneerSurface,
} from './textures';
import type { Surface } from './textures';

interface GraniteSpec {
  base: string;
  flecks: [color: string, count: number, size: number][];
}

export interface PaletteValues {
  main?: string;
  // Cabinet fronts in wood: the main color gets a grain
  mainGrain?: boolean;
  wood?: string;
  top?: string;
  wall?: string;
  sofa?: string;
  floor?: string;
  floorTex?: 'planks' | 'tile' | 'chevron';
  granite?: GraniteSpec;
}

export type PaletteKey = 'cabinetry' | 'walls' | 'sofa' | 'granite' | 'floor';
export type PaletteSelection = Record<PaletteKey, string>;

interface PaletteGroup {
  label: string;
  default: string;
  options: Record<string, PaletteValues>;
}

export const PALETTES: Record<PaletteKey, PaletteGroup> = {
  cabinetry: {
    label: 'Cabinetry',
    default: 'Black + wood',
    options: {
      'Black + wood': { main: '#17181a', wood: '#b48a5e', top: '#23252a' },
      'White + wood': { main: '#ece8e1', wood: '#d6b890', top: '#e6e3dc' },
      'Graphite + wood': { main: '#43474c', wood: '#9a7350', top: '#5a5e63' },
      'Green + wood': { main: '#24382f', wood: '#c6a077', top: '#e6e1d6' },
      'Walnut + oak': { main: '#5e412c', wood: '#c09468', top: '#e4d8c4' },
      'Blush + oak': { main: '#e4cdc4', wood: '#cfa97f', top: '#ebe2d8' },
      'Sage + freijó': { main: '#8d9b80', wood: '#b98a5c', top: '#e6e1d6' },
      Teak: { main: '#5f3d26', wood: '#946540', top: '#e4d8c4' },
      'Teal + wood': { main: '#2b8a86', wood: '#d2a56f', top: '#e6e3dc' },
      'Greige + oak': { main: '#cfc6b8', wood: '#c9a379', top: '#ece6dc' },
      'Fendi + walnut': { main: '#b8aa98', wood: '#7a5638', top: '#e6dfd3' },
      'Light gray + oak': { main: '#c9cbcb', wood: '#c49d72', top: '#eceae6' },
      'Navy + oak': { main: '#1f2e45', wood: '#c79f73', top: '#e6e3dc' },
      'Olive + walnut': { main: '#4a4f33', wood: '#8a6242', top: '#e4dccb' },
      'Petrol + oak': { main: '#24464f', wood: '#c9a074', top: '#e6e3dc' },
      'Terracotta + oak': { main: '#a85a3c', wood: '#c9a074', top: '#ebe2d6' },
      'Mustard + walnut': { main: '#c4952f', wood: '#6f4b30', top: '#ece4d2' },
      'Caramel + cream': { main: '#a8703f', wood: '#e9e1d2', top: '#ebe2d6' },
      'Light oak': { main: '#d2ab7c', mainGrain: true, wood: '#8f6a47', top: '#ece6dc' },
      'Walnut': { main: '#7a5236', mainGrain: true, wood: '#c9a379', top: '#e4d8c4' },
    },
  },
  walls: {
    label: 'Walls',
    default: 'Cream',
    options: {
      Cream: { wall: '#efe5d0' },
      Sand: { wall: '#e0d1b7' },
      'Off-white': { wall: '#f6f3ec' },
      'Warm gray': { wall: '#cfc9bf' },
      'Sage green': { wall: '#b9c4ae' },
      Butter: { wall: '#f3e3b3' },
    },
  },
  sofa: {
    label: 'Sofa',
    default: 'Blue',
    options: {
      Blue: { sofa: '#27466e' },
      Gray: { sofa: '#7b7e83' },
      Beige: { sofa: '#cdbba0' },
      Black: { sofa: '#232326' },
      Green: { sofa: '#2f5444' },
      Sage: { sofa: '#a3ac95' },
      Plum: { sofa: '#5b3a6e' },
      'Dusty rose': { sofa: '#b98482' },
      Moss: { sofa: '#5c6a4a' },
    },
  },
  granite: {
    label: 'Granite (island and countertop)',
    default: 'São Gabriel Black',
    options: {
      'São Gabriel Black': {
        granite: { base: '#15161a', flecks: [['#3a3d45', 9000, 2.2], ['#8a8f99', 2500, 1.4], ['#d8d6cf', 350, 1.5]] },
      },
      'Corumbá Gray': {
        granite: { base: '#77787b', flecks: [['#3f4043', 14000, 2.8], ['#b9b9b6', 12000, 2.4], ['#1f2022', 3000, 2]] },
      },
      'Dallas White': {
        granite: { base: '#dcd8cf', flecks: [['#8e8a82', 9000, 2.4], ['#2f2e2c', 4000, 2.2], ['#b9a98e', 3000, 2.4]] },
      },
      'Ubatuba Green': {
        granite: { base: '#1c2a25', flecks: [['#3f5a4b', 12000, 2.6], ['#0c1210', 6000, 2.2], ['#a8a27f', 1500, 1.5]] },
      },
      'Absolute Black': {
        granite: { base: '#0e0e10', flecks: [['#1c1d20', 8000, 2], ['#2a2b2f', 2000, 1.4]] },
      },
      'Via Láctea': {
        granite: { base: '#141416', flecks: [['#2c2c30', 6000, 2.2], ['#9c9a95', 4000, 1.8], ['#e8e6e0', 3000, 2.6]] },
      },
      'Andorinha Gray': {
        granite: { base: '#5f6064', flecks: [['#2b2c2f', 12000, 2.4], ['#9fa0a2', 10000, 2.2], ['#d9d8d4', 2500, 1.6]] },
      },
      'Itaúnas White': {
        granite: { base: '#e6e1d6', flecks: [['#bdb5a6', 9000, 2.6], ['#8a8478', 3000, 2], ['#5e5a55', 1200, 1.6]] },
      },
      'Siena White': {
        granite: { base: '#e2dcd2', flecks: [['#c7b9a4', 5000, 2.6], ['#a89c8e', 6000, 2.4], ['#7a4a45', 1800, 2.2]] },
      },
      'Café Imperial': {
        granite: { base: '#3a2a22', flecks: [['#1a120e', 10000, 2.6], ['#6b4a35', 8000, 2.4], ['#a07a55', 2500, 1.8]] },
      },
      'Ornamental Yellow': {
        granite: { base: '#c9b48c', flecks: [['#8a7a60', 9000, 2.6], ['#e6dcc6', 5000, 2.4], ['#3a3530', 3500, 2.2]] },
      },
    },
  },
  floor: {
    label: 'Floor',
    default: 'Light wood',
    options: {
      'Light wood': { floor: '#dcbd93', floorTex: 'planks' },
      'Honey wood': { floor: '#c49a68', floorTex: 'planks' },
      'Dark wood': { floor: '#7a5338', floorTex: 'planks' },
      'Gray porcelain': { floor: '#cfcdc8', floorTex: 'tile' },
      'Chevron oak': { floor: '#c39462', floorTex: 'chevron' },
    },
  },
};

// Cabinetry and granite pairs that work together, picked as one
export const KITCHEN_COMBOS: Record<string, { cabinetry: string; granite: string }> = {
  'Navy + Itaúnas': { cabinetry: 'Navy + oak', granite: 'Itaúnas White' },
  'Greige + Via Láctea': { cabinetry: 'Greige + oak', granite: 'Via Láctea' },
  'Olive + Dallas': { cabinetry: 'Olive + walnut', granite: 'Dallas White' },
  'Terracotta + Siena': { cabinetry: 'Terracotta + oak', granite: 'Siena White' },
  'Mustard + Absolute': { cabinetry: 'Mustard + walnut', granite: 'Absolute Black' },
  'Light oak + São Gabriel': { cabinetry: 'Light oak', granite: 'São Gabriel Black' },
  'Fendi + Café Imperial': { cabinetry: 'Fendi + walnut', granite: 'Café Imperial' },
  'Graphite + Itaúnas': { cabinetry: 'Graphite + wood', granite: 'Itaúnas White' },
  'White + Via Láctea': { cabinetry: 'White + wood', granite: 'Via Láctea' },
  'Petrol + Andorinha': { cabinetry: 'Petrol + oak', granite: 'Andorinha Gray' },
  'Caramel + Ornamental': { cabinetry: 'Caramel + cream', granite: 'Ornamental Yellow' },
  'Walnut + Dallas': { cabinetry: 'Walnut', granite: 'Dallas White' },
};

function canvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  metersPerRepeat: number,
) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d')!, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.repeat.setScalar(1 / metersPerRepeat);
  return tex;
}

// Deterministic generator: textures look the same on every load.
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// Polished stone: the flecks are drawn flat and the gloss comes from the clear coat.
function graniteTexture({ base, flecks }: GraniteSpec) {
  const rand = rng(71);
  return canvasTexture(1024, (ctx, s) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    for (const [color, count, size] of flecks) {
      ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.ellipse(rand() * s, rand() * s, 0.4 + rand() * size, 0.4 + rand() * size, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 0.8);
}

export const SURF_RUG = { width: 0.62, length: 1.65 };

// Lengthwise deck of a surfboard: white, blue rails and stripes, thin center stringer.
function surfRugTexture() {
  const tex = canvasTexture(1024, (ctx, s) => {
    ctx.fillStyle = '#f4f3ee';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#1b4f9c';
    ctx.fillRect(0, 0, s * 0.13, s);
    ctx.fillRect(s * 0.87, 0, s * 0.13, s);
    ctx.fillRect(s * 0.3, 0, s * 0.1, s);
    ctx.fillRect(s * 0.6, 0, s * 0.1, s);
    ctx.fillStyle = '#6fa8dc';
    ctx.fillRect(s * 0.17, 0, s * 0.05, s);
    ctx.fillRect(s * 0.78, 0, s * 0.05, s);
    ctx.fillStyle = '#16345f';
    ctx.fillRect(s * 0.495, 0, s * 0.01, s);
    for (let i = 0; i < 26000; i++) {
      ctx.fillStyle = `rgba(30,40,70,${Math.random() * 0.07})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 3, 2);
    }
  }, 1);
  tex.repeat.set(1 / SURF_RUG.width, 1 / SURF_RUG.length);
  tex.offset.set(0.5, 0.5);
  return tex;
}

function lavaGlassTexture() {
  const tex = canvasTexture(512, (ctx, s) => {
    const liquid = ctx.createLinearGradient(0, s, 0, 0);
    liquid.addColorStop(0, '#ff5fb3');
    liquid.addColorStop(0.4, '#f02c95');
    liquid.addColorStop(1, '#a3126a');
    ctx.fillStyle = liquid;
    ctx.fillRect(0, 0, s, s);
    const blobs = [
      [0.15, 0.82, 0.13, 0.15],
      [0.5, 0.9, 0.2, 0.1],
      [0.82, 0.76, 0.12, 0.16],
      [0.34, 0.5, 0.09, 0.16],
      [0.68, 0.42, 0.08, 0.11],
      [0.1, 0.24, 0.06, 0.09],
      [0.5, 0.14, 0.09, 0.1],
    ];
    blobs.forEach(([x, y, rx, ry]) => {
      ctx.fillStyle = '#ffc1e2';
      ctx.beginPath();
      ctx.ellipse(x * s, y * s, rx * s, ry * s, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }, 1);
  return tex;
}

function pinkGlowTexture() {
  return canvasTexture(128, (ctx, s) => {
    const glow = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    glow.addColorStop(0, '#ff4fb0');
    glow.addColorStop(0.5, '#6b1a4d');
    glow.addColorStop(1, '#000000');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, s, s);
  }, 1);
}

// Bump strength per surface, in scene meters of relief
const RELIEF = { wood: 0.012, veneer: 0.006, tile: 0.01, fabric: 0.01, plaster: 0.004, brick: 0.02 };

export function createMaterials() {
  const plain = (color: string, roughness = 0.6, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  // Coated surfaces (lacquer, varnish, polished stone) reflect the room like real ones do.
  const coated = (color: string, roughness: number, clearcoat: number, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness,
      metalness: 0,
      clearcoat,
      clearcoatRoughness: 0.3,
      ...extra,
    });
  const textured = (surface: Surface, relief: number) => ({
    map: surface.map,
    bumpMap: surface.bump,
    bumpScale: relief,
  });
  // Upholstery: a soft sheen at grazing angles instead of a flat matte
  const cloth = (color: string, surface: Surface) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 1,
      metalness: 0,
      sheen: 0.5,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5),
      ...textured(surface, RELIEF.fabric),
    });

  const planks = plankSurface();
  const tile = tileSurface();
  const chevron = chevronSurface();
  const fine = veneerSurface();
  const fabric = fabricSurface();
  const plaster = plasterSurface();

  const M = {
    textures: { planks, tile, chevron },
    wall: plain('#efe5d0', 0.95, 0, textured(plaster, RELIEF.plaster)),
    cap: plain('#2c2d30', 0.9),
    main: coated('#17181a', 0.42, 0.35, { clearcoatRoughness: 0.25 }),
    wood: coated('#b48a5e', 0.5, 0.2, { clearcoatRoughness: 0.4, ...textured(fine, RELIEF.veneer) }),
    top: coated('#23252a', 0.3, 0.3),
    granite: coated('#ffffff', 0.22, 1, { clearcoatRoughness: 0.12, envMapIntensity: 0.9 }),
    floor: coated('#dcbd93', 0.5, 0.25, { clearcoatRoughness: 0.35, ...textured(planks, RELIEF.wood) }),
    tile: coated('#d6d4cf', 0.25, 0.6, { clearcoatRoughness: 0.15, ...textured(tile, RELIEF.tile) }),
    sofa: cloth('#27466e', fabric),
    fabricLight: cloth('#ece7dd', fabric),
    duvet: cloth('#c9c2b4', fabric),
    white: coated('#f2f1ed', 0.35, 0.3),
    projector: plain('#1e3f68', 0.4),
    surfRug: plain('#ffffff', 1, 0, { map: surfRugTexture() }),
    surfRugEdge: plain('#1b4f9c', 1),
    lavaGlass: new THREE.MeshBasicMaterial({ map: lavaGlassTexture(), toneMapped: false }),
    // Light the bedroom mirror's LED throws on the wall; the mirror gives it its shape
    mirrorGlow: new THREE.MeshBasicMaterial({
      color: '#ffd9a8',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    lavaGlow: new THREE.MeshBasicMaterial({
      map: pinkGlowTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    vanity: coated('#d2c5ae', 0.4, 0.3),
    vanityFront: coated('#e0d5c1', 0.32, 0.4),
    black: coated('#101113', 0.4, 0.3),
    blackSoft: plain('#1a1b1e', 0.85),
    green: plain('#2fae5a', 0.7),
    inox: plain('#b9bcc0', 0.3, 0.85),
    inoxDark: plain('#6a6d71', 0.32, 0.8),
    ceramic: coated('#fbfbf8', 0.12, 1, { clearcoatRoughness: 0.06 }),
    glass: plain('#bcdce4', 0.05, 0.1, { transparent: true, opacity: 0.22, depthWrite: false }),
    mirror: plain('#dfe9ee', 0.04, 1),
    screen: coated('#06070a', 0.1, 0.6, { clearcoatRoughness: 0.08, envMapIntensity: 0.35 }),
    frame: plain('#222327', 0.5, 0.4),
    door: coated('#f1ece1', 0.5, 0.15),
    brick: plain('#ffffff', 0.95, 0, textured(brickSurface(), RELIEF.brick)),
    charcoal: plain('#1c1b1a', 0.95),
    ceiling: plain('#f7f4ee', 0.95, 0, textured(plaster, RELIEF.plaster)),
    led: new THREE.MeshStandardMaterial({ color: '#fff3df', emissive: '#ffcf96', emissiveIntensity: 3 }),
  };

  const graniteCache = new Map<GraniteSpec, THREE.CanvasTexture>();

  const apply = (selection: PaletteSelection) => {
    const c = {} as Required<PaletteValues>;
    (Object.keys(selection) as PaletteKey[]).forEach((group) => {
      Object.assign(c, PALETTES[group].options[selection[group]]);
    });
    if (!graniteCache.has(c.granite)) graniteCache.set(c.granite, graniteTexture(c.granite));
    M.granite.map = graniteCache.get(c.granite) ?? null;
    M.granite.needsUpdate = true;
    M.main.color.set(c.main);
    M.main.map = c.mainGrain ? fine.map : null;
    M.main.bumpMap = c.mainGrain ? fine.bump : null;
    M.main.bumpScale = RELIEF.veneer;
    M.main.needsUpdate = true;
    M.wood.color.set(c.wood);
    M.top.color.set(c.top);
    M.wall.color.set(c.wall);
    M.sofa.color.set(c.sofa);
    M.sofa.sheenColor.set(c.sofa).lerp(new THREE.Color('#ffffff'), 0.5);
    M.floor.color.set(c.floor);
    const floorTile = c.floorTex === 'tile';
    const surface = M.textures[c.floorTex];
    M.floor.map = surface.map;
    M.floor.bumpMap = surface.bump;
    M.floor.bumpScale = floorTile ? RELIEF.tile : RELIEF.wood;
    M.floor.roughness = floorTile ? 0.25 : 0.5;
    M.floor.clearcoat = floorTile ? 0.6 : 0.25;
    M.floor.clearcoatRoughness = floorTile ? 0.15 : 0.35;
    M.floor.needsUpdate = true;
  };

  return { ...M, apply };
}

export type Materials = ReturnType<typeof createMaterials>;
