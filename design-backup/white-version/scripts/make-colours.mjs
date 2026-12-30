// Makes the sample colour variants in public/products from the base photos.
// Usage: node scripts/make-colours.mjs   (uses sharp, which Next.js installs)
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../public/products/', import.meta.url));

function toHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function toRgb(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((n) => {
    const k = (n + (((h % 360) + 360) % 360) / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  });
}

/** Dyes white cloth. The wooden hanger is saturated and the hook is above `top`, so both keep their colour. */
const dye = (top, rgb) => (r, g, b, y) => {
  if (y < top || (y < 0.3 && Math.max(r, g, b) - Math.min(r, g, b) > 45)) return null;
  const light = (0.3 * r + 0.59 * g + 0.11 * b) / 235;
  return rgb.map((c) => c * light);
};
/** Changes cloth whose hue is between `from` and `to`. */
const shift = (top, from, to, change) => (r, g, b, y) => {
  const [h, s, l] = toHsl(r, g, b);
  const inside = from < to ? h >= from && h <= to : h >= from || h <= to;
  const hanger = y < 0.3 && h > 15 && h < 45 && l > 0.45;
  return y < top || !inside || hanger ? null : toRgb(...change(h, s, l));
};

const variants = {
  'tee-red': ['tee', dye(0.15, [214, 40, 48])],
  'tee-blue': ['tee', dye(0.15, [38, 84, 214])],
  'tee-green': ['tee', dye(0.15, [22, 134, 92])],
  'shirt-mint': ['shirt', dye(0.11, [150, 226, 196])],
  'dress-plum': ['dress', shift(0.05, 130, 260, (h, s, l) => [h + 115, s * 0.75, l * 1.1])],
  'dress-blue': ['dress', shift(0.05, 130, 260, (h, s, l) => [h + 40, s * 0.75, l * 1.35])],
  'leather-black': ['leather', shift(0.2, 330, 45, (h, s, l) => [h, s * 0.08, l * 0.5])],
  'trench-navy': ['trench', shift(0.08, 300, 25, (h, s, l) => [222, s * 1.5, l * 0.85])],
  'jeans-indigo': ['jeans', shift(0.09, 170, 260, (h, s, l) => [h + 12, s * 0.8, l * 0.5])],
  'jeans-grey': ['jeans', shift(0.09, 170, 260, (h, s, l) => [h, s * 0.1, l * 0.8])],
};

for (const [name, [base, recolour]] of Object.entries(variants)) {
  for (const side of ['', '-b']) {
    const { data, info } = await sharp(`${dir}${base}${side}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 4) {
      const y = Math.floor(i / 4 / info.width) / info.height;
      const out = data[i + 3] && recolour(data[i], data[i + 1], data[i + 2], y);
      if (out) for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, Math.round(out[c])));
    }
    await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 86 }).toFile(`${dir}${name}${side}.webp`);
  }
}
