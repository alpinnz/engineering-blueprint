import assert from 'node:assert/strict';
import test from 'node:test';
import { getArtifact } from '../src/catalog/artifact-catalog.js';

test('an explicit artifact kind cannot return a different kind', () => {
  assert.throws(() => getArtifact({ id: 'code-review', kind: 'agent' }), /Unknown agent/);
  assert.throws(() => getArtifact({ id: 'reviewer', kind: 'skill' }), /Unknown skill/);
  assert.throws(() => getArtifact({ id: 'reviewer', kind: 'hook' }), /Unknown hook/);
  assert.match(getArtifact({ id: 'code-review', kind: 'skill' }), /name: code-review/);
});

test('custom framework guidance and skill descriptions are ready to use', () => {
  const guide = getArtifact({ id: 'custom-stack', kind: 'framework' });
  const skill = getArtifact({ id: 'repository-discovery', kind: 'skill' });

  assert.ok(!guide.includes('{{PROJECT_NAME}}'));
  assert.match(skill, /description: Discover the repository/);
  assert.ok(!skill.includes('Use when the task involves discover'));
});
