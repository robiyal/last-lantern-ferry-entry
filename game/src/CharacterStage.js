// The cast: a big old ferryman with a giant lantern, a child in a red scarf,
// the dock cat and the mast gull. Silhouettes are asymmetric beziers with
// brush-dabbed clothing and a warm rim on the lantern side -- characters
// first, because the story is what the player studies.

import { brushField, glowAt } from './AtmosphereRenderer.js';
import { seededRng } from './RainAndReflectionSim.js';

// Broken-ink outline: a Path2D silhouette stroked twice -- a soft dark pass
// then a thinner offset pass -- so forms read as inked, not vector-flat.
export function inkOutline(ctx, path, color, width) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color || 'rgba(18,12,24,0.85)';
  ctx.lineWidth = width || 4.5;
  ctx.stroke(path);
  ctx.translate(1.2, 1);
  ctx.strokeStyle = 'rgba(18,12,24,0.35)';
  ctx.lineWidth = (width || 4.5) * 0.55;
  ctx.stroke(path);
  ctx.restore();
}

// Two-tone cel wash inside a silhouette: cool shadow on the far side, warm
// lantern light pooling on the near side, split by a soft diagonal.
export function celWash(ctx, path, box, shadow, warm) {
  ctx.save();
  ctx.clip(path);
  const shade = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
  shade.addColorStop(0, shadow);
  shade.addColorStop(0.55, 'rgba(0,0,0,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  const pool = ctx.createRadialGradient(
    box.x + box.w * 0.92, box.y + box.h * 0.18, 6,
    box.x + box.w * 0.92, box.y + box.h * 0.18, box.w * 1.05,
  );
  pool.addColorStop(0, warm);
  pool.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.restore();
}

function rimArc(ctx, x, y, rx, ry, from, to, color, width) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, from, to);
  ctx.stroke();
  ctx.restore();
}

export function stageFerryman(ctx, seed, options) {
  const { hatOnHead, flameHigh, phase } = options;
  const rng = seededRng(seed + 101);
  // Coat: a broad asymmetric bell, underpainted dark then dabbed teal.
  const coatPath = new Path2D();
  coatPath.moveTo(128, 252);
  coatPath.bezierCurveTo(104, 330, 96, 440, 104, 528);
  coatPath.bezierCurveTo(150, 544, 214, 544, 252, 526);
  coatPath.bezierCurveTo(258, 430, 250, 330, 228, 256);
  coatPath.bezierCurveTo(198, 232, 156, 232, 128, 252);
  coatPath.closePath();
  ctx.save();
  ctx.translate(5, 6);
  ctx.fillStyle = 'rgba(8,10,22,0.55)';
  ctx.fill(coatPath);
  ctx.restore();
  const coat = ctx.createLinearGradient(100, 240, 260, 540);
  coat.addColorStop(0, '#2f5a5e');
  coat.addColorStop(0.55, '#274b4f');
  coat.addColorStop(1, '#173236');
  ctx.fillStyle = coat;
  ctx.fill(coatPath);
  ctx.save();
  ctx.clip(coatPath);
  brushField(ctx, rng, 96, 240, 168, 300, ['#2f5a5e', '#1f4045', '#3a6a6a'], 150, Math.PI / 2.15, 30, 0.2);
  ctx.restore();
  celWash(ctx, coatPath, { x: 92, y: 228, w: 172, h: 318 },
    'rgba(10,18,34,0.42)', 'rgba(255,190,90,0.55)');
  inkOutline(ctx, coatPath, 'rgba(10,20,22,0.9)', 5);
  // Belt and brass buttons.
  ctx.fillStyle = '#3c2716';
  ctx.fillRect(112, 408, 138, 20);
  ctx.fillStyle = '#c98a4a';
  ctx.fillRect(168, 410, 22, 16);
  for (const y of [300, 336, 372]) {
    ctx.beginPath();
    ctx.arc(190, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Left arm resting on a boathook; right arm raised to the lantern.
  ctx.strokeStyle = '#1f4045';
  ctx.lineWidth = 30;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(132, 292);
  ctx.bezierCurveTo(104, 360, 100, 420, 112, 478);
  ctx.stroke();
  ctx.strokeStyle = '#2f5a5e';
  ctx.beginPath();
  ctx.moveTo(226, 286);
  ctx.bezierCurveTo(262, 262, 284, 240, 296, 214);
  ctx.stroke();
  rimArc(ctx, 252, 250, 44, 40, -0.7, 0.9, 'rgba(255,196,77,0.75)', 4);
  // Boathook.
  ctx.strokeStyle = '#54371f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(108, 300);
  ctx.lineTo(122, 540);
  ctx.stroke();
  // Head: weathered face, big beard, kind eyes.
  ctx.fillStyle = '#e0a878';
  ctx.beginPath();
  ctx.ellipse(178, 196, 42, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  brushField(ctx, rng, 140, 156, 76, 80, ['#e8b088', '#d29868'], 36, 0.4, 16, 0.18);
  // Warm lantern light on the face, stronger on the lantern side.
  const faceGlow = ctx.createRadialGradient(214, 188, 4, 214, 188, 74);
  faceGlow.addColorStop(0, 'rgba(255,196,110,0.55)');
  faceGlow.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = faceGlow;
  ctx.beginPath();
  ctx.ellipse(178, 196, 42, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cast shadow across the forehead -- deep under the hat brim, a brow
  // shadow when the hat hangs on the post -- so the face has a top plane.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(178, 196, 42, 48, 0, 0, Math.PI * 2);
  ctx.clip();
  const browShade = ctx.createLinearGradient(0, 146, 0, 196);
  browShade.addColorStop(0, hatOnHead ? 'rgba(58,32,20,0.55)' : 'rgba(58,32,20,0.30)');
  browShade.addColorStop(1, 'rgba(58,32,20,0)');
  ctx.fillStyle = browShade;
  ctx.fillRect(132, 144, 92, 56);
  // Cool cheek plane opposite the lantern, warm plane toward it.
  const cheek = ctx.createLinearGradient(136, 0, 220, 0);
  cheek.addColorStop(0, 'rgba(70,52,78,0.28)');
  cheek.addColorStop(0.55, 'rgba(70,52,78,0)');
  cheek.addColorStop(1, 'rgba(255,190,100,0.22)');
  ctx.fillStyle = cheek;
  ctx.fillRect(132, 144, 92, 104);
  ctx.restore();
  // Jaw and temple outline: an ink arc down both sides of the face, left
  // open where the beard takes over, so head and beard stay two forms.
  ctx.save();
  ctx.strokeStyle = 'rgba(74,40,24,0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(178, 196, 42, 48, 0, Math.PI * 0.62, Math.PI * 1.42);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(178, 196, 42, 48, 0, -Math.PI * 0.42, Math.PI * 0.30);
  ctx.stroke();
  ctx.restore();
  // Beard: a solid tapered mass first, then combed strokes inside it, so it
  // reads as one groomed shape instead of loose scribble.
  const beardPath = new Path2D();
  beardPath.moveTo(140, 214);
  beardPath.bezierCurveTo(136, 280, 150, 340, 178, 368);
  beardPath.bezierCurveTo(206, 340, 220, 280, 216, 214);
  beardPath.bezierCurveTo(196, 236, 160, 236, 140, 214);
  beardPath.closePath();
  ctx.fillStyle = '#c2c8d4';
  ctx.fill(beardPath);
  ctx.save();
  ctx.clip(beardPath);
  for (let i = 0; i < 34; i++) {
    const bx = 144 + (i / 33) * 68 + (rng() - 0.5) * 4;
    ctx.strokeStyle = i % 3 ? 'rgba(232,236,244,0.8)' : 'rgba(148,158,176,0.8)';
    ctx.lineWidth = 4 + rng() * 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, 222);
    ctx.bezierCurveTo(bx - 2, 272, bx + (178 - bx) * 0.22, 318, 178 + (bx - 178) * 0.32, 360);
    ctx.stroke();
  }
  celWash(ctx, beardPath, { x: 134, y: 210, w: 88, h: 162 },
    'rgba(70,84,110,0.35)', 'rgba(255,196,110,0.4)');
  ctx.restore();
  inkOutline(ctx, beardPath, 'rgba(52,62,80,0.55)', 3);
  // Nose as one thin ink line with a nostril tick, brows, eyes with a
  // white catchlight, a smile that widens with the dawn.
  ctx.strokeStyle = 'rgba(122,66,38,0.85)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(181, 195);
  ctx.quadraticCurveTo(177, 206, 175, 213);
  ctx.quadraticCurveTo(179, 217, 184, 215);
  ctx.stroke();
  ctx.strokeStyle = '#e8ecf2';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(148, 184);
  ctx.lineTo(168, 180);
  ctx.moveTo(190, 180);
  ctx.lineTo(210, 184);
  ctx.stroke();
  ctx.fillStyle = '#221812';
  for (const ex of [158, 200]) {
    ctx.beginPath();
    ctx.arc(ex, 194, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 2, 192, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#221812';
  }
  ctx.strokeStyle = '#8a4a34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(179, 224, 13, 0.25, Math.PI - 0.25);
  ctx.stroke();
  if (phase >= 3) {
    ctx.fillStyle = 'rgba(232,130,90,0.45)';
    for (const cx of [146, 212]) {
      ctx.beginPath();
      ctx.ellipse(cx, 212, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Grey side hair over the ears, so the bare head still reads as the old man.
  ctx.fillStyle = '#c8ccd6';
  for (const hx of [138, 218]) {
    const hairPath = new Path2D();
    hairPath.ellipse(hx, 206, 10, 26, hx < 178 ? 0.15 : -0.15, 0, Math.PI * 2);
    ctx.fill(hairPath);
    inkOutline(ctx, hairPath, 'rgba(52,62,80,0.6)', 2.6);
    // Combed strands inside the side hair.
    ctx.strokeStyle = 'rgba(120,132,152,0.8)';
    ctx.lineWidth = 1.8;
    for (const dx of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(hx + dx, 186);
      ctx.quadraticCurveTo(hx + dx * 1.4, 206, hx + dx * 0.6, 228);
      ctx.stroke();
    }
  }
  rimArc(ctx, 178, 196, 42, 48, -0.9, 0.7, 'rgba(255,196,77,0.8)', 3.5);
  if (hatOnHead) stageHat(ctx, 178, 146, 1);
  stageGiantLantern(ctx, seed, flameHigh);
}

export function stageHat(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.ellipse(0, 10, 58, 13, -0.05, 0, Math.PI * 2);
  ctx.fill();
  const crown = ctx.createLinearGradient(-34, -34, 34, 12);
  crown.addColorStop(0, '#7a4f34');
  crown.addColorStop(1, '#4a2f1c');
  ctx.fillStyle = crown;
  ctx.beginPath();
  ctx.moveTo(-34, 10);
  ctx.bezierCurveTo(-36, -26, -18, -40, 0, -40);
  ctx.bezierCurveTo(20, -40, 36, -24, 34, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d93a2b';
  ctx.fillRect(-35, -4, 70, 11);
  ctx.restore();
}

export function stageGiantLantern(ctx, seed, flameHigh) {
  const x = 300;
  const y = 212;
  glowAt(ctx, x, y, flameHigh ? 168 : 112, 'rgba(255,196,77,0.95)', flameHigh ? 0.75 : 0.5);
  // Handle from the ferryman's raised hand.
  ctx.strokeStyle = '#241408';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y - 58, 24, Math.PI, 0);
  ctx.stroke();
  // Cage.
  ctx.fillStyle = 'rgba(255,214,120,0.28)';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 42);
  ctx.lineTo(x + 34, y - 42);
  ctx.lineTo(x + 28, y + 48);
  ctx.lineTo(x - 28, y + 48);
  ctx.closePath();
  ctx.fill();
  // Flame: tall and proud, or sunk low -- one of the ten differences.
  const flameH = flameHigh ? 62 : 26;
  const flame = ctx.createRadialGradient(x, y + 18, 2, x, y + 18, flameH);
  flame.addColorStop(0, '#fff6d8');
  flame.addColorStop(0.45, '#ffc44d');
  flame.addColorStop(1, 'rgba(232,118,58,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 34);
  ctx.bezierCurveTo(x - 17, y + 34 - flameH * 0.6, x - 4, y + 30 - flameH, x + 3, y + 26 - flameH);
  ctx.bezierCurveTo(x + 12, y + 32 - flameH * 0.55, x + 15, y + 34 - flameH * 0.3, x + 14, y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff8e2';
  ctx.beginPath();
  ctx.ellipse(x, y + 24, 6, flameHigh ? 15 : 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cage bars and caps.
  ctx.strokeStyle = '#241408';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 42);
  ctx.lineTo(x - 28, y + 48);
  ctx.moveTo(x + 34, y - 42);
  ctx.lineTo(x + 28, y + 48);
  ctx.moveTo(x, y - 42);
  ctx.lineTo(x, y + 48);
  ctx.stroke();
  ctx.fillStyle = '#33200f';
  ctx.beginPath();
  ctx.moveTo(x - 42, y - 40);
  ctx.lineTo(x, y - 64);
  ctx.lineTo(x + 42, y - 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 32, y + 46, 64, 10);
  // Hand gripping the handle.
  ctx.fillStyle = '#e0a878';
  ctx.beginPath();
  ctx.ellipse(x - 6, y - 76, 13, 10, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

export function stageChild(ctx, seed, options) {
  const { scarfOn, umbrellaOpen, phase } = options;
  const rng = seededRng(seed + 113);
  const pointing = phase >= 3;
  // Umbrella first, behind the head: open canopy or folded shut.
  if (umbrellaOpen) {
    const canopy = ctx.createLinearGradient(320, 240, 496, 320);
    canopy.addColorStop(0, '#3a6a8a');
    canopy.addColorStop(0.5, '#2c5878');
    canopy.addColorStop(1, '#1e4060');
    ctx.fillStyle = canopy;
    const canopyPath = new Path2D();
    canopyPath.moveTo(318, 306);
    canopyPath.bezierCurveTo(340, 244, 384, 228, 408, 228);
    canopyPath.bezierCurveTo(436, 228, 480, 248, 498, 306);
    for (let i = 0; i < 5; i++) {
      const sx = 498 - i * 36;
      canopyPath.quadraticCurveTo(sx - 18, 288, sx - 36, 306);
    }
    canopyPath.closePath();
    ctx.fill(canopyPath);
    ctx.save();
    ctx.clip(canopyPath);
    brushField(ctx, rng, 326, 236, 164, 62, ['#3a6a8a', '#24486a', '#4a7a9a'], 60, 0.5, 26, 0.18);
    // Sharp rib bones from the apex to every scallop point, each with a
    // warm lantern-side twin line, so the canopy reads as built, not blob.
    for (const rx of [318, 354, 390, 426, 462, 498]) {
      const bend = 408 + (rx - 408) * 0.72;
      ctx.strokeStyle = 'rgba(10,24,40,0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(408, 230);
      ctx.quadraticCurveTo(bend, 258, rx, 305);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,214,140,0.4)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(410, 231);
      ctx.quadraticCurveTo(bend + 2, 259, rx + 2, 304);
      ctx.stroke();
    }
    ctx.restore();
    inkOutline(ctx, canopyPath, 'rgba(10,24,40,0.85)', 3.4);
    ctx.strokeStyle = 'rgba(255,214,140,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(408, 230);
    ctx.bezierCurveTo(448, 242, 482, 270, 498, 306);
    ctx.stroke();
    ctx.strokeStyle = '#241408';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(408, 228);
    ctx.lineTo(408, 214);
    ctx.stroke();
  } else {
    // Folded umbrella leaning like a walking stick by the child's hand.
    ctx.fillStyle = '#2c5878';
    const foldedPath = new Path2D();
    foldedPath.moveTo(470, 268);
    foldedPath.bezierCurveTo(486, 330, 488, 404, 481, 470);
    foldedPath.lineTo(461, 470);
    foldedPath.bezierCurveTo(455, 400, 458, 326, 470, 268);
    foldedPath.closePath();
    ctx.fill(foldedPath);
    ctx.save();
    ctx.clip(foldedPath);
    brushField(ctx, rng, 459, 280, 26, 180, ['#4a8ab5', '#1e4060', '#6aa8cc'], 40, Math.PI / 2, 20, 0.24);
    // Fold seams as short diagonal ribs -- no straight vertical stripe
    // down the middle, so the found ring stays clean inside.
    for (const [sy, lean] of [[292, 1], [330, -1], [392, 1], [432, -1]]) {
      ctx.strokeStyle = 'rgba(10,24,40,0.8)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(462, sy);
      ctx.lineTo(482, sy + 16 * lean);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,214,140,0.45)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(463, sy + 3);
      ctx.lineTo(481, sy + 3 + 15 * lean);
      ctx.stroke();
    }
    ctx.restore();
    inkOutline(ctx, foldedPath, 'rgba(10,24,40,0.85)', 3.2);
    ctx.strokeStyle = '#241408';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(472, 268);
    ctx.lineTo(472, 246);
    ctx.stroke();
  }
  // Raincoat body.
  const bodyPath = new Path2D();
  bodyPath.moveTo(372, 392);
  bodyPath.bezierCurveTo(358, 452, 356, 500, 362, 534);
  bodyPath.bezierCurveTo(392, 546, 430, 546, 452, 532);
  bodyPath.bezierCurveTo(456, 478, 450, 430, 438, 394);
  bodyPath.bezierCurveTo(418, 376, 390, 376, 372, 392);
  bodyPath.closePath();
  ctx.save();
  ctx.translate(4, 5);
  ctx.fillStyle = 'rgba(8,10,22,0.5)';
  ctx.fill(bodyPath);
  ctx.restore();
  const coat = ctx.createLinearGradient(356, 380, 456, 540);
  coat.addColorStop(0, '#e8a33a');
  coat.addColorStop(1, '#b86e22');
  ctx.fillStyle = coat;
  ctx.fill(bodyPath);
  ctx.save();
  ctx.clip(bodyPath);
  brushField(ctx, rng, 356, 380, 102, 162, ['#e8a33a', '#c97e2a', '#f2b558'], 90, Math.PI / 2.1, 24, 0.2);
  ctx.restore();
  celWash(ctx, bodyPath, { x: 352, y: 372, w: 108, h: 176 },
    'rgba(90,44,10,0.38)', 'rgba(255,206,120,0.5)');
  // Fold shadow bands down the raincoat: thin cel ribbons where the cloth
  // bends -- under each arm, one centre crease, and the hem turning under.
  // Each band carries a warm lit twin on its lantern side.
  ctx.save();
  ctx.clip(bodyPath);
  ctx.lineCap = 'round';
  const folds = [
    { x0: 380, x1: 372, y0: 404, y1: 530, w: 11, a: 0.34 },
    { x0: 408, x1: 404, y0: 420, y1: 536, w: 8, a: 0.26 },
    { x0: 434, x1: 442, y0: 402, y1: 528, w: 12, a: 0.38 },
  ];
  for (const f of folds) {
    ctx.strokeStyle = 'rgba(96,46,10,' + f.a + ')';
    ctx.lineWidth = f.w;
    ctx.beginPath();
    ctx.moveTo(f.x0, f.y0);
    ctx.bezierCurveTo(f.x0 - 4, f.y0 + 44, f.x1 + 3, f.y1 - 48, f.x1, f.y1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,222,152,0.4)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(f.x0 + f.w / 2 + 2, f.y0 + 6);
    ctx.bezierCurveTo(f.x0 + f.w / 2 - 2, f.y0 + 50, f.x1 + f.w / 2 + 5, f.y1 - 44, f.x1 + f.w / 2 + 2, f.y1 - 4);
    ctx.stroke();
  }
  const hemShade = ctx.createLinearGradient(0, 508, 0, 546);
  hemShade.addColorStop(0, 'rgba(96,46,10,0)');
  hemShade.addColorStop(1, 'rgba(96,46,10,0.42)');
  ctx.fillStyle = hemShade;
  ctx.fillRect(352, 504, 108, 44);
  ctx.restore();
  inkOutline(ctx, bodyPath, 'rgba(66,36,10,0.9)', 4.5);
  // Arms: one holding the umbrella shaft, the other pointing at dawn later.
  ctx.strokeStyle = '#c97e2a';
  ctx.lineWidth = 19;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(436, 416);
  ctx.bezierCurveTo(452, 436, 456, 452, 454, 468);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(376, 418);
  if (pointing) ctx.bezierCurveTo(348, 400, 330, 378, 322, 352);
  else ctx.bezierCurveTo(360, 452, 360, 484, 368, 508);
  ctx.stroke();
  ctx.fillStyle = '#f0bc90';
  ctx.beginPath();
  ctx.arc(pointing ? 320 : 370, pointing ? 348 : 512, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(454, 472, 10, 0, Math.PI * 2);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#7a2e22';
  ctx.fillRect(374, 532, 26, 22);
  ctx.fillRect(418, 532, 26, 22);
  // Head and hair.
  ctx.fillStyle = '#f0bc90';
  ctx.beginPath();
  ctx.ellipse(405, 344, 33, 37, 0, 0, Math.PI * 2);
  ctx.fill();
  // Forehead cast shadow under the hair fringe, plus a warm cheek plane
  // toward the lantern, clipped to the face.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(405, 344, 33, 37, 0, 0, Math.PI * 2);
  ctx.clip();
  const fringeShade = ctx.createLinearGradient(0, 316, 0, 352);
  fringeShade.addColorStop(0, 'rgba(74,40,24,0.5)');
  fringeShade.addColorStop(1, 'rgba(74,40,24,0)');
  ctx.fillStyle = fringeShade;
  ctx.fillRect(368, 312, 74, 42);
  const childCheek = ctx.createLinearGradient(372, 0, 438, 0);
  childCheek.addColorStop(0, 'rgba(90,52,78,0.22)');
  childCheek.addColorStop(0.55, 'rgba(90,52,78,0)');
  childCheek.addColorStop(1, 'rgba(255,196,110,0.28)');
  ctx.fillStyle = childCheek;
  ctx.fillRect(368, 306, 74, 78);
  ctx.restore();
  // Jaw outline under the chin, inked like the rest of the cast.
  ctx.save();
  ctx.strokeStyle = 'rgba(84,44,26,0.8)';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(405, 344, 33, 37, 0, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
  ctx.restore();
  const hairPath = new Path2D();
  hairPath.ellipse(405, 316, 35, 21, 0, Math.PI, Math.PI * 2);
  hairPath.bezierCurveTo(438, 330, 437, 348, 432, 356);
  hairPath.bezierCurveTo(428, 332, 382, 332, 378, 356);
  hairPath.bezierCurveTo(372, 346, 371, 330, 370, 316);
  hairPath.closePath();
  ctx.fillStyle = '#3a2418';
  ctx.fill(hairPath);
  inkOutline(ctx, hairPath, 'rgba(24,12,8,0.85)', 3);
  // Hair strands swept toward the lantern side.
  ctx.save();
  ctx.clip(hairPath);
  ctx.strokeStyle = 'rgba(122,78,48,0.85)';
  ctx.lineWidth = 2;
  for (const hx of [384, 396, 408, 420]) {
    ctx.beginPath();
    ctx.moveTo(hx, 300);
    ctx.quadraticCurveTo(hx + 6, 318, hx + 2, 334);
    ctx.stroke();
  }
  ctx.restore();
  // Face: watchful in the rain, smiling at first light. White catchlight
  // in each eye and one thin nose line.
  ctx.fillStyle = '#221812';
  for (const ex of [392, 418]) {
    ctx.beginPath();
    ctx.arc(ex, 346, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 1.6, 344.4, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#221812';
  }
  ctx.strokeStyle = 'rgba(122,66,38,0.85)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(406, 347);
  ctx.quadraticCurveTo(403, 354, 402, 357);
  ctx.quadraticCurveTo(405, 359, 408, 358);
  ctx.stroke();
  ctx.strokeStyle = '#8a4a34';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  if (pointing) ctx.arc(405, 358, 10, 0.2, Math.PI - 0.2);
  else ctx.arc(405, 366, 8, Math.PI + 0.4, Math.PI * 2 - 0.4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,110,80,0.5)';
  for (const cx of [380, 430]) {
    ctx.beginPath();
    ctx.ellipse(cx, 358, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  rimArc(ctx, 405, 344, 33, 37, -1.2, 0.2, 'rgba(255,214,140,0.7)', 3);
  // The red scarf, or its absence -- one of the ten differences.
  if (scarfOn) {
    // Scarf painted strictly inside its own silhouette -- no red brush spill
    // onto the yellow raincoat.
    const scarfPath = new Path2D();
    scarfPath.ellipse(405, 388, 34, 15, 0, 0, Math.PI * 2);
    const tailPath = new Path2D();
    tailPath.moveTo(376, 386);
    tailPath.bezierCurveTo(356, 404, 348, 432, 354, 458);
    tailPath.lineTo(382, 450);
    tailPath.bezierCurveTo(380, 424, 382, 402, 390, 390);
    tailPath.closePath();
    ctx.fillStyle = '#d93a2b';
    ctx.fill(scarfPath);
    ctx.fill(tailPath);
    ctx.save();
    ctx.clip(scarfPath);
    brushField(ctx, rng, 368, 370, 76, 38, ['#e84a38', '#b82a1e'], 26, 0.9, 18, 0.22);
    ctx.restore();
    ctx.save();
    ctx.clip(tailPath);
    brushField(ctx, rng, 346, 384, 48, 78, ['#e84a38', '#b82a1e'], 26, 0.9, 18, 0.22);
    ctx.restore();
    inkOutline(ctx, scarfPath, 'rgba(90,16,10,0.8)', 3.5);
    inkOutline(ctx, tailPath, 'rgba(90,16,10,0.8)', 3.5);
    ctx.strokeStyle = '#f2b558';
    ctx.lineWidth = 3;
    for (const fx of [358, 366, 374]) {
      ctx.beginPath();
      ctx.moveTo(fx, 454);
      ctx.lineTo(fx - 2, 466);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = '#c97e2a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(405, 382, 26, 11, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
}

export function stageCat(ctx, x, y, sleeping, seed) {
  const rng = seededRng(seed + 127);
  ctx.save();
  ctx.translate(x, y);
  // Tail curling round, body a seated silhouette, ears up.
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 26);
  ctx.bezierCurveTo(52, 30, 56, 2, 42, -12);
  ctx.stroke();
  const body = ctx.createLinearGradient(-30, -40, 34, 34);
  body.addColorStop(0, '#6a5a84');
  body.addColorStop(1, '#3a2f4e');
  ctx.fillStyle = body;
  const catBody = new Path2D();
  catBody.moveTo(-28, 32);
  catBody.bezierCurveTo(-34, -6, -22, -34, 0, -38);
  catBody.bezierCurveTo(24, -34, 34, -4, 28, 32);
  catBody.closePath();
  ctx.fill(catBody);
  ctx.save();
  ctx.clip(catBody);
  brushField(ctx, rng, -30, -36, 62, 66, ['#6a5a84', '#4a3d5c', '#7d6c9c'], 40, 1.1, 16, 0.2);
  ctx.restore();
  celWash(ctx, catBody, { x: -34, y: -40, w: 68, h: 74 },
    'rgba(16,12,30,0.45)', 'rgba(255,196,110,0.42)');
  inkOutline(ctx, catBody, 'rgba(14,10,24,0.9)', 4);
  // Cream chest so the cat reads against dark roofs and barrels alike.
  ctx.fillStyle = '#e8dcc4';
  ctx.beginPath();
  ctx.ellipse(0, 8, 12, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with ears.
  ctx.fillStyle = '#574870';
  ctx.beginPath();
  ctx.moveTo(-22, -52);
  ctx.lineTo(-26, -78);
  ctx.lineTo(-6, -64);
  ctx.lineTo(8, -64);
  ctx.lineTo(24, -78);
  ctx.lineTo(22, -50);
  ctx.bezierCurveTo(12, -38, -12, -38, -22, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c97b8a';
  for (const ex of [-17, 15]) {
    ctx.beginPath();
    ctx.moveTo(ex - 5, -58);
    ctx.lineTo(ex - 7, -72);
    ctx.lineTo(ex + 5, -62);
    ctx.closePath();
    ctx.fill();
  }
  // Eyes: amber and open, or closed in sleep at dawn.
  if (sleeping) {
    ctx.strokeStyle = '#14101e';
    ctx.lineWidth = 3;
    for (const ex of [-11, 11]) {
      ctx.beginPath();
      ctx.arc(ex, -52, 6, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(220,228,248,0.85)';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('z', 30, -66);
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('z', 44, -82);
  } else {
    for (const ex of [-11, 11]) {
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath();
      ctx.ellipse(ex, -52, 5.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14101e';
      ctx.beginPath();
      ctx.ellipse(ex, -52, 2, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#c97b8a';
  ctx.beginPath();
  ctx.moveTo(-3, -44);
  ctx.lineTo(3, -44);
  ctx.lineTo(0, -40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,236,248,0.7)';
  ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 8, -42 + i * 3);
      ctx.lineTo(s * 30, -46 + i * 5);
      ctx.stroke();
    }
  }
  // Paws and a lantern-warm rim.
  ctx.fillStyle = '#241c32';
  ctx.beginPath();
  ctx.ellipse(-14, 33, 11, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(14, 33, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  rimArc(ctx, 0, -6, 31, 40, -0.8, 0.8, 'rgba(255,196,77,0.55)', 3);
  ctx.restore();
}

export function stageGull(ctx, x, y, seed) {
  const rng = seededRng(seed + 131);
  ctx.save();
  ctx.translate(x, y);
  // Body perched on the mast top, wing folded, beak toward the dawn.
  ctx.fillStyle = '#e8ecf2';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, -0.25, 0, Math.PI * 2);
  ctx.fill();
  brushField(ctx, rng, -26, -14, 52, 26, ['#e8ecf2', '#c4cddc'], 24, 0.2, 14, 0.2);
  ctx.fillStyle = '#9aa8c0';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 19, 9, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f6fa';
  ctx.beginPath();
  ctx.arc(22, -13, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a33a';
  ctx.beginPath();
  ctx.moveTo(31, -15);
  ctx.lineTo(47, -10);
  ctx.lineTo(31, -7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#14101e';
  ctx.beginPath();
  ctx.arc(24, -15, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a8aa8';
  ctx.beginPath();
  ctx.moveTo(-24, 2);
  ctx.lineTo(-44, 10);
  ctx.lineTo(-22, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2a33a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-2, 13);
  ctx.lineTo(-2, 22);
  ctx.moveTo(8, 12);
  ctx.lineTo(8, 22);
  ctx.stroke();
  ctx.restore();
}

export function stageBucket(ctx, seed, fishIn) {
  const rng = seededRng(seed + 137);
  const x = 268;
  const y = 512;
  if (fishIn) {
    // Three fish tails and one whole fish arcing out of the bucket.
    for (const [dx, tilt] of [[-20, -0.5], [2, 0.1], [22, 0.55]]) {
      ctx.save();
      ctx.translate(x + dx, y - 26);
      ctx.rotate(tilt);
      ctx.fillStyle = '#7ab5c9';
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.bezierCurveTo(-13, 2, -12, -20, 0, -34);
      ctx.bezierCurveTo(12, -20, 13, 2, 0, 22);
      ctx.fill();
      ctx.fillStyle = '#4a7a94';
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(-15, -52);
      ctx.lineTo(-2, -44);
      ctx.lineTo(12, -54);
      ctx.lineTo(6, -34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#dff2fa';
      ctx.beginPath();
      ctx.ellipse(-4, -8, 4, 12, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const metal = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
  metal.addColorStop(0, '#5a6a7a');
  metal.addColorStop(0.5, '#94a8b8');
  metal.addColorStop(1, '#46545f');
  ctx.fillStyle = metal;
  const bucketPath = new Path2D();
  bucketPath.moveTo(x - 40, y - 26);
  bucketPath.lineTo(x + 40, y - 26);
  bucketPath.lineTo(x + 32, y + 38);
  bucketPath.lineTo(x - 32, y + 38);
  bucketPath.closePath();
  ctx.fill(bucketPath);
  ctx.save();
  ctx.clip(bucketPath);
  brushField(ctx, rng, x - 38, y - 24, 76, 58, ['#7a8c9c', '#5a6a7a', '#a8bccb'], 44, Math.PI / 2, 18, 0.18);
  ctx.restore();
  celWash(ctx, bucketPath, { x: x - 42, y: y - 28, w: 84, h: 68 },
    'rgba(16,26,38,0.42)', 'rgba(255,200,120,0.45)');
  inkOutline(ctx, bucketPath, 'rgba(18,26,36,0.9)', 4);
  ctx.fillStyle = fishIn ? '#2c4a5c' : '#1c2c3a';
  ctx.beginPath();
  ctx.ellipse(x, y - 26, 40, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#33424f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y - 26, 40, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  if (!fishIn) {
    ctx.strokeStyle = 'rgba(200,220,240,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y - 26, 26, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function stageRope(ctx, tied, drift) {
  ctx.lineCap = 'round';
  if (tied) {
    // A taut mooring line from bollard to hull, wrapped at the bollard.
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(556, 498);
    ctx.quadraticCurveTo(578 + drift * 0.4, 452, 584 + drift, 404);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,64,32,0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(556, 498);
    ctx.quadraticCurveTo(578 + drift * 0.4, 452, 584 + drift, 404);
    ctx.stroke();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 6;
    for (const dy of [0, 9, 18]) {
      ctx.beginPath();
      ctx.ellipse(556, 500 + dy, 15, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // Let loose: the rope lies in a wet coil on the dock, end in the water.
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 7;
    for (const [rx, ry] of [[34, 12], [25, 9], [16, 6]]) {
      ctx.beginPath();
      ctx.ellipse(540, 528, rx, ry, 0.08, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(566, 522);
    ctx.bezierCurveTo(588, 508, 594, 486, 590, 462);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,220,240,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(590, 460, 16, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}
