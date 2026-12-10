// Generates favicons, app icons and the default OG image from the ORIGINAL logo files.
// Run after scripts/extract-logo.mjs:  npm run assets
import sharp from 'sharp';
import { rm } from 'node:fs/promises';

const MARK_WHITE = 'public/brand/mark-white.png';
const HORIZONTAL_WHITE = 'public/brand/horizontal-white.png';

async function appIcon(size, file, radius = 0.22) {
  const r = Math.round(size * radius);
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="#0A0A0A"/></svg>`);
  const mark = await sharp(MARK_WHITE).resize(Math.round(size * 0.74), Math.round(size * 0.74), { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp(bg).composite([{ input: mark, gravity: 'center' }]).png().toFile(file);
}

await appIcon(32, 'public/favicon-32.png', 0.2);
await appIcon(180, 'public/apple-touch-icon.png', 0);
await appIcon(192, 'public/icon-192.png');
await appIcon(512, 'public/icon-512.png');

const lines = Array.from({ length: 30 }, (_, i) => `<line x1="${i * 42}" y1="0" x2="${i * 42}" y2="630" stroke="#fff" stroke-opacity="0.05"/>`).join('') +
  Array.from({ length: 16 }, (_, i) => `<line x1="0" y1="${i * 42}" x2="1200" y2="${i * 42}" stroke="#fff" stroke-opacity="0.05"/>`).join('');
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="g" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#1c1c1c"/><stop offset="1" stop-color="#0a0a0a"/></radialGradient></defs><rect width="1200" height="630" fill="url(#g)"/>${lines}</svg>`);
const lockup = await sharp(HORIZONTAL_WHITE).resize({ width: 900 }).toBuffer();
await sharp(bg).composite([{ input: lockup, gravity: 'center' }]).png().toFile('public/og-default.png');

await rm('public/favicon.svg', { force: true });
await rm('public/logo.svg', { force: true });
console.log('Assets generated from the original logo.');
