// news-image-20261127: draws Friday 27 Nov 2026 in one image to $MAKEFUN_OUTPUT_DIR/entry.png. No network, no files read; two runs write identical bytes.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024, H = 1024;
const img = new Uint8Array(W * H * 3).fill(255);

// 5x7 bitmap font: 7 row values per glyph, bit 4 is the left pixel.
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,:-$%()/'!&";
const FONT = [
  14,17,17,31,17,17,17,30,17,17,30,17,17,30,14,17,16,16,16,17,14,
  30,17,17,17,17,17,30,31,16,16,30,16,16,31,31,16,16,30,16,16,16,
  14,17,16,23,17,17,15,17,17,17,31,17,17,17,14,4,4,4,4,4,14,
  7,2,2,2,2,18,12,17,18,20,24,20,18,17,16,16,16,16,16,16,31,
  17,27,21,21,17,17,17,17,25,21,19,17,17,17,14,17,17,17,17,17,14,
  30,17,17,30,16,16,16,14,17,17,17,21,18,13,30,17,17,30,20,18,17,
  15,16,16,14,1,1,30,31,4,4,4,4,4,4,17,17,17,17,17,17,14,
  17,17,17,17,17,10,4,17,17,17,21,21,21,10,17,17,10,4,10,17,17,
  17,17,10,4,4,4,4,31,1,2,4,8,16,31,
  14,17,19,21,25,17,14,4,12,4,4,4,4,14,14,17,1,6,8,16,31,
  31,2,4,2,1,17,14,2,6,10,18,31,2,2,31,16,30,1,1,17,14,
  6,8,16,30,17,17,14,31,1,2,4,8,8,8,14,17,17,14,17,17,14,
  14,17,17,15,1,2,12,
  0,0,0,0,0,0,0,0,0,0,0,0,12,12,0,0,0,0,12,4,8,
  0,12,12,0,12,12,0,0,0,0,14,0,0,0,4,15,20,14,5,30,4,
  25,26,2,4,8,11,19,2,4,8,8,8,4,2,8,4,2,2,2,4,8,
  1,2,2,4,8,8,16,4,4,8,0,0,0,0,4,4,4,4,4,0,4,
  12,18,20,8,21,18,13,
];
const BLACK = [0, 0, 0], WHITE = [255, 255, 255];
const BLUE = [30, 80, 180], YELLOW = [240, 200, 0], RED = [200, 30, 30];
const GREY = [120, 120, 120], SKY = [180, 210, 240];
const PAPER = [245, 245, 240];

function px(x, y, c) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2];
}
function rect(x, y, w, h, c) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
}
function disc(cx, cy, r, c) {
  for (let j = cy - r; j <= cy + r; j++)
    for (let i = cx - r; i <= cx + r; i++)
      if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= r * r) px(i, j, c);
}
function text(x, y, s, sc, c) {
  let cx = x;
  for (const ch of s) {
    const g = FONT.slice(CHARS.indexOf(ch) * 7, CHARS.indexOf(ch) * 7 + 7);
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if ((g[r] >> (4 - col)) & 1)
          rect(cx + col * sc, y + r * sc, sc, sc, c);
    cx += 6 * sc;
  }
  return cx - x;
}
function wrap(s, maxChars) {
  const lines = [];
  let line = "";
  for (const w of s.split(" ")) {
    if (line && line.length + 1 + w.length > maxChars) { lines.push(line); line = w; }
    else line = line ? line + " " + w : w;
  }
  if (line) lines.push(line);
  return lines;
}
function block(x, y, s, sc, maxChars, c) {
  const lines = wrap(s, maxChars);
  lines.forEach((l, i) => text(x, y + i * 9 * sc, l, sc, c));
  return lines.length * 9 * sc;
}

// Masthead: black band, title and date in white.
rect(0, 0, W, 168, BLACK);
text(242, 28, "THE WORLD TODAY", 6, WHITE);
text(224, 104, "FRIDAY, 27 NOVEMBER 2026", 4, WHITE);
text(302, 182, "FIVE STORIES FROM AROUND THE WORLD", 2, BLACK);

// Story 1, full width: EU fails to agree Ukraine funding.
rect(24, 210, 976, 240, PAPER);
rect(24, 210, 976, 240, BLACK);
rect(27, 213, 970, 234, PAPER);
disc(170, 330, 82, BLUE);
for (let k = 0; k < 12; k++) {
  const a = (k * Math.PI) / 6;
  disc(Math.round(170 + 56 * Math.cos(a)), Math.round(330 + 56 * Math.sin(a)), 6, YELLOW);
}
block(300, 232, "EU FAILS TO AGREE UKRAINE FUNDING", 3, 44, BLACK);
block(300, 300, "LEADERS LEAVE BRUSSELS WITH NO DEAL ON THE 2028-2034 BUDGET OR A 45 BILLION EURO LOAN FOR UKRAINE.", 3, 36, BLACK);

// Four smaller stories, 2 by 2.
const stories = [
  { x: 24, y: 470, c: SKY, h: "US BLOCKS IRAN PORTS", b: "A SECOND SHIP IS DISABLED IN THE GULF OF OMAN. OIL NEARS 98 DOLLARS A BARREL.", icon: 0 },
  { x: 524, y: 470, c: GREY, h: "THANKSGIVING STORMS CUT POWER", b: "HUNDREDS OF THOUSANDS WITHOUT ELECTRICITY ACROSS THE UNITED STATES.", icon: 1 },
  { x: 24, y: 740, c: RED, h: "EBOLA IN CONGO PASSES 12,000 CASES", b: "NEARLY 5,900 DEAD IN THE SECOND-LARGEST OUTBREAK ON RECORD.", icon: 2 },
  { x: 524, y: 740, c: YELLOW, h: "SPAIN VOTES SUNDAY", b: "CONSERVATIVES LEAD THE POLLS IN THE SNAP GENERAL ELECTION.", icon: 3 },
];
for (const s of stories) {
  rect(s.x, s.y, 476, 250, PAPER);
  rect(s.x, s.y, 476, 3, BLACK); rect(s.x, s.y + 247, 476, 3, BLACK);
  rect(s.x, s.y, 3, 250, BLACK); rect(s.x + 473, s.y, 3, 250, BLACK);
  const ix = s.x + 16, iy = s.y + 16;
  if (s.icon === 0) { // tanker on the sea
    rect(ix, iy + 70, 96, 30, SKY); rect(ix + 10, iy + 40, 76, 30, RED);
    rect(ix + 20, iy + 18, 20, 22, BLACK); rect(ix + 50, iy + 18, 20, 22, BLACK);
  } else if (s.icon === 1) { // storm cloud and lightning
    disc(ix + 30, iy + 40, 26, GREY); disc(ix + 62, iy + 34, 30, GREY); disc(ix + 48, iy + 52, 28, GREY);
    rect(ix + 40, iy + 66, 10, 26, YELLOW); rect(ix + 30, iy + 86, 10, 26, YELLOW);
  } else if (s.icon === 2) { // medical cross
    rect(ix + 38, iy + 10, 20, 84, RED); rect(ix + 6, iy + 37, 84, 20, RED);
  } else { // ballot box in Spanish colours
    rect(ix, iy + 10, 96, 24, RED); rect(ix, iy + 34, 96, 24, YELLOW); rect(ix, iy + 58, 96, 24, RED);
    rect(ix + 28, iy + 82, 40, 12, BLACK);
  }
  block(s.x + 128, s.y + 18, s.h, 3, 19, BLACK);
  block(s.x + 128, s.y + 88, s.b, 3, 19, BLACK);
}

// PNG: 8-bit RGB, one filter byte per row, zlib level 9, no time chunk.
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
function crc(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, cr]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2;
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  raw.set(img.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`Wrote entry.png (${png.length} bytes, ${W}x${H})`);
