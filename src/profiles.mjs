import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PROFILES = path.join(ROOT, 'profiles');

export function getProfiles() {
  return Object.fromEntries(
    fs
      .readdirSync(PROFILES)
      .sort()
      .flatMap((id) => {
        const file = path.join(PROFILES, id, 'profile.json');
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return [];
        const profile = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (profile.id !== id || typeof profile.title !== 'string') {
          throw new Error(`Invalid framework profile: ${file}`);
        }
        return [[id, profile]];
      }),
  );
}
