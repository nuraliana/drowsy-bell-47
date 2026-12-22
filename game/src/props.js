// props.js — the furniture of the workshop, each piece drawn by hand on canvas.
// Every function paints inside its own box so the room can compose them freely.

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function woodPanel(ctx, x, y, w, h, base, dark) {
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, dark);
  grad.addColorStop(0.5, base);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

// The arched window: moon, bars, and a street that offers no help.
export function drawWindow(ctx, x, y, w, h, t) {
  ctx.save();
  // frame
  ctx.fillStyle = "#2c1e12";
  roundRect(ctx, x - 10, y - 10, w + 20, h + 20, 90);
  ctx.fill();
  ctx.fillStyle = "#4a3418";
  roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 84);
  ctx.fill();
  // night sky, clipped to the arch
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, "#101a3a");
  sky.addColorStop(0.6, "#1b2a52");
  sky.addColorStop(1, "#2a3a63");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // stars
  ctx.fillStyle = "rgba(240,244,255,0.85)";
  const stars = [[0.16, 0.2], [0.3, 0.1], [0.72, 0.14], [0.85, 0.3], [0.58, 0.26], [0.22, 0.42], [0.9, 0.52], [0.44, 0.08]];
  for (const [sx, sy] of stars) {
    const tw = 0.6 + 0.4 * Math.sin(t * 0.0016 + sx * 40);
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc(x + sx * w, y + sy * h, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon with halo
  const mx = x + w * 0.68, my = y + h * 0.24;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 90);
  halo.addColorStop(0, "rgba(246,232,190,0.55)");
  halo.addColorStop(1, "rgba(246,232,190,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#f2e4bb";
  ctx.beginPath();
  ctx.arc(mx, my, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(190,170,125,0.5)";
  for (const [cx, cy, r] of [[-8, -4, 6], [9, 7, 4.5], [2, -13, 3.5]]) {
    ctx.beginPath();
    ctx.arc(mx + cx, my + cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // rooftops silhouette
  ctx.fillStyle = "#0a1024";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h * 0.82);
  ctx.lineTo(x + w * 0.3, y + h * 0.74);
  ctx.lineTo(x + w * 0.52, y + h * 0.84);
  ctx.lineTo(x + w * 0.78, y + h * 0.76);
  ctx.lineTo(x + w, y + h * 0.86);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  // lit windows far away
  ctx.fillStyle = "rgba(255,196,96,0.9)";
  ctx.fillRect(x + w * 0.2, y + h * 0.86, 7, 10);
  ctx.fillRect(x + w * 0.66, y + h * 0.88, 7, 10);
  // bars
  ctx.strokeStyle = "#14100c";
  ctx.lineWidth = 7;
  for (let i = 1; i <= 3; i++) {
    const bx = x + (w / 4) * i;
    ctx.beginPath();
    ctx.moveTo(bx, y + 6);
    ctx.lineTo(bx, y + h);
    ctx.stroke();
  }
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.55);
  ctx.lineTo(x + w, y + h * 0.55);
  ctx.stroke();
  ctx.restore();
  // sill
  ctx.fillStyle = "#3a2812";
  ctx.fillRect(x - 16, y + h + 8, w + 32, 12);
}

// Bookshelf: horology, astronomy, and one book without dust.
export function drawBookshelf(ctx, x, y, w, h) {
  woodPanel(ctx, x, y, w, h, "#4e3519", "#2e1e0e");
  const shelfRows = 4;
  const rowH = (h - 24) / shelfRows;
  const spineColors = ["#6d2f2f", "#2f4a6d", "#3d5a34", "#71551f", "#4a2f5e", "#7a3b26", "#27555a", "#5e2438"];
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let row = 0; row < shelfRows; row++) {
    const shelfY = y + 12 + row * rowH;
    ctx.fillStyle = "#1d1208";
    ctx.fillRect(x + 10, shelfY, w - 20, rowH - 8);
    let bx = x + 16;
    while (bx < x + w - 30) {
      const bw = 12 + rand() * 14;
      const bh = rowH - 22 - rand() * 14;
      const isSpecial = row === 1 && bx > x + w * 0.52 && bx < x + w * 0.52 + 26;
      ctx.fillStyle = isSpecial ? "#8a6d2f" : spineColors[Math.floor(rand() * spineColors.length)];
      ctx.fillRect(bx, shelfY + rowH - 8 - bh, bw, bh);
      ctx.fillStyle = "rgba(246,212,136,0.75)";
      ctx.fillRect(bx + 2, shelfY + rowH - 8 - bh + 6, bw - 4, 2);
      ctx.fillRect(bx + 2, shelfY + rowH - 8 - bh + 12, bw - 4, 1.5);
      if (isSpecial) {
        ctx.strokeStyle = "rgba(246,212,136,0.9)";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx + 1, shelfY + rowH - 8 - bh + 1, bw - 2, bh - 2);
      }
      bx += bw + 2.5;
      if (rand() < 0.12) bx += 14; // a gap where a book was taken
    }
    ctx.fillStyle = "#5c4020";
    ctx.fillRect(x + 8, shelfY + rowH - 8, w - 16, 7);
  }
}

// The painting: a night landscape that hides the safe's order in plain sight.
// Moon, star, bell — left to right, for anyone who really looks.
export function drawPaintingScene(ctx, x, y, w, h) {
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, "#16224a");
  sky.addColorStop(0.55, "#24355f");
  sky.addColorStop(1, "#3a4a72");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // distant hills
  ctx.fillStyle = "#1c2a44";
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.78);
  ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.58, x + w * 0.55, y + h * 0.76);
  ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.9, x + w, y + h * 0.8);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  // the three signs, painted a little too deliberately
  drawMoonGlyph(ctx, x + w * 0.2, y + h * 0.3, h * 0.17, "#f6d488");
  drawStarGlyph(ctx, x + w * 0.5, y + h * 0.24, h * 0.15, "#ffe9b0");
  drawBellGlyph(ctx, x + w * 0.8, y + h * 0.32, h * 0.17, "#e8b34b");
  // small stars
  ctx.fillStyle = "rgba(240,244,255,0.8)";
  const pts = [[0.08, 0.14], [0.34, 0.12], [0.64, 0.4], [0.92, 0.16], [0.42, 0.44], [0.12, 0.52]];
  for (const [sx, sy] of pts) {
    ctx.beginPath();
    ctx.arc(x + sx * w, y + sy * h, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  // bell tower silhouette under the bell sign
  ctx.fillStyle = "#101a30";
  const tx = x + w * 0.755, tw = w * 0.09;
  ctx.fillRect(tx, y + h * 0.52, tw, h * 0.48);
  ctx.beginPath();
  ctx.moveTo(tx - 4, y + h * 0.52);
  ctx.lineTo(tx + tw / 2, y + h * 0.4);
  ctx.lineTo(tx + tw + 4, y + h * 0.52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,196,96,0.95)";
  ctx.fillRect(tx + tw * 0.32, y + h * 0.58, tw * 0.36, h * 0.09);
}

export function drawMoonGlyph(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.48, cy - r * 0.28, r * 0.84, 0, Math.PI * 2);
  ctx.fill("evenodd");
  ctx.restore();
}

export function drawStarGlyph(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBellGlyph(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.72, cy + r * 0.55);
  ctx.quadraticCurveTo(cx - r * 0.62, cy - r * 0.5, cx, cy - r * 0.78);
  ctx.quadraticCurveTo(cx + r * 0.62, cy - r * 0.5, cx + r * 0.72, cy + r * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - r * 0.82, cy + r * 0.55, r * 1.64, r * 0.18);
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.92, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.92, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The dial safe behind the painting.
export function drawSafe(ctx, x, y, w, h, open) {
  ctx.fillStyle = "#151009";
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, "#4c463c");
  body.addColorStop(0.5, "#35302a");
  body.addColorStop(1, "#211d18");
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(246,212,136,0.35)";
  ctx.lineWidth = 2;
  roundRect(ctx, x + 7, y + 7, w - 14, h - 14, 8);
  ctx.stroke();
  // rivets
  ctx.fillStyle = "#171310";
  for (const [rx, ry] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) {
    ctx.beginPath();
    ctx.arc(x + rx, y + ry, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (open) {
    ctx.fillStyle = "#0a0806";
    roundRect(ctx, x + 18, y + 18, w - 36, h - 36, 6);
    ctx.fill();
    ctx.fillStyle = "rgba(246,212,136,0.16)";
    ctx.fillRect(x + 18, y + h - 34, w - 36, 4);
  } else {
    // dial
    const cx = x + w / 2, cy = y + h / 2;
    const dialGrad = ctx.createRadialGradient(cx - 12, cy - 12, 6, cx, cy, 52);
    dialGrad.addColorStop(0, "#7a6a4c");
    dialGrad.addColorStop(1, "#3d3222");
    ctx.fillStyle = dialGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#14100a";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#241c10";
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f6d488";
    ctx.font = "11px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("SAFE", cx, cy + 4);
    // symbol ticks around the dial
    const glyphs = ["moon", "star", "bell", "key", "gear", "eye"];
    glyphs.forEach((g, i) => {
      const a = (i / glyphs.length) * Math.PI * 2 - Math.PI / 2;
      drawSymbolGlyph(ctx, g, cx + Math.cos(a) * 38, cy + Math.sin(a) * 38, 9, "#e8cf96");
    });
    // pointer
    ctx.fillStyle = "#e8b34b";
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 58);
    ctx.lineTo(cx + 7, cy - 58);
    ctx.lineTo(cx, cy - 44);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawSymbolGlyph(ctx, name, cx, cy, r, color) {
  if (name === "moon") drawMoonGlyph(ctx, cx, cy, r, color);
  else if (name === "star") drawStarGlyph(ctx, cx, cy, r, color);
  else if (name === "bell") drawBellGlyph(ctx, cx, cy, r, color);
  else if (name === "key") {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = r * 0.32;
    ctx.beginPath();
    ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * 0.85, cy + r * 0.85);
    ctx.moveTo(cx + r * 0.5, cy + r * 0.5);
    ctx.lineTo(cx + r * 0.95, cy + r * 0.3);
    ctx.stroke();
    ctx.restore();
  } else if (name === "gear") {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const rad = i % 2 === 0 ? r : r * 0.72;
      const a = (i / 16) * Math.PI * 2;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
    ctx.fill("evenodd");
    ctx.restore();
  } else if (name === "eye") {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = r * 0.26;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.quadraticCurveTo(cx, cy - r * 1.05, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy + r * 1.05, cx - r, cy);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// The grandfather clock. hands = {hour, minute} in clock units; swing = pendulum angle.
export function drawClock(ctx, x, y, w, h, hands, swing, running) {
  // case
  woodPanel(ctx, x, y, w, h, "#553a1c", "#2c1c0c");
  ctx.fillStyle = "#6b4a24";
  ctx.fillRect(x - 6, y - 12, w + 12, 18);
  ctx.beginPath();
  ctx.arc(x + w / 2, y - 12, 12, Math.PI, 0);
  ctx.fill();
  // face
  const cx = x + w / 2, cy = y + 78, r = w * 0.4;
  ctx.fillStyle = "#20150a";
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.fill();
  const face = ctx.createRadialGradient(cx - 10, cy - 12, 8, cx, cy, r);
  face.addColorStop(0, "#f7ecd2");
  face.addColorStop(1, "#e0cda2");
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a6d3b";
  ctx.lineWidth = 3;
  ctx.stroke();
  // roman numerals
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  ctx.fillStyle = "#3a2a14";
  ctx.font = `bold ${Math.round(r * 0.24)}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * r * 0.76, cy + Math.sin(a) * r * 0.76);
  });
  // hands
  const hourA = ((hands.hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (hands.minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#241708";
  ctx.lineCap = "round";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * r * 0.52, cy + Math.sin(hourA) * r * 0.52);
  ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * r * 0.8, cy + Math.sin(minA) * r * 0.8);
  ctx.stroke();
  ctx.fillStyle = "#8a6d3b";
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  // glass door + pendulum
  const gx = x + 16, gy = y + 150, gw = w - 32, gh = h - 190;
  ctx.fillStyle = "rgba(12,8,4,0.92)";
  ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeStyle = "#6b4a24";
  ctx.lineWidth = 4;
  ctx.strokeRect(gx, gy, gw, gh);
  const pivotX = cx, pivotY = gy + 14;
  const rodLen = gh * 0.72;
  const bobX = pivotX + Math.sin(swing) * rodLen;
  const bobY = pivotY + Math.cos(swing) * rodLen;
  ctx.strokeStyle = "#a8834a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();
  const bob = ctx.createRadialGradient(bobX - 6, bobY - 6, 3, bobX, bobY, 24);
  bob.addColorStop(0, "#f6d488");
  bob.addColorStop(1, "#9a742f");
  ctx.fillStyle = bob;
  ctx.beginPath();
  ctx.arc(bobX, bobY, 22, 0, Math.PI * 2);
  ctx.fill();
  // weights
  for (const wx of [gx + 14, gx + gw - 14]) {
    ctx.strokeStyle = "rgba(168,131,74,0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, gy + 6);
    ctx.lineTo(wx, gy + gh * 0.42);
    ctx.stroke();
    ctx.fillStyle = "#7a5c2a";
    roundRect(ctx, wx - 7, gy + gh * 0.42, 14, 52, 6);
    ctx.fill();
  }
  // glass sheen
  ctx.fillStyle = running ? "rgba(255,240,200,0.07)" : "rgba(200,215,255,0.05)";
  ctx.beginPath();
  ctx.moveTo(gx + 8, gy + gh);
  ctx.lineTo(gx + gw * 0.45, gy);
  ctx.lineTo(gx + gw * 0.7, gy);
  ctx.lineTo(gx + gw * 0.3, gy + gh);
  ctx.closePath();
  ctx.fill();
  // base
  ctx.fillStyle = "#3a2812";
  ctx.fillRect(x - 4, y + h - 16, w + 8, 16);
}

// The desk with its drawer and lamp.
export function drawDesk(ctx, x, y, w, h, drawerOpen, flicker) {
  // top
  ctx.fillStyle = "#5c4020";
  ctx.fillRect(x - 8, y, w + 16, 16);
  ctx.fillStyle = "#77552c";
  ctx.fillRect(x - 8, y, w + 16, 5);
  // body
  woodPanel(ctx, x, y + 16, w, h - 16, "#4e3519", "#2a1a0c");
  // drawer front
  const dx = x + 22, dy = y + 34, dw = w * 0.52, dh = 58;
  if (drawerOpen) {
    ctx.fillStyle = "#170e05";
    ctx.fillRect(dx, dy, dw, dh);
    // pulled-out drawer box
    ctx.fillStyle = "#6b4a24";
    ctx.fillRect(dx - 6, dy + dh - 6, dw + 12, 16);
    ctx.fillStyle = "#8a6535";
    ctx.fillRect(dx - 6, dy + dh - 6, dw + 12, 5);
    // pencil shavings
    ctx.strokeStyle = "rgba(232,199,140,0.8)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(dx + 18 + i * 16, dy + dh - 12, 4, 0.4, 4.4);
      ctx.stroke();
    }
  } else {
    woodPanel(ctx, dx, dy, dw, dh, "#5f421f", "#33200e");
    ctx.strokeStyle = "rgba(246,212,136,0.4)";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(dx + 7, dy + 7, dw - 14, dh - 14);
  }
  // drawer knob + keyhole
  ctx.fillStyle = "#c9a24f";
  ctx.beginPath();
  ctx.arc(dx + dw / 2, dy + dh / 2 - 6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1c1206";
  ctx.beginPath();
  ctx.arc(dx + dw / 2, dy + dh / 2 + 12, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(dx + dw / 2 - 2, dy + dh / 2 + 12, 4, 9);
  // cabinet door on the right half
  woodPanel(ctx, x + w * 0.62, y + 34, w * 0.3, h - 70, "#553a1c", "#2c1c0c");
  ctx.fillStyle = "#c9a24f";
  ctx.beginPath();
  ctx.arc(x + w * 0.65, y + h / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  // dead watches on top
  for (let i = 0; i < 3; i++) {
    const wx = x + 34 + i * 44, wy = y - 8;
    ctx.fillStyle = "#2a2138";
    ctx.beginPath();
    ctx.ellipse(wx, wy, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d9c491";
    ctx.beginPath();
    ctx.ellipse(wx, wy - 2, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // loupe
  ctx.strokeStyle = "#8a6d3b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + w * 0.55, y - 16, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(190,220,255,0.28)";
  ctx.beginPath();
  ctx.arc(x + w * 0.55, y - 16, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.55 + 11, y - 5);
  ctx.lineTo(x + w * 0.55 + 26, y + 4);
  ctx.stroke();
  drawLamp(ctx, x + w - 52, y, flicker);
}

export function drawLamp(ctx, baseX, deskY, flicker) {
  const glow = ctx.createRadialGradient(baseX, deskY - 74, 6, baseX, deskY - 74, 210);
  glow.addColorStop(0, `rgba(255,196,96,${0.5 * flicker})`);
  glow.addColorStop(0.5, `rgba(255,170,70,${0.18 * flicker})`);
  glow.addColorStop(1, "rgba(255,170,70,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(baseX - 220, deskY - 290, 440, 320);
  // stem + base
  ctx.strokeStyle = "#3a2c14";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(baseX, deskY);
  ctx.quadraticCurveTo(baseX - 4, deskY - 44, baseX, deskY - 66);
  ctx.stroke();
  ctx.fillStyle = "#3a2c14";
  ctx.beginPath();
  ctx.ellipse(baseX, deskY + 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // shade
  const shade = ctx.createLinearGradient(baseX - 42, deskY - 110, baseX + 42, deskY - 60);
  shade.addColorStop(0, "#7a4a22");
  shade.addColorStop(0.5, "#c98a3e");
  shade.addColorStop(1, "#6b3e1a");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(baseX - 20, deskY - 112);
  ctx.lineTo(baseX + 20, deskY - 112);
  ctx.lineTo(baseX + 44, deskY - 58);
  ctx.lineTo(baseX - 44, deskY - 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255,224,150,${0.95 * flicker})`;
  ctx.beginPath();
  ctx.ellipse(baseX, deskY - 58, 40, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The vent where the wall breathes.
export function drawVent(ctx, x, y, w, h, open) {
  ctx.fillStyle = "#120c06";
  ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
  if (open) {
    ctx.fillStyle = "#050403";
    ctx.fillRect(x, y, w, h);
    // the grille, leaning against the wall below
    ctx.save();
    ctx.translate(x + w * 0.5, y + h + 26);
    ctx.rotate(0.1);
    drawGrille(ctx, -w / 2, -h / 2, w, h);
    ctx.restore();
  } else {
    drawGrille(ctx, x, y, w, h);
  }
}

function drawGrille(ctx, x, y, w, h) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, "#5a5148");
  grad.addColorStop(1, "#38322c");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#14100c";
  const slats = 5;
  for (let i = 0; i < slats; i++) {
    const sy = y + 9 + i * ((h - 16) / slats);
    ctx.fillRect(x + 9, sy, w - 18, 6);
  }
  ctx.fillStyle = "#c9c2b4";
  for (const [sx, sy] of [[8, 8], [w - 8, 8], [8, h - 8], [w - 8, h - 8]]) {
    ctx.beginPath();
    ctx.arc(x + sx, y + sy, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#4a443c";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + sx - 2.6, y + sy);
    ctx.lineTo(x + sx + 2.6, y + sy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + sx, y + sy - 2.6);
    ctx.lineTo(x + sx, y + sy + 2.6);
    ctx.stroke();
  }
}

// The door: chain, padlock, keypad glow, and light when it opens.
// openAmount 0..1 swings the door toward the viewer.
export function drawDoor(ctx, x, y, w, h, state) {
  const { chainOpen, keypadOpen, openAmount } = state;
  // frame
  ctx.fillStyle = "#241608";
  ctx.fillRect(x - 12, y - 12, w + 24, h + 12);
  ctx.fillStyle = "#3a2812";
  ctx.fillRect(x - 6, y - 6, w + 12, h + 6);
  if (openAmount > 0) {
    // light beyond
    const light = ctx.createLinearGradient(x, y, x + w, y);
    light.addColorStop(0, "#ffe9b8");
    light.addColorStop(1, "#f6c96b");
    ctx.fillStyle = light;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(120,84,30,0.55)";
    ctx.fillRect(x, y + h - 46, w, 46);
  }
  // the door leaf, foreshortened as it swings
  const leafW = w * (1 - openAmount * 0.86);
  const leafX = x + (w - leafW);
  woodPanel(ctx, leafX, y, leafW, h, "#4e3519", "#281806");
  // recessed panels
  if (leafW > 44) {
    for (const py of [y + 34, y + h * 0.42]) {
      ctx.strokeStyle = "rgba(0,0,0,0.55)";
      ctx.lineWidth = 3;
      ctx.strokeRect(leafX + 18, py, leafW - 36, h * 0.3);
      ctx.strokeStyle = "rgba(246,212,136,0.22)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(leafX + 23, py + 5, leafW - 46, h * 0.3 - 10);
    }
  }
  // handle
  const hx = leafX + 20, hy = y + h * 0.52;
  ctx.fillStyle = "#c9a24f";
  ctx.beginPath();
  ctx.arc(hx, hy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#a8834a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(hx + 26, hy + 4);
  ctx.stroke();

  if (openAmount <= 0) {
    if (!chainOpen) {
      // chain across the door, sagging to the padlock
      ctx.strokeStyle = "#8f97a8";
      ctx.lineWidth = 5;
      ctx.setLineDash([9, 6]);
      ctx.beginPath();
      ctx.moveTo(x - 4, y + h * 0.34);
      ctx.quadraticCurveTo(x + w / 2, y + h * 0.42, x + w + 4, y + h * 0.34);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPadlock(ctx, x + w / 2, y + h * 0.42);
    } else {
      // fallen chain on the floor
      ctx.strokeStyle = "#8f97a8";
      ctx.lineWidth = 5;
      ctx.setLineDash([9, 6]);
      ctx.beginPath();
      ctx.moveTo(x + 6, y + h + 14);
      ctx.quadraticCurveTo(x + w * 0.5, y + h + 30, x + w - 4, y + h + 12);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPadlock(ctx, x + w * 0.72, y + h + 8, true);
    }
  }
  // keypad mounted on the frame
  drawKeypadUnit(ctx, x - 44, y + h * 0.44, keypadOpen);
}

function drawPadlock(ctx, cx, cy, fallen = false) {
  ctx.save();
  ctx.translate(cx, cy);
  if (fallen) ctx.rotate(0.5);
  ctx.strokeStyle = "#aab2c4";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, -6, 17, Math.PI, 0);
  ctx.stroke();
  const body = ctx.createLinearGradient(-24, 0, 24, 44);
  body.addColorStop(0, "#6a7284");
  body.addColorStop(0.5, "#454c5c");
  body.addColorStop(1, "#2c313d");
  ctx.fillStyle = body;
  roundRect(ctx, -25, -4, 50, 46, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(230,238,255,0.35)";
  ctx.lineWidth = 1.6;
  roundRect(ctx, -20, 1, 40, 36, 6);
  ctx.stroke();
  ctx.fillStyle = "#14171f";
  ctx.beginPath();
  ctx.arc(0, 16, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-3, 16, 6, 13);
  ctx.restore();
}

export function drawKeypadUnit(ctx, x, y, open) {
  ctx.fillStyle = "#1a1426";
  roundRect(ctx, x, y, 38, 92, 6);
  ctx.fill();
  ctx.strokeStyle = "#4a3a5e";
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, 38, 92, 6);
  ctx.stroke();
  // display
  ctx.fillStyle = open ? "#1d3a24" : "#0d1a12";
  ctx.fillRect(x + 6, y + 8, 26, 16);
  ctx.fillStyle = open ? "#9fe8ae" : "#5f9e70";
  ctx.font = "bold 11px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText(open ? "OPEN" : "----", x + 19, y + 20);
  // keys
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = "#2e2442";
      roundRect(ctx, x + 6 + c * 10, y + 30 + r * 14, 8, 10, 2);
      ctx.fill();
    }
  }
  // status light
  ctx.fillStyle = open ? "#7fc97f" : "#e0654f";
  ctx.beginPath();
  ctx.arc(x + 19, y + 88, 3.4, 0, Math.PI * 2);
  ctx.fill();
}
