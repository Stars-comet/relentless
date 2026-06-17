/* Generates Relentless app icons with zero dependencies (pure pixel math + zlib).
   The mark = the app's focus ring: a blood-red progress ring with a gap, on near-black.
   Run:  node scripts/make-icons.js
*/
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.join(__dirname, '..', 'icons');
fs.mkdirSync(OUT, { recursive: true });

const BG = [10, 10, 10];        // #0a0a0a
const ACCENT = [239, 68, 68];   // #ef4444  (Blood Red — the default accent)
const TRACK = [24, 24, 27];     // #18181b  faint ring track

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
function mix(a, b, t) { return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]; }

// coverage of a pixel inside an annulus [inner,outer] with a soft edge of ~`aa` px
function ringCoverage(dist, inner, outer, aa) {
  return smoothstep(inner - aa, inner + aa, dist) * (1 - smoothstep(outer - aa, outer + aa, dist));
}

function drawIcon(S, opts) {
  const cx = S / 2, cy = S / 2;
  const outerR = S * opts.outer;
  const width = S * 0.082;
  const innerR = outerR - width;
  const aa = S * 0.004;
  const gapHalf = 0.36;                 // radians; a clean gap at the top
  const topAngle = -Math.PI / 2;        // 12 o'clock
  const buf = Buffer.alloc(S * S * 4);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      let px = BG;

      // faint full track ring (slightly behind the accent)
      const trackCov = ringCoverage(dist, innerR, outerR, aa) * 0.9;
      if (trackCov > 0) px = mix(px, TRACK, trackCov);

      // accent arc: full ring minus a gap centred at the top
      let ang = Math.atan2(dy, dx) - topAngle;
      while (ang > Math.PI) ang -= 2 * Math.PI;
      while (ang < -Math.PI) ang += 2 * Math.PI;
      const inGap = smoothstep(gapHalf - 0.06, gapHalf + 0.06, Math.abs(ang)); // 0 inside gap, 1 outside
      const accentCov = ringCoverage(dist, innerR, outerR, aa) * inGap;
      if (accentCov > 0) px = mix(px, ACCENT, accentCov);

      // rounded cap dot at the end of the arc (just clockwise of the gap)
      const capAng = topAngle + gapHalf + width / outerR * 0.5;
      const capX = cx + Math.cos(capAng) * (innerR + outerR) / 2;
      const capY = cy + Math.sin(capAng) * (innerR + outerR) / 2;
      const capCov = 1 - smoothstep(width * 0.42, width * 0.5, Math.hypot(x + 0.5 - capX, y + 0.5 - capY));
      if (capCov > 0) px = mix(px, ACCENT, capCov);

      const i = (y * S + x) * 4;
      buf[i] = Math.round(px[0]); buf[i+1] = Math.round(px[1]); buf[i+2] = Math.round(px[2]); buf[i+3] = 255;
    }
  }
  return buf;
}

function encodePNG(width, height, rgba) {
  // build raw scanlines with filter byte 0
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });

  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body) >>> 0, 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function write(name, size, opts) {
  const rgba = drawIcon(size, opts);
  const png = encodePNG(size, size, rgba);
  fs.writeFileSync(path.join(OUT, name), png);
  console.log('wrote icons/' + name + '  (' + size + 'px, ' + png.length + ' bytes)');
}

// "any" icons fill more of the square; maskable keeps the ring inside the safe zone
write('icon-180.png', 180, { outer: 0.40 });   // iOS apple-touch-icon
write('icon-192.png', 192, { outer: 0.40 });
write('icon-512.png', 512, { outer: 0.40 });
write('icon-1024.png', 1024, { outer: 0.40 });
write('icon-192-maskable.png', 192, { outer: 0.32 });
write('icon-512-maskable.png', 512, { outer: 0.32 });
console.log('done.');
