import assert from 'node:assert/strict';
import test from 'node:test';
import { planProjectArchitecture } from '../src/architecture/plan-project-architecture.js';
import type {
  ArchitectureDecisionInput,
  ArchitectureRepository,
} from '../src/architecture/plan-project-architecture.js';
import { callTool } from '../src/mcp/tools.js';

const fmsBackend: ArchitectureRepository = {
  id: 'fms-backend',
  kind: 'service' as const,
  stack: ['Express', 'Node.js', 'TypeScript'],
  capabilities: ['api', 'persistent-data', 'deployable-service', 'authentication'],
  evidence: [
    {
      aspect: 'runtime',
      path: 'package.json',
      status: 'confirmed',
      summary: 'Express service with a declared Node.js runtime.',
    },
    {
      aspect: 'architecture',
      path: 'docs/architecture/ARCHITECTURE.md',
      status: 'draft',
      summary: 'Architecture document contains unresolved owner-input sections.',
    },
  ],
  adrPaths: ['docs/adr/0025-idempotent-database-seeders.md'],
  adrInventoryComplete: true,
  decisionDirectories: ['docs/adr', 'docs/architecture/decisions'],
};

test('plans lifecycle aspects and stack questions from supplied evidence', () => {
  const plan = planProjectArchitecture({ projectName: 'Aqilova FMS', repositories: [fmsBackend] });
  const repository = plan.repositories[0];

  assert.ok(repository.applicableAspects.includes('api'));
  assert.ok(repository.applicableAspects.includes('data'));
  assert.ok(repository.applicableAspects.includes('deployment'));
  assert.ok(!repository.applicableAspects.includes('interface'));
  assert.ok(!repository.applicableAspects.includes('publishing'));
  assert.equal(repository.checks.find((check) => check.aspect === 'runtime')?.status, 'confirmed');
  assert.equal(
    repository.questions.find((question) => question.aspect === 'architecture')?.question,
    'How do routes/controllers, domain services, repositories, and shared modules depend on each other, and which import rules are enforced?',
  );
  assert.match(repository.questions.at(-1)?.reason || '', /duplicating existing records/);
  assert.ok(repository.lifecycle.some((stage) => stage.stage === 'deliver'));
  assert.ok(
    repository.recommendations.some((recommendation) => recommendation.aspect === 'security'),
  );
});

test('records every supplied decision as a complete numbered ADR under docs/adr', () => {
  const plan = planProjectArchitecture({
    projectName: 'Aqilova FMS',
    repositories: [fmsBackend],
    decisions: [
      {
        repositoryId: 'fms-backend',
        aspect: 'runtime',
        slug: 'node-version-policy',
        title: 'Align Node.js versions across local and CI environments',
        status: 'accepted',
        date: '2026-12-27',
        owner: 'Platform owner',
        approvalEvidence: 'Approved in architecture review.',
        context: 'Local, CI, and deployment runtime declarations can drift.',
        drivers: ['Reproducible builds', 'Supported security updates'],
        options: [
          { name: 'Pin one major version', tradeoffs: 'Simple policy with scheduled upgrades.' },
          {
            name: 'Allow a version range',
            tradeoffs: 'More flexibility with wider verification needs.',
          },
        ],
        decision: 'Pin the approved Node.js major in repository and CI configuration.',
        consequences: ['CI and deployment must use the same major version.'],
        verification: 'Check the declared runtime in CI and the production image.',
        revisitWhen: 'Review when the current Node.js major approaches end of support.',
        evidencePaths: ['package.json', '.github/workflows/ci.yml'],
      },
    ],
  });

  assert.equal(plan.adrFiles.length, 1);
  assert.equal(plan.adrFiles[0].path, 'docs/adr/0026-runtime-node-version-policy.md');
  assert.equal(plan.adrFiles[0].status, 'accepted');
  assert.match(plan.adrFiles[0].content, /## Context[\s\S]*## Decision drivers/);
  assert.match(plan.adrFiles[0].content, /## Options considered[\s\S]*## Decision/);
  assert.match(plan.adrFiles[0].content, /## Consequences[\s\S]*## Verification/);
  assert.match(plan.adrFiles[0].content, /## Review trigger[\s\S]*## Evidence/);
  assert.equal(plan.blockedDecisions.length, 0);
});

test('does not number ADRs from incomplete inventory and requires approval evidence for Accepted status', () => {
  const decision: ArchitectureDecisionInput = {
    repositoryId: 'fms-backend',
    aspect: 'architecture',
    slug: 'module-boundaries',
    title: 'Keep domain module ownership explicit',
    status: 'accepted',
    context: 'Current module boundaries need an owner decision.',
    drivers: ['Avoid hidden cross-module coupling'],
    options: [
      { name: 'Domain modules', tradeoffs: 'Keeps feature ownership visible.' },
      { name: 'Technical layers', tradeoffs: 'Centralizes code types.' },
    ],
    decision: 'Use the current domain module boundary.',
    consequences: ['Cross-domain calls require an explicit contract.'],
    verification: 'Inspect imports and module tests.',
    revisitWhen: 'Revisit if deployment or team ownership changes.',
    evidencePaths: ['src/modules'],
  };
  const blocked = planProjectArchitecture({
    projectName: 'Aqilova FMS',
    repositories: [{ ...fmsBackend, adrInventoryComplete: false }],
    decisions: [{ ...decision, status: 'proposed', approvalEvidence: undefined }],
  });
  assert.equal(blocked.adrFiles.length, 0);
  assert.equal(blocked.blockedDecisions.length, 1);
  assert.ok(
    blocked.repositories[0].questions.some((question) =>
      /Inventory the full docs\/adr/.test(question.question),
    ),
  );
  assert.throws(
    () =>
      planProjectArchitecture({
        projectName: 'Aqilova FMS',
        repositories: [fmsBackend],
        decisions: [decision],
      }),
    /approval evidence/,
  );
});

test('exposes the architecture planner through the MCP tool', () => {
  const result = callTool(
    'blueprint_plan_project_architecture',
    { architecture: { projectName: 'Example', repositories: [fmsBackend] } },
    'codex',
  );
  const plan = result.structuredContent as { repositories: { id: string }[] };
  assert.equal(plan.repositories[0].id, 'fms-backend');
});
