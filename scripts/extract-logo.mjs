// Turns the original logo files (black on white) into clean transparent PNGs
// in black and white versions. Run once: node scripts/extract-logo.mjs
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const OUT = 'public/brand';
await mkdir(OUT, { recursive: true });

async function toMask(file, crop) {
  let img = sharp(`brand-source/${file}`).flatten({ background: '#fff' });
  if (crop) img = img.extract(crop);
  const { data, info } = await img.greyscale().raw().toBuffer({ resolveWithObject: true });
  const alpha = Buffer.alloc(info.width * info.height);
  for (let i = 0; i < alpha.length; i++) {
    // dark ink -> opaque; light paper -> transparent; smooth edges
    const ink = 255 - data[i];
    alpha[i] = ink < 40 ? 0 : Math.min(255, Math.round((ink - 40) * (255 / 175)));
  }
  return { alpha, width: info.width, height: info.height };
}

async function save({ alpha, width, height }, name, color) {
  const rgba = Buffer.alloc(width * height * 4);
  const [r, g, b] = color === 'white' ? [255, 255, 255] : [10, 10, 10];
  for (let i = 0; i < width * height; i++) {
    rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b; rgba[i * 4 + 3] = alpha[i];
  }
  const base = sharp(rgba, { raw: { width, height, channels: 4 } }).trim({ threshold: 1 });
  const buf = await base.png().toBuffer();
  await sharp(buf).png({ compressionLevel: 9 }).toFile(`${OUT}/${name}-${color}.png`);
  await sharp(buf).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT}/${name}-${color}.webp`);
  const m = await sharp(buf).metadata();
  console.log(`${name}-${color}`, m.width, 'x', m.height);
}

const jobs = [
  ['original-icon.png', 'mark'],
  ['original-horizontal.png', 'horizontal', { left: 90, top: 370, width: 860, height: 270 }],
  ['original-vertical.webp', 'vertical'],
  // "SOLO" wordmark + tagline only, from the horizontal lockup (right of the divider)
  ['original-horizontal.png', 'wordmark', { left: 405, top: 440, width: 540, height: 170 }],
  // "SOLO" letters only (no tagline), for the compact header lockup
  ['original-horizontal.png', 'solo', { left: 405, top: 440, width: 540, height: 118 }],
];
for (const [file, name, crop] of jobs) {
  const mask = await toMask(file, crop);
  await save(mask, name, 'black');
  await save(mask, name, 'white');
}
