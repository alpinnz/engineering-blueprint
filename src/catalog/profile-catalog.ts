import fs from 'node:fs';
import path from 'node:path';
import { PACKAGE_ROOT } from '../package-root.js';

const PROFILES = path.join(PACKAGE_ROOT, 'profiles');

export interface FrameworkProfile {
  id: string;
  title: string;
  description?: string;
}

function loadProfiles(): Record<string, FrameworkProfile> {
  return Object.fromEntries(
    fs
      .readdirSync(PROFILES)
      .sort()
      .flatMap((id) => {
        const file = path.join(PROFILES, id, 'profile.json');
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return [];
        const profile = JSON.parse(fs.readFileSync(file, 'utf8')) as FrameworkProfile;
        if (profile.id !== id || typeof profile.title !== 'string') {
          throw new Error(`Invalid framework profile: ${file}`);
        }
        return [[id, profile]];
      }),
  );
}

const PROFILES_BY_ID = Object.freeze(
  Object.fromEntries(
    Object.entries(loadProfiles()).map(([id, profile]) => [id, Object.freeze(profile)]),
  ),
);

export function getProfiles(): Readonly<Record<string, FrameworkProfile>> {
  return PROFILES_BY_ID;
}
