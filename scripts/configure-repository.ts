#!/usr/bin/env node
/** Set the package's real GitHub metadata once the owner chooses their repository. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKAGE_ROOT as root } from '../src/package-root.js';
import { GITHUB_REPO } from './release-metadata.js';
import type { ReleasePackage } from './release-metadata.js';

export function configure(pkg: ReleasePackage, repository: string | null) {
  if (typeof repository !== 'string' || !GITHUB_REPO.test(repository))
    throw Error('Use --repo OWNER/REPO (for example acme/engineering-blueprint).');
  const url = `https://github.com/${repository}`;
  return {
    ...pkg,
    repository: { type: 'git', url: `git+${url}.git` },
    homepage: `${url}#readme`,
    bugs: { url: `${url}/issues` },
  };
}
export function main(argv: string[] = process.argv.slice(2)): number {
  try {
    let repository = null,
      apply = false;
    for (let i = 0; i < argv.length; i++) {
      if (argv[i] === '--repo') repository = argv[++i];
      else if (argv[i] === '--apply') apply = true;
      else throw Error(`Unknown argument ${argv[i]}. Use --repo OWNER/REPO [--apply].`);
    }
    const file = path.join(root, 'package.json');
    const old = JSON.parse(fs.readFileSync(file, 'utf8'));
    const next = configure(old, repository);
    console.log(`Repository: ${next.repository.url}`);
    console.log(`Homepage:   ${next.homepage}`);
    console.log(`Bugs:       ${next.bugs.url}`);
    console.log(`Package:    ${next.name}@${next.version}`);
    if (apply) {
      fs.writeFileSync(file, JSON.stringify(next, null, 2) + '\n', 'utf8');
      console.log('Updated package.json. Commit this change before tagging.');
    } else console.log('Preview only. Run again with --apply to update package.json.');
    return 0;
  } catch (e) {
    console.error(`CONFIGURATION FAILED: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  process.exitCode = main();
