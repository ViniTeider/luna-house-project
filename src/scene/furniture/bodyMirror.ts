import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import type { Materials } from "../materials";
import { cm } from "./primitives";

const GLOW = 11; // how far the LED's light spreads on the wall around the frame
const PX = 4; // glow texture pixels per cm

// Full-length mirror on the bedroom west wall, just past the door's swing (which ends at
// y -177). Arched top, wood frame. Plan coordinates, in cm.
export const BODY_MIRROR = {
  wall: 135,
  y: -207,
  bottom: 25,
  width: 50,
  height: 160, // glass, arch included
  frame: 3,
  depth: 5, // stands off the wall, clear of wainscoting
};

// Arched outline, base at 0 and centered, in meters
function arch(width: number, height: number) {
  const r = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(cm(-r), 0);
  shape.lineTo(cm(r), 0);
  shape.lineTo(cm(r), cm(height - r));
  shape.absarc(0, cm(height - r), cm(r), 0, Math.PI, false);
  shape.lineTo(cm(-r), 0);
  return shape;
}

// Soft light around the arched outline, white on black, tinted by the material
function glowTexture(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = (w + GLOW * 2) * PX;
  canvas.height = (h + GLOW * 2) * PX;
  const ctx = canvas.getContext("2d")!;
  const r = w / 2;
  ctx.translate(GLOW * PX, GLOW * PX);
  ctx.scale(PX, PX);
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, r);
  ctx.arc(r, r, r, Math.PI, 0);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.lineJoin = "round";
  // Many faint strokes of shrinking width: brightest at the frame, fading outward
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  for (let width = GLOW * 2; width > 0.5; width *= 0.86) {
    ctx.lineWidth = width;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildBodyMirror(M: Materials) {
  const { wall, y, bottom, width, height, frame, depth } = BODY_MIRROR;
  const g = new THREE.Group();
  // Built facing +z, then turned to face east, into the bedroom
  const mirror = new THREE.Group();
  mirror.position.set(cm(wall), cm(bottom - frame), cm(y));
  mirror.rotation.y = Math.PI / 2;
  g.add(mirror);

  const outer = arch(width + frame * 2, height + frame * 2);
  const hole = arch(width, height);
  const holePath = new THREE.Path(
    hole.getPoints(24).map((p) => new THREE.Vector2(p.x, p.y + cm(frame))),
  );
  outer.holes.push(holePath);
  const rim = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outer, {
      depth: cm(depth),
      bevelEnabled: false,
      curveSegments: 24,
    }),
    M.wood,
  );
  rim.castShadow = rim.receiveShadow = true;
  mirror.add(rim);

  const glass = new Reflector(new THREE.ShapeGeometry(hole, 24), {
    textureWidth: 512,
    textureHeight: Math.round((512 * height) / width),
    clipBias: 0.002,
    color: 0xe9eef0,
  });
  glass.position.set(0, cm(frame), cm(depth - 1));
  mirror.add(glass);

  // LED strip on the back edge of the frame, all the way around. Straight
  // segments between the outline's points: a smoothed curve would bulge at the
  // corners and drift away from the frame.
  const ow = width + frame * 2,
    oh = height + frame * 2;
  const outline = arch(ow + 1, oh + 1)
    .getPoints(24)
    .map((p) => new THREE.Vector3(p.x, p.y - cm(0.5), cm(0.8)));
  const loop = new THREE.CurvePath<THREE.Vector3>();
  outline.forEach((p, i) => {
    const next = outline[(i + 1) % outline.length];
    if (p.distanceTo(next) > 1e-6) loop.add(new THREE.LineCurve3(p, next));
  });
  const strip = new THREE.Mesh(
    new THREE.TubeGeometry(loop, 160, cm(0.4), 5, true),
    M.led,
  );
  mirror.add(strip);
  // Its light on the wall, which follows the bedroom LED switch
  M.mirrorGlow.map ??= glowTexture(ow, oh);
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(cm(ow + GLOW * 2), cm(oh + GLOW * 2)),
    M.mirrorGlow,
  );
  glow.position.set(0, cm(oh / 2), cm(0.3));
  glow.raycast = () => {};
  mirror.add(glow);
  return g;
}
