import assert from 'node:assert/strict';
import test from 'node:test';
import { planRepoBaseline } from '../src/bundle/plan-repo-baseline.js';
import { callTool } from '../src/mcp/tools.js';

test('plans independent module and spec inventories for multiple repositories', () => {
  const repositories = [
    {
      id: 'api',
      framework: 'express',
      rules: ['backend-api'],
      modules: [
        { path: 'src/billing', description: 'Billing domain.', specs: ['docs/billing/spec.md'] },
      ],
      directoryPaths: ['src/billing'],
      documentPaths: ['docs/billing/spec.md'],
      documentContents: [
        { path: 'docs/billing/spec.md', content: '# Billing\n**Status:** DRAFT\n' },
      ],
      existingFiles: [],
      inventoryComplete: true,
    },
    {
      id: 'web',
      framework: 'react',
      rules: ['frontend'],
      modules: [
        {
          path: 'src/screens',
          description: 'Application screens.',
          specs: ['docs/screens/spec.md'],
          externalSpecs: [{ repositoryId: 'api', path: 'docs/billing/spec.md' }],
        },
      ],
      documentPaths: [],
      existingFiles: [],
      inventoryComplete: true,
    },
  ];
  const result = planRepoBaseline({
    repositories,
    include: ['instructions', 'rules'],
    rules: ['security'],
  });
  assert.equal(result.repositories.length, 2);
  assert.equal(result.repositories[0].specChecks[0].status, 'present-in-inventory');
  assert.equal(result.repositories[0].specChecks[0].documentState, 'draft');
  assert.equal(result.repositories[0].moduleChecks[0].status, 'present-in-inventory');
  assert.equal(result.repositories[1].specChecks[0].status, 'missing-from-inventory');
  assert.equal(result.repositories[1].specChecks[1].status, 'present-in-inventory');
  assert.equal(result.repositories[1].specChecks[1].documentState, 'draft');
  const apiMap = result.repositories[0].files.find((file) => file.path === 'docs/REPO_BASELINE.md');
  const webMap = result.repositories[1].files.find((file) => file.path === 'docs/REPO_BASELINE.md');
  assert.match(apiMap?.proposedContent || '', /docs\/billing\/spec\.md/);
  assert.match(apiMap?.proposedContent || '', /docs\/billing\/spec\.md` \(draft\)/);
  assert.doesNotMatch(webMap?.proposedContent || '', /docs\/screens\/spec\.md/);
  assert.match(webMap?.proposedContent || '', /api:docs\/billing\/spec\.md` \(draft\)/);
  assert.ok(
    result.repositories[0].files.some((file) => file.path === '.claude/rules/backend-api.md'),
  );
  assert.ok(result.repositories[1].files.some((file) => file.path === '.claude/rules/frontend.md'));
  assert.ok(result.repositories.every((repo) => repo.manifest.files.length === repo.files.length));

  const incomplete = planRepoBaseline({
    repositories: [{ ...repositories[1], inventoryComplete: false }],
    include: ['instructions'],
  });
  assert.equal(incomplete.repositories[0].specChecks[0].status, 'not-inspected');

  const toolResult = callTool(
    'blueprint_plan_repo_baseline',
    { repositories, include: ['instructions'], detail: 'summary' },
    'codex',
  );
  assert.equal(
    (toolResult.structuredContent as { repositories: unknown[] }).repositories.length,
    2,
  );
});

test('rejects duplicate and unsafe repository module paths', () => {
  const repo = {
    id: 'api',
    modules: [{ path: '../escape', description: 'Invalid.', specs: [] }],
    documentPaths: [],
    existingFiles: [],
  };
  assert.throws(() => planRepoBaseline({ repositories: [repo] }), /Module paths/);
  assert.throws(
    () =>
      planRepoBaseline({
        repositories: [
          { ...repo, modules: [] },
          { ...repo, modules: [] },
        ],
      }),
    /ids must be unique/,
  );
});

test('preserves project-authored AGENTS.md and checks its module map link', () => {
  const repo = {
    id: 'api',
    modules: [],
    documentPaths: [],
    existingFiles: [{ path: 'AGENTS.md', content: '# Project instructions\n' }],
    inventoryComplete: true,
  };
  const planned = planRepoBaseline({ repositories: [repo], include: ['instructions'] })
    .repositories[0];
  assert.equal(planned.instructionCheck, 'link-project-instructions');
  assert.ok(planned.preservedPaths.includes('AGENTS.md'));
  assert.ok(!planned.files.some((file) => file.path === 'AGENTS.md'));
});

test('plans workspace and scoped module instructions without replacing project-authored module guidance', () => {
  const result = planRepoBaseline({
    workspace: { id: 'example-workspace', existingFiles: [], inventoryComplete: true },
    repositories: [
      {
        id: 'api',
        description: 'API service.',
        modules: [
          { path: 'src/billing', description: 'Billing domain.', specs: ['docs/billing/spec.md'] },
          { path: 'src/auth', description: 'Authentication.', specs: [] },
        ],
        directoryPaths: ['src/billing', 'src/auth'],
        documentPaths: ['docs/billing/spec.md'],
        existingFiles: [{ path: 'src/auth/AGENTS.md', content: '# Custom auth rules\n' }],
        inventoryComplete: true,
      },
    ],
    include: ['instructions'],
  });
  assert.ok(
    result.workspace?.files.some(
      (file) => file.path === 'AGENTS.md' && file.operation === 'propose-create',
    ),
  );
  assert.ok(result.workspace?.files.some((file) => file.path === 'docs/REPO_BASELINE.md'));
  assert.ok(result.workspace?.files.some((file) => file.path === '.codex/rules/workspace.md'));
  assert.ok(result.workspace?.files.some((file) => file.path === '.claude/rules/workspace.md'));
  assert.match(
    result.workspace?.files.find((file) => file.path === '.codex/rules/workspace.md')
      ?.proposedContent || '',
    /one owning repository by default/,
  );
  assert.match(
    result.workspace?.files.find((file) => file.path === 'AGENTS.md')?.proposedContent || '',
    /\.codex\/rules\/workspace\.md/,
  );
  const repo = result.repositories[0];
  assert.ok(repo.files.some((file) => file.path === 'src/billing/AGENTS.md'));
  assert.ok(repo.files.some((file) => file.path === 'src/billing/CLAUDE.md'));
  assert.ok(repo.preservedPaths.includes('src/auth/AGENTS.md'));
  assert.ok(!repo.files.some((file) => file.path === 'src/auth/AGENTS.md'));
});
