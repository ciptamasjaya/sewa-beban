import { readFileSync } from 'node:fs';
import { parseDocument } from 'yaml';

export function loadYaml(file) {
  const document = parseDocument(readFileSync(file, 'utf8'), { uniqueKeys: true });
  if (document.errors.length) throw new Error(`${file}: ${document.errors[0].message}`);
  return document.toJS();
}
