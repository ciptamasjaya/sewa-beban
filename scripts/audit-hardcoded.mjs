import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadYaml } from '../src/lib/load-yaml.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const authoredKeys = new Set(['legalName', 'address', 'phone', 'email', 'areaServed', 'heading', 'paragraphs', 'title', 'summary', 'description', 'label', 'alt']);

function files(directory, extensions) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) return files(file, extensions);
    return extensions.some((ext) => file.endsWith(ext)) ? [file] : [];
  });
}

function authoredStrings(value, parentKey = '') {
  if (typeof value === 'string') return (authoredKeys.has(parentKey) || parentKey.endsWith('Label') || parentKey.endsWith('Description')) && value.length >= 4 ? [value] : [];
  if (Array.isArray(value)) return value.flatMap((item) => authoredStrings(item, parentKey));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, item]) => authoredStrings(item, key));
  return [];
}

const contentFiles = [join(root, 'src/content/site.yml'), ...files(join(root, 'src/content/pages'), ['.yml']), ...files(join(root, 'src/content/services'), ['.yml']), ...files(join(root, 'src/content/articles'), ['.yml']), ...files(join(root, 'src/content/applications'), ['.yml']), ...files(join(root, 'src/content/industries'), ['.yml'])]
  .filter((file) => !file.split('/').at(-1).startsWith('_'));
const copy = [...new Set(contentFiles.flatMap((file) => authoredStrings(loadYaml(file))))];
const renderingFiles = files(join(root, 'src'), ['.astro', '.css', '.ts', '.js', '.mjs']);
const errors = [];
const containsCopy = (source, value) =>
  ['"', "'", '`'].some((quote) => source.includes(`${quote}${value}${quote}`))
  || source.includes(`>${value}<`);
for (const file of renderingFiles) {
  const source = readFileSync(file, 'utf8');
  for (const value of copy) if (containsCopy(source, value)) errors.push(`${file}: teks YAML tertanam di kode: ${value.slice(0, 50)}`);
  if (/#[0-9a-fA-F]{6}\b/.test(source)) errors.push(`${file}: warna HEX harus berasal dari theme.yml.`);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Audit teks dan warna tertanam lulus.');
}
