/** Release hardening contracts for alpinnz/engineering-blueprint. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const workflow = read('.github/workflows/publish.yml');
const pkg = JSON.parse(read('package.json'));

test('production package name and owner GitHub metadata are correctly configured', () => {
  assert.equal(pkg.name, 'create-engineering-blueprint');
  assert.equal(pkg.version, '3.4.0');
  assert.equal(pkg.repository.url, 'git+https://github.com/alpinnz/engineering-blueprint.git');
  assert.equal(pkg.homepage, 'https://github.com/alpinnz/engineering-blueprint#readme');
  assert.equal(pkg.publishConfig.registry, 'https://registry.npmjs.org/');
  assert.equal(pkg.publishConfig.access, 'public');
  assert.ok(pkg.files.includes('SECURITY.md'));
});

test('default release reads repository secret only in publish-token step', () => {
  const verify = workflow.slice(
    workflow.indexOf('  verify:'),
    workflow.indexOf('  publish-token:'),
  );
  const publishToken = workflow.slice(
    workflow.indexOf('  publish-token:'),
    workflow.indexOf('  publish-oidc:'),
  );
  const publishOidc = workflow.slice(workflow.indexOf('  publish-oidc:'));
  assert.match(workflow, /on:\s*\n\s*push:\s*\n\s*tags:/);
  assert.match(workflow, /GITHUB_REPOSITORY.*alpinnz\/engineering-blueprint/);
  assert.match(publishToken, /if:.*NPM_PUBLISH_METHOD != 'oidc'/);
  assert.match(publishToken, /NODE_AUTH_TOKEN:.*secrets\.NPM_TOKEN/);
  assert.match(publishToken, /npm publish.*--ignore-scripts/);
  assert.doesNotMatch(publishToken, /\benvironment:\s*npm-release\b/);
  assert.doesNotMatch(verify, /secrets\.NPM_TOKEN|NODE_AUTH_TOKEN|id-token: write/);
  assert.doesNotMatch(publishOidc, /secrets\.NPM_TOKEN|NODE_AUTH_TOKEN/);
  assert.match(publishOidc, /if:.*NPM_PUBLISH_METHOD == 'oidc'/);
  assert.match(publishOidc, /id-token: write/);
  assert.equal((workflow.match(/secrets\.NPM_TOKEN/g) || []).length, 1);
});

test('documentation names repository Actions Secrets and does not require an Environment Secret', () => {
  const docs = [
    'README.md',
    'QUICKSTART.md',
    'docs/GITHUB_ACTIONS_SETUP.md',
    'docs/NPM_PUBLISHING.md',
    'docs/RELEASE_AUTOMATION.md',
    'docs/RELEASE_CHECKLIST.md',
  ];
  for (const p of docs) {
    const body = read(p);
    assert.match(body, /NPM_TOKEN/);
    assert.match(body, /alpinnz\/engineering-blueprint/);
    assert.match(body, /OIDC|Trusted Publishing/);
  }
  assert.ok(
    read('docs/GITHUB_ACTIONS_SETUP.md').includes(
      'https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions/new',
    ),
  );
  assert.match(read('.github/CODEOWNERS'), /@alpinnz/);
  assert.match(read('SECURITY.md'), /Revoke|revoke/);
});
