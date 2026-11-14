import * as THREE from "three";
import type { Materials } from "../materials";
import { B, R } from "./primitives";

// Sofa facing north, toward the TV
export function sofa(g: THREE.Group, M: Materials) {
  const W = 218,
    D = 105;
  [
    [-100, -44],
    [100, -44],
    [-100, 44],
    [100, 44],
  ].forEach(([x, z]) => B(g, M.wood, x, 0, z, 5, 12, 5));
  R(g, M.sofa, 0, 12, 0, W, 16, D, 3);
  R(g, M.sofa, -W / 2 + 12, 22, 0, 24, 40, D, 7);
  R(g, M.sofa, W / 2 - 12, 22, 0, 24, 40, D, 7);
  // Slim back frame and cushions, leaving a deep seat
  R(g, M.sofa, 0, 26, D / 2 - 6, W - 46, 56, 12, 5);
  const seatW = (W - 50) / 3;
  [-1, 0, 1].forEach((i) => {
    R(g, M.sofa, i * seatW, 28, -7, seatW - 1.5, 15, 86, 5);
    const back = R(g, M.sofa, i * seatW, 43, 35, seatW - 3, 38, 10, 4);
    back.rotation.x = -0.13;
  });
}
