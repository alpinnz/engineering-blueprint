#!/usr/bin/env node
/** Run release metadata preflight before generating and publishing a tarball. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKAGE_ROOT as root } from '../src/package-root.js';
import { normalizeGitHubRepository, validateRelease } from './release-metadata.js';
import type { ReleasePackage } from './release-metadata.js';

function argsToObject(argv: string[]): { tag?: string; repo?: string; current?: boolean } {
  const args: { tag?: string; repo?: string; current?: boolean } = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--current') {
      args.current = true;
    } else if (argv[i] === '--tag' || argv[i] === '--repo') {
      const key = argv[i].slice(2) as 'tag' | 'repo';
      if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw Error(`Missing ${argv[i]} value.`);
      args[key] = argv[++i];
    } else throw Error(`Unknown argument: ${argv[i]}`);
  }
  return args;
}
export function main(argv: string[] = process.argv.slice(2)): number {
  try {
    const args = argsToObject(argv);
    const pkg = JSON.parse(
      fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
    ) as ReleasePackage;
    if (args.current && (args.tag || args.repo))
      throw new Error('--current cannot be combined with --tag or --repo.');
    const currentRepository = args.current
      ? normalizeGitHubRepository(
          typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url,
        )
      : null;
    const tag = args.current ? `v${pkg.version}` : args.tag || process.env.GITHUB_REF_NAME;
    const repository = args.current
      ? (currentRepository ?? undefined)
      : args.repo || process.env.GITHUB_REPOSITORY;
    const errors = validateRelease(pkg, {
      tag,
      repository,
    });
    const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
    if (
      lock.version !== pkg.version ||
      lock.name !== pkg.name ||
      lock.packages?.['']?.version !== pkg.version ||
      lock.packages?.['']?.name !== pkg.name ||
      lock.packages?.['']?.bin?.['engineering-blueprint-mcp'] !==
        pkg.bin?.['engineering-blueprint-mcp']?.replace(/^\.\//, '')
    ) {
      errors.push(
        'package-lock.json must match package.json name, version, and executable; regenerate with npm install --package-lock-only.',
      );
    }
    for (const file of ['LICENSE', 'README.md', '.github/workflows/publish.yml']) {
      if (!fs.existsSync(path.join(root, file)))
        errors.push(`Missing required release file: ${file}.`);
    }
    if (errors.length) {
      for (const e of errors) console.error(`RELEASE CHECK FAILED: ${e}`);
      return 1;
    }
    console.log(`RELEASE CHECK PASS: ${pkg.name}@${pkg.version}, GitHub: ${repository}`);
    return 0;
  } catch (e) {
    console.error(`RELEASE CHECK FAILED: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  process.exitCode = main();
