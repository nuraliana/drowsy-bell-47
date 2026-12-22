// room.js — the workshop itself: walls, floor, moonlight, and where everything stands.
// LAYOUT is shared with puzzles.js so hotspots always match the painting.

import {
  drawWindow,
  drawBookshelf,
  drawPaintingScene,
  drawSafe,
  drawClock,
  drawDesk,
  drawVent,
  drawDoor,
} from "./props.js";

export const VIEW = { w: 1280, h: 720 };

export const LAYOUT = {
  window: { x: 56, y: 96, w: 180, h: 300 },
  shelf: { x: 268, y: 128, w: 164, h: 392 },
  painting: { x: 476, y: 108, w: 204, h: 186 },
  vent: { x: 884, y: 150, w: 92, h: 74 },
  clock: { x: 706, y: 92, w: 116, h: 470 },
  desk: { x: 842, y: 402, w: 228, h: 162 },
  door: { x: 1104, y: 92, w: 148, h: 474 },
  keypad: { x: 1060, y: 300, w: 40, h: 96 },
  rug: { x: 400, y: 584, w: 500, h: 104 },
};

const FLOOR_Y = 566;

function drawWalls(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, "#241a38");
  wall.addColorStop(0.55, "#2e2145");
  wall.addColorStop(1, "#1d1530");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.w, FLOOR_Y);
  // damask wallpaper diamonds, barely there
  ctx.strokeStyle = "rgba(190,160,220,0.055)";
  ctx.lineWidth = 1.4;
  const step = 64;
  for (let x = -FLOOR_Y; x < VIEW.w + FLOOR_Y; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + FLOOR_Y, FLOOR_Y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + FLOOR_Y, 0);
    ctx.lineTo(x, FLOOR_Y);
    ctx.stroke();
  }
  // picture rail + wainscoting
  ctx.fillStyle = "#17102a";
  ctx.fillRect(0, 64, VIEW.w, 7);
  ctx.fillStyle = "rgba(232,179,75,0.28)";
  ctx.fillRect(0, 71, VIEW.w, 2);
  ctx.fillStyle = "#1a122e";
  ctx.fillRect(0, FLOOR_Y - 92, VIEW.w, 92);
  ctx.fillStyle = "#120b20";
  ctx.fillRect(0, FLOOR_Y - 92, VIEW.w, 8);
  ctx.strokeStyle = "rgba(120,95,170,0.22)";
  ctx.lineWidth = 2;
  for (let x = 30; x < VIEW.w - 60; x += 128) {
    ctx.strokeRect(x, FLOOR_Y - 72, 92, 52);
  }
  // skirting
  ctx.fillStyle = "#0f0a1c";
  ctx.fillRect(0, FLOOR_Y - 12, VIEW.w, 12);
}

function drawFloor(ctx) {
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW.h);
  floor.addColorStop(0, "#3a2817");
  floor.addColorStop(1, "#1f1409");
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW.w, VIEW.h - FLOOR_Y);
  // boards in perspective
  ctx.strokeStyle = "rgba(0,0,0,0.5)";
  ctx.lineWidth = 2;
  const vanishX = VIEW.w / 2;
  for (let i = -9; i <= 9; i++) {
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 74, FLOOR_Y);
    ctx.lineTo(vanishX + i * 158, VIEW.h);
    ctx.stroke();
  }
  for (const fy of [FLOOR_Y + 26, FLOOR_Y + 62, FLOOR_Y + 108]) {
    ctx.strokeStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(VIEW.w, fy);
    ctx.stroke();
  }
  // worn sheen
  const sheen = ctx.createRadialGradient(640, FLOOR_Y + 40, 40, 640, FLOOR_Y + 40, 560);
  sheen.addColorStop(0, "rgba(255,210,140,0.1)");
  sheen.addColorStop(1, "rgba(255,210,140,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, FLOOR_Y, VIEW.w, VIEW.h - FLOOR_Y);
}

function drawRug(ctx, lifted) {
  const { x, y, w, h } = LAYOUT.rug;
  ctx.save();
  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2 + 8, w / 2 + 14, h / 2 + 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // body: a deep red rug seen at an angle
  ctx.beginPath();
  ctx.moveTo(x + 46, y);
  ctx.lineTo(x + w - 46, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  const rugGrad = ctx.createLinearGradient(x, y, x, y + h);
  rugGrad.addColorStop(0, "#5e2430");
  rugGrad.addColorStop(1, "#43161f");
  ctx.fillStyle = rugGrad;
  ctx.fill();
  ctx.clip();
  // border bands
  ctx.strokeStyle = "rgba(232,179,75,0.65)";
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 34, y + 10, w - 68, h - 20);
  ctx.strokeStyle = "rgba(232,179,75,0.3)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 52, y + 20, w - 104, h - 40);
  // medallion diamonds
  ctx.strokeStyle = "rgba(246,212,136,0.4)";
  for (let i = 0; i < 5; i++) {
    const cx = x + 96 + i * ((w - 192) / 4);
    const cy = y + h / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 26);
    ctx.lineTo(cx + 34, cy);
    ctx.lineTo(cx, cy + 26);
    ctx.lineTo(cx - 34, cy);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "rgba(246,212,136,0.5)";
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // the curling corner, bottom right — it remembers being lifted
  const cx = x + w - 6, cy = y + h - 4;
  if (lifted) {
    // folded back: dark underside + the pale outline where the key lay
    ctx.fillStyle = "#2c0f16";
    ctx.beginPath();
    ctx.moveTo(cx - 128, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx - 40, cy - 62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#6d2f3a";
    ctx.beginPath();
    ctx.moveTo(cx - 128, cy);
    ctx.lineTo(cx - 40, cy - 62);
    ctx.lineTo(cx - 96, cy - 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(246,212,136,0.55)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(cx - 66, cy - 16, 26, 9, -0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.fillStyle = "#7a3542";
    ctx.beginPath();
    ctx.moveTo(cx - 74, cy);
    ctx.quadraticCurveTo(cx - 18, cy - 30, cx, cy - 44);
    ctx.quadraticCurveTo(cx - 6, cy - 12, cx, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(246,212,136,0.7)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 74, cy);
    ctx.quadraticCurveTo(cx - 18, cy - 30, cx, cy - 44);
    ctx.stroke();
    // a glint of brass beneath
    ctx.fillStyle = "#e8b34b";
    ctx.beginPath();
    ctx.arc(cx - 34, cy - 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMoonlightShaft(ctx, t) {
  const { x, y, w, h } = LAYOUT.window;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const shaft = ctx.createLinearGradient(x, y, x + 560, y + h + 220);
  shaft.addColorStop(0, "rgba(170,196,255,0.16)");
  shaft.addColorStop(1, "rgba(170,196,255,0)");
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 30);
  ctx.lineTo(x + w - 8, y + 30);
  ctx.lineTo(x + w + 420, VIEW.h - 30);
  ctx.lineTo(x + 190, VIEW.h - 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  void t;
}

function drawDust(ctx, t) {
  ctx.save();
  ctx.fillStyle = "rgba(246,232,200,0.5)";
  for (let i = 0; i < 46; i++) {
    const px = (i * 173.3 + Math.sin(t * 0.00022 + i) * 26 + VIEW.w) % VIEW.w;
    const py = 90 + ((i * 97.7 + t * 0.008 * (1 + (i % 3))) % 520);
    ctx.globalAlpha = 0.1 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.001 + i * 2.1));
    ctx.beginPath();
    ctx.arc(px, py, i % 5 === 0 ? 2.2 : 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 340, 320, 640, 360, 860);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(2,0,8,0.62)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

// state: the puzzle flags; anim: {t, swing, hands, flicker, doorOpenAmount}
export function drawRoom(ctx, state, anim) {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawWalls(ctx);
  drawFloor(ctx);

  const L = LAYOUT;
  drawWindow(ctx, L.window.x, L.window.y, L.window.w, L.window.h, anim.t);
  drawBookshelf(ctx, L.shelf.x, L.shelf.y, L.shelf.w, L.shelf.h);

  // safe, then painting (swung aside or hanging straight)
  drawSafe(ctx, L.painting.x + 22, L.painting.y + 14, L.painting.w - 44, L.painting.h - 28, state.safeOpen);
  ctx.save();
  if (state.paintingAside) {
    ctx.translate(L.painting.x, L.painting.y);
    ctx.transform(0.34, 0.1, 0, 1, 0, 0);
    ctx.translate(-L.painting.x, -L.painting.y);
  }
  // gilt frame
  ctx.fillStyle = "#4a3418";
  ctx.fillRect(L.painting.x - 10, L.painting.y - 10, L.painting.w + 20, L.painting.h + 20);
  ctx.strokeStyle = "#c9a24f";
  ctx.lineWidth = 3;
  ctx.strokeRect(L.painting.x - 5, L.painting.y - 5, L.painting.w + 10, L.painting.h + 10);
  drawPaintingScene(ctx, L.painting.x, L.painting.y, L.painting.w, L.painting.h);
  ctx.restore();

  drawVent(ctx, L.vent.x, L.vent.y, L.vent.w, L.vent.h, state.ventOpen);
  drawClock(ctx, L.clock.x, L.clock.y, L.clock.w, L.clock.h, anim.hands, anim.swing, state.clockRunning);
  drawDesk(ctx, L.desk.x, L.desk.y, L.desk.w, L.desk.h, state.drawerOpen, anim.flicker);
  drawDoor(ctx, L.door.x, L.door.y, L.door.w, L.door.h, {
    chainOpen: state.chainOpen,
    keypadOpen: state.keypadOpen,
    openAmount: anim.doorOpenAmount,
  });

  drawRug(ctx, state.rugLifted);
  drawMoonlightShaft(ctx, anim.t);
  drawDust(ctx, anim.t);
  drawVignette(ctx);
}
