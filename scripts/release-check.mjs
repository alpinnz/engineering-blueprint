#!/usr/bin/env node
/** Run release metadata preflight before generating and publishing a tarball. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateRelease } from './release-helpers.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
function argsToObject(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--tag' || argv[i] === '--repo') {
      const key = argv[i].slice(2);
      if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw Error(`Missing ${argv[i]} value.`);
      args[key] = argv[++i];
    } else throw Error(`Unknown argument: ${argv[i]}`);
  }
  return args;
}
export function main(argv = process.argv.slice(2)) {
  try {
    const args = argsToObject(argv);
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    const errors = validateRelease(pkg, {
      tag: args.tag || process.env.GITHUB_REF_NAME,
      repository: args.repo || process.env.GITHUB_REPOSITORY,
    });
    const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
    if (
      lock.version !== pkg.version ||
      lock.name !== pkg.name ||
      lock.packages?.['']?.version !== pkg.version ||
      lock.packages?.['']?.name !== pkg.name
    ) {
      errors.push(
        'package-lock.json must match package.json name and version; regenerate with npm install --package-lock-only.',
      );
    }
    for (const file of ['LICENSE', 'README.md', 'QUICKSTART.md', '.github/workflows/publish.yml']) {
      if (!fs.existsSync(path.join(root, file)))
        errors.push(`Missing required release file: ${file}.`);
    }
    if (errors.length) {
      for (const e of errors) console.error(`RELEASE CHECK FAILED: ${e}`);
      return 1;
    }
    console.log(
      `RELEASE CHECK PASS: ${pkg.name}@${pkg.version}, GitHub: ${args.repo || process.env.GITHUB_REPOSITORY}`,
    );
    return 0;
  } catch (e) {
    console.error(`RELEASE CHECK FAILED: ${e.message}`);
    return 1;
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  process.exitCode = main();
