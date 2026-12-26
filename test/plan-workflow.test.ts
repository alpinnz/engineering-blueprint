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
  assert.match(workflow.scopePolicy.defaultBoundary, /active repository/);
  assert.match(workflow.scopePolicy.excludedByDefault[0], /other repositories/);
  assert.match(workflow.scopePolicy.expansionGate[0], /user request/);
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

test('review and fix requests select implementation with review guidance', () => {
  const reviewThenFix = recommendWorkflow({
    task: 'Review the auth flow and fix any confirmed vulnerabilities',
  });
  const fixReviewFindings = recommendWorkflow({
    task: 'Fix the issues found in the code review of the auth API',
  });

  for (const workflow of [reviewThenFix, fixReviewFindings]) {
    assert.equal(workflow.mode, 'implement');
    assert.ok(workflow.agents.includes('reviewer'));
    assert.ok(workflow.skills.includes('code-review'));
    assert.ok(workflow.rules.includes('code-review'));
  }
});

test('review nouns do not turn review-only prompts into implementation requests', () => {
  const proposedFix = recommendWorkflow({ task: 'Review the proposed fix for the auth bypass' });
  const dashboard = recommendWorkflow({ task: 'Build a code review dashboard' });

  assert.equal(proposedFix.mode, 'review');
  assert.equal(dashboard.mode, 'implement');
  assert.ok(!dashboard.agents.includes('reviewer'));
  assert.ok(!dashboard.skills.includes('code-review'));
});

test('implementing a database migration selects migration workflow phases', () => {
  const workflow = recommendWorkflow({
    task: 'Implement the database migration for customer IDs',
    changedPaths: ['db/migrations/001.sql'],
  });
  const indonesianWorkflow = recommendWorkflow({
    task: 'Buat migrasi database untuk ID pelanggan',
  });

  assert.equal(workflow.mode, 'migrate');
  assert.ok(workflow.phases.some((phase) => /expand-migrate-contract/.test(phase)));
  assert.equal(indonesianWorkflow.mode, 'migrate');
});

test('Svelte route components do not infer API work from the routes directory', () => {
  const workflow = recommendWorkflow({
    task: 'Build a settings screen',
    framework: 'SvelteKit',
    changedPaths: ['src/routes/settings/+page.svelte'],
  });

  assert.ok(workflow.domains.includes('frontend'));
  assert.ok(!workflow.domains.includes('api'));
  assert.ok(!workflow.skills.includes('api-contracts'));
});

test('plural retry signals select reliability guidance without unrelated query domains', () => {
  const webhook = recommendWorkflow({
    task: 'Investigate repeated webhook deliveries after retries and timeouts',
  });
  const latency = recommendWorkflow({
    task: 'Investigate p95 latency regression in the report query',
  });

  assert.ok(webhook.domains.includes('reliability'));
  assert.ok(webhook.skills.includes('production-readiness'));
  assert.ok(latency.domains.includes('performance'));
  assert.ok(!latency.domains.includes('database'));
  assert.ok(!latency.domains.includes('quality'));
});

test('mobile guidance does not attach web-only frontend rules', () => {
  const workflow = recommendWorkflow({ task: 'Implement offline sync in the Flutter mobile app' });

  assert.ok(workflow.domains.includes('mobile'));
  assert.ok(workflow.skills.includes('mobile-engineering'));
  assert.ok(!workflow.rules.includes('frontend'));
});

test('planning intent outranks migration and query plan nouns', () => {
  const migrationPlan = recommendWorkflow({
    task: 'Plan a database migration to add a customer key',
  });
  const queryOptimization = recommendWorkflow({
    task: 'Optimize the SQL query plan for customer lookup',
  });

  assert.equal(migrationPlan.mode, 'plan');
  assert.ok(migrationPlan.agents.includes('architect'));
  assert.equal(queryOptimization.mode, 'implement');
  assert.ok(queryOptimization.domains.includes('performance'));
  assert.ok(queryOptimization.domains.includes('database'));
});

test('migration fixes keep migration workflow and code review guidance', () => {
  const workflow = recommendWorkflow({
    task: 'Review the schema migration and fix any unsafe constraints',
    changedPaths: ['db/migrations/003.sql'],
  });

  assert.equal(workflow.mode, 'migrate');
  assert.ok(workflow.agents.includes('database-engineer'));
  assert.ok(workflow.skills.includes('code-review'));
  assert.ok(workflow.rules.includes('code-review'));
});

test('reviewing a migration without requesting a fix stays in review mode', () => {
  const workflow = recommendWorkflow({
    task: 'Review the schema migration and recommend a fix if needed',
    changedPaths: ['db/migrations/003.sql'],
  });

  assert.equal(workflow.mode, 'review');
});

test('framework route paths distinguish Laravel web and API routes', () => {
  const webRoutes = recommendWorkflow({
    task: 'Add an account page',
    framework: 'Laravel',
    changedPaths: ['routes/web.php'],
  });
  const apiRoutes = recommendWorkflow({
    task: 'Add an account endpoint',
    framework: 'Laravel',
    changedPaths: ['routes/api.php'],
  });

  assert.ok(webRoutes.domains.includes('frontend'));
  assert.ok(!webRoutes.domains.includes('api'));
  assert.ok(apiRoutes.domains.includes('api'));
});

test('Indonesian accounting bugs and retry failures select relevant domains', () => {
  const accounting = recommendWorkflow({
    task: 'Perbaiki bug saldo awal yang salah saat tutup buku',
    changedPaths: ['src/accounting/closing.go'],
  });
  const webhook = recommendWorkflow({
    task: 'Perbaiki duplikasi webhook saat percobaan ulang',
    changedPaths: ['src/webhook/handler.go'],
  });

  assert.equal(accounting.mode, 'debug');
  assert.ok(accounting.domains.includes('backend'));
  assert.ok(webhook.domains.includes('reliability'));
});
