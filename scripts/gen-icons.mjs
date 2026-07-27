// Generates the PWA icons as PNGs with no image-library dependency.
// A PNG is a signature plus CRC-checked chunks; pixels are zlib-deflated
// scanlines. That is little enough to write by hand for a flat-colour icon.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');

const CRC_TABLE = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});

function crc32(buf) {
  let c = -1;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type: RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// 7x7 pixel glyph: a blocky "G".
const GLYPH = [
  '.#####.',
  '#.....#',
  '#......',
  '#..####',
  '#.....#',
  '#.....#',
  '.#####.',
];

function drawIcon(size, { maskable }) {
  const rgba = Buffer.alloc(size * size * 4);
  const radius = maskable ? 0 : size * 0.18;
  const glyphArea = size * (maskable ? 0.5 : 0.62);
  const cell = glyphArea / 7;
  const offset = (size - glyphArea) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      // Rounded-rect alpha mask for the non-maskable variants.
      let alpha = 255;
      if (radius > 0) {
        const cx = Math.max(radius - x, 0, x - (size - 1 - radius));
        const cy = Math.max(radius - y, 0, y - (size - 1 - radius));
        if (cx * cx + cy * cy > radius * radius) alpha = 0;
      }
      // Vertical teal gradient background.
      const t = y / size;
      let [r, g, b] = [15 + t * 2, 118 - t * 24, 110 - t * 21];
      const gx = Math.floor((x - offset) / cell);
      const gy = Math.floor((y - offset) / cell);
      if (gy >= 0 && gy < 7 && gx >= 0 && gx < 7 && GLYPH[gy][gx] === '#') {
        [r, g, b] = [250, 250, 249];
      }
      rgba[i] = r;
      rgba[i + 1] = g;
      rgba[i + 2] = b;
      rgba[i + 3] = alpha;
    }
  }
  return encodePng(size, rgba);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, 'icon-192.png'), drawIcon(192, { maskable: false }));
writeFileSync(join(OUT_DIR, 'icon-512.png'), drawIcon(512, { maskable: false }));
writeFileSync(join(OUT_DIR, 'icon-maskable-512.png'), drawIcon(512, { maskable: true }));
console.log('icons written to', OUT_DIR);
