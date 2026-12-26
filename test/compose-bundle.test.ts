import assert from 'node:assert/strict';
import test from 'node:test';
import { getArtifact, listArtifacts } from '../src/catalog/artifact-catalog.js';
import { composeBundle, summarizeBundle } from '../src/bundle/compose-bundle.js';
import { callTool } from '../src/mcp/tools.js';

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

test('Claude bundles include native rules and reference them from CLAUDE.md', () => {
  const bundle = composeBundle({
    clients: ['codex', 'claude'],
    include: ['instructions', 'rules'],
    rules: ['security'],
  });
  const files = new Map(bundle.files.map((file) => [file.path, file.content]));
  assert.equal(files.get('.claude/rules/security.md'), files.get('.codex/rules/security.md'));
  assert.match(files.get('CLAUDE.md') || '', /\.claude\/rules\//);
  assert.doesNotMatch(files.get('CLAUDE.md') || '', /\.claude\/skills\//);
  assert.doesNotMatch(files.get('CLAUDE.md') || '', /\.claude\/agents\//);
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

test('bundle manifest fingerprints each proposed file', () => {
  const bundle = composeBundle({ include: ['instructions'], clients: ['portable'] });
  assert.equal(bundle.manifest.version, 1);
  assert.deepEqual(
    bundle.manifest.files.map(({ path }) => path),
    bundle.files.map(({ path }) => path),
  );
  assert.ok(bundle.manifest.files.every(({ sha256 }) => /^[a-f0-9]{64}$/.test(sha256)));
});

test('summary bundle is smaller and selected paths can be fetched in full', () => {
  const full = composeBundle();
  const summary = summarizeBundle(full);
  assert.ok(JSON.stringify(summary).length < JSON.stringify(full).length / 2);
  assert.equal('content' in summary.files[0], false);
  const chosenPath = full.files[0].path;
  const selected = composeBundle({ paths: [chosenPath] });
  assert.deepEqual(
    selected.files.map(({ path }) => path),
    [chosenPath],
  );
  assert.equal(selected.files[0].content, full.files[0].content);
  assert.throws(() => composeBundle({ paths: ['../missing'] }), /must exist/);

  const toolResult = callTool('blueprint_compose_bundle', { detail: 'summary' }, 'portable');
  assert.equal('content' in (toolResult.structuredContent as { files: object[] }).files[0], false);
});
