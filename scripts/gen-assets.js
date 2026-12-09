// Generates crisp pixel-art PNG assets for App Store & Google Play Store (zero external deps)
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const STORE_DIR = path.join(ROOT, 'store-assets');
const RES_DIR = path.join(ROOT, 'resources');
fs.mkdirSync(STORE_DIR, { recursive: true });
fs.mkdirSync(RES_DIR, { recursive: true });

// Minimal standards-compliant PNG encoder (RGBA)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crcBuf]);
}

function encodePNG(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(h * (1 + w * 4));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 4)] = 0;
    rgba.copy(raw, y * (1 + w * 4) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

function hexToRgba(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 255];
}

function createCanvas(w, h, bgHex) {
  const buf = Buffer.alloc(w * h * 4);
  const [r, g, b, a] = hexToRgba(bgHex);
  for (let i = 0; i < w * h; i++) {
    buf[i * 4] = r; buf[i * 4 + 1] = g; buf[i * 4 + 2] = b; buf[i * 4 + 3] = a;
  }
  return {
    w, h, buf,
    rect(x, y, rw, rh, hex) {
      const [cr, cg, cb, ca] = hexToRgba(hex);
      const x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y));
      const x1 = Math.min(w, Math.floor(x + rw)), y1 = Math.min(h, Math.floor(y + rh));
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const idx = (yy * w + xx) * 4;
          buf[idx] = cr; buf[idx + 1] = cg; buf[idx + 2] = cb; buf[idx + 3] = ca;
        }
      }
    },
    grid(lines, palette, ox, oy, scale) {
      for (let r = 0; r < lines.length; r++) {
        const row = lines[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch !== '.' && palette[ch]) {
            this.rect(ox + c * scale, oy + r * scale, scale, scale, palette[ch]);
          }
        }
      }
    }
  };
}

// Crisp 16x16 Knight Icon Sprite
const KNIGHT = [
  '.....rrrrr......',
  '....rrrrrrr.....',
  '....oooorr......',
  '...ollllllo.....',
  '..olsssssslo....',
  '..olsooooslo....',
  '..olsyeeyslo....',
  '..olsooooslo....',
  '...oossssoo.....',
  '..oossggssoo....',
  '.odssgllgssdo...',
  '.odssssssssdo...',
  '..ooddddddoo....',
  '...odd..ddo.....',
  '..oodo..odoo....',
  '..ooo....ooo....',
];

const PAL = {
  o: '#090b16', s: '#9aa6c4', l: '#dce5f7', d: '#57617d',
  r: '#ff5500', c: '#ff8c2b', y: '#ffd166', e: '#ffd166', g: '#f2b632',
  u: '#2b1c4f', z: '#9d4edd', p: '#e0aaff', f: '#ff3b3b'
};

function renderIcon(size) {
  const cv = createCanvas(size, size, '#0b0d17');
  const px = size / 32;
  // Subtle dungeon vignette & dark violet halo
  cv.rect(px * 2, px * 2, px * 28, px * 28, '#121629');
  cv.rect(px * 4, px * 4, px * 24, px * 24, '#1b1433');
  // Flame aura behind knight
  cv.rect(px * 9, px * 4, px * 14, px * 20, '#361428');
  cv.rect(px * 11, px * 6, px * 10, px * 16, '#591d22');
  // Glowing golden-orange border frame
  cv.rect(0, 0, size, px * 1.5, '#ff8c2b');
  cv.rect(0, size - px * 1.5, size, px * 1.5, '#ff5500');
  cv.rect(0, 0, px * 1.5, size, '#ff8c2b');
  cv.rect(size - px * 1.5, 0, px * 1.5, size, '#ff5500');
  // Stone dungeon floor at bottom
  cv.rect(px * 1.5, px * 24.5, size - px * 3, px * 6, '#262b40');
  cv.rect(px * 1.5, px * 24.5, size - px * 3, px * 1.2, '#57617d');
  // Pixel Knight centered
  cv.grid(KNIGHT, PAL, px * 7, px * 6.5, px * 1.15);
  // Blazing Void Sword slash arc on right!
  cv.rect(px * 23, px * 10, px * 2, px * 10, '#4cc9f0');
  cv.rect(px * 24.5, px * 11.5, px * 1.2, px * 7, '#fff5cc');
  // Floating golden sparks
  cv.rect(px * 5, px * 8, px * 1.4, px * 1.4, '#ffd166');
  cv.rect(px * 26, px * 7, px * 1.4, px * 1.4, '#c77dff');
  cv.rect(px * 6, px * 19, px * 1.2, px * 1.2, '#ff8c2b');
  return encodePNG(size, size, cv.buf);
}

// 1024x500 Google Play Feature Graphic
function renderFeatureGraphic() {
  const w = 1024, h = 500;
  const cv = createCanvas(w, h, '#0b0d17');
  // Dungeon brick bands
  for (let y = 0; y < 380; y += 40) {
    cv.rect(0, y, w, 36, y % 80 === 0 ? '#121629' : '#161b33');
  }
  // Dramatic center glow
  cv.rect(260, 60, 504, 300, '#1f1438');
  cv.rect(340, 100, 344, 220, '#361428');
  // Stone floor
  cv.rect(0, 380, w, 120, '#262b40');
  cv.rect(0, 380, w, 12, '#57617d');
  // Giant Pixel Knight on left
  cv.grid(KNIGHT, PAL, 110, 150, 14.5);
  // Void Dash Slash
  cv.rect(330, 175, 22, 140, '#4cc9f0');
  cv.rect(344, 195, 10, 100, '#fff5cc');
  // Blocky Pixel Logo "VOIDRUN" in center-right
  const LETTERS = {
    V: ['1...1','1...1','1...1','.1.1.','..1..'],
    O: ['.111.','1...1','1...1','1...1','.111.'],
    I: ['111','1.1','1.1','1.1','111'].map(s => s.replace('.', '1')),
    D: ['111..','1..1.','1...1','1..1.','111..'],
    R: ['111..','1..1.','111..','1.1..','1..1.'],
    U: ['1...1','1...1','1...1','1...1','.111.'],
    N: ['1...1','11..1','1.1.1','1..11','1...1'],
  };
  const word = 'VOIDRUN';
  let cx = 420;
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    const col = i < 4 ? '#dce5f7' : '#ff8c2b';
    const sh = '#090b16';
    const grid = LETTERS[ch];
    const sc = 13;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === '1') {
          cv.rect(cx + c * sc + 5, 190 + r * sc + 5, sc, sc, sh);
          cv.rect(cx + c * sc, 190 + r * sc, sc, sc, col);
        }
      }
    }
    cx += (grid[0].length + 1) * sc;
  }
  // Decorative embers
  cv.rect(450, 130, 12, 12, '#ffd166');
  cv.rect(860, 110, 14, 14, '#c77dff');
  cv.rect(720, 310, 12, 12, '#ff5500');
  return encodePNG(w, h, cv.buf);
}

const icon1024 = renderIcon(1024);
const icon512 = renderIcon(512);
const feature = renderFeatureGraphic();

fs.writeFileSync(path.join(STORE_DIR, 'icon-1024.png'), icon1024);
fs.writeFileSync(path.join(STORE_DIR, 'icon-512.png'), icon512);
fs.writeFileSync(path.join(STORE_DIR, 'feature-graphic-1024x500.png'), feature);
fs.writeFileSync(path.join(RES_DIR, 'icon.png'), icon1024);
fs.writeFileSync(path.join(RES_DIR, 'splash.png'), icon1024);

console.log('✅ Generated crisp pixel-art store assets:');
console.log('   - store-assets/icon-1024.png (' + icon1024.length + ' bytes)');
console.log('   - store-assets/icon-512.png (' + icon512.length + ' bytes)');
console.log('   - store-assets/feature-graphic-1024x500.png (' + feature.length + ' bytes)');
