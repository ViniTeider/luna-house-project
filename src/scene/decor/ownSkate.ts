import * as THREE from "three";
import { canvasTexture } from "./canvas";
import { skateboard } from "./eclecticProps";
import type { DecorKit } from "./kit";

// The owner's skateboard: red Baker deck, on the hallway side of the bathroom wall,
// in the 28 cm between the bathroom door and the corner. Plan coordinates.
const WALL = 135;
const Y = -14;
const CENTER = 140;

// Bottom graphic in deck proportions (20 × 80 cm): the brush-script name along the deck
function bakerGraphic() {
  const tex = canvasTexture(128, 512, (ctx) => {
    ctx.fillStyle = "#c8201e";
    ctx.fillRect(0, 0, 128, 512);
    ctx.save();
    ctx.translate(64, 256);
    ctx.rotate(-Math.PI / 2);
    ctx.font =
      "italic 900 92px 'Brush Script MT', 'Snell Roundhand', Impact, cursive";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#111111";
    ctx.strokeText("Baker", 0, 4);
    ctx.fillStyle = "#f6f3ee";
    ctx.fillText("Baker", 0, 4);
    ctx.restore();
  });
  // Extruded caps take the shape's coordinates in meters as UVs: map the deck to 0..1
  tex.repeat.set(1 / 0.2, 1 / 0.8);
  tex.offset.set(0.5, 0.5);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });
}

let graphic: THREE.Material | null = null;
let edge: THREE.Material | null = null;

export function ownSkate(g: THREE.Object3D, kit: DecorKit) {
  graphic ??= bakerGraphic();
  edge ??= new THREE.MeshStandardMaterial({ color: "#c9a77c", roughness: 0.6 });
  skateboard(
    g,
    { ...kit.eclectic, skateDeck: edge, graphic },
    WALL,
    Y,
    CENTER,
  );
}
