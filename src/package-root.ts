import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The compiled module is published at dist/src/package-root.js.
export const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
