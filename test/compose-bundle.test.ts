import assert from 'node:assert/strict';
import test from 'node:test';
import { getArtifact, listArtifacts } from '../src/catalog/artifact-catalog.js';
import { composeBundle } from '../src/bundle/compose-bundle.js';

test('bundle paths stay unique when selections repeat', () => {
  const bundle = composeBundle({
    clients: ['codex', 'codex'],
    include: ['agents', 'skills', 'rules'],
    agents: ['reviewer', 'reviewer'],
    skills: ['code-review', 'code-review'],
    rules: ['security', 'security'],
  });

  assert.deepEqual(bundle.clients, ['codex']);
  assert.deepEqual(
    bundle.files.map(({ path }) => path),
    [
      '.codex/rules/security.md',
      '.agents/skills/code-review/SKILL.md',
      '.codex/agents/reviewer.toml',
    ],
  );
});

test('bundle selection rejects unknown catalog IDs', () => {
  assert.throws(() => composeBundle({ agents: ['missing'] }), /Unknown agent selection/);
  assert.throws(() => composeBundle({ skills: ['missing'] }), /Unknown skill selection/);
  assert.throws(() => composeBundle({ rules: ['missing'] }), /Unknown rule selection/);
});

test('instructions expose reviewable project memory across client bundles', () => {
  assert.ok(listArtifacts({ kind: 'instructions' }).some(({ id }) => id === 'project-memory'));
  const memory = getArtifact({ id: 'project-memory', kind: 'instructions' });
  assert.match(memory, /## Decisions/);
  assert.match(memory, /never reads or writes that repository/);

  for (const client of ['portable', 'codex', 'claude'] as const) {
    const bundle = composeBundle({ clients: [client], include: ['instructions'] });
    const files = new Map(bundle.files.map(({ path, content }) => [path, content]));
    assert.match(files.get('AGENTS.md') || '', /Read docs\/ENGINEERING_MEMORY\.md/);
    assert.match(files.get('docs/ENGINEERING_MEMORY.md') || '', /## Stable project context/);
  }
});
