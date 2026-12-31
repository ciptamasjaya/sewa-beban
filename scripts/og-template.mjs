import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { theme } from '../src/lib/theme.mjs';
import { ogImageSize } from '../src/lib/og-path.mjs';

// Fontconfig reads its environment once, so point it at the bundled font before loading sharp.
const fontDirectory = fileURLToPath(new URL('./fonts/', import.meta.url));
const configDirectory = mkdtempSync(join(tmpdir(), 'og-fonts-'));
writeFileSync(join(configDirectory, 'fonts.conf'), `<?xml version="1.0"?><fontconfig><dir>${fontDirectory}</dir><cachedir>${configDirectory}</cachedir></fontconfig>`);
process.env.FONTCONFIG_FILE = join(configDirectory, 'fonts.conf');
process.on('exit', () => rmSync(configDirectory, { recursive: true, force: true }));
const { default: sharp } = await import('sharp');

const logoFile = fileURLToPath(new URL('../public/images/sewa-beban-1024x1024.png', import.meta.url));
let logoPromise;
function loadLogo() {
  const mask = Buffer.from('<svg width="220" height="220"><rect width="220" height="220" rx="32"/></svg>');
  logoPromise ??= sharp(logoFile).resize(220, 220).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  return logoPromise;
}

const escapeXml = (text) => text.replace(/[<>&'"]/g, (char) => `&#${char.charCodeAt(0)};`);

/** @param {string} text @param {number} limit */
export function wrapTitle(text, limit = 18) {
  const lines = [];
  for (const word of text.split(/\s+(?!(?:kg|ton)\b)/)) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= limit) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** @param {{ title: string, brand: string, company: string }} copy */
export async function renderOgImage({ title, brand, company }) {
  const { width, height } = ogImageSize;
  const { primary, secondary, tertiary, accent, background } = theme.colors;
  const lines = wrapTitle(title);
  const longest = Math.max(...lines.map((line) => line.length));
  const size = Math.min(84, Math.floor(620 / (longest * 0.6)), Math.floor(300 / (lines.length * 1.1)));
  const top = 325 - ((lines.length - 1) * size * 1.1) / 2 + size * 0.3;
  const text = lines.map((line, index) => `<text x="110" y="${top + index * size * 1.1}" font-size="${size}" font-weight="700" font-stretch="semi-expanded" font-family="Archivo SemiExpanded, Archivo" fill="${background}">${escapeXml(line)}</text>`).join('');
  const sans = 'font-family="Archivo Medium, Archivo" font-weight="500"';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="${primary}"/>
    <circle cx="1130" cy="70" r="270" fill="${secondary}"/>
    <circle cx="60" cy="40" r="210" fill="${secondary}" opacity=".6"/>
    <circle cx="720" cy="600" r="150" fill="${accent}"/>
    <rect x="60" y="60" width="740" height="510" rx="36" fill="${primary}" fill-opacity=".8" stroke="${background}" stroke-opacity=".35" stroke-width="2"/>
    <rect x="830" y="60" width="310" height="510" rx="36" fill="${primary}" fill-opacity=".72" stroke="${background}" stroke-opacity=".35" stroke-width="2"/>
    <text x="110" y="135" font-size="28" ${sans} fill="${tertiary}">${escapeXml(brand)}</text>
    ${text}
    <text x="110" y="525" font-size="26" ${sans} fill="${background}">${escapeXml(company)}</text>
  </svg>`;
  const logo = await loadLogo();
  return sharp(Buffer.from(svg)).composite([{ input: logo, left: 875, top: 205 }]).png({ palette: true, colours: 128 }).toBuffer();
}
