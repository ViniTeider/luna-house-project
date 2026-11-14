import * as THREE from "three";
import type { Materials } from "../materials";
import { B, Cyl, cm } from "./primitives";

// Curved backrest band, a third of a circle around the back of the seat
function backrest(M: Materials) {
  const outer = 18,
    inner = 16.2,
    spread = Math.PI / 3;
  const a0 = Math.PI / 2 - spread,
    a1 = Math.PI / 2 + spread;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, cm(outer), a0, a1, false);
  shape.absarc(0, 0, cm(inner), a1, a0, true);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: cm(13),
    bevelEnabled: false,
    curveSegments: 20,
  });
  // Extruded upward, with the curve behind the seat (-z)
  geometry.rotateX(-Math.PI / 2);
  const band = new THREE.Mesh(geometry, M.wood);
  band.castShadow = band.receiveShadow = true;
  return band;
}

// 65 cm stool, proportional to the island, with a low backrest facing away from the island
export function stool(g: THREE.Group, M: Materials) {
  Cyl(g, M.wood, 0, 61, 0, 18, 4);
  [
    [-13, -13],
    [13, -13],
    [-13, 13],
    [13, 13],
  ].forEach(([x, z]) => {
    const leg = B(g, M.black, x, 0, z, 2.4, 62, 2.4);
    leg.rotation.set(z > 0 ? 0.05 : -0.05, 0, x > 0 ? -0.05 : 0.05);
  });
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(cm(17), cm(0.8), 8, 32),
    M.black,
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = cm(22);
  g.add(ring);

  // Backrest, tilted back a little: two posts from the seat and a curved band on top
  const back = new THREE.Group();
  back.position.set(0, cm(64), cm(-12));
  back.rotation.x = -0.12;
  g.add(back);
  [-9, 9].forEach((x) => B(back, M.black, x, 0, -2.6, 2, 18, 2));
  const band = backrest(M);
  band.position.set(0, cm(17), cm(12));
  back.add(band);
}
