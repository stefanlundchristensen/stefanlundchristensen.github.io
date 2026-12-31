import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkRoot, helloUnitCheck } from './page-text.mjs';

const rootFlag = process.argv.indexOf('--root');
const root =
  rootFlag === -1
    ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
    : path.resolve(process.argv[rootFlag + 1]);

const hello = helloUnitCheck();
if (hello) {
  console.error(hello);
  process.exit(1);
}

const result = checkRoot(root);
if (!result.ok) {
  console.error(result.errors.join('\n'));
  process.exit(1);
}

const listed = result.hashes.map((entry) => entry.route).join(' ');
console.log(`pages: visible text pinned for ${listed}`);
