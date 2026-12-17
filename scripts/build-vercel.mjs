import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, 'vercel-dist');

mkdirSync(output, { recursive: true });
copyFileSync(join(root, 'VetMentor.html.html'), join(output, 'index.html'));
console.log(`Vercel site prepared in ${output}`);
