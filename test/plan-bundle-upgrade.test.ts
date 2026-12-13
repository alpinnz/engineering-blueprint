import assert from 'node:assert/strict';
import test from 'node:test';
import { composeBundle, contentHash } from '../src/bundle/compose-bundle.js';
import { planBundleUpgrade } from '../src/bundle/plan-bundle-upgrade.js';

test('bundle upgrade preserves existing files and distinguishes changes from safe creates', () => {
  const bundle = composeBundle({ include: ['instructions'], clients: ['portable'] });
  const plan = planBundleUpgrade({
    include: ['instructions'],
    clients: ['portable'],
    inventoryComplete: true,
    existingFiles: [
      {
        path: 'AGENTS.md',
        content: bundle.files.find((file) => file.path === 'AGENTS.md')?.content,
      },
      { path: 'docs/ENGINEERING_MEMORY.md', content: '# Human project memory\n' },
      { path: 'docs/OWNED.md', content: '# Keep this\n' },
    ],
  });
  assert.deepEqual(
    plan.files.map((file) => file.operation),
    ['unchanged', 'review-change'],
  );
  assert.equal(plan.files[1].currentHash?.length, 64);
  assert.ok(plan.files[1].proposedContent);
  assert.deepEqual(plan.preservedPaths, ['docs/OWNED.md']);

  const create = planBundleUpgrade({
    include: ['instructions'],
    existingFiles: [],
    inventoryComplete: true,
  });
  assert.ok(create.files.every((file) => file.operation === 'propose-create'));
  const unknown = planBundleUpgrade({ include: ['instructions'], existingFiles: [] });
  assert.ok(unknown.files.every((file) => file.operation === 'inspect-absence'));
});

test('bundle upgrade rejects ambiguous inventory and traversal paths', () => {
  assert.throws(
    () => planBundleUpgrade({ existingFiles: [{ path: '../AGENTS.md' }] }),
    /safe relative paths/,
  );
  assert.throws(
    () => planBundleUpgrade({ existingFiles: [{ path: 'docs/..' }] }),
    /safe relative paths/,
  );
  assert.throws(
    () => planBundleUpgrade({ existingFiles: [{ path: 'AGENTS.md' }, { path: 'AGENTS.md' }] }),
    /must be unique/,
  );
});

test('bundle baseline distinguishes toolkit changes, user changes, and conflicts', () => {
  const bundle = composeBundle({ include: ['instructions'], clients: ['portable'] });
  const file = bundle.files[0];
  const baseline = bundle.manifest;
  const userChange = planBundleUpgrade({
    include: ['instructions'],
    clients: ['portable'],
    existingFiles: [{ path: file.path, content: 'human edit' }],
    baseline,
  });
  assert.equal(userChange.files[0].operation, 'preserve-user-change');

  const previousBundle = {
    version: 1 as const,
    files: [{ path: file.path, sha256: contentHash('old generated content') }],
  };
  const toolkitChange = planBundleUpgrade({
    include: ['instructions'],
    clients: ['portable'],
    existingFiles: [{ path: file.path, content: 'old generated content' }],
    baseline: previousBundle,
  });
  assert.equal(toolkitChange.files[0].operation, 'review-toolkit-change');

  const conflict = planBundleUpgrade({
    include: ['instructions'],
    clients: ['portable'],
    existingFiles: [{ path: file.path, content: 'human edit' }],
    baseline: previousBundle,
  });
  assert.equal(conflict.files[0].operation, 'review-conflict');
  assert.throws(
    () =>
      planBundleUpgrade({
        existingFiles: [],
        baseline: { version: 1, files: [{ path: 'AGENTS.md', sha256: 'bad' }] },
      }),
    /Baseline must/,
  );
  assert.throws(
    () => planBundleUpgrade({ existingFiles: [], baseline: null as never }),
    /Baseline must/,
  );
});

test('summary upgrade preserves classifications without returning file contents', () => {
  const plan = planBundleUpgrade({ existingFiles: [], inventoryComplete: true, detail: 'summary' });
  assert.ok(plan.files.every((file) => file.operation === 'propose-create'));
  assert.ok(plan.files.every((file) => !('proposedContent' in file) && file.bytes > 0));
});
