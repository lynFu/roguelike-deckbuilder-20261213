// All art is painted in code with PixiJS Graphics: the candle-lit reliquary,
// the keeper, six enemy silhouettes, ornate cards and UI pieces.
import { RARITY_COLORS } from './data.js';

export const PAL = {
  ink: 0x14101f, plum: 0x241a38, plum2: 0x32234c, stone: 0x3a3350,
  parchment: 0xf2e3c2, parchment2: 0xd9c294, amber: 0xf6c453, ember: 0xff8a3d,
  crimson: 0xd64550, teal: 0x4fc3c7, violet: 0x9b7ede, bone: 0xe8ddc8,
  muted: 0xa79bc0, green: 0x7fc97f, blue: 0x6ea8e0,
};
const P = window.PIXI;
export const g = () => new P.Graphics();
export function text(str, size = 16, color = PAL.parchment, opts = {}) {
  const t = new P.Text(str, {
    fontFamily: opts.font || 'Georgia, "Times New Roman", serif',
    fontSize: size, fill: color, fontWeight: opts.bold ? 'bold' : 'normal',
    align: opts.align || 'left', wordWrap: !!opts.wrap, wordWrapWidth: opts.wrap || 0,
    lineHeight: opts.lineHeight || size * 1.22, letterSpacing: opts.spacing || 0,
    stroke: opts.stroke || 0x0b0814, strokeThickness: opts.strokeThickness ?? (size >= 20 ? 3 : 0),
    dropShadow: !!opts.shadow, dropShadowColor: 0x000000, dropShadowAlpha: 0.55,
    dropShadowDistance: 2, dropShadowBlur: 2,
  });
  if (opts.anchor !== undefined) t.anchor.set(opts.anchor, opts.anchorY ?? opts.anchor);
  return t;
}
export function panel(w, h, fill = 0x1d1530, alpha = 0.92, edge = PAL.amber) {
  const c = new P.Container(), gr = g();
  gr.beginFill(0x000000, 0.35); gr.drawRoundedRect(-w / 2 + 4, -h / 2 + 7, w, h, 16); gr.endFill();
  gr.beginFill(fill, alpha); gr.lineStyle(2, edge, 0.75);
  gr.drawRoundedRect(-w / 2, -h / 2, w, h, 16); gr.endFill();
  gr.lineStyle(1, edge, 0.28); gr.drawRoundedRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 11);
  for (const [x, y] of [[-w / 2 + 14, -h / 2 + 14], [w / 2 - 14, -h / 2 + 14], [-w / 2 + 14, h / 2 - 14], [w / 2 - 14, h / 2 - 14]]) {
    gr.beginFill(edge, 0.9); gr.drawPolygon([x, y - 6, x + 6, y, x, y + 6, x - 6, y]); gr.endFill();
  }
  c.addChild(gr); return c;
}
export function button(label, w = 190, h = 48, opts = {}) {
  const c = new P.Container(), gr = g();
  const fill = opts.fill ?? 0x4a2c14, edge = opts.edge ?? PAL.amber;
  const draw = (hover) => {
    gr.clear();
    gr.beginFill(0x000000, 0.4); gr.drawRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 12); gr.endFill();
    gr.beginFill(hover ? fill + 0x181008 : fill, 0.97); gr.lineStyle(2.5, edge, hover ? 1 : 0.8);
    gr.drawRoundedRect(-w / 2, -h / 2, w, h, 12); gr.endFill();
    gr.beginFill(0xffffff, hover ? 0.16 : 0.09); gr.drawRoundedRect(-w / 2 + 5, -h / 2 + 4, w - 10, h / 2 - 4, 9); gr.endFill();
    gr.beginFill(edge); gr.drawPolygon([-w / 2 + 16, 0, -w / 2 + 22, -6, -w / 2 + 28, 0, -w / 2 + 22, 6]); gr.endFill();
    gr.beginFill(edge); gr.drawPolygon([w / 2 - 16, 0, w / 2 - 22, -6, w / 2 - 28, 0, w / 2 - 22, 6]); gr.endFill();
  };
  draw(false);
  const t = text(label, opts.size || 19, opts.color ?? PAL.parchment, { bold: true, anchor: 0.5, shadow: true });
  c.addChild(gr, t);
  c.eventMode = 'static'; c.cursor = 'pointer';
  c.on('pointerover', () => { draw(true); c.scale.set(1.04); });
  c.on('pointerout', () => { draw(false); c.scale.set(1); });
  if (opts.onClick) c.on('pointerdown', opts.onClick);
  return c;
}
export function bar(w, h, frac, color, bg = 0x241a30) {
  const gr = g();
  gr.beginFill(0x000000, 0.45); gr.drawRoundedRect(-w / 2, -h / 2 + 2, w, h, h / 2); gr.endFill();
  gr.beginFill(bg); gr.lineStyle(1.5, 0x0b0814, 0.9); gr.drawRoundedRect(-w / 2, -h / 2, w, h, h / 2); gr.endFill();
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  if (fw > 2) {
    gr.beginFill(color); gr.drawRoundedRect(-w / 2 + 2, -h / 2 + 2, fw, h - 4, (h - 4) / 2); gr.endFill();
    gr.beginFill(0xffffff, 0.28); gr.drawRoundedRect(-w / 2 + 3, -h / 2 + 3, fw - 2, (h - 4) / 2.4, 4); gr.endFill();
  }
  return gr;
}
export function chip(label, color) {
  const c = new P.Container(), gr = g();
  const t = text(label, 13.5, 0xffffff, { bold: true, anchor: 0.5 });
  const w = t.width + 18;
  gr.beginFill(color, 0.92); gr.lineStyle(1.5, 0x0b0814, 0.85);
  gr.drawRoundedRect(-w / 2, -11, w, 22, 11); gr.endFill();
  gr.beginFill(0xffffff, 0.22); gr.drawRoundedRect(-w / 2 + 3, -9, w - 6, 8, 5); gr.endFill();
  c.addChild(gr, t); c.chipWidth = w; return c;
}
export function drawIcon(gr, kind, x, y, s, color) {
  gr.lineStyle(Math.max(2, s * 0.13), color, 1);
  gr.beginFill(color, 0.92);
  if (kind === 'sword') {
    gr.drawPolygon([x - s * 0.06, y + s * 0.34, x + s * 0.52, y - s * 0.66, x + s * 0.68, y - s * 0.68, x + s * 0.66, y - s * 0.5, x + s * 0.2, y + s * 0.44]);
    gr.endFill();
    gr.lineStyle(s * 0.17, color);
    gr.moveTo(x - s * 0.34, y + s * 0.18); gr.lineTo(x + s * 0.1, y + s * 0.62);
    gr.lineStyle(s * 0.15, color);
    gr.moveTo(x - s * 0.28, y + s * 0.52); gr.lineTo(x - s * 0.52, y + s * 0.76);
    gr.beginFill(color); gr.drawCircle(x - s * 0.56, y + s * 0.8, s * 0.15); gr.endFill();
  } else if (kind === 'flame') {
    gr.drawPolygon([x, y - s * 0.75, x + s * 0.42, y - s * 0.05, x + s * 0.3, y + s * 0.55, x, y + s * 0.72, x - s * 0.3, y + s * 0.55, x - s * 0.42, y - s * 0.05]);
    gr.endFill(); gr.beginFill(0xffe9a8, 0.95);
    gr.drawPolygon([x, y - s * 0.25, x + s * 0.2, y + s * 0.18, x, y + s * 0.5, x - s * 0.2, y + s * 0.18]); gr.endFill();
  } else if (kind === 'shield') {
    gr.drawPolygon([x, y - s * 0.72, x + s * 0.55, y - s * 0.45, x + s * 0.5, y + s * 0.25, x, y + s * 0.75, x - s * 0.5, y + s * 0.25, x - s * 0.55, y - s * 0.45]);
    gr.endFill(); gr.beginFill(0xffffff, 0.35);
    gr.drawPolygon([x, y - s * 0.5, x + s * 0.3, y - s * 0.34, x + s * 0.27, y + s * 0.18, x, y + s * 0.48, x - s * 0.27, y + s * 0.18, x - s * 0.3, y - s * 0.34]); gr.endFill();
  } else if (kind === 'bolt') {
    gr.drawPolygon([x + s * 0.18, y - s * 0.78, x - s * 0.42, y + s * 0.12, x - s * 0.02, y + s * 0.12, x - s * 0.2, y + s * 0.78, x + s * 0.48, y - s * 0.18, x + s * 0.05, y - s * 0.18]);
    gr.endFill();
  } else if (kind === 'heart') {
    gr.drawCircle(x - s * 0.28, y - s * 0.22, s * 0.34); gr.drawCircle(x + s * 0.28, y - s * 0.22, s * 0.34);
    gr.drawPolygon([x - s * 0.58, y - s * 0.05, x + s * 0.58, y - s * 0.05, x, y + s * 0.75]); gr.endFill();
  } else if (kind === 'moon') {
    gr.drawCircle(x, y, s * 0.62); gr.endFill();
    gr.beginFill(0x1d1530, 1); gr.drawCircle(x + s * 0.34, y - s * 0.22, s * 0.52); gr.endFill();
  } else if (kind === 'bell') {
    gr.drawPolygon([x - s * 0.62, y + s * 0.42, x - s * 0.4, y - s * 0.28, x - s * 0.16, y - s * 0.58, x + s * 0.16, y - s * 0.58, x + s * 0.4, y - s * 0.28, x + s * 0.62, y + s * 0.42]);
    gr.endFill(); gr.beginFill(color); gr.drawCircle(x, y + s * 0.6, s * 0.16); gr.drawCircle(x, y - s * 0.68, s * 0.13); gr.endFill();
  } else if (kind === 'thorn') {
    gr.endFill(); gr.lineStyle(s * 0.14, color);
    gr.moveTo(x, y + s * 0.75); gr.quadraticCurveTo(x + s * 0.3, y, x, y - s * 0.75);
    gr.moveTo(x + s * 0.1, y + s * 0.3); gr.lineTo(x + s * 0.55, y + s * 0.05);
    gr.moveTo(x + s * 0.16, y - s * 0.2); gr.lineTo(x - s * 0.4, y - s * 0.45);
    gr.beginFill(color); gr.drawCircle(x, y - s * 0.78, s * 0.15); gr.endFill();
  } else if (kind === 'eye') {
    gr.endFill(); gr.lineStyle(s * 0.12, color);
    gr.moveTo(x - s * 0.7, y); gr.quadraticCurveTo(x, y - s * 0.72, x + s * 0.7, y);
    gr.quadraticCurveTo(x, y + s * 0.72, x - s * 0.7, y);
    gr.beginFill(color); gr.drawCircle(x, y, s * 0.26); gr.endFill();
  } else if (kind === 'drop') {
    gr.drawPolygon([x, y - s * 0.78, x + s * 0.45, y + s * 0.18, x + s * 0.28, y + s * 0.62, x - s * 0.28, y + s * 0.62, x - s * 0.45, y + s * 0.18]);
    gr.endFill();
  } else if (kind === 'wind') {
    gr.endFill(); gr.lineStyle(s * 0.15, color);
    for (const [dy, len] of [[-0.35, 0.62], [0, 0.78], [0.35, 0.5]]) {
      gr.moveTo(x - s * len, y + s * dy); gr.quadraticCurveTo(x + s * 0.2, y + s * dy - s * 0.22, x + s * len, y + s * dy);
    }
  } else { // star
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.36 : s * 0.78;
      pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    gr.drawPolygon(pts); gr.endFill();
  }
}

// Layered reliquary interior: gradient wall, rose window, arches, columns,
// hanging censers, candle glow and a perspective stone floor.
export function background(variant = 'battle') {
  const c = new P.Container(), gr = g();
  const top = variant === 'boss' ? 0x2a0f1e : variant === 'map' ? 0x191233 : 0x1c1433;
  const bot = variant === 'boss' ? 0x120a18 : 0x0d0a1a;
  for (let i = 0; i < 36; i++) {
    const t = i / 35;
    const col = lerpColor(top, bot, t);
    gr.beginFill(col); gr.drawRect(0, (720 * i) / 36, 1280, 720 / 36 + 1); gr.endFill();
  }
  // rose window
  const wx = 640, wy = variant === 'map' ? 128 : 164, wr = variant === 'map' ? 74 : 100;
  gr.beginFill(PAL.amber, 0.1); gr.drawCircle(wx, wy, wr + 46); gr.endFill();
  gr.beginFill(0x3d2a5e); gr.lineStyle(5, 0x0b0814, 0.9); gr.drawCircle(wx, wy, wr); gr.endFill();
  const paneCols = [0xd64550, 0xf6c453, 0x4fc3c7, 0x9b7ede, 0xff8a3d, 0x6ea8e0];
  for (let i = 0; i < 12; i++) {
    const a1 = (i / 12) * Math.PI * 2, a2 = ((i + 1) / 12) * Math.PI * 2;
    gr.beginFill(paneCols[i % 6], 0.42);
    gr.drawPolygon([wx, wy, wx + Math.cos(a1) * wr, wy + Math.sin(a1) * wr, wx + Math.cos(a2) * wr, wy + Math.sin(a2) * wr]);
    gr.endFill();
  }
  gr.beginFill(0xffe9a8, 0.9); gr.lineStyle(3, 0x0b0814); gr.drawCircle(wx, wy, wr * 0.24); gr.endFill();
  gr.lineStyle(3, 0x0b0814, 0.75); gr.drawCircle(wx, wy, wr * 0.62);
  // arches + columns
  for (const ax of [90, 300, 980, 1190]) {
    gr.beginFill(0x120d22, 0.85);
    gr.drawPolygon(archPoints(ax, 92, 150, 430)); gr.endFill();
    gr.lineStyle(4, 0x4a3a6e, 0.8);
    gr.moveTo(ax - 75, 522); gr.lineTo(ax - 75, 240); gr.quadraticCurveTo(ax, 92, ax + 75, 240); gr.lineTo(ax + 75, 522);
  }
  for (const cx of [196, 1084]) {
    gr.beginFill(0x2c2145); gr.drawRect(cx - 26, 150, 52, 372); gr.endFill();
    gr.beginFill(0x3a2c5c); gr.drawRect(cx - 34, 132, 68, 26); gr.drawRect(cx - 34, 500, 68, 24); gr.endFill();
    gr.lineStyle(2, 0x191233, 0.8);
    for (let i = -1; i <= 1; i++) { gr.moveTo(cx + i * 15, 160); gr.lineTo(cx + i * 15, 498); }
  }
  // hanging censers
  for (const [hx, hy] of [[400, 210], [880, 196], [640, 66]]) {
    gr.lineStyle(2, 0x8a7a5a, 0.8); gr.moveTo(hx, 0); gr.lineTo(hx, hy - 22);
    gr.beginFill(PAL.amber, 0.16); gr.drawCircle(hx, hy, 44); gr.endFill();
    gr.beginFill(0x8a6a2f); gr.drawPolygon([hx - 17, hy - 8, hx + 17, hy - 8, hx + 10, hy + 20, hx - 10, hy + 20]); gr.endFill();
    gr.beginFill(0xffd98a); gr.drawEllipse(hx, hy - 14, 5, 9); gr.endFill();
    gr.lineStyle(1.8, 0x8a7a5a, 0.7); gr.moveTo(hx, hy - 40); gr.lineTo(hx - 15, hy - 6); gr.moveTo(hx, hy - 40); gr.lineTo(hx + 15, hy - 6);
  }
  // floor
  gr.beginFill(variant === 'boss' ? 0x1e1226 : 0x1a142e);
  gr.drawPolygon([0, 522, 1280, 522, 1280, 720, 0, 720]); gr.endFill();
  gr.lineStyle(2, 0x342a52, 0.65);
  for (let i = 0; i <= 10; i++) { gr.moveTo(640 + (i - 5) * 96, 522); gr.lineTo(640 + (i - 5) * 210, 720); }
  for (const fy of [548, 584, 632, 692]) { gr.moveTo(0, fy); gr.lineTo(1280, fy); }
  gr.beginFill(PAL.amber, 0.07); gr.drawEllipse(640, 560, 560, 90); gr.endFill();
  // candle clusters at the edges
  for (const baseX of [52, 1228]) {
    for (let i = 0; i < 5; i++) {
      const cx2 = baseX + (i - 2) * 17, ch = 34 + ((i * 37) % 42);
      gr.beginFill(0xe8ddc8); gr.drawRect(cx2 - 5, 560 - ch, 10, ch); gr.endFill();
      gr.beginFill(PAL.ember, 0.28); gr.drawCircle(cx2, 552 - ch, 17); gr.endFill();
      gr.beginFill(0xffd98a); gr.drawEllipse(cx2, 552 - ch, 4.5, 8); gr.endFill();
    }
  }
  // drifting ash motes (static speckle; the fx layer animates more)
  gr.beginFill(0xffffff, 0.16);
  for (let i = 0; i < 70; i++) {
    const mx = (i * 173) % 1280, my = (i * 97) % 520;
    gr.drawCircle(mx, my, 1 + (i % 3) * 0.7);
  }
  gr.endFill();
  c.addChild(gr);
  // vignette
  const v = g();
  v.beginFill(0x000000, 0.32); v.drawRect(0, 0, 1280, 26); v.drawRect(0, 694, 1280, 26); v.endFill();
  v.beginFill(0x000000, 0.22); v.drawRect(0, 0, 30, 720); v.drawRect(1250, 0, 30, 720); v.endFill();
  c.addChild(v);
  return c;
}
function archPoints(cx, top, w, h) {
  const pts = [cx - w / 2, top + h, cx - w / 2, top + 130];
  for (let i = 1; i < 10; i++) {
    const t = i / 10, a = Math.PI * (1 - t);
    pts.push(cx + Math.cos(a) * (w / 2), top + 130 - Math.sin(a) * 130);
  }
  pts.push(cx + w / 2, top + h);
  return pts;
}
export function lerpColor(a, b, t) {
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * t) << 16) | (Math.round(ag + (bg - ag) * t) << 8) | Math.round(ab + (bb - ab) * t);
}
function shadow(gr, w) {
  gr.beginFill(0x000000, 0.42); gr.drawEllipse(0, 6, w, w * 0.2); gr.endFill();
}
function eyes(gr, x1, x2, y, r, color = 0xffd98a) {
  gr.beginFill(color, 0.16); gr.drawCircle(x1, y, r * 1.8); gr.drawCircle(x2, y, r * 1.8); gr.endFill();
  gr.beginFill(color); gr.drawCircle(x1, y, r); gr.drawCircle(x2, y, r); gr.endFill();
}

// The candle-keeper hero. Origin at the feet.
export function drawHero() {
  const c = new P.Container(), gr = g();
  shadow(gr, 62);
  // cloak layers
  gr.beginFill(0x2e4a5e); gr.lineStyle(3, 0x0b0814, 0.9);
  gr.drawPolygon([-46, 0, -34, -118, -12, -158, 16, -158, 36, -112, 48, 0, 26, -14, 4, -4, -22, -14]); gr.endFill();
  gr.beginFill(0x3d6280);
  gr.drawPolygon([-34, -6, -26, -108, -8, -146, 8, -146, 24, -104, 34, -8, 14, -18, -2, -10, -18, -18]); gr.endFill();
  gr.beginFill(0x2a4356);
  gr.drawPolygon([-8, -146, 8, -146, 14, -60, 2, -16, -12, -60]); gr.endFill();
  // gold trim + belt + satchel
  gr.lineStyle(3, PAL.amber, 0.9);
  gr.moveTo(-34, -8); gr.quadraticCurveTo(0, -22, 34, -8);
  gr.beginFill(0x6a4a22); gr.drawRect(-24, -84, 48, 11); gr.endFill();
  gr.beginFill(PAL.amber); gr.drawRect(-7, -86, 14, 15); gr.endFill();
  gr.beginFill(0x7a4a2a); gr.lineStyle(2.5, 0x0b0814);
  gr.drawRoundedRect(16, -78, 30, 34, 6); gr.endFill();
  gr.beginFill(0x9a6538); gr.drawRoundedRect(16, -78, 30, 13, 6); gr.endFill();
  gr.beginFill(PAL.amber); gr.drawCircle(31, -64, 4); gr.endFill();
  // scarf
  gr.beginFill(PAL.crimson); gr.lineStyle(2.5, 0x0b0814, 0.8);
  gr.drawPolygon([-20, -138, 20, -138, 14, -122, -14, -122]); gr.endFill();
  gr.beginFill(0xb03a44); gr.drawPolygon([8, -124, 22, -122, 30, -84, 16, -88]); gr.endFill();
  // hood + face
  gr.beginFill(0x243d4f); gr.lineStyle(3, 0x0b0814, 0.95);
  gr.drawPolygon([-30, -128, -26, -176, 0, -196, 26, -176, 30, -128, 12, -138, -12, -138]); gr.endFill();
  gr.beginFill(0x120d1e); gr.drawEllipse(0, -158, 19, 23); gr.endFill();
  eyes(gr, -8, 8, -160, 3.2);
  gr.lineStyle(2, 0xffd98a, 0.55); gr.moveTo(-6, -144); gr.quadraticCurveTo(0, -141, 6, -144);
  // candle crown
  for (const [cx2, ch] of [[-14, 16], [0, 24], [14, 16]]) {
    gr.beginFill(0xe8ddc8); gr.drawRect(cx2 - 3.5, -192 - ch, 7, ch); gr.endFill();
    gr.beginFill(PAL.ember, 0.35); gr.drawCircle(cx2, -198 - ch, 11); gr.endFill();
    gr.beginFill(0xffd98a); gr.drawEllipse(cx2, -198 - ch, 3.4, 6.5); gr.endFill();
  }
  // staff arm + lantern staff
  gr.lineStyle(9, 0x2e4a5e); gr.moveTo(24, -118); gr.quadraticCurveTo(46, -104, 52, -86);
  gr.lineStyle(5, 0x6a4a22); gr.moveTo(56, -196); gr.lineTo(50, -2);
  gr.beginFill(PAL.amber, 0.22); gr.drawCircle(57, -206, 34); gr.endFill();
  gr.beginFill(0x3a2c14); gr.lineStyle(2.5, PAL.amber);
  gr.drawRoundedRect(43, -224, 28, 36, 5); gr.endFill();
  gr.beginFill(0xffd98a); gr.drawEllipse(57, -206, 7, 12); gr.endFill();
  gr.beginFill(0xfff3cf); gr.drawEllipse(57, -204, 3.4, 6.5); gr.endFill();
  // free hand with card
  gr.lineStyle(9, 0x35566e); gr.moveTo(-24, -114); gr.quadraticCurveTo(-44, -100, -48, -82);
  gr.beginFill(PAL.parchment); gr.lineStyle(2, PAL.amber);
  gr.drawRoundedRect(-62, -104, 24, 34, 4); gr.endFill();
  drawIcon(gr, 'flame', -50, -87, 11, PAL.ember);
  // boots
  gr.lineStyle(0); gr.beginFill(0x1c1410); gr.drawPolygon([-30, 0, -8, 0, -10, -12, -28, -12]); gr.drawPolygon([10, 0, 34, 0, 30, -12, 12, -12]); gr.endFill();
  c.addChild(gr);
  return c;
}

const ENEMY_PAINTERS = {
  imp(gr) {
    shadow(gr, 52);
    gr.beginFill(0xd9c9a8); gr.lineStyle(3, 0x0b0814, 0.9);
    gr.drawPolygon([-34, 0, -40, -58, -24, -96, 0, -108, 26, -94, 40, -52, 34, 0, 12, -12, -14, -12]); gr.endFill();
    gr.beginFill(0xc4ae84);
    gr.drawPolygon([-24, -4, -28, -54, -14, -88, 4, -96, 20, -80, 28, -44, 24, -6, 6, -16, -10, -16]); gr.endFill();
    // dripping wax
    gr.beginFill(0xf2e3c2);
    for (const [x, len] of [[-30, 30], [-12, 44], [10, 36], [28, 26]]) {
      gr.drawRoundedRect(x - 5, -104, 10, len, 5);
      gr.drawCircle(x, -104 + len, 5.5);
    }
    gr.endFill();
    // horns + ears
    gr.beginFill(0x8a6a3a); gr.lineStyle(2.5, 0x0b0814);
    gr.drawPolygon([-24, -100, -46, -128, -14, -112]); gr.drawPolygon([24, -100, 46, -128, 14, -112]); gr.endFill();
    // face
    eyes(gr, -13, 13, -76, 4.4, 0xff8a3d);
    gr.beginFill(0x3a1c10); gr.drawEllipse(0, -52, 15, 9); gr.endFill();
    gr.beginFill(0xffffff);
    for (const tx of [-10, -3, 4, 11]) gr.drawPolygon([tx - 3, -58, tx + 3, -58, tx, -48]);
    gr.endFill();
    // candle on head + arms with claws
    gr.beginFill(0xe8ddc8); gr.drawRect(-5, -140, 10, 30); gr.endFill();
    gr.beginFill(PAL.ember, 0.35); gr.drawCircle(0, -148, 18); gr.endFill();
    gr.beginFill(0xffd98a); gr.drawEllipse(0, -148, 5, 10); gr.endFill();
    gr.lineStyle(10, 0xc4ae84); gr.moveTo(-34, -62); gr.quadraticCurveTo(-58, -48, -62, -26);
    gr.moveTo(34, -62); gr.quadraticCurveTo(58, -48, 62, -26);
    gr.lineStyle(3.5, 0xe8ddc8);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      gr.moveTo(s * 62, -26); gr.lineTo(s * (70 + i * 5), -12 + i * 4);
    }
    gr.beginFill(0xd64550); gr.drawCircle(0, -30, 7); gr.endFill();
  },
  hound(gr) {
    shadow(gr, 74);
    // body
    gr.beginFill(0x3a3448); gr.lineStyle(3, 0x0b0814, 0.95);
    gr.drawPolygon([-66, -34, -58, -78, -20, -96, 34, -92, 62, -70, 66, -36, 40, -22, -30, -22]); gr.endFill();
    gr.beginFill(0x4a4260);
    gr.drawPolygon([-54, -40, -46, -72, -14, -86, 30, -82, 52, -64, 54, -40, 30, -30, -26, -30]); gr.endFill();
    // ember cracks
    gr.lineStyle(2.5, PAL.ember, 0.95);
    gr.moveTo(-40, -70); gr.lineTo(-22, -54); gr.lineTo(-30, -38);
    gr.moveTo(8, -82); gr.lineTo(20, -62); gr.lineTo(12, -44);
    gr.moveTo(38, -74); gr.lineTo(46, -56);
    gr.beginFill(PAL.ember, 0.5); gr.drawCircle(-24, -56, 9); gr.drawCircle(16, -62, 8); gr.endFill();
    // legs + paws
    gr.beginFill(0x2e283e); gr.lineStyle(2.5, 0x0b0814);
    for (const lx of [-52, -30, 30, 52]) { gr.drawRect(lx - 8, -38, 16, 36); gr.drawEllipse(lx - 2, -2, 13, 6); }
    gr.endFill();
    gr.beginFill(PAL.ember, 0.75);
    for (const lx of [-52, -30, 30, 52]) gr.drawEllipse(lx - 4, -4, 8, 3.5);
    gr.endFill();
    // tail flame
    gr.beginFill(0x3a3448); gr.drawPolygon([60, -72, 96, -104, 84, -58, 66, -44]); gr.endFill();
    gr.beginFill(PAL.ember, 0.85); gr.drawPolygon([88, -100, 108, -128, 104, -88, 90, -76]); gr.endFill();
    gr.beginFill(0xffd98a); gr.drawPolygon([94, -102, 104, -118, 102, -94]); gr.endFill();
    // head (facing left)
    gr.beginFill(0x443c58); gr.lineStyle(3, 0x0b0814);
    gr.drawPolygon([-46, -92, -84, -104, -104, -84, -100, -58, -70, -48, -44, -62]); gr.endFill();
    gr.beginFill(0x352e48); gr.drawPolygon([-100, -82, -116, -70, -102, -56, -84, -58]); gr.endFill();
    gr.beginFill(0x14101f); gr.drawCircle(-110, -68, 6); gr.endFill();
    // ears + mane spikes
    gr.beginFill(0x2e283e);
    gr.drawPolygon([-66, -100, -58, -134, -42, -104]);
    gr.drawPolygon([-40, -104, -26, -132, -18, -100]);
    gr.drawPolygon([-14, -98, 0, -122, 6, -94]); gr.endFill();
    eyes(gr, -78, -58, -84, 4, 0xffb03d);
    // jaw + fangs + tongue of flame
    gr.beginFill(0x241c30); gr.drawPolygon([-102, -56, -66, -48, -70, -34, -96, -40]); gr.endFill();
    gr.beginFill(0xffffff);
    for (const tx of [-96, -84, -72]) gr.drawPolygon([tx - 3.5, -54, tx + 3.5, -54, tx, -40]);
    gr.endFill();
    gr.beginFill(PAL.ember, 0.9); gr.drawPolygon([-88, -42, -72, -40, -84, -22]); gr.endFill();
    // collar
    gr.lineStyle(6, PAL.crimson); gr.moveTo(-48, -88); gr.quadraticCurveTo(-38, -60, -46, -40);
    gr.beginFill(PAL.amber); gr.drawCircle(-44, -52, 6); gr.endFill();
  },
  wraith(gr) {
    shadow(gr, 50);
    // tattered robe (no legs, floats)
    gr.beginFill(0x4a5e7a, 0.96); gr.lineStyle(3, 0x0b0814, 0.9);
    gr.drawPolygon([-38, -6, -30, -96, -14, -140, 14, -140, 32, -92, 40, -8, 26, -26, 12, -8, -2, -30, -16, -10, -28, -28]); gr.endFill();
    gr.beginFill(0x5e779c, 0.95);
    gr.drawPolygon([-26, -18, -20, -92, -8, -128, 10, -128, 22, -88, 28, -20, 14, -36, 2, -20, -12, -38]); gr.endFill();
    // veil + face
    gr.beginFill(0x8fb4d9, 0.5); gr.drawEllipse(0, -138, 30, 36); gr.endFill();
    gr.beginFill(0xe8eef4); gr.lineStyle(2.5, 0x0b0814, 0.8); gr.drawEllipse(0, -140, 20, 25); gr.endFill();
    eyes(gr, -8, 8, -146, 3.6, 0x4fc3c7);
    gr.beginFill(0x1c2a3a); gr.drawEllipse(0, -124, 6, 9); gr.endFill();
    gr.lineStyle(2, 0x9db8d4, 0.8);
    gr.moveTo(-14, -158); gr.quadraticCurveTo(-20, -128, -14, -106);
    gr.moveTo(14, -158); gr.quadraticCurveTo(20, -128, 14, -106);
    // bell crown
    gr.beginFill(0x8a6a2f); gr.lineStyle(2.5, 0x0b0814);
    gr.drawPolygon([-16, -166, -10, -192, 0, -200, 10, -192, 16, -166]); gr.endFill();
    gr.beginFill(PAL.amber); gr.drawCircle(0, -160, 6); gr.drawCircle(0, -204, 5); gr.endFill();
    // arms holding chains + hand bells
    gr.lineStyle(9, 0x546e8e); gr.moveTo(-28, -104); gr.quadraticCurveTo(-54, -88, -58, -62);
    gr.moveTo(28, -104); gr.quadraticCurveTo(54, -88, 58, -62);
    gr.lineStyle(2, 0xa79bc0, 0.9);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) gr.drawCircle(s * 58, -58 + i * 9, 4);
      gr.beginFill(0x8a6a2f); gr.drawPolygon([s * 58 - 11, -14, s * 58 - 6, -34, s * 58 + 6, -34, s * 58 + 11, -14]); gr.endFill();
      gr.beginFill(PAL.amber); gr.drawCircle(s * 58, -9, 4.5); gr.endFill();
    }
    // chest sigil
    drawIcon(gr, 'bell', 0, -84, 17, 0xbfe3ff);
    gr.beginFill(0xbfe3ff, 0.25); gr.drawCircle(0, -84, 26); gr.endFill();
  },
  acolyte(gr) {
    shadow(gr, 54);
    // thorn robe
    gr.beginFill(0x2e4a34); gr.lineStyle(3, 0x0b0814, 0.95);
    gr.drawPolygon([-44, 0, -36, -104, -14, -146, 16, -146, 38, -100, 46, 0, 24, -14, 0, -4, -24, -14]); gr.endFill();
    gr.beginFill(0x3d6247);
    gr.drawPolygon([-32, -6, -26, -98, -8, -134, 10, -134, 26, -94, 34, -8, 14, -18, -2, -10, -18, -18]); gr.endFill();
    // vine wraps + thorns
    gr.lineStyle(4, 0x5e8a4a);
    gr.moveTo(-34, -30); gr.quadraticCurveTo(0, -52, 34, -34);
    gr.moveTo(-30, -70); gr.quadraticCurveTo(2, -90, 30, -72);
    gr.beginFill(0xd9e6c2);
    for (const [x, y] of [[-22, -44], [6, -50], [26, -42], [-16, -82], [16, -82]]) {
      gr.drawPolygon([x - 4, y, x + 4, y, x, y - 13]);
    }
    gr.endFill();
    gr.beginFill(0xd64550);
    for (const [x, y] of [[-28, -58], [20, -62], [-6, -100]]) { gr.drawCircle(x, y, 6); gr.drawCircle(x + 7, y + 3, 4.5); }
    gr.endFill();
    // hood + mask face
    gr.beginFill(0x243d2a); gr.lineStyle(3, 0x0b0814);
    gr.drawPolygon([-28, -124, -24, -168, 0, -188, 24, -168, 28, -124, 10, -134, -10, -134]); gr.endFill();
    gr.beginFill(0xe8ddc8); gr.drawEllipse(0, -152, 17, 21); gr.endFill();
    eyes(gr, -7, 7, -156, 3, 0x2e4a34);
    gr.lineStyle(2.5, 0x8a2a34); gr.moveTo(-7, -138); gr.lineTo(7, -138);
    gr.lineStyle(2, 0xb03a44, 0.8); gr.moveTo(0, -166); gr.lineTo(0, -142);
    // antler thorns
    gr.lineStyle(4.5, 0x6a4a2a);
    for (const s of [-1, 1]) {
      gr.moveTo(s * 16, -178); gr.quadraticCurveTo(s * 40, -196, s * 44, -222);
      gr.moveTo(s * 30, -194); gr.lineTo(s * 48, -204);
      gr.moveTo(s * 38, -208); gr.lineTo(s * 30, -226);
    }
    // staff with rose
    gr.lineStyle(5, 0x4a3520); gr.moveTo(-52, -178); gr.lineTo(-46, -2);
    gr.beginFill(0xd64550); gr.lineStyle(2, 0x0b0814);
    gr.drawCircle(-54, -188, 13); gr.drawCircle(-44, -196, 10); gr.drawCircle(-62, -198, 9); gr.endFill();
    gr.beginFill(0xff8a94); gr.drawCircle(-53, -190, 6); gr.endFill();
    gr.lineStyle(9, 0x35563e); gr.moveTo(-26, -110); gr.quadraticCurveTo(-44, -98, -50, -84);
    gr.lineStyle(9, 0x35563e); gr.moveTo(28, -108); gr.quadraticCurveTo(48, -92, 52, -70);
    gr.beginFill(0xe8ddc8); gr.drawCircle(53, -66, 8); gr.endFill();
  },
  knight(gr) {
    shadow(gr, 60);
    // cape
    gr.beginFill(0x5e2a4a); gr.lineStyle(3, 0x0b0814, 0.9);
    gr.drawPolygon([-30, -150, -66, -20, -52, 0, -20, -30, 30, -30, 56, 0, 66, -26, 32, -150]); gr.endFill();
    // legs + sabatons
    gr.beginFill(0x8a94a8); gr.lineStyle(2.5, 0x0b0814);
    gr.drawRect(-30, -62, 20, 56); gr.drawRect(12, -62, 20, 56); gr.endFill();
    gr.beginFill(0x6e7a90);
    gr.drawPolygon([-34, 0, -4, 0, -8, -14, -30, -14]); gr.drawPolygon([8, 0, 40, 0, 34, -14, 12, -14]); gr.endFill();
    // torso mirror plate
    gr.beginFill(0xb8c4d4); gr.lineStyle(3, 0x0b0814);
    gr.drawPolygon([-38, -66, -42, -132, -18, -152, 20, -152, 42, -130, 38, -66, 0, -54]); gr.endFill();
    gr.beginFill(0xdce8f4);
    gr.drawPolygon([-30, -72, -33, -126, -14, -142, 6, -142, 2, -70, -14, -62]); gr.endFill();
    gr.beginFill(0x9b7ede, 0.55);
    gr.drawPolygon([8, -142, 20, -140, 34, -122, 30, -72, 6, -64]); gr.endFill();
    // reflected flame on the mirror
    drawIcon(gr, 'flame', 0, -104, 20, PAL.ember);
    gr.lineStyle(3, PAL.amber); gr.moveTo(-38, -66); gr.quadraticCurveTo(0, -52, 38, -66);
    // pauldrons
    gr.beginFill(0xa8b6c8); gr.lineStyle(3, 0x0b0814);
    gr.drawEllipse(-44, -138, 24, 18); gr.drawEllipse(44, -138, 24, 18); gr.endFill();
    gr.beginFill(0xdce8f4); gr.drawEllipse(-48, -144, 13, 8); gr.drawEllipse(40, -144, 13, 8); gr.endFill();
    // helm + plume + visor
    gr.beginFill(0xc2cede); gr.lineStyle(3, 0x0b0814);
    gr.drawPolygon([-22, -150, -20, -192, 0, -204, 20, -192, 22, -150, 0, -142]); gr.endFill();
    gr.beginFill(0x9b7ede);
    gr.drawPolygon([-4, -202, 6, -236, 22, -212, 12, -196, 2, -190]); gr.endFill();
    gr.beginFill(0x14101f); gr.drawRoundedRect(-16, -182, 32, 9, 4); gr.endFill();
    eyes(gr, -8, 8, -177, 2.8, 0x9b7ede);
    gr.lineStyle(2.5, 0x5e6a80);
    for (const vx of [-10, -3, 4, 11]) { gr.moveTo(vx, -166); gr.lineTo(vx, -154); }
    // shield arm
    gr.beginFill(0x8a94a8); gr.lineStyle(3, 0x0b0814);
    gr.drawPolygon([-78, -140, -40, -148, -36, -76, -58, -44, -76, -70]); gr.endFill();
    gr.beginFill(0xdce8f4); gr.drawPolygon([-70, -132, -47, -138, -44, -84, -57, -60, -68, -80]); gr.endFill();
    drawIcon(gr, 'eye', -57, -102, 16, 0x5e4a8a);
    // sword arm raised
    gr.lineStyle(11, 0x9aa8bc); gr.moveTo(46, -130); gr.quadraticCurveTo(70, -150, 78, -176);
    gr.lineStyle(6, 0xe8f0fa); gr.moveTo(78, -176); gr.lineTo(104, -238);
    gr.lineStyle(2, 0xffffff); gr.moveTo(82, -182); gr.lineTo(104, -238);
    gr.lineStyle(5, PAL.amber); gr.moveTo(66, -186); gr.lineTo(90, -166);
    gr.beginFill(PAL.amber); gr.drawCircle(74, -170, 6); gr.endFill();
  },
  abbess(gr) {
    shadow(gr, 84);
    // vast layered gown
    gr.beginFill(0x3a1630); gr.lineStyle(3.5, 0x0b0814, 0.95);
    gr.drawPolygon([-74, 0, -58, -130, -26, -196, 26, -196, 58, -128, 76, 0, 38, -20, 0, -8, -40, -20]); gr.endFill();
    gr.beginFill(0x52203f);
    gr.drawPolygon([-56, -6, -44, -122, -18, -180, 18, -180, 44, -118, 58, -8, 28, -26, 0, -16, -30, -26]); gr.endFill();
    gr.beginFill(0x6e2a4a);
    gr.drawPolygon([-18, -180, 18, -180, 26, -70, 0, -30, -26, -70]); gr.endFill();
    // ember seams + gold embroidery
    gr.lineStyle(3, PAL.ember, 0.95);
    gr.moveTo(-44, -20); gr.quadraticCurveTo(-30, -110, -16, -176);
    gr.moveTo(44, -20); gr.quadraticCurveTo(30, -110, 16, -176);
    gr.moveTo(0, -34); gr.lineTo(0, -168);
    gr.lineStyle(2.5, PAL.amber, 0.85);
    gr.moveTo(-58, -14); gr.quadraticCurveTo(0, -34, 58, -14);
    for (const [x, y] of [[-34, -70], [34, -70], [-22, -124], [22, -124], [0, -96]]) {
      drawIcon(gr, 'flame', x, y, 11, PAL.amber);
    }
    // sleeves + hands
    gr.beginFill(0x46203a); gr.lineStyle(3, 0x0b0814);
    gr.drawPolygon([-30, -178, -84, -128, -72, -82, -38, -116]);
    gr.drawPolygon([30, -178, 84, -128, 72, -82, 38, -116]); gr.endFill();
    gr.beginFill(PAL.amber); gr.drawEllipse(-74, -88, 13, 8); gr.drawEllipse(74, -88, 13, 8); gr.endFill();
    gr.beginFill(0xe6d3b8); gr.drawCircle(-74, -78, 10); gr.drawCircle(74, -78, 10); gr.endFill();
    gr.lineStyle(3, 0xe6d3b8);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      gr.moveTo(s * 74, -74); gr.lineTo(s * (66 + i * 8), -56);
    }
    // veil + face
    gr.beginFill(0x2a1226, 0.96); gr.lineStyle(3, 0x0b0814);
    gr.drawPolygon([-34, -176, -30, -238, 0, -262, 30, -238, 34, -176, 14, -190, -14, -190]); gr.endFill();
    gr.beginFill(0xf4e8d4); gr.drawEllipse(0, -216, 21, 27); gr.endFill();
    gr.beginFill(0xd64550); gr.drawEllipse(-9, -222, 3.4, 4.6); gr.drawEllipse(9, -222, 3.4, 4.6); gr.endFill();
    gr.lineStyle(2.2, 0x3a1630); gr.moveTo(-15, -232); gr.quadraticCurveTo(-9, -236, -3, -232);
    gr.moveTo(3, -232); gr.quadraticCurveTo(9, -236, 15, -232);
    gr.lineStyle(3, 0x8a2a34); gr.moveTo(-8, -200); gr.quadraticCurveTo(0, -195, 8, -200);
    gr.lineStyle(2, 0xb03a44, 0.8); gr.moveTo(0, -238); gr.lineTo(0, -206);
    // candle crown (seven flames)
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.12 + (i / 6) * 0.76);
      const cx2 = Math.cos(a) * 44, cy = -248 - Math.sin(a) * 30;
      gr.beginFill(0xe8ddc8); gr.drawRect(cx2 - 4, cy, 8, 26); gr.endFill();
      gr.beginFill(PAL.ember, 0.32); gr.drawCircle(cx2, cy - 8, 15); gr.endFill();
      gr.beginFill(0xffd98a); gr.drawEllipse(cx2, cy - 8, 4.2, 8.5); gr.endFill();
    }
    gr.lineStyle(4, PAL.amber); gr.moveTo(-44, -246); gr.quadraticCurveTo(0, -286, 44, -246);
    // reliquary pendant
    gr.lineStyle(2.5, PAL.amber); gr.moveTo(-14, -188); gr.quadraticCurveTo(0, -168, 14, -188);
    gr.beginFill(0x8a6a2f); gr.lineStyle(2.5, 0x0b0814); gr.drawRoundedRect(-13, -172, 26, 34, 6); gr.endFill();
    drawIcon(gr, 'flame', 0, -155, 12, 0xffd98a);
  },
};
export function drawEnemy(kind) {
  const c = new P.Container(), gr = g();
  (ENEMY_PAINTERS[kind] || ENEMY_PAINTERS.imp)(gr);
  c.addChild(gr);
  return c;
}

// Ornate card, centered on origin. def is the effective card definition.
export function drawCard(def, w = 150, h = 210, opts = {}) {
  const c = new P.Container(), gr = g();
  const rarity = RARITY_COLORS[def.rarity] || PAL.bone;
  const typeColor = def.type === 'Attack' ? 0x8a2a34 : def.type === 'Power' ? 0x4a3577 : 0x1f4a5e;
  const artColor = def.type === 'Attack' ? 0x5e2430 : def.type === 'Power' ? 0x35245e : 0x17384a;
  // shadow + body
  gr.beginFill(0x000000, 0.5); gr.drawRoundedRect(-w / 2 + 4, -h / 2 + 7, w, h, 14); gr.endFill();
  gr.beginFill(0x241a38); gr.lineStyle(opts.selected ? 4 : 2.5, opts.selected ? 0xffe9a8 : rarity, 1);
  gr.drawRoundedRect(-w / 2, -h / 2, w, h, 14); gr.endFill();
  gr.beginFill(0x2e2148); gr.drawRoundedRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 11); gr.endFill();
  // header band
  gr.beginFill(typeColor); gr.drawRoundedRect(-w / 2 + 5, -h / 2 + 5, w - 10, h * 0.17, 9); gr.endFill();
  gr.beginFill(0xffffff, 0.13); gr.drawRoundedRect(-w / 2 + 8, -h / 2 + 7, w - 16, h * 0.07, 7); gr.endFill();
  // art window with painted backdrop + big icon
  const ay = -h / 2 + h * 0.21, ah = h * 0.36;
  gr.beginFill(artColor); gr.lineStyle(2, rarity, 0.85);
  gr.drawRoundedRect(-w / 2 + 11, ay, w - 22, ah, 9); gr.endFill();
  gr.beginFill(0xffffff, 0.08); gr.drawEllipse(0, ay + ah * 0.42, w * 0.34, ah * 0.42); gr.endFill();
  gr.beginFill(rarity, 0.16); gr.drawCircle(0, ay + ah / 2, ah * 0.4); gr.endFill();
  // tiny arch silhouettes in the art
  gr.beginFill(0x0b0814, 0.45);
  for (const ax of [-w * 0.3, 0, w * 0.3]) {
    gr.drawPolygon([ax - 13, ay + ah - 4, ax - 13, ay + ah * 0.42, ax, ay + 8, ax + 13, ay + ah * 0.42, ax + 13, ay + ah - 4]);
  }
  gr.endFill();
  drawIcon(gr, def.icon, 0, ay + ah / 2, ah * 0.34, rarity === 0xf6c453 ? 0xffd98a : 0xf2e3c2);
  // corner filigree
  gr.lineStyle(2, rarity, 0.9);
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx2 = sx * (w / 2 - 9), cy = sy * (h / 2 - 9);
    gr.moveTo(cx2 - sx * 13, cy); gr.lineTo(cx2, cy); gr.lineTo(cx2, cy - sy * 13);
    gr.beginFill(rarity); gr.drawCircle(cx2, cy, 2.6); gr.endFill();
  }
  // type ribbon
  gr.beginFill(rarity); gr.drawRoundedRect(-w * 0.3, ay + ah - 11, w * 0.6, 22, 11); gr.endFill();
  c.addChild(gr);
  const name = text(def.name + (def.upgraded ? '+' : ''), Math.max(13, w * 0.105), PAL.parchment,
    { bold: true, anchor: 0.5, shadow: true });
  name.position.set(4, -h / 2 + h * 0.088);
  if (name.width > w - 44) name.scale.set((w - 44) / name.width);
  const type = text(def.type.toUpperCase(), Math.max(10, w * 0.072), 0x1c1430, { bold: true, anchor: 0.5, spacing: 1.5 });
  type.position.set(0, ay + ah);
  const body = text(def.text, Math.max(12, w * 0.088), PAL.bone,
    { align: 'center', wrap: w - 42, lineHeight: Math.max(15, w * 0.112) });
  body.anchor.set(0.5, 0); body.position.set(0, ay + ah + 17);
  // cost gem
  const gem = g();
  gem.beginFill(0x000000, 0.45); gem.drawCircle(-w / 2 + 17, -h / 2 + 19, 17); gem.endFill();
  gem.beginFill(opts.affordable === false ? 0x5e2430 : 0x1f6a72); gem.lineStyle(2.5, 0xbfeef2, 0.95);
  gem.drawPolygon(costGemPoints(-w / 2 + 17, -h / 2 + 17, 17)); gem.endFill();
  gem.beginFill(0xffffff, 0.35); gem.drawEllipse(-w / 2 + 11, -h / 2 + 10, 6, 4); gem.endFill();
  const cost = text(String(def.cost), 21, 0xffffff, { bold: true, anchor: 0.5, shadow: true });
  cost.position.set(-w / 2 + 17, -h / 2 + 17);
  c.addChild(name, type, body, gem, cost);
  if (opts.affordable === false) {
    const dim = g();
    dim.beginFill(0x0b0814, 0.45); dim.drawRoundedRect(-w / 2, -h / 2, w, h, 14); dim.endFill();
    c.addChild(dim);
  }
  return c;
}
function costGemPoints(x, y, r) {
  return [x, y - r, x + r * 0.82, y - r * 0.3, x + r * 0.55, y + r * 0.85, x - r * 0.55, y + r * 0.85, x - r * 0.82, y - r * 0.3];
}
// Small face-down card for piles.
export function drawCardBack(w = 74, h = 104) {
  const c = new P.Container(), gr = g();
  gr.beginFill(0x000000, 0.5); gr.drawRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 10); gr.endFill();
  gr.beginFill(0x35245e); gr.lineStyle(2.5, PAL.amber, 0.9);
  gr.drawRoundedRect(-w / 2, -h / 2, w, h, 10); gr.endFill();
  gr.lineStyle(1.5, PAL.amber, 0.55); gr.drawRoundedRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 8);
  gr.beginFill(PAL.amber, 0.14); gr.drawCircle(0, 0, w * 0.3); gr.endFill();
  drawIcon(gr, 'flame', 0, 0, w * 0.24, PAL.amber);
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    gr.beginFill(PAL.amber, 0.85);
    gr.drawPolygon([sx * (w / 2 - 12), sy * (h / 2 - 18), sx * (w / 2 - 7), sy * (h / 2 - 12), sx * (w / 2 - 12), sy * (h / 2 - 6), sx * (w / 2 - 17), sy * (h / 2 - 12)]);
    gr.endFill();
  }
  c.addChild(gr); return c;
}
