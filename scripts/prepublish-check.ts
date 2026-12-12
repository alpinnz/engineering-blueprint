#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKAGE_ROOT as root } from '../src/package-root.js';

const npmRegistry = 'https://registry.npmjs.org';

export async function assertVersionCanBePublished(
  packageName: string,
  version: string,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const registryName = packageName.startsWith('@')
    ? packageName.replace('/', '%2f')
    : encodeURIComponent(packageName);
  const registryUrl = `${npmRegistry}/${registryName}`;
  let response;

  try {
    response = await fetcher(registryUrl, {
      headers: { accept: 'application/vnd.npm.install-v1+json' },
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    throw new Error(
      `Could not query npm Registry for ${packageName}@${version}: ${error instanceof Error ? error.message : String(error)}`,
      {
        cause: error,
      },
    );
  }

  if (response.status === 404) return;
  if (!response.ok) {
    throw new Error(`npm Registry returned HTTP ${response.status} for ${packageName}.`);
  }

  const metadata = (await response.json()) as { versions?: Record<string, unknown> };
  if (Object.hasOwn(metadata.versions ?? {}, version)) {
    throw new Error(`${packageName}@${version} already exists on npm Registry.`);
  }
}

async function checkCurrentPackageVersion() {
  const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  await assertVersionCanBePublished(packageJson.name, packageJson.version);
  console.log(
    `NPM REGISTRY CHECK PASS: ${packageJson.name}@${packageJson.version} is not published.`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  checkCurrentPackageVersion().catch((error) => {
    console.error(`NPM REGISTRY CHECK FAILED: ${error.message}`);
    process.exitCode = 1;
  });
}
