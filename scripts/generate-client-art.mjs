// Generates the (fictional) client logos and project cover images as SVG.
// Run: node scripts/generate-client-art.mjs   → public/clients/*.svg
// Replace them with real client assets from the dashboard before launch.
import { mkdir, writeFile } from 'node:fs/promises';

const LATIN = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const ARABIC = "'Segoe UI', Tahoma, Arial, sans-serif";

const clients = [
  { slug: 'qahwat-alnakhla', en: 'AL NAKHLA', sub: 'COFFEE', ar: 'قهوة النخلة', type: 'marketing', c1: '#5B3420', c2: '#F3E6D3', c3: '#C8894B', icon: 'bean', result: '+180%' },
  { slug: 'maskan-realestate', en: 'MASKAN', sub: 'REAL ESTATE', ar: 'مسكن العقارية', type: 'web', c1: '#0E3B47', c2: '#E8F1EF', c3: '#3FB3A3', icon: 'house', result: '+240%' },
  { slug: 'shifa-clinics', en: 'SHIFA', sub: 'CLINICS', ar: 'عيادات شفاء', type: 'apps', c1: '#0B6E68', c2: '#E6F6F4', c3: '#4FD1C5', icon: 'cross', result: '70%' },
  { slug: 'anaqa-fashion', en: 'ANAQA', sub: 'FASHION', ar: 'أناقة', type: 'web', c1: '#1C1517', c2: '#F6ECE8', c3: '#C99A8B', icon: 'serif-a', result: '+120%' },
  { slug: 'rawabi-academy', en: 'RAWABI', sub: 'ACADEMY', ar: 'أكاديمية روابي', type: 'branding', c1: '#1F5135', c2: '#F1F5E9', c3: '#E7B93C', icon: 'hills', result: '6 wks' },
  { slug: 'sanad-logistics', en: 'SANAD', sub: 'LOGISTICS', ar: 'سند للخدمات اللوجستية', type: 'marketing', c1: '#14213D', c2: '#EEF1F6', c3: '#F26B1D', icon: 'chevrons', result: '3×' },
];

/** Icon drawn in a 64×64 box */
function icon(kind, fg, accent) {
  switch (kind) {
    case 'bean': return `<ellipse cx="32" cy="32" rx="17" ry="24" transform="rotate(35 32 32)" fill="${fg}"/><path d="M22 14 C34 24 30 40 42 50" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>`;
    case 'house': return `<path d="M10 30 L32 12 L54 30" fill="none" stroke="${fg}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 28 V52 H47 V28" fill="none" stroke="${fg}" stroke-width="6" stroke-linejoin="round"/><rect x="27" y="36" width="10" height="16" rx="2" fill="${accent}"/>`;
    case 'cross': return `<rect x="24" y="8" width="16" height="48" rx="6" fill="${fg}"/><rect x="8" y="24" width="48" height="16" rx="6" fill="${fg}"/><path d="M14 32 H24 L28 24 L34 40 L38 32 H50" fill="none" stroke="${accent}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'serif-a': return `<text x="32" y="50" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="54" font-style="italic" fill="${fg}">A</text><circle cx="49" cy="14" r="4" fill="${accent}"/>`;
    case 'hills': return `<circle cx="44" cy="20" r="8" fill="${accent}"/><path d="M4 52 Q20 22 36 52 Z" fill="${fg}"/><path d="M24 52 Q40 30 60 52 Z" fill="${fg}" opacity=".75"/>`;
    case 'chevrons': return `<path d="M10 14 L28 32 L10 50" fill="none" stroke="${fg}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 14 L48 32 L30 50" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
}

function logoGroup(c, { fg = c.c1, accent = c.c3, sub = true, ar = true } = {}) {
  return `<g>${`<g transform="translate(0 4) scale(1.1)">${icon(c.icon, fg, accent)}</g>`}
    <text x="86" y="${sub ? 44 : 52}" font-family="${LATIN}" font-size="30" font-weight="800" letter-spacing="3" fill="${fg}">${c.en}</text>
    ${sub ? `<text x="88" y="64" font-family="${LATIN}" font-size="12" font-weight="600" letter-spacing="5" fill="${fg}" opacity=".7">${c.sub}</text>` : ''}
    ${ar ? `<text x="88" y="86" font-family="${ARABIC}" font-size="14" font-weight="600" fill="${fg}" opacity=".85" direction="rtl" text-anchor="end">${c.ar}</text>` : ''}
  </g>`;
}

const logoSvg = (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 96" width="300" height="96">${logoGroup(c)}</svg>`;

// --- device mockups -------------------------------------------------------
const browser = (c) => `
  <g transform="translate(150 70)" filter="url(#sh)">
    <rect width="500" height="330" rx="16" fill="#fff"/>
    <path d="M0 16 a16 16 0 0 1 16 -16 h468 a16 16 0 0 1 16 16 v20 h-500z" fill="#F1F1F1"/>
    <circle cx="20" cy="18" r="5" fill="#FF5F57"/><circle cx="36" cy="18" r="5" fill="#FEBC2E"/><circle cx="52" cy="18" r="5" fill="#28C840"/>
    <rect x="150" y="10" width="200" height="16" rx="8" fill="#fff"/>
    <g transform="translate(24 52) scale(.42)">${logoGroup(c, { sub: false, ar: false })}</g>
    ${[300, 350, 400, 450].map((x) => `<rect x="${x}" y="62" width="34" height="7" rx="3.5" fill="${c.c1}" opacity=".35"/>`).join('')}
    <rect x="24" y="96" width="452" height="128" rx="12" fill="${c.c1}"/>
    <rect x="44" y="124" width="190" height="16" rx="8" fill="#fff"/>
    <rect x="44" y="150" width="140" height="10" rx="5" fill="#fff" opacity=".55"/>
    <rect x="44" y="178" width="88" height="26" rx="13" fill="${c.c3}"/>
    <circle cx="390" cy="160" r="46" fill="${c.c3}" opacity=".9"/><g transform="translate(360 130)">${icon(c.icon, '#fff', c.c1)}</g>
    ${[0, 1, 2].map((i) => `<rect x="${24 + i * 156}" y="240" width="140" height="70" rx="10" fill="${c.c2}"/><rect x="${36 + i * 156}" y="256" width="60" height="8" rx="4" fill="${c.c1}" opacity=".6"/><rect x="${36 + i * 156}" y="274" width="100" height="6" rx="3" fill="${c.c1}" opacity=".25"/><rect x="${36 + i * 156}" y="288" width="80" height="6" rx="3" fill="${c.c1}" opacity=".25"/>`).join('')}
  </g>`;

const phone = (c, x = 300, screen = 'app') => `
  <g transform="translate(${x} 40)" filter="url(#sh)">
    <rect width="200" height="420" rx="32" fill="#111"/>
    <rect x="10" y="10" width="180" height="400" rx="24" fill="#fff"/>
    <rect x="75" y="18" width="50" height="12" rx="6" fill="#111"/>
    ${screen === 'app' ? `
      <rect x="10" y="10" width="180" height="120" rx="24" fill="${c.c1}"/><rect x="10" y="100" width="180" height="30" fill="${c.c1}"/>
      <g transform="translate(26 50) scale(.36)">${logoGroup(c, { fg: '#fff', sub: false, ar: false })}</g>
      <rect x="26" y="88" width="110" height="10" rx="5" fill="#fff" opacity=".6"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="24" y="${146 + i * 56}" width="152" height="46" rx="12" fill="${c.c2}"/><circle cx="46" cy="${169 + i * 56}" r="12" fill="${c.c3}"/><rect x="66" y="${161 + i * 56}" width="80" height="7" rx="3.5" fill="${c.c1}" opacity=".7"/><rect x="66" y="${174 + i * 56}" width="56" height="6" rx="3" fill="${c.c1}" opacity=".3"/>`).join('')}
      <rect x="24" y="372" width="152" height="26" rx="13" fill="${c.c1}"/>` : `
      <circle cx="34" cy="50" r="12" fill="${c.c1}"/><g transform="translate(26 42) scale(.25)">${icon(c.icon, '#fff', c.c3)}</g>
      <rect x="52" y="44" width="70" height="7" rx="3.5" fill="#111" opacity=".7"/><rect x="52" y="56" width="44" height="6" rx="3" fill="#111" opacity=".3"/>
      <rect x="10" y="72" width="180" height="180" fill="${c.c1}"/>
      <circle cx="100" cy="162" r="54" fill="${c.c3}" opacity=".9"/><g transform="translate(68 130)">${icon(c.icon, '#fff', c.c1)}</g>
      <path d="M26 272 c0-6 8-10 12-4 c4-6 12-2 12 4 c0 8-12 14-12 14 s-12-6-12-14z" fill="#E0245E"/>
      <circle cx="74" cy="276" r="8" fill="none" stroke="#111" stroke-width="2.5"/><path d="M96 270 l14 6 l-14 6z" fill="none" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="26" y="300" width="120" height="7" rx="3.5" fill="#111" opacity=".7"/><rect x="26" y="314" width="148" height="6" rx="3" fill="#111" opacity=".3"/><rect x="26" y="326" width="100" height="6" rx="3" fill="#111" opacity=".3"/>`}
  </g>`;

const chartCard = (c, x, y) => `
  <g transform="translate(${x} ${y})" filter="url(#sh)">
    <rect width="220" height="150" rx="16" fill="#fff"/>
    <rect x="18" y="18" width="70" height="8" rx="4" fill="#111" opacity=".35"/>
    <text x="18" y="62" font-family="${LATIN}" font-size="30" font-weight="800" fill="${c.c1}">${c.result}</text>
    <path d="M18 128 L60 112 L98 118 L138 92 L176 78 L202 50" fill="none" stroke="${c.c3}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 128 L60 112 L98 118 L138 92 L176 78 L202 50 V136 H18Z" fill="${c.c3}" opacity=".15"/>
  </g>`;

const branding = (c) => `
  <g filter="url(#sh)">
    <g transform="translate(130 120) rotate(-8)"><rect width="300" height="175" rx="12" fill="${c.c1}"/><g transform="translate(40 50) scale(.75)">${logoGroup(c, { fg: '#fff', accent: c.c3 })}</g></g>
    <g transform="translate(380 170) rotate(6)"><rect width="300" height="175" rx="12" fill="#fff"/><g transform="translate(26 26) scale(.5)">${logoGroup(c, { sub: false, ar: false })}</g>
      <rect x="26" y="96" width="120" height="8" rx="4" fill="${c.c1}" opacity=".7"/><rect x="26" y="112" width="160" height="6" rx="3" fill="${c.c1}" opacity=".3"/><rect x="26" y="126" width="140" height="6" rx="3" fill="${c.c1}" opacity=".3"/>
      <rect x="230" y="110" width="44" height="44" rx="8" fill="${c.c3}"/></g>
  </g>
  ${[c.c1, c.c3, c.c2, '#111'].map((col, i) => `<circle cx="${600 + i * 44}" cy="78" r="16" fill="${col}" stroke="#fff" stroke-width="3"/>`).join('')}`;

function coverSvg(c) {
  const scene = c.type === 'web' ? browser(c) + chartCard(c, 560, 300)
    : c.type === 'apps' ? phone(c, 440, 'app') + phone(c, 170, 'app').replace('translate(170 40)', 'translate(180 70) rotate(-6)') + chartCard(c, 40, 300)
    : c.type === 'branding' ? branding(c)
    : phone(c, 420, 'social') + chartCard(c, 140, 120) + chartCard(c, 160, 300).replace(c.result, 'ROAS 4.2×');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.c2}"/><stop offset="1" stop-color="${c.c2}" stop-opacity=".75"/></linearGradient>
    <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000" flood-opacity=".18"/></filter>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="${c.c1}" opacity=".18"/></pattern>
  </defs>
  <rect width="800" height="500" fill="url(#bg)"/>
  <rect width="800" height="500" fill="url(#dots)"/>
  <circle cx="700" cy="60" r="160" fill="${c.c3}" opacity=".25"/>
  <circle cx="80" cy="470" r="120" fill="${c.c1}" opacity=".12"/>
  ${scene}
</svg>`;
}

await mkdir('public/clients', { recursive: true });
for (const c of clients) {
  await writeFile(`public/clients/${c.slug}-logo.svg`, logoSvg(c));
  await writeFile(`public/clients/${c.slug}-cover.svg`, coverSvg(c));
}
console.log(`Generated ${clients.length} client logos and covers.`);
