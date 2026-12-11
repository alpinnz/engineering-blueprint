import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateRelease, normalizeGitHubRepository } from '../scripts/release-helpers.mjs';
import { configure } from '../scripts/configure-repository.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const pkg = JSON.parse(read('package.json'));
const configured = configure(pkg, 'ExampleOrg/engineering-blueprint');

test('release metadata configurator computes the correct real-owner URLs without changing input', () => {
  assert.equal(
    configured.repository.url,
    'git+https://github.com/ExampleOrg/engineering-blueprint.git',
  );
  assert.equal(configured.homepage, 'https://github.com/ExampleOrg/engineering-blueprint#readme');
  assert.equal(configured.bugs.url, 'https://github.com/ExampleOrg/engineering-blueprint/issues');
  assert.equal(pkg.repository.url, 'git+https://github.com/alpinnz/engineering-blueprint.git');
  assert.throws(() => configure(pkg, 'github.com/fake/repo'), /--repo OWNER\/REPO/);
});

test('release check accepts configured stable annotated-tag metadata', () => {
  assert.deepEqual(
    validateRelease(configured, { tag: 'v4.0.0', repository: 'ExampleOrg/engineering-blueprint' }),
    [],
  );
  assert.equal(
    normalizeGitHubRepository(configured.repository.url),
    'exampleorg/engineering-blueprint',
  );
  assert.deepEqual(
    validateRelease(pkg, { tag: 'v4.0.0', repository: 'alpinnz/engineering-blueprint' }),
    [],
  );
});

test('release preflight rejects invalid tag versions, repository, publication access, and private packages', () => {
  for (const [mutate, options] of [
    [(p) => p, { tag: 'v3.1.0', repository: 'ExampleOrg/engineering-blueprint' }],
    [(p) => p, { tag: 'v4.0.0', repository: 'DifferentOrg/engineering-blueprint' }],
    [
      (p) => ({ ...p, private: true }),
      { tag: 'v4.0.0', repository: 'ExampleOrg/engineering-blueprint' },
    ],
    [
      (p) => ({
        ...p,
        publishConfig: { registry: 'https://registry.example.org/', access: 'private' },
      }),
      { tag: 'v4.0.0', repository: 'ExampleOrg/engineering-blueprint' },
    ],
    [
      (p) => ({ ...p, version: '4.0.0-rc.1' }),
      { tag: 'v4.0.0-rc.1', repository: 'ExampleOrg/engineering-blueprint' },
    ],
  ]) {
    assert.ok(validateRelease(mutate(configured), options).length > 0);
  }
});

test('npm release workflow triggers on pushed tags with mutually exclusive OIDC/token jobs', () => {
  const yml = read('.github/workflows/publish.yml');
  for (const needle of [
    'tags:',
    "- 'v*'",
    'git cat-file -t',
    'git merge-base --is-ancestor',
    'npm ci --ignore-scripts',
    'npm run prepublish:check',
    'SHA256SUMS',
    'npm pack --ignore-scripts',
    'publish-oidc:',
    'publish-token:',
    "NPM_PUBLISH_METHOD != 'oidc'",
    "NPM_PUBLISH_METHOD == 'oidc'",
    'id-token: write',
    'secrets.NPM_TOKEN',
    'NODE_AUTH_TOKEN',
    'alpinnz/engineering-blueprint',
    'actions/upload-artifact@v7',
    'actions/download-artifact@v6',
  ])
    assert.ok(yml.includes(needle), `Missing workflow element: ${needle}`);
  assert.equal((yml.match(/npm publish "\.\/\$\{packages\[0\]\}"/g) || []).length, 2);
  assert.doesNotMatch(yml, /workflow_dispatch:/);
  const bin = read('package.json');
  assert.ok(bin.includes('"version": "4.0.0"'));
  assert.ok(fs.existsSync(path.join(root, 'package-lock.json')));
});

test('docs describe repo Actions secret default, token retirement, and OIDC migration', () => {
  for (const p of [
    'docs/NPM_PUBLISHING.md',
    'docs/RELEASE_REQUIREMENTS.md',
    'docs/RELEASE_AUTOMATION.md',
    'docs/RELEASE_CHECKLIST.md',
  ])
    assert.ok(fs.existsSync(path.join(root, p)), p);
  const publishing = read('docs/NPM_PUBLISHING.md');
  for (const needle of [
    'NPM_PUBLISH_METHOD',
    'NPM_TOKEN',
    'January 2027',
    'Trusted Publisher',
    'repository-level',
    'git tag -a v4.0.0',
    'npm run release:check',
    'npx create-engineering-blueprint@latest setup',
  ])
    assert.ok(publishing.includes(needle), `Missing guide detail ${needle}`);
});

test('formatter, pre-commit, and npm pre-publish gates are configured', () => {
  assert.equal(pkg.devDependencies.prettier, '3.10.1');
  assert.match(pkg.scripts['format:check'], /prettier --check/);
  assert.match(pkg.scripts.precommit, /npm run verify/);
  assert.match(pkg.scripts['prepublish:check'], /npm run precommit/);
  assert.equal(pkg.scripts.prepublishOnly, 'npm run prepublish:check');
  assert.equal(pkg.scripts['hooks:install'], 'node scripts/install-hooks.mjs');
  assert.match(read('.githooks/pre-commit'), /npm run precommit/);
  assert.match(read('CONTRIBUTING.md'), /npm run hooks:install/);
});
