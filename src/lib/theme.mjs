import { resolve } from 'node:path';
import { loadYaml } from './load-yaml.mjs';
import { themeSchema } from './schemas.mjs';

const themeFile = resolve(process.cwd(), 'src/data/theme.yml');
export const theme = themeSchema.parse(loadYaml(themeFile));
