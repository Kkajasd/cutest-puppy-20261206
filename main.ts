// Draw the Cutest Puppy — make.fun bounty u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8
// Pure Node stdlib (zlib for PNG encoding). No network, no randomness:
// two runs write byte-identical PNGs. Rendered at 2x supersampling and
// box-downsampled to 1024x1024 for smooth edges.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const OUT_W = 1024;
const OUT_H = 1024;
const SS = 2; // supersample factor
const W = OUT_W * SS;
const H = OUT_H * SS;

// RGB buffer at supersampled resolution.
const px = new Uint8Array(W * H * 3);

type RGB = [number, number, number];

function clamp255(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

// Alpha-blend one supersampled pixel (x, y in supersampled coords).
function setPx(x: number, y: number, c: RGB, a: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
  const i = (y * W + x) * 3;
  if (a >= 1) {
    px[i] = c[0];
    px[i + 1] = c[1];
    px[i + 2] = c[2];
    return;
  }
  px[i] = clamp255(Math.round(px[i] * (1 - a) + c[0] * a));
  px[i + 1] = clamp255(Math.round(px[i + 1] * (1 - a) + c[1] * a));
  px[i + 2] = clamp255(Math.round(px[i + 2] * (1 - a) + c[2] * a));
}

// Coordinates below are in 1024-space; helpers scale by SS.
function sx(v: number): number {
  return Math.round(v * SS);
}

function fillCircle(cx: number, cy: number, r: number, c: RGB, a = 1): void {
  fillEllipse(cx, cy, r, r, 0, c, a);
}

function fillEllipse(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  c: RGB,
  a = 1,
): void {
  const X = sx(cx);
  const Y = sx(cy);
  const RX = rx * SS;
  const RY = ry * SS;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const rad = Math.max(RX, RY) + 1;
  const x0 = Math.max(0, Math.floor(X - rad));
  const x1 = Math.min(W - 1, Math.ceil(X + rad));
  const y0 = Math.max(0, Math.floor(Y - rad));
  const y1 = Math.min(H - 1, Math.ceil(Y + rad));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - X;
      const dy = y + 0.5 - Y;
      const u = (dx * cos + dy * sin) / RX;
      const v = (-dx * sin + dy * cos) / RY;
      if (u * u + v * v <= 1) setPx(x, y, c, a);
    }
  }
}

function fillPoly(pts: Array<[number, number]>, c: RGB, a = 1): void {
  const P = pts.map(([x, y]) => [sx(x), sx(y)] as [number, number]);
  let minX = W;
  let maxX = 0;
  let minY = H;
  let maxY = 0;
  for (const [x, y] of P) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  minX = Math.max(0, minX);
  maxX = Math.min(W - 1, maxX);
  minY = Math.max(0, minY);
  maxY = Math.min(H - 1, maxY);
  for (let y = minY; y <= maxY; y++) {
    const cy = y + 0.5;
    const xs: Array<number> = [];
    for (let i = 0; i < P.length; i++) {
      const [x1, y1] = P[i];
      const [x2, y2] = P[(i + 1) % P.length];
      if ((y1 <= cy && y2 > cy) || (y2 <= cy && y1 > cy)) {
        xs.push(x1 + ((cy - y1) * (x2 - x1)) / (y2 - y1));
      }
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xa = Math.max(minX, Math.ceil(xs[k]));
      const xb = Math.min(maxX, Math.floor(xs[k + 1]));
      for (let x = xa; x <= xb; x++) setPx(x, y, c, a);
    }
  }
}

// Parametric heart: x = 16 sin^3 t, y = 13 cos t - 5 cos 2t - 2 cos 3t - cos 4t.
function fillHeart(cx: number, cy: number, s: number, c: RGB, a = 1): void {
  const pts: Array<[number, number]> = [];
  const N = 64;
  for (let k = 0; k < N; k++) {
    const t = (k / N) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    pts.push([cx + (hx / 16) * s, cy + 0.12 * s - (hy / 16) * s * 0.95]);
  }
  fillPoly(pts, c, a);
}

// Four-point sparkle star.
function sparkle(cx: number, cy: number, s: number, c: RGB, a = 1): void {
  const w = s * 0.22;
  fillPoly(
    [
      [cx, cy - s],
      [cx + w, cy - w],
      [cx + s, cy],
      [cx + w, cy + w],
      [cx, cy + s],
      [cx - w, cy + w],
      [cx - s, cy],
      [cx - w, cy - w],
    ],
    c,
    a,
  );
}

// Thick polyline: stamps circles along the path.
function strokePath(
  pts: Array<[number, number]>,
  width: number,
  c: RGB,
  a = 1,
): void {
  const r = width / 2;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.ceil(dist / (r * 0.5)));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      fillCircle(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r, c, a);
    }
  }
}

// Quadratic bezier sampled into a polyline.
function quad(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let k = 0; k <= 24; k++) {
    const t = k / 24;
    const u = 1 - t;
    out.push([
      u * u * x0 + 2 * u * t * x1 + t * t * x2,
      u * u * y0 + 2 * u * t * y1 + t * t * y2,
    ]);
  }
  return out;
}

// ---- palette ----
const CREAM: RGB = [255, 248, 236];
const FUR: RGB = [243, 190, 126];
const FUR_DARK: RGB = [232, 169, 100];
const EAR: RGB = [138, 90, 51];
const EAR_IN: RGB = [176, 123, 74];
const DARK: RGB = [46, 27, 14];
const NOSE: RGB = [74, 44, 26];
const TONGUE: RGB = [242, 139, 160];
const TONGUE_LINE: RGB = [217, 106, 132];
const BLUSH: RGB = [247, 168, 160];
const COLLAR: RGB = [228, 87, 46];
const GOLD: RGB = [242, 183, 5];
const HEART: RGB = [242, 109, 125];
const BG_TOP: RGB = [255, 246, 234];
const BG_BOT: RGB = [255, 223, 194];

function draw(): void {
  // Background: warm vertical gradient + soft glow + faint polka dots.
  for (let y = 0; y < H; y++) {
    const t = y / (H - 1);
    const r = Math.round(BG_TOP[0] + (BG_BOT[0] - BG_TOP[0]) * t);
    const g = Math.round(BG_TOP[1] + (BG_BOT[1] - BG_TOP[1]) * t);
    const b = Math.round(BG_TOP[2] + (BG_BOT[2] - BG_TOP[2]) * t);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      px[i] = r;
      px[i + 1] = g;
      px[i + 2] = b;
    }
  }
  // Soft radial glow behind the puppy.
  const GX = sx(512);
  const GY = sx(470);
  const GR = 560 * SS;
  for (let y = Math.max(0, GY - GR); y <= Math.min(H - 1, GY + GR); y++) {
    for (let x = Math.max(0, GX - GR); x <= Math.min(W - 1, GX + GR); x++) {
      const d = Math.hypot(x + 0.5 - GX, y + 0.5 - GY) / GR;
      if (d < 1) {
        const a = 0.35 * (1 - d * d);
        setPx(x, y, [255, 233, 210], a);
      }
    }
  }
  // Faint polka dots.
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const cx = 64 + col * 128 + (row % 2 === 0 ? 0 : 64);
      const cy = 64 + row * 128;
      if (cx > 960 || cy > 960) continue;
      fillCircle(cx, cy, 10, [232, 169, 100], 0.1);
    }
  }

  // Ground shadow.
  fillEllipse(512, 890, 300, 44, 0, [138, 90, 51], 0.16);

  // Wagging tail (behind the body).
  strokePath(
    quad(760, 800, 880, 790, 895, 680),
    46,
    [217, 154, 85],
    1,
  );
  strokePath(
    quad(760, 800, 872, 782, 886, 690),
    32,
    FUR,
    1,
  );
  fillCircle(890, 668, 26, CREAM, 1);

  // Body.
  fillEllipse(512, 770, 252, 192, 0, FUR, 1);
  // Belly patch.
  fillEllipse(512, 812, 168, 128, 0, [251, 238, 220], 1);

  // Collar band (arc across the neck) + gold tag with a heart.
  const collarPts: Array<[number, number]> = [];
  for (let k = 0; k <= 40; k++) {
    const ang = Math.PI * (0.12 + (0.76 * k) / 40);
    collarPts.push([
      512 + 218 * Math.cos(ang),
      566 + 96 * Math.sin(ang),
    ]);
  }
  strokePath(collarPts, 36, COLLAR, 1);
  fillCircle(512, 694, 32, GOLD, 1);
  fillCircle(512, 694, 24, [247, 205, 60], 1);
  fillHeart(512, 696, 15, [214, 48, 49], 1);

  // Head + cheek fluff.
  fillCircle(512, 400, 235, FUR, 1);
  fillCircle(306, 478, 72, FUR, 1);
  fillCircle(718, 478, 72, FUR, 1);

  // Floppy ears (dark chocolate, hanging beside the head).
  fillEllipse(292, 440, 80, 152, 0.52, EAR, 1);
  fillEllipse(732, 440, 80, 152, -0.52, EAR, 1);
  fillEllipse(300, 452, 46, 104, 0.52, EAR_IN, 1);
  fillEllipse(724, 452, 46, 104, -0.52, EAR_IN, 1);

  // Forehead tuft.
  fillEllipse(468, 178, 26, 40, -0.35, FUR_DARK, 1);
  fillEllipse(512, 166, 26, 44, 0, FUR_DARK, 1);
  fillEllipse(556, 178, 26, 40, 0.35, FUR_DARK, 1);

  // Little red bow on the right side of the head.
  fillPoly(
    [
      [648, 196],
      [700, 168],
      [700, 226],
    ],
    [214, 48, 49],
    1,
  );
  fillPoly(
    [
      [664, 196],
      [612, 168],
      [612, 226],
    ],
    [214, 48, 49],
    1,
  );
  fillCircle(656, 196, 12, [178, 32, 34], 1);

  // Eyebrows (soft, light).
  fillEllipse(398, 296, 34, 12, -0.12, [251, 220, 180], 0.9);
  fillEllipse(626, 296, 34, 12, 0.12, [251, 220, 180], 0.9);

  // Big round eyes with glossy highlights + soft outline ring.
  for (const ex of [398, 626]) {
    fillCircle(ex, 372, 58, [122, 74, 43], 0.35);
    fillCircle(ex, 372, 54, DARK, 1);
    fillCircle(ex - 18, 350, 16, [255, 255, 255], 0.95);
    fillCircle(ex + 16, 390, 7, [255, 255, 255], 0.9);
    // Eyelashes on the outer top edge.
    strokePath(
      [
        [ex - 34, 322],
        [ex - 48, 306],
      ],
      6,
      DARK,
      1,
    );
    strokePath(
      [
        [ex - 8, 316],
        [ex - 12, 298],
      ],
      6,
      DARK,
      1,
    );
  }

  // Blush cheeks.
  fillCircle(322, 492, 34, BLUSH, 0.5);
  fillCircle(702, 492, 34, BLUSH, 0.5);

  // Muzzle (cream patch).
  fillCircle(452, 520, 80, CREAM, 1);
  fillCircle(572, 520, 80, CREAM, 1);
  fillCircle(512, 548, 62, CREAM, 1);

  // Whisker dots on the muzzle.
  for (const [wx, wy] of [
    [408, 512],
    [420, 540],
    [408, 566],
    [616, 512],
    [604, 540],
    [616, 566],
  ] as Array<[number, number]>) {
    fillCircle(wx, wy, 4, [190, 140, 95], 0.7);
  }

  // Nose (rounded triangle) + highlight.
  fillPoly(
    [
      [468, 452],
      [556, 452],
      [544, 496],
      [512, 514],
      [480, 496],
    ],
    NOSE,
    1,
  );
  fillEllipse(494, 464, 14, 8, -0.3, [255, 255, 255], 0.75);

  // Mouth: philtrum line + two curves.
  strokePath(
    [
      [512, 514],
      [512, 540],
    ],
    7,
    [122, 74, 43],
    1,
  );
  strokePath(quad(512, 540, 478, 566, 448, 552), 7, [122, 74, 43], 1);
  strokePath(quad(512, 540, 546, 566, 576, 552), 7, [122, 74, 43], 1);

  // Tongue sticking out, happy.
  fillEllipse(512, 592, 40, 52, 0, TONGUE, 1);
  fillCircle(512, 592, 40, TONGUE, 1);
  strokePath(
    [
      [512, 566],
      [512, 628],
    ],
    5,
    TONGUE_LINE,
    1,
  );

  // Front paws with toe lines and pink pads.
  for (const pxc of [398, 626]) {
    fillEllipse(pxc, 884, 80, 54, 0, CREAM, 1);
    fillEllipse(pxc, 902, 26, 14, 0, [242, 160, 168], 0.9);
    strokePath(
      [
        [pxc - 26, 872],
        [pxc - 26, 912],
      ],
      5,
      [217, 160, 91],
      1,
    );
    strokePath(
      [
        [pxc + 26, 872],
        [pxc + 26, 912],
      ],
      5,
      [217, 160, 91],
      1,
    );
  }

  // Floating hearts + sparkles around the puppy.
  fillHeart(178, 252, 26, HEART, 0.9);
  fillHeart(852, 222, 22, [247, 168, 160], 0.9);
  fillHeart(884, 486, 17, HEART, 0.85);
  fillHeart(138, 540, 15, [247, 168, 160], 0.85);
  fillHeart(880, 700, 14, [247, 168, 160], 0.8);
  sparkle(252, 158, 18, GOLD, 0.9);
  sparkle(782, 148, 15, GOLD, 0.9);
  sparkle(906, 352, 13, GOLD, 0.85);
  sparkle(118, 352, 12, GOLD, 0.85);
  sparkle(660, 120, 12, GOLD, 0.8);
}

// ---- PNG encoder (RGB, filter 0, zlib level 9; fully deterministic) ----
const CRC_TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng(): Buffer {
  // Box-downsample 2x2 -> 1024x1024 RGB.
  const raw = Buffer.alloc(OUT_H * (1 + OUT_W * 3));
  for (let y = 0; y < OUT_H; y++) {
    raw[y * (1 + OUT_W * 3)] = 0; // filter: none
    for (let x = 0; x < OUT_W; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let dy = 0; dy < SS; dy++) {
        for (let dx = 0; dx < SS; dx++) {
          const i = (((y * SS + dy) * W + x * SS + dx) * 3);
          r += px[i];
          g += px[i + 1];
          b += px[i + 2];
        }
      }
      const o = y * (1 + OUT_W * 3) + 1 + x * 3;
      raw[o] = Math.round(r / (SS * SS));
      raw[o + 1] = Math.round(g / (SS * SS));
      raw[o + 2] = Math.round(b / (SS * SS));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(OUT_W, 0);
  ihdr.writeUInt32BE(OUT_H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

draw();
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", encodePng());
