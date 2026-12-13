import assert from 'node:assert/strict';
import test from 'node:test';
import { planDocumentation } from '../src/docs/plan-documentation.js';
import { callTool, TOOL_DEFINITIONS } from '../src/mcp/tools.js';

test('documentation init proposes only missing, selected files with explicit unknowns', () => {
  const plan = planDocumentation({
    action: 'init',
    topics: ['overview', 'api'],
    documents: [{ path: 'docs/product/PROJECT_OVERVIEW.md' }],
  });
  assert.deepEqual(
    plan.files.map(({ operation }) => operation),
    ['preserve', 'propose-create'],
  );
  assert.equal('proposedContent' in plan.files[0], false);
  assert.match(String(plan.files[1].proposedContent), /Status:\*\* DRAFT/);
  assert.match(String(plan.files[1].proposedContent), /Evidence and owner required/);
});

test('documentation audit reports bounded findings on supplied content', () => {
  const plan = planDocumentation({
    action: 'audit',
    documents: [{ path: 'docs/product/PRD.md', content: '# PRD\n\nTODO: add owner' }],
  });
  assert.deepEqual(
    plan.files.map(({ path }) => path),
    ['docs/product/PRD.md'],
  );
  assert.match(JSON.stringify(plan.files[0].findings), /No explicit document status/);
  assert.match(JSON.stringify(plan.files[0].findings), /unresolved placeholder/);
  assert.match(JSON.stringify(plan.files[0].findings), /Host must verify links/);
  assert.equal('proposedContent' in plan.files[0], false);
});

test('documentation planner rejects unsafe paths and update without inventory', () => {
  assert.throws(
    () => planDocumentation({ action: 'update' }),
    /requires documents or changed paths/,
  );
  assert.throws(
    () => planDocumentation({ action: 'init', documents: [{ path: '../AGENTS.md' }] }),
    /relative Markdown paths/,
  );
  assert.throws(
    () => planDocumentation({ action: 'init', topics: ['unknown' as never] }),
    /Unknown documentation topic/,
  );
});

test('documentation planner is available through MCP tool dispatch', () => {
  assert.ok(TOOL_DEFINITIONS.some(({ name }) => name === 'blueprint_plan_docs'));
  const response = callTool(
    'blueprint_plan_docs',
    { action: 'init', topics: ['overview'] },
    'portable',
  );
  assert.match(JSON.stringify(response), /docs\/product\/PROJECT_OVERVIEW\.md/);
});

test('documentation evidence map reports supplied references without claiming verification', () => {
  const plan = planDocumentation({
    action: 'init',
    topics: ['api'],
    evidence: [
      {
        documentPath: 'docs/contracts/API_CONTRACT.md',
        requirement: 'route or schema source',
        source: 'src/api/routes.ts',
      },
    ],
  });
  assert.deepEqual(plan.files[0].evidenceCoverage.missing, [
    'canonical OpenAPI or equivalent contract',
  ]);
  assert.match(plan.files[0].evidenceCoverage.note, /not been verified/);
  assert.throws(
    () =>
      planDocumentation({
        action: 'init',
        topics: ['api'],
        evidence: [
          {
            documentPath: 'docs/contracts/API_CONTRACT.md',
            requirement: 'unknown',
            source: 'src/api/routes.ts',
          },
        ],
      }),
    /must match/,
  );
});

test('documentation update maps changed source paths to relevant docs', () => {
  const plan = planDocumentation({
    action: 'update',
    changedPaths: [
      'src/api/routes.ts',
      'migrations/001-create-users.sql',
      'src/modules/users/service.ts',
    ],
  });
  assert.deepEqual(
    plan.impactedDocuments.map(({ topic }) => topic),
    ['api', 'database'],
  );
  assert.deepEqual(plan.files, []);
});

test('optional product, quality, decision, and operations templates remain drafts', () => {
  const plan = planDocumentation({ action: 'init', topics: ['prd', 'nfr', 'adr', 'runbook'] });
  assert.deepEqual(
    plan.files.map(({ path }) => path),
    [
      'docs/product/PRD.md',
      'docs/architecture/NON_FUNCTIONAL_REQUIREMENTS.md',
      'docs/adr/ADR_TEMPLATE.md',
      'docs/operations/RUNBOOK.md',
    ],
  );
  assert.ok(
    plan.files.every(({ proposedContent }) => proposedContent?.includes('**Status:** DRAFT')),
  );
});

test('planner tool provides structured content alongside readable text', () => {
  const result = callTool('blueprint_plan_docs', { action: 'init', topics: ['prd'] }, 'portable');
  const structured = result.structuredContent as { files: { path: string }[] };
  assert.equal(structured.files[0].path, 'docs/product/PRD.md');
  assert.deepEqual(JSON.parse(result.content[0].text), structured);
  const definition = TOOL_DEFINITIONS.find(({ name }) => name === 'blueprint_plan_docs');
  assert.ok(definition && 'outputSchema' in definition);
});
