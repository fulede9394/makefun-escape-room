// The Keeper's Last Light — drawing the room: one frame, lamplight and storm.
// Everything is canvas shapes; the palette is sea-grey, brass and lamp amber.

const W = 1280, H = 720;
const HUD_TOP = 624; // inventory shelf starts here

// Clickable parts of the room, in canvas coordinates.
const HOTSPOTS = [
  { id: 'window',   x: 66,   y: 84,  w: 252, h: 292, label: 'Storm window' },
  { id: 'shelf',    x: 60,   y: 408, w: 270, h: 150, label: 'Shelf of stores' },
  { id: 'clock',    x: 388,  y: 92,  w: 116, h: 116, label: 'Stopped clock' },
  { id: 'painting', x: 548,  y: 92,  w: 224, h: 196, label: 'Painting' },
  { id: 'safe',     x: 584,  y: 116, w: 152, h: 148, label: 'Wall safe' },
  { id: 'coat',     x: 812,  y: 120, w: 96,  h: 250, label: "Keeper's coat" },
  { id: 'lamp',     x: 404,  y: 322, w: 74,  h: 96,  label: 'Oil lamp' },
  { id: 'logbook',  x: 586,  y: 372, w: 118, h: 46,  label: 'Logbook' },
  { id: 'drawer',   x: 500,  y: 448, w: 196, h: 64,  label: 'Desk drawer' },
  { id: 'rug',      x: 420,  y: 548, w: 420, h: 66,  label: 'Rug' },
  { id: 'winch',    x: 916,  y: 372, w: 84,  h: 110, label: 'Bolt winch' },
  { id: 'door',     x: 1018, y: 104, w: 178, h: 470, label: 'Iron door' },
];

function hotspotAt(x, y, s) {
  // The safe only exists once the painting has swung aside.
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (h.id === 'safe' && !s.paintingMoved) continue;
    if (h.id === 'painting' && s.paintingMoved && x > 772) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWallsAndFloor(ctx, s, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, s.lampLit ? '#4a4238' : '#39404e');
  wall.addColorStop(1, s.lampLit ? '#33291f' : '#262c38');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 560);
  // Stone courses
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 70; y < 560; y += 56) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (y % 112 === 14 ? 60 : 150); x < W; x += 180) {
      ctx.beginPath(); ctx.moveTo(x, y - 56); ctx.lineTo(x, y); ctx.stroke();
    }
  }
  // Floorboards running away from the viewer
  const floor = ctx.createLinearGradient(0, 540, 0, HUD_TOP);
  floor.addColorStop(0, '#3d2c1e');
  floor.addColorStop(1, '#241a10');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 540, W, HUD_TOP - 540);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(80 + i * 112, 540);
    ctx.lineTo(-40 + i * 140, HUD_TOP);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 534, W, 8);
}

function drawStormWindow(ctx, s, t) {
  const x = 78, y = 96, w = 228, h = 268;
  // Night sky and sea
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#101827');
  sky.addColorStop(0.55, '#1d2c42');
  sky.addColorStop(0.56, '#16303e');
  sky.addColorStop(1, '#0d212e');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // A far ship's light, blinking through rain
  const blink = (Math.sin(t * 0.9) > 0.55) ? 1 : 0.15;
  ctx.fillStyle = 'rgba(255,214,140,' + (0.85 * blink) + ')';
  ctx.beginPath(); ctx.arc(x + 168, y + 150, 3.2, 0, 7); ctx.fill();
  // Waves
  ctx.strokeStyle = 'rgba(190,220,235,0.5)';
  ctx.lineWidth = 2.5;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + 168 + row * 26 + Math.sin(px * 0.07 + t * 2.2 + row * 1.7) * 5;
      if (px === 0) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // Rain streaks
  ctx.strokeStyle = 'rgba(200,225,245,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 46; i++) {
    const rx = x + ((i * 67 + t * 260) % (w + 30)) - 15;
    const ry = y + ((i * 97 + t * 520) % h);
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16);
  }
  ctx.stroke();
  // Frame and mullions
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 14;
  ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // Sill with a dead candle stub
  ctx.fillStyle = '#2e2114';
  ctx.fillRect(x - 14, y + h + 4, w + 28, 14);
}

function drawClock(ctx, s) {
  const cx = 446, cy = 150, r = 54;
  ctx.fillStyle = '#2a1d11';
  ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2c1a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  const spots = [[0, -38], [40, 0], [0, 38], [-40, 0]];
  numerals.forEach((n, i) => ctx.fillText(n, cx + spots[i][0], cy + spots[i][1]));
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * 47, cy - Math.cos(a) * 47, 2, 0, 7);
    ctx.fill();
  }
  // Hands stopped at 7:42 — the clue in plain sight.
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const minA = (42 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#241a10';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourA) * 28, cy - Math.cos(hourA) * 28); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minA) * 42, cy - Math.cos(minA) * 42); ctx.stroke();
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(232,220,192,0.85)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('stopped', cx, cy + r + 26);
}

function drawPaintingAndSafe(ctx, s, t) {
  const x = 560, y = 104, w = 200, h = 172;
  if (s.paintingMoved) {
    // The safe behind, steel and keypad
    const sx = 584, sy = 116, sw = 152, sh = 148;
    const steel = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
    steel.addColorStop(0, '#5a6470'); steel.addColorStop(1, '#333a44');
    ctx.fillStyle = '#171c22';
    ctx.fillRect(sx - 8, sy - 8, sw + 16, sh + 16);
    ctx.fillStyle = steel;
    rr(ctx, sx, sy, sw, sh, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
    rr(ctx, sx + 8, sy + 8, sw - 16, sh - 16, 8); ctx.stroke();
    if (s.safeOpen) {
      ctx.fillStyle = '#141a21';
      rr(ctx, sx + 18, sy + 18, sw - 36, sh - 36, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(201,162,77,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx + 22, sy + sh / 2 + 16); ctx.lineTo(sx + sw - 22, sy + sh / 2 + 16); ctx.stroke();
      ctx.fillStyle = 'rgba(232,220,192,0.8)';
      ctx.font = 'italic 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', sx + sw / 2, sy + sh / 2);
    } else {
      // Keypad grid and a small display
      ctx.fillStyle = '#10151b';
      rr(ctx, sx + 34, sy + 16, 84, 26, 4); ctx.fill();
      ctx.fillStyle = '#ffb84d';
      ctx.font = 'bold 17px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('• • • •', sx + sw / 2, sy + 35);
      for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 3; cI++) {
        ctx.fillStyle = '#454f5a';
        rr(ctx, sx + 36 + cI * 30, sy + 54 + rI * 28, 22, 20, 4); ctx.fill();
        ctx.fillStyle = '#dfe6ee';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(String(rI * 3 + cI + 1), sx + 47 + cI * 30, sy + 69 + rI * 28);
      }
    }
    // Painting swung open to the right, seen edge-on with its picture
    ctx.save();
    ctx.translate(x + w + 6, y);
    ctx.transform(0.3, 0.05, 0, 1, 0, 0);
    drawPaintingFace(ctx, 0, 0, w, h);
    ctx.restore();
  } else {
    ctx.save();
    if (s.lampLit) { ctx.translate(x + w / 2, y); ctx.rotate(0.035); ctx.translate(-x - w / 2, -y); }
    drawPaintingFace(ctx, x, y, w, h);
    ctx.restore();
  }
}

function drawPaintingFace(ctx, x, y, w, h) {
  ctx.fillStyle = '#6d5222';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#274b63'); sea.addColorStop(0.6, '#3d6a7d'); sea.addColorStop(1, '#1d3a4a');
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  // The lighthouse on its rock, beam sweeping
  ctx.fillStyle = '#20303c';
  ctx.beginPath();
  ctx.moveTo(x + 58, y + h); ctx.lineTo(x + 92, y + 96); ctx.lineTo(x + 128, y + 96); ctx.lineTo(x + 156, y + h);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#b8402f' : '#e8e0cc';
    const ty = y + 34 + i * 16;
    ctx.fillRect(x + 96 + i * 1.5, ty, 28 - i * 3, 16);
  }
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(x + 110, y + 28, 7, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,138,0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 110, y + 28); ctx.lineTo(x + w, y + 2); ctx.lineTo(x + w, y + 54);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(230,242,248,0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + 40 + i * 62, y + h - 16 - (i % 2) * 12, 16, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
}

function drawDesk(ctx, s, t) {
  const x = 384, y = 420, w = 340;
  // Top and legs
  ctx.fillStyle = '#4a3420';
  ctx.fillRect(x, y, w, 18);
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(x + 8, y + 18, w - 16, 104);
  ctx.fillStyle = '#2c1e10';
  ctx.fillRect(x + 14, y + 122, 20, 34);
  ctx.fillRect(x + w - 34, y + 122, 20, 34);
  // Drawer front
  const dx = 500, dy = 448, dw = 196, dh = 64;
  ctx.fillStyle = s.drawerOpen ? '#241708' : '#543c24';
  rr(ctx, dx, dy, dw, dh, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  rr(ctx, dx + 7, dy + 7, dw - 14, dh - 14, 4); ctx.stroke();
  if (s.drawerOpen) {
    ctx.fillStyle = '#e8dcc0';
    ctx.save();
    ctx.translate(dx + 96, dy + 34); ctx.rotate(-0.05);
    ctx.fillRect(-52, -20, 104, 40);
    ctx.strokeStyle = 'rgba(90,70,40,0.8)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-42, -10 + i * 9); ctx.lineTo(42 - (i % 2) * 18, -10 + i * 9); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(232,220,192,0.85)';
    ctx.font = 'italic 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('the note', dx + dw / 2, dy + dh + 20);
  } else {
    // Brass keyhole plate
    ctx.fillStyle = '#c9a24d';
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 26, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#241708';
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 23, 3.6, 0, 7); ctx.fill();
    ctx.fillRect(dx + dw / 2 - 2, dy + 23, 4, 9);
    ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 44, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  drawLamp(ctx, s, t);
  drawLogbook(ctx, s);
  // A mug, a pencil, scattered charts
  ctx.fillStyle = '#7d2e22';
  rr(ctx, 668, 398, 26, 22, 4); ctx.fill();
  ctx.strokeStyle = '#7d2e22'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(697, 409, 8, -1.2, 1.2); ctx.stroke();
  ctx.save();
  ctx.translate(520, 412); ctx.rotate(-0.12);
  ctx.fillStyle = '#d9cba6'; ctx.fillRect(-46, -12, 92, 24);
  ctx.strokeStyle = 'rgba(70,90,110,0.7)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(-16, 0, 9, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(38, 8); ctx.stroke();
  ctx.restore();
}

function drawLamp(ctx, s, t) {
  const cx = 441, baseY = 420;
  // Brass font and stem
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath(); ctx.ellipse(cx, baseY - 8, 26, 10, 0, 0, 7); ctx.fill();
  ctx.fillRect(cx - 4, baseY - 34, 8, 22);
  // Glass chimney
  ctx.fillStyle = s.lampLit ? 'rgba(255,190,90,0.28)' : 'rgba(190,215,230,0.20)';
  ctx.beginPath();
  ctx.moveTo(cx - 13, baseY - 30);
  ctx.quadraticCurveTo(cx - 17, baseY - 62, cx - 8, baseY - 78);
  ctx.lineTo(cx + 8, baseY - 78);
  ctx.quadraticCurveTo(cx + 17, baseY - 62, cx + 13, baseY - 30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,245,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  if (s.lampLit) {
    const flick = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23 + 1) * 0.05;
    const flame = ctx.createRadialGradient(cx, baseY - 52, 2, cx, baseY - 52, 26 * flick);
    flame.addColorStop(0, 'rgba(255,246,200,0.95)');
    flame.addColorStop(0.4, 'rgba(255,178,64,0.85)');
    flame.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 52, 13 * flick, 24 * flick, 0, 0, 7);
    ctx.fill();
  } else {
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(cx - 2.5, baseY - 44, 5, 12);
  }
}

function drawLogbook(ctx, s) {
  const x = 592, y = 384;
  ctx.save();
  ctx.translate(x + 52, y + 18); ctx.rotate(0.04);
  ctx.fillStyle = '#5d2f26';
  rr(ctx, -56, -18, 112, 38, 4); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(-50, -13, 100, 28);
  ctx.strokeStyle = 'rgba(90,70,40,0.75)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-42, -5 + i * 8); ctx.lineTo(40 - i * 14, -5 + i * 8); ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, 15); ctx.stroke();
  ctx.restore();
}

function drawRug(ctx, s, t) {
  const cx = 630, cy = 584;
  ctx.fillStyle = '#5d2f36';
  ctx.beginPath(); ctx.ellipse(cx, cy, 216, 34, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, cy, 196, 27, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,77,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, cy, 150, 19, 0, 0, 7); ctx.stroke();
  if (!s.rugLifted) {
    // The rucked corner, and a glint beneath it
    ctx.fillStyle = '#6e3942';
    ctx.beginPath();
    ctx.moveTo(cx + 150, cy + 22);
    ctx.quadraticCurveTo(cx + 205, cy + 6, cx + 216, cy - 12);
    ctx.quadraticCurveTo(cx + 176, cy + 2, cx + 150, cy + 22);
    ctx.closePath(); ctx.fill();
    const glint = 0.45 + 0.4 * Math.sin(t * 2.4);
    ctx.fillStyle = 'rgba(255,220,140,' + glint + ')';
    ctx.beginPath(); ctx.arc(cx + 186, cy + 8, 4, 0, 7); ctx.fill();
  }
}

function drawShelfAndCoat(ctx, s) {
  // Shelf of stores
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(66, 470, 258, 12);
  ctx.fillRect(66, 546, 258, 12);
  const bottles = [[96, '#3d5a44'], [132, '#6a4a26'], [168, '#44586e'], [238, '#5d2f36'], [276, '#3d5a44']];
  bottles.forEach(([bx, col]) => {
    ctx.fillStyle = col;
    rr(ctx, bx, 424, 24, 46, 5); ctx.fill();
    ctx.fillRect(bx + 8, 410, 8, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(bx + 4, 430, 5, 34);
  });
  // Tins and a coiled rope
  ctx.fillStyle = '#7a7f87';
  rr(ctx, 84, 508, 34, 38, 4); ctx.fill();
  rr(ctx, 128, 514, 28, 32, 4); ctx.fill();
  ctx.strokeStyle = '#a8895a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(248, 528, 40, 17, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(248, 524, 28, 11, 0, 0, 7); ctx.stroke();
  // The keeper's oilskin coat on its hook
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath(); ctx.arc(860, 128, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#77683a';
  ctx.beginPath();
  ctx.moveTo(860, 132);
  ctx.quadraticCurveTo(824, 150, 820, 210);
  ctx.lineTo(828, 356);
  ctx.quadraticCurveTo(860, 368, 892, 356);
  ctx.lineTo(900, 210);
  ctx.quadraticCurveTo(896, 150, 860, 132);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(860, 150); ctx.lineTo(860, 358); ctx.stroke();
  ctx.fillStyle = '#5d4f2a';
  ctx.fillRect(832, 282, 22, 30);
  ctx.fillRect(866, 282, 22, 30);
  ctx.fillStyle = '#c9a24d';
  [196, 232, 268].forEach((by) => { ctx.beginPath(); ctx.arc(868, by, 3.4, 0, 7); ctx.fill(); });
}

function drawDoorAndWinch(ctx, s, t) {
  const x = 1024, y = 110, w = 166, h = 462;
  // Stone frame
  ctx.fillStyle = '#1c212b';
  ctx.fillRect(x - 12, y - 12, w + 24, h + 12);
  // Iron-bound oak
  const oak = ctx.createLinearGradient(x, y, x + w, y);
  oak.addColorStop(0, '#4c3620'); oak.addColorStop(0.5, '#5d4326'); oak.addColorStop(1, '#42301c');
  ctx.fillStyle = oak;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * w / 4, y); ctx.lineTo(x + i * w / 4, y + h); ctx.stroke();
  }
  // Iron bands and studs
  [y + 52, y + 216, y + 380].forEach((by) => {
    ctx.fillStyle = '#2b3038';
    ctx.fillRect(x, by, w, 26);
    ctx.fillStyle = '#565e6a';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(x + 18 + i * 33, by + 13, 4.5, 0, 7); ctx.fill();
    }
  });
  // The great storm bolt, raised or seated
  const boltY = s.boltRaised ? y + 128 : y + 168;
  ctx.fillStyle = '#39414d';
  rr(ctx, x - 34, boltY, w + 44, 30, 6); ctx.fill();
  ctx.fillStyle = '#565e6a';
  rr(ctx, x - 34, boltY, w + 44, 9, 4); ctx.fill();
  ctx.fillStyle = '#22272f';
  ctx.fillRect(x + w - 6, boltY - 10, 22, 50);
  ctx.fillRect(x - 44, boltY - 10, 22, 50);
  // Ring handle and keyhole escutcheon
  ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x + 34, y + 300, 21, 0, 7); ctx.stroke();
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath(); ctx.arc(x + 34, y + 272, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#171008';
  ctx.beginPath(); ctx.arc(x + 34, y + 269, 3.8, 0, 7); ctx.fill();
  ctx.fillRect(x + 32, y + 269, 4, 10);
  // Water seeping under the door as the tide rises
  const seep = Math.max(0, 1 - s.secondsLeft / TIME_LIMIT_SECONDS);
  ctx.fillStyle = 'rgba(70,140,170,' + (0.25 + seep * 0.5) + ')';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 6, 60 + seep * 90, 7 + seep * 9, 0, 0, 7);
  ctx.fill();

  // The winch beside the door
  const wx = 958, wy = 428;
  ctx.fillStyle = '#2b3038';
  rr(ctx, wx - 34, wy - 44, 68, 88, 8); ctx.fill();
  ctx.strokeStyle = '#565e6a'; ctx.lineWidth = 3;
  rr(ctx, wx - 34, wy - 44, 68, 88, 8); ctx.stroke();
  // Chain up to the bolt
  ctx.strokeStyle = 'rgba(140,150,165,0.8)'; ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.moveTo(wx + 20, wy - 40); ctx.lineTo(x - 20, boltY + 15); ctx.stroke();
  ctx.setLineDash([]);
  // Drum
  ctx.fillStyle = '#454f5a';
  ctx.beginPath(); ctx.arc(wx, wy, 24, 0, 7); ctx.fill();
  ctx.strokeStyle = '#22272f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(wx, wy, 24, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(wx, wy, 13, 0, 7); ctx.stroke();
  if (s.crankFitted) {
    const ang = s.boltRaised ? -0.7 : 0.8;
    ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + Math.cos(ang) * 42, wy + Math.sin(ang) * 42);
    ctx.lineTo(wx + Math.cos(ang) * 42 + 16, wy + Math.sin(ang) * 42);
    ctx.stroke();
    ctx.fillStyle = '#6d5222';
    ctx.beginPath(); ctx.arc(wx + Math.cos(ang) * 42 + 16, wy + Math.sin(ang) * 42, 8, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#171c22';
    ctx.beginPath(); ctx.arc(wx, wy, 7, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(232,220,192,0.8)';
  ctx.font = 'italic 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('storm bolt winch', wx, wy + 68);
}

function drawLampGlow(ctx, s, t) {
  if (!s.lampLit) {
    // Cold dusk: the room's corners stay unreadable.
    const g = ctx.createRadialGradient(640, 330, 180, 640, 360, 760);
    g.addColorStop(0, 'rgba(10,16,30,0.12)');
    g.addColorStop(1, 'rgba(6,10,22,0.62)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, HUD_TOP);
    return;
  }
  const flick = 1 + Math.sin(t * 9) * 0.02;
  const g = ctx.createRadialGradient(441, 368, 30, 441, 368, 620 * flick);
  g.addColorStop(0, 'rgba(255,196,96,0.34)');
  g.addColorStop(0.55, 'rgba(255,164,64,0.13)');
  g.addColorStop(1, 'rgba(20,12,4,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HUD_TOP);
}

function drawItemIcon(ctx, item, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (item === 'brassKey' || item === 'ironKey') {
    const col = item === 'brassKey' ? '#d9ae4e' : '#9aa4b2';
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-14, 0, 10, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(24, 12); ctx.stroke();
  } else if (item === 'matches') {
    ctx.fillStyle = '#a03c2a';
    rr(ctx, -24, -13, 48, 26, 4); ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-24, -4, 48, 8);
    ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(6, -12); ctx.lineTo(26, -26); ctx.stroke();
    ctx.fillStyle = '#c23b22';
    ctx.beginPath(); ctx.arc(27, -27, 4.4, 0, 7); ctx.fill();
  } else if (item === 'crank') {
    ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, 14); ctx.lineTo(2, -8); ctx.lineTo(24, -8);
    ctx.stroke();
    ctx.fillStyle = '#6d5222';
    ctx.beginPath(); ctx.arc(26, -8, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#39414d';
    ctx.beginPath(); ctx.arc(-22, 14, 8, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawHud(ctx, s, hover) {
  // Top bar: title, tide timer, hint and restart buttons
  ctx.fillStyle = 'rgba(10,14,24,0.82)';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '600 21px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText("The Keeper's Last Light", 22, 24);
  const mm = Math.floor(s.secondsLeft / 60);
  const ss = String(Math.floor(s.secondsLeft % 60)).padStart(2, '0');
  ctx.textAlign = 'center';
  ctx.fillStyle = s.secondsLeft < 90 ? '#ff9a7a' : '#ffd98a';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('🌊 tide ' + mm + ':' + ss, W / 2, 24);
  drawButton(ctx, 1052, 8, 96, 30, 'Hint', hover === 'hint');
  drawButton(ctx, 1158, 8, 100, 30, 'Restart', hover === 'restart');

  // Message line above the inventory shelf
  if (s.message) {
    ctx.font = 'italic 19px Georgia, serif';
    const tw = Math.min(W - 120, ctx.measureText(s.message).width + 44);
    ctx.fillStyle = 'rgba(12,16,26,0.88)';
    rr(ctx, (W - tw) / 2, HUD_TOP - 46, tw, 36, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,77,0.5)'; ctx.lineWidth = 1.4;
    rr(ctx, (W - tw) / 2, HUD_TOP - 46, tw, 36, 9); ctx.stroke();
    ctx.fillStyle = '#f0e4c8';
    ctx.textAlign = 'center';
    ctx.fillText(s.message, W / 2, HUD_TOP - 27, W - 140);
  }

  // Inventory shelf
  ctx.fillStyle = '#141a26';
  ctx.fillRect(0, HUD_TOP, W, H - HUD_TOP);
  ctx.fillStyle = '#c9a24d';
  ctx.fillRect(0, HUD_TOP, W, 3);
  ctx.fillStyle = 'rgba(232,220,192,0.75)';
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 22, HUD_TOP + 24);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(s.selected ? 'using: ' + ITEM_NAMES[s.selected] + ' — click where it belongs'
    : 'click an item to hold it, then click the room', 22, HUD_TOP + 48);
  const slotX = 470, slotW = 118;
  for (let i = 0; i < 4; i++) {
    const x = slotX + i * (slotW + 14);
    const item = s.inventory[i];
    ctx.fillStyle = item && s.selected === item ? '#3d3420' : '#1d2534';
    rr(ctx, x, HUD_TOP + 12, slotW, 72, 9); ctx.fill();
    ctx.strokeStyle = item && s.selected === item ? '#ffd98a' : 'rgba(201,162,77,0.4)';
    ctx.lineWidth = item && s.selected === item ? 2.6 : 1.4;
    rr(ctx, x, HUD_TOP + 12, slotW, 72, 9); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, x + slotW / 2, HUD_TOP + 40, 1);
      ctx.fillStyle = '#e8dcc0';
      ctx.font = '600 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[item], x + slotW / 2, HUD_TOP + 74);
    }
  }
  // Locks undone, as three small pips
  const locks = [s.drawerOpen, s.safeOpen, s.boltRaised];
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(232,220,192,0.75)';
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText('LOCKS', W - 22, HUD_TOP + 24);
  locks.forEach((open, i) => {
    ctx.fillStyle = open ? '#ffd98a' : '#39414d';
    ctx.beginPath();
    ctx.arc(W - 34 - (2 - i) * 30, HUD_TOP + 52, 10, 0, 7);
    ctx.fill();
    ctx.fillStyle = open ? '#5d4326' : '#141a26';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(open ? '✓' : '🔒', W - 34 - (2 - i) * 30, HUD_TOP + 53);
  });
}

function drawButton(ctx, x, y, w, h, label, hot) {
  ctx.fillStyle = hot ? '#4a3a1e' : '#232c3d';
  rr(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.65)'; ctx.lineWidth = 1.4;
  rr(ctx, x, y, w, h, 7); ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '600 16px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

function drawHoverLabel(ctx, hoverSpot, mx, my) {
  if (!hoverSpot) return;
  ctx.strokeStyle = 'rgba(255,217,138,0.75)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 6]);
  rr(ctx, hoverSpot.x, hoverSpot.y, hoverSpot.w, hoverSpot.h, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 16px Georgia, serif';
  const tw = ctx.measureText(hoverSpot.label).width + 24;
  const lx = Math.max(8, Math.min(W - tw - 8, mx - tw / 2));
  const ly = Math.max(54, hoverSpot.y - 38);
  ctx.fillStyle = 'rgba(12,16,26,0.92)';
  rr(ctx, lx, ly, tw, 28, 7); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(hoverSpot.label, lx + tw / 2, ly + 15);
}

function drawPaperOverlay(ctx, title, lines) {
  ctx.fillStyle = 'rgba(6,9,16,0.66)';
  ctx.fillRect(0, 0, W, H);
  const x = 340, y = 128, w = 600, h = 420;
  ctx.fillStyle = '#e9dcbc';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#a8895a'; ctx.lineWidth = 3;
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 6); ctx.stroke();
  ctx.fillStyle = '#4a3420';
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, W / 2, y + 56);
  ctx.font = 'italic 21px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, y + 124 + i * 40));
  ctx.font = '600 16px Georgia, serif';
  ctx.fillStyle = '#7a5c33';
  ctx.fillText('click anywhere to put it down', W / 2, y + h - 34);
}

function drawNoteOverlay(ctx) {
  drawPaperOverlay(ctx, "The keeper's note", [
    'If you read this, the light has died',
    'and the tide is at the lower door.',
    '',
    'I keep my secrets the way the sea',
    'keeps time: by the hour it took',
    'the light, and the bells I rang',
    'for the ship that never answered.',
    '',
    '— E. Vane, keeper',
  ]);
}

function drawLogbookOverlay(ctx) {
  drawPaperOverlay(ctx, "Keeper's log — last entries", [
    'Dec 19. Storm rising. Oil for one night only.',
    'Dec 20. Gulls gone silent. A bad sign, always.',
    'Dec 21, evening. The lamp guttered and died',
    'at the hour the clock still shows.',
    'I rang the fog bell three times for the',
    'coaster off the point. No answer came.',
    'Bolted the storm door. God keep whoever',
    'reads this — the way out is the way I locked.',
  ]);
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
function keypadKeyRect(i) {
  const col = i % 3, row = Math.floor(i / 3);
  return { x: 530 + col * 78, y: 322 + row * 66, w: 64, h: 54 };
}

function drawKeypadOverlay(ctx, s, t) {
  ctx.fillStyle = 'rgba(6,9,16,0.7)';
  ctx.fillRect(0, 0, W, H);
  const shake = s.keypadShake > 0 ? Math.sin(t * 60) * 7 * s.keypadShake : 0;
  const x = 490 + shake, y = 120, w = 300, h = 480;
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#5a6470'); steel.addColorStop(1, '#2e353f');
  ctx.fillStyle = steel;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
  rr(ctx, x + 9, y + 9, w - 18, h - 18, 12); ctx.stroke();
  ctx.fillStyle = '#dfe6ee';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('WALL SAFE', x + w / 2, y + 44);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = 'rgba(223,230,238,0.75)';
  ctx.fillText('four digits, keeper', x + w / 2, y + 72);
  // Display
  ctx.fillStyle = '#0d1218';
  rr(ctx, x + 40, y + 96, w - 80, 58, 8); ctx.fill();
  ctx.fillStyle = '#ffb84d';
  ctx.font = 'bold 38px monospace';
  const shown = (s.keypadEntry + '····').slice(0, 4).split('').join(' ');
  ctx.fillText(shown, x + w / 2, y + 126);
  KEYPAD_KEYS.forEach((key, i) => {
    const r = keypadKeyRect(i);
    const kx = r.x + shake;
    ctx.fillStyle = key === 'E' ? '#3d5a44' : key === 'C' ? '#5d2f36' : '#454f5a';
    rr(ctx, kx, r.y, r.w, r.h, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1.4;
    rr(ctx, kx, r.y, r.w, r.h, 9); ctx.stroke();
    ctx.fillStyle = '#eef3f8';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(key === 'E' ? '⏎' : key, kx + r.w / 2, r.y + r.h / 2 + 1);
  });
  ctx.fillStyle = 'rgba(223,230,238,0.7)';
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText('click outside to step back · keys 0–9 work too', W / 2, y + h + 34);
}

function drawTitleScreen(ctx, s, t) {
  drawRoom(ctx, s, t, null, 0, 0);
  ctx.fillStyle = 'rgba(6,10,20,0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 74px Georgia, serif';
  ctx.fillText("The Keeper's Last Light", W / 2, 196);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The lamp died at 7:42. The tide is at the door. You have ten minutes.', W / 2, 262);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = 'rgba(232,220,192,0.88)';
  ctx.fillText('Click the room to examine it. Hold an inventory item, then click where it belongs.', W / 2, 322);
  ctx.fillText('Three locks: a drawer, a safe, and the storm-bolted door.', W / 2, 354);
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.6);
  ctx.fillStyle = 'rgba(255,217,138,' + pulse + ')';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('▶  Click to begin', W / 2, 452);
}

function drawEndScreen(ctx, s, t) {
  drawRoom(ctx, s, t, null, 0, 0);
  const won = s.phase === 'escaped';
  ctx.fillStyle = won ? 'rgba(10,22,18,0.68)' : 'rgba(8,14,28,0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '84px Georgia, serif';
  ctx.fillText(won ? '🗝️' : '🌊', W / 2, 190);
  ctx.fillStyle = won ? '#ffd98a' : '#a8c8e0';
  ctx.font = '700 62px Georgia, serif';
  ctx.fillText(won ? 'You escaped the light' : 'The tide took the room', W / 2, 292);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 23px Georgia, serif';
  if (won) {
    const mm = Math.floor(s.finishedIn / 60);
    const ss = String(Math.floor(s.finishedIn % 60)).padStart(2, '0');
    ctx.fillText('Out in ' + mm + ':' + ss + ', with ' + s.hintsUsed + (s.hintsUsed === 1 ? ' hint' : ' hints') +
      '. Behind you, the lamp burns on for the next ship.', W / 2, 362);
  } else {
    ctx.fillText('Water over the floorboards, the logbook afloat. The keeper\'s locks kept their secret — this time.', W / 2, 362);
  }
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.6);
  ctx.fillStyle = 'rgba(255,217,138,' + pulse + ')';
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText('↻  Click to try again', W / 2, 452);
}

function drawRoom(ctx, s, t, hoverSpot, mx, my) {
  drawWallsAndFloor(ctx, s, t);
  drawStormWindow(ctx, s, t);
  drawClock(ctx, s);
  drawPaintingAndSafe(ctx, s, t);
  drawShelfAndCoat(ctx, s);
  drawDesk(ctx, s, t);
  drawRug(ctx, s, t);
  drawDoorAndWinch(ctx, s, t);
  drawLampGlow(ctx, s, t);
  if (hoverSpot && s.phase === 'playing' && !s.overlay) drawHoverLabel(ctx, hoverSpot, mx, my);
  drawHud(ctx, s, null);
}

function drawScene(ctx, s, t, hoverSpot, mx, my) {
  ctx.clearRect(0, 0, W, H);
  if (s.phase === 'title') { drawTitleScreen(ctx, s, t); return; }
  if (s.phase === 'escaped' || s.phase === 'drowned') { drawEndScreen(ctx, s, t); return; }
  drawRoom(ctx, s, t, hoverSpot, mx, my);
  if (s.overlay === 'note') drawNoteOverlay(ctx);
  else if (s.overlay === 'logbook') drawLogbookOverlay(ctx);
  else if (s.overlay === 'keypad') drawKeypadOverlay(ctx, s, t);
}
