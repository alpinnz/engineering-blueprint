/**
 * Pure release-validation functions. No credentials or network access.
 * A release must be tied to a verified upstream GitHub repository and one
 * immutable, stable package.json version that matches the pushed tag.
 */
export const STABLE_VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
export const GITHUB_REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export function normalizeGitHubRepository(url) {
  if (typeof url !== 'string') return null;
  const trimmed = url
    .replace(/^git\+/, '')
    .replace(/\.git$/, '')
    .replace(/\/$/, '');
  const match = trimmed.match(/^https:\/\/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)$/i);
  return match ? match[1].toLowerCase() : null;
}

export function validateRelease(packageJson, { tag, repository } = {}) {
  const errors = [];
  if (!packageJson || typeof packageJson !== 'object' || Array.isArray(packageJson))
    return ['package.json is invalid.'];
  const version = packageJson.version;
  if (typeof version !== 'string' || !STABLE_VERSION.test(version)) {
    errors.push('package.json version must be a stable SemVer version (MAJOR.MINOR.PATCH).');
  }
  if (typeof tag !== 'string' || tag !== `v${version}` || !STABLE_VERSION.test(tag.slice(1))) {
    errors.push(`Release tag must equal v${version} and use stable SemVer.`);
  }
  if (packageJson.private === true) errors.push('package.json must not set private=true.');
  if (!/^(?:@[a-z0-9_.-]+\/)?[a-z0-9_.-]+$/.test(packageJson.name || '')) {
    errors.push('package.json name must be a valid npm package name.');
  }
  if (
    packageJson.publishConfig?.registry !== 'https://registry.npmjs.org/' ||
    packageJson.publishConfig?.access !== 'public'
  ) {
    errors.push('publishConfig must set the public npmjs registry and public access.');
  }
  if (packageJson.license !== 'MIT')
    errors.push('Expected MIT license metadata and a corresponding LICENSE file.');
  if (!packageJson.bin?.['create-engineering-blueprint'])
    errors.push('Missing create-engineering-blueprint executable in bin.');
  if (
    !Array.isArray(packageJson.files) ||
    !packageJson.files.includes('templates/') ||
    !packageJson.files.includes('profiles/') ||
    !packageJson.files.includes('adapters/')
  ) {
    errors.push(
      'npm package files allowlist must include the core template/profile/adapter assets.',
    );
  }
  if (typeof repository !== 'string' || !GITHUB_REPO.test(repository)) {
    errors.push('Expected GitHub owner/repository via --repo (or GITHUB_REPOSITORY).');
  } else {
    const actual = normalizeGitHubRepository(
      typeof packageJson.repository === 'string'
        ? packageJson.repository
        : packageJson.repository?.url,
    );
    if (!actual || actual !== repository.toLowerCase())
      errors.push(
        `package.json repository.url must match https://github.com/${repository}.git (configure with npm run release:configure).`,
      );
    const homepage = `https://github.com/${repository}#readme`.toLowerCase();
    const bugs = `https://github.com/${repository}/issues`.toLowerCase();
    if (packageJson.homepage?.toLowerCase() !== homepage)
      errors.push(`package.json homepage must match ${homepage}.`);
    if (packageJson.bugs?.url?.toLowerCase() !== bugs)
      errors.push(`package.json bugs.url must match ${bugs}.`);
  }
  return errors;
}
