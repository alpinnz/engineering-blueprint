import assert from 'node:assert/strict';
import test from 'node:test';
import { recommendWorkflow } from '../src/workflow/plan-workflow.js';

test('MCP protocol changes select backend guidance without REST or frontend guidance', () => {
  const workflow = recommendWorkflow({
    task: 'Refactor MCP tool handling while preserving JSON-RPC behavior',
    changedPaths: ['src/mcp/protocol.ts', 'src/mcp/tools.ts'],
    language: 'typescript',
  });

  assert.ok(workflow.domains.includes('backend'));
  assert.ok(!workflow.domains.includes('frontend'));
  assert.ok(workflow.skills.includes('backend-engineering'));
  assert.ok(!workflow.skills.includes('rest-api-design'));
});

test('path traversal vulnerability selects security review', () => {
  const workflow = recommendWorkflow({
    task: 'Fix a path traversal vulnerability in MCP resource URIs and add a regression test',
    changedPaths: ['src/mcp/resources.ts'],
    language: 'typescript',
  });

  assert.ok(workflow.domains.includes('security'));
  assert.ok(workflow.domains.includes('backend'));
  assert.ok(workflow.skills.includes('security-review'));
});

test('dependency injection does not trigger security guidance', () => {
  const workflow = recommendWorkflow({
    task: 'Refactor dependency injection in the MCP server',
    changedPaths: ['src/mcp/server.ts'],
  });

  assert.ok(workflow.domains.includes('backend'));
  assert.ok(!workflow.domains.includes('security'));
});

test('SQL injection triggers security guidance', () => {
  const workflow = recommendWorkflow({ task: 'Fix SQL injection in the account query' });

  assert.ok(workflow.domains.includes('security'));
});

test('GraphQL API work selects general contract guidance while REST work selects REST guidance', () => {
  const graphql = recommendWorkflow({ task: 'Implement a GraphQL endpoint for accounts' });
  const rest = recommendWorkflow({ task: 'Implement a REST endpoint for accounts' });

  assert.ok(graphql.skills.includes('api-contracts'));
  assert.ok(!graphql.skills.includes('rest-api-design'));
  assert.ok(rest.skills.includes('rest-api-design'));
});

test('implementation requests that mention a design reference stay in implement mode', () => {
  const workflow = recommendWorkflow({
    task: 'Implement a React + TypeScript screen from this design',
    framework: 'React',
    language: 'TypeScript',
    changedPaths: ['src/pages/Home.tsx'],
  });

  assert.equal(workflow.mode, 'implement');
  assert.match(workflow.selectionEvidence.mode, /task phrase: implement/);
  assert.ok(workflow.domains.includes('frontend'));
  assert.ok(workflow.domains.includes('product'));
  assert.ok(workflow.skills.includes('implementation-planning'));
  assert.ok(workflow.skills.includes('testing-strategy'));
  assert.ok(workflow.phases.some((phase) => /regression test before implementation/.test(phase)));
});

test('explicit design requests select planning mode', () => {
  const workflow = recommendWorkflow({ task: 'Design the service architecture' });

  assert.equal(workflow.mode, 'plan');
  assert.ok(workflow.agents.includes('architect'));
});

test('planning nouns in implementation requests do not override the requested work', () => {
  const workflow = recommendWorkflow({ task: 'Implement plan caching for the API' });
  const reviewFeatureWorkflow = recommendWorkflow({ task: 'Implement a code review dashboard' });

  assert.equal(workflow.mode, 'implement');
  assert.equal(reviewFeatureWorkflow.mode, 'implement');
});

test('TypeScript API and migration paths do not imply frontend work', () => {
  const workflow = recommendWorkflow({
    task: 'Perbaiki endpoint API dan migrasi database',
    changedPaths: ['src/api/users.ts', 'migrations/001.sql'],
  });

  assert.ok(workflow.domains.includes('api'));
  assert.ok(workflow.domains.includes('database'));
  assert.ok(!workflow.domains.includes('frontend'));
  assert.ok(!workflow.skills.includes('frontend-engineering'));
  assert.ok(workflow.skills.includes('testing-strategy'));
});

test('frontend JavaScript and TypeScript paths use UI-specific evidence', () => {
  const componentWorkflow = recommendWorkflow({
    task: 'Update component behavior',
    changedPaths: ['src/components/AccountMenu.ts'],
  });
  const backendWorkflow = recommendWorkflow({
    task: 'Update request validation',
    changedPaths: ['src/server/validation.ts'],
  });

  assert.ok(componentWorkflow.domains.includes('frontend'));
  assert.ok(!backendWorkflow.domains.includes('frontend'));
});

test('framework context does not force a workflow domain', () => {
  const task = 'Fix API request validation';
  const reactWorkflow = recommendWorkflow({ task, framework: 'React' });
  const customWorkflow = recommendWorkflow({ task, framework: 'Internal framework' });

  assert.deepEqual(reactWorkflow.domains, ['api']);
  assert.deepEqual(customWorkflow.domains, reactWorkflow.domains);
  assert.deepEqual(customWorkflow.agents, reactWorkflow.agents);
  assert.deepEqual(customWorkflow.skills, reactWorkflow.skills);
  assert.deepEqual(customWorkflow.rules, reactWorkflow.rules);
  assert.equal(reactWorkflow.framework, 'React');
  assert.equal(customWorkflow.framework, 'Internal framework');
});

test('generic task context stays adaptable across known and unknown frameworks', () => {
  const knownFramework = recommendWorkflow({ task: 'Fix this issue', framework: 'Next.js' });
  const customFramework = recommendWorkflow({
    task: 'Fix this issue',
    framework: 'Internal framework',
  });

  assert.deepEqual(knownFramework.domains, ['general-software-engineering']);
  assert.deepEqual(customFramework.domains, knownFramework.domains);
});

test('common debugging, migration, and optimization verbs select their workflows', () => {
  const investigation = recommendWorkflow({ task: 'Investigate deadlock' });
  const migration = recommendWorkflow({ task: 'Migrate customer schema' });
  const optimization = recommendWorkflow({ task: 'Optimize latency' });

  assert.equal(investigation.mode, 'debug');
  assert.equal(migration.mode, 'migrate');
  assert.ok(optimization.domains.includes('performance'));
});

test('migration specialists follow the affected domains', () => {
  const databaseMigration = recommendWorkflow({ task: 'Migrate customer schema' });
  const apiMigration = recommendWorkflow({ task: 'Migrate API response contract' });

  assert.ok(databaseMigration.agents.includes('database-engineer'));
  assert.ok(!databaseMigration.agents.includes('api-engineer'));
  assert.ok(!databaseMigration.skills.includes('api-compatibility'));
  assert.ok(databaseMigration.phases.some((phase) => /backups/.test(phase)));
  assert.ok(apiMigration.agents.includes('api-engineer'));
  assert.ok(!apiMigration.agents.includes('database-engineer'));
  assert.ok(apiMigration.skills.includes('api-compatibility'));
  assert.ok(!apiMigration.phases.some((phase) => /backups/.test(phase)));
});
