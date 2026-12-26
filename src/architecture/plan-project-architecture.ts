export const ARCHITECTURE_ASPECTS = [
  'scope',
  'runtime',
  'architecture',
  'api',
  'data',
  'interface',
  'security',
  'configuration',
  'testing',
  'performance',
  'deployment',
  'observability',
  'release',
  'publishing',
] as const;

export type ArchitectureAspect = (typeof ARCHITECTURE_ASPECTS)[number];

const CAPABILITIES = [
  'api',
  'browser-ui',
  'mobile-ui',
  'persistent-data',
  'background-jobs',
  'deployable-service',
  'publishable-package',
  'external-integration',
  'authentication',
  'realtime',
] as const;

const REPOSITORY_KINDS = [
  'service',
  'web-app',
  'mobile-app',
  'library',
  'tool',
  'monorepo',
  'unknown',
] as const;

type RepositoryKind = (typeof REPOSITORY_KINDS)[number];
type EvidenceStatus = 'confirmed' | 'draft' | 'unknown';

export interface ArchitectureEvidence {
  aspect: ArchitectureAspect;
  path: string;
  status: EvidenceStatus;
  summary: string;
}

export interface ArchitectureRepository {
  id: string;
  kind: RepositoryKind;
  stack: string[];
  capabilities: (typeof CAPABILITIES)[number][];
  evidence: ArchitectureEvidence[];
  adrPaths: string[];
  adrInventoryComplete: boolean;
  decisionDirectories?: string[];
}

export interface ArchitectureDecisionInput {
  repositoryId: string;
  aspect: ArchitectureAspect;
  slug: string;
  title: string;
  status: 'proposed' | 'accepted';
  date?: string;
  owner?: string;
  approvalEvidence?: string;
  context: string;
  drivers: string[];
  options: { name: string; tradeoffs: string }[];
  decision: string;
  consequences: string[];
  verification: string;
  revisitWhen: string;
  evidencePaths: string[];
}

export interface ProjectArchitectureOptions {
  projectName: string;
  repositories: ArchitectureRepository[];
  decisions?: ArchitectureDecisionInput[];
}

const ASPECT_QUESTIONS: Record<ArchitectureAspect, string> = {
  scope:
    'Which repositories and modules are in this architecture scope, and what work must remain outside it?',
  runtime:
    'Which runtime, language, and package-manager versions are authoritative, and where are they enforced in CI and deployment?',
  architecture:
    'What are the module ownership boundaries and allowed dependency directions? Which current source or import paths demonstrate them?',
  api: 'What is the API contract source of truth, which artifacts are generated, and how are compatibility changes verified?',
  data: 'Which component owns persistent data, transactions, migrations, backup, and recovery?',
  interface:
    'Where do routing, state, data fetching, design-system usage, and accessibility responsibilities live?',
  security:
    'Where are authentication, authorization, tenant or resource ownership, secret handling, and input validation enforced?',
  configuration:
    'How are environment-specific settings validated and supplied without placing secrets in source or build artifacts?',
  testing:
    'Which unit, integration, contract, and end-to-end checks protect the important boundaries, and which commands run in CI?',
  performance:
    'Which measured workload or service objective sets the performance target, and what evidence is available?',
  deployment:
    'What deployable units, environments, health checks, rollout order, and rollback path are supported by the current pipeline?',
  observability:
    'Which logs, metrics, traces, and alerts show system health while avoiding sensitive data?',
  release:
    'What are the release owner, versioning rule, approval gate, and rollback or recovery process?',
  publishing:
    'Which registry or distribution channel is authoritative, how is package compatibility versioned, and how are release artifacts verified?',
};

const ASPECT_RECOMMENDATIONS: Record<ArchitectureAspect, string> = {
  scope:
    'Trace every planned change to an explicit outcome and keep one owning repository in scope by default.',
  runtime:
    'Use manifests and CI as version sources of truth; keep local, build, and deployment runtimes aligned.',
  architecture:
    'Document module ownership and dependency direction, then verify those boundaries against imports and composition code.',
  api: 'Maintain one authoritative API contract and verify generated artifacts and consumer compatibility.',
  data: 'Make data ownership, transaction boundaries, migration ordering, backup, and recovery explicit.',
  interface:
    'Keep routing, feature state, remote data, design-system usage, and accessibility responsibilities explicit.',
  security:
    'Enforce authorization and input invariants at authoritative boundaries; keep secrets and sensitive data out of logs.',
  configuration:
    'Validate configuration at startup and keep environment-specific secrets outside source and build output.',
  testing:
    'Choose focused behavior tests at unit, integration, contract, and end-to-end boundaries that carry real risk.',
  performance:
    'Set performance targets from measured workloads and profiles; avoid speculative optimization.',
  deployment:
    'Describe deployable units, health checks, environment ownership, rollout order, and recovery.',
  observability:
    'Define structured operational signals for important flows and failures without exposing sensitive values.',
  release:
    'Make release ownership, gates, artifact identity, versioning, and rollback or recovery repeatable.',
  publishing:
    'Pin package identity, use compatibility-aware versions, and verify the exact published artifact and registry state.',
};

function isOneLine(value: unknown, maxLength: number): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= maxLength &&
    !/[\r\n\0]/.test(value)
  );
}

function isSafePath(value: string): boolean {
  return (
    value.length <= 240 &&
    /^[A-Za-z0-9._/-]+$/.test(value) &&
    value.split('/').every((part) => part !== '' && part !== '.' && part !== '..')
  );
}

function has<T extends readonly string[]>(values: T, value: string): value is T[number] {
  return values.includes(value);
}

function validateRepository(repository: ArchitectureRepository): void {
  if (!repository || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(repository.id))
    throw new Error('Each architecture repository needs a safe unique id.');
  if (!has(REPOSITORY_KINDS, repository.kind)) throw new Error('Repository kind is not supported.');
  if (
    !Array.isArray(repository.stack) ||
    repository.stack.length > 20 ||
    repository.stack.some((stack) => !isOneLine(stack, 120))
  )
    throw new Error('Repository stack must contain at most 20 single-line values.');
  if (
    !Array.isArray(repository.capabilities) ||
    repository.capabilities.some((capability) => !has(CAPABILITIES, capability))
  )
    throw new Error('Repository capabilities contain an unsupported value.');
  if (!Array.isArray(repository.evidence) || repository.evidence.length > 200)
    throw new Error('Repository evidence must contain at most 200 entries.');
  for (const evidence of repository.evidence)
    if (
      !evidence ||
      !has(ARCHITECTURE_ASPECTS, evidence.aspect) ||
      !isSafePath(evidence.path) ||
      !has(['confirmed', 'draft', 'unknown'] as const, evidence.status) ||
      !isOneLine(evidence.summary, 1200)
    )
      throw new Error(
        'Each evidence entry needs a supported aspect, safe path, status, and summary.',
      );
  if (!Array.isArray(repository.adrPaths) || repository.adrPaths.length > 500)
    throw new Error('ADR paths must be an array of at most 500 paths.');
  if (repository.adrPaths.some((path) => !isSafePath(path) || !path.startsWith('docs/adr/')))
    throw new Error('ADR inventory paths must be safe paths under docs/adr/.');
  if (typeof repository.adrInventoryComplete !== 'boolean')
    throw new Error('adrInventoryComplete must indicate whether docs/adr/ was fully inventoried.');
  if (repository.decisionDirectories !== undefined) {
    if (
      !Array.isArray(repository.decisionDirectories) ||
      repository.decisionDirectories.length > 20
    )
      throw new Error('Decision directories must contain at most 20 paths.');
    if (repository.decisionDirectories.some((path) => !isSafePath(path)))
      throw new Error('Decision directories must be safe relative paths.');
  }
}

function applicableAspects(repository: ArchitectureRepository): ArchitectureAspect[] {
  const aspects: ArchitectureAspect[] = [
    'scope',
    'runtime',
    'architecture',
    'security',
    'configuration',
    'testing',
    'release',
  ];
  const capabilities = new Set(repository.capabilities);
  if (capabilities.has('api')) aspects.push('api');
  if (capabilities.has('persistent-data')) aspects.push('data');
  if (capabilities.has('browser-ui') || capabilities.has('mobile-ui')) aspects.push('interface');
  if (capabilities.has('deployable-service') || capabilities.has('background-jobs')) {
    aspects.push('deployment', 'observability');
  }
  if (capabilities.has('publishable-package')) aspects.push('publishing');
  if (capabilities.has('deployable-service') || capabilities.has('background-jobs'))
    aspects.push('performance');
  if (capabilities.has('external-integration') || capabilities.has('realtime'))
    aspects.push('observability');
  return [...new Set(aspects)];
}

function lifecycleStages(aspects: ArchitectureAspect[]) {
  const available = new Set(aspects);
  const stages = [
    { stage: 'discover', aspects: ['scope', 'runtime', 'architecture'] },
    {
      stage: 'design',
      aspects: ['architecture', 'api', 'data', 'interface', 'security', 'configuration'],
    },
    { stage: 'implement', aspects: ['architecture', 'api', 'data', 'interface', 'configuration'] },
    { stage: 'verify', aspects: ['testing', 'security', 'performance'] },
    { stage: 'deliver', aspects: ['deployment', 'release', 'publishing'] },
    { stage: 'operate', aspects: ['observability', 'performance'] },
  ];
  return stages
    .map(({ stage, aspects: stageAspects }) => ({
      stage,
      aspects: stageAspects.filter((aspect) => available.has(aspect as ArchitectureAspect)),
    }))
    .filter(({ aspects: stageAspects }) => stageAspects.length > 0);
}

function stackQuestion(repository: ArchitectureRepository, aspect: ArchitectureAspect): string {
  const stack = repository.stack.join(' ').toLowerCase();
  if (aspect === 'runtime' && /node|typescript|javascript|express|nest/.test(stack))
    return 'Which Node.js and package-manager versions are authoritative, and do lockfile, CI, and container use the same versions?';
  if (aspect === 'runtime' && /\bgo\b|golang/.test(stack))
    return 'Which Go version is authoritative across go.mod, CI, and deployment, and how are toolchain upgrades reviewed?';
  if (aspect === 'runtime' && /flutter|dart/.test(stack))
    return 'Which Flutter and Dart SDK versions are pinned, and do CI and local setup use the same channel and constraints?';
  if (aspect === 'architecture' && /express|nestjs|node/.test(stack))
    return 'How do routes/controllers, domain services, repositories, and shared modules depend on each other, and which import rules are enforced?';
  if (aspect === 'architecture' && /\bgo\b|golang/.test(stack))
    return 'What package dependency direction is intended between handlers, use cases, repositories, and entities, and how is it kept acyclic?';
  if (aspect === 'interface' && /next(?:\.js)?/.test(stack))
    return 'Which routes render on the server or statically, where are client-component boundaries, and which layer owns data access?';
  if (aspect === 'interface' && /react|vue|angular|svelte/.test(stack))
    return 'How are feature modules, shared UI, routing, remote data, and local state separated, and which existing design-system components are required?';
  if (aspect === 'interface' && /flutter|dart/.test(stack))
    return 'How are navigation, feature state, platform adapters, and shared design tokens separated in the current Flutter app?';
  return ASPECT_QUESTIONS[aspect];
}

function buildQuestions(repository: ArchitectureRepository, aspects: ArchitectureAspect[]) {
  const evidenceByAspect = new Map<ArchitectureAspect, ArchitectureEvidence[]>();
  for (const evidence of repository.evidence)
    evidenceByAspect.set(evidence.aspect, [
      ...(evidenceByAspect.get(evidence.aspect) || []),
      evidence,
    ]);
  const questions = aspects.flatMap((aspect) => {
    const evidence = evidenceByAspect.get(aspect) || [];
    if (evidence.some((entry) => entry.status === 'confirmed')) return [];
    const reason = evidence.length
      ? 'Supplied evidence is draft or unknown and does not establish this decision.'
      : 'No source evidence for this applicable aspect was supplied.';
    return [{ aspect, question: stackQuestion(repository, aspect), reason }];
  });
  if (!repository.adrInventoryComplete)
    questions.push({
      aspect: 'architecture',
      question: 'Inventory the full docs/adr/ directory before assigning ADR numbers.',
      reason:
        'The planner cannot safely avoid numbering collisions with an incomplete ADR inventory.',
    });
  const extraDecisionDirectories = (repository.decisionDirectories || []).filter(
    (directory) => directory !== 'docs/adr',
  );
  if (extraDecisionDirectories.length)
    questions.push({
      aspect: 'architecture',
      question: `Confirm whether ${extraDecisionDirectories.join(', ')} contains historical ADRs or should be linked to docs/adr/.`,
      reason:
        'Keep one discoverable decision history and avoid silently moving or duplicating existing records.',
    });
  return questions;
}

function validateDecision(decision: ArchitectureDecisionInput, repositoryIds: Set<string>): void {
  if (!decision || !repositoryIds.has(decision.repositoryId))
    throw new Error('Each decision must target a repository included in this plan.');
  if (!has(ARCHITECTURE_ASPECTS, decision.aspect))
    throw new Error('Decision aspect is not supported.');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+){0,7}$/.test(decision.slug))
    throw new Error('Decision slug must use lowercase kebab-case.');
  if (!isOneLine(decision.title, 160))
    throw new Error('Decision title must be one line of at most 160 characters.');
  if (!has(['proposed', 'accepted'] as const, decision.status))
    throw new Error('Decision status must be proposed or accepted.');
  if (decision.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(decision.date))
    throw new Error('Decision date must use YYYY-MM-DD.');
  if (decision.owner !== undefined && !isOneLine(decision.owner, 120))
    throw new Error('Decision owner must be one line of at most 120 characters.');
  if (decision.status === 'accepted' && !isOneLine(decision.approvalEvidence, 500))
    throw new Error('Accepted decisions need explicit owner approval evidence.');
  if (!isOneLine(decision.context, 4000) || !isOneLine(decision.decision, 3000))
    throw new Error('Decision context and decision text must be supplied and bounded.');
  if (
    !Array.isArray(decision.drivers) ||
    decision.drivers.length < 1 ||
    decision.drivers.length > 12 ||
    decision.drivers.some((driver) => !isOneLine(driver, 500))
  )
    throw new Error('A decision needs 1 to 12 single-line drivers.');
  if (
    !Array.isArray(decision.options) ||
    decision.options.length < 2 ||
    decision.options.length > 8 ||
    decision.options.some(
      (option) => !option || !isOneLine(option.name, 160) || !isOneLine(option.tradeoffs, 1000),
    )
  )
    throw new Error('A decision needs 2 to 8 options with trade-offs.');
  if (
    !Array.isArray(decision.consequences) ||
    decision.consequences.length < 1 ||
    decision.consequences.length > 16 ||
    decision.consequences.some((consequence) => !isOneLine(consequence, 1000))
  )
    throw new Error('A decision needs 1 to 16 single-line consequences.');
  if (!isOneLine(decision.verification, 1000) || !isOneLine(decision.revisitWhen, 1000))
    throw new Error('Decision verification and review trigger must be defined.');
  if (
    !Array.isArray(decision.evidencePaths) ||
    decision.evidencePaths.length > 20 ||
    decision.evidencePaths.some((path) => !isSafePath(path))
  )
    throw new Error('Decision evidence paths must be safe relative paths.');
}

function renderAdr(
  decision: ArchitectureDecisionInput,
  number: number,
): { path: string; content: string } {
  const paddedNumber = String(number).padStart(4, '0');
  const path = `docs/adr/${paddedNumber}-${decision.aspect}-${decision.slug}.md`;
  const content = [
    `# ADR ${paddedNumber}: ${decision.title}`,
    '',
    `- **Status:** ${decision.status === 'accepted' ? 'Accepted' : 'Proposed'}`,
    `- **Date:** ${decision.date || 'Not supplied'}`,
    `- **Aspect:** ${decision.aspect}`,
    `- **Decision owner:** ${decision.owner || 'Not supplied'}`,
    ...(decision.approvalEvidence ? [`- **Approval evidence:** ${decision.approvalEvidence}`] : []),
    '',
    '## Context',
    '',
    decision.context,
    '',
    '## Decision drivers',
    '',
    ...decision.drivers.map((driver) => `- ${driver}`),
    '',
    '## Options considered',
    '',
    ...decision.options.flatMap((option, index) => [
      `${index + 1}. **${option.name}** — ${option.tradeoffs}`,
    ]),
    '',
    '## Decision',
    '',
    decision.decision,
    '',
    '## Consequences',
    '',
    ...decision.consequences.map((consequence) => `- ${consequence}`),
    '',
    '## Verification',
    '',
    decision.verification,
    '',
    '## Review trigger',
    '',
    decision.revisitWhen,
    '',
    '## Evidence',
    '',
    ...(decision.evidencePaths.length
      ? decision.evidencePaths.map((path) => '- `' + path + '`')
      : ['- Owner decision; no source path supplied.']),
    '',
  ].join('\n');
  return { path, content };
}

export function planProjectArchitecture(options: ProjectArchitectureOptions) {
  if (!options || typeof options !== 'object')
    throw new Error('Architecture plan input is required.');
  if (!isOneLine(options.projectName, 120))
    throw new Error('Project name must be a single line of at most 120 characters.');
  if (
    !Array.isArray(options.repositories) ||
    options.repositories.length < 1 ||
    options.repositories.length > 20
  )
    throw new Error('Architecture plan needs 1 to 20 repositories.');
  options.repositories.forEach(validateRepository);
  const repositoryIds = new Set(options.repositories.map((repository) => repository.id));
  if (repositoryIds.size !== options.repositories.length)
    throw new Error('Repository ids must be unique.');
  if (
    options.decisions !== undefined &&
    (!Array.isArray(options.decisions) || options.decisions.length > 100)
  )
    throw new Error('Architecture decisions must contain at most 100 entries.');
  for (const decision of options.decisions || []) validateDecision(decision, repositoryIds);

  const adrFiles: { repositoryId: string; path: string; status: string; content: string }[] = [];
  const blockedDecisions: { repositoryId: string; title: string; reason: string }[] = [];
  for (const repository of options.repositories) {
    const decisions = (options.decisions || []).filter(
      (decision) => decision.repositoryId === repository.id,
    );
    if (decisions.length && !repository.adrInventoryComplete) {
      for (const decision of decisions)
        blockedDecisions.push({
          repositoryId: repository.id,
          title: decision.title,
          reason: 'Complete the docs/adr/ inventory before assigning a non-colliding ADR number.',
        });
      continue;
    }
    const existingNumbers = repository.adrPaths
      .map((path) => path.match(/^docs\/adr\/(\d+)-/))
      .filter((match): match is RegExpMatchArray => match !== null)
      .map((match) => Number(match[1]));
    let nextNumber = Math.max(0, ...existingNumbers) + 1;
    for (const decision of decisions) {
      const adr = renderAdr(decision, nextNumber++);
      if (
        repository.adrPaths.includes(adr.path) ||
        adrFiles.some((file) => file.repositoryId === repository.id && file.path === adr.path)
      )
        throw new Error(`ADR path collision: ${repository.id}/${adr.path}`);
      adrFiles.push({ repositoryId: repository.id, ...adr, status: decision.status });
    }
  }

  const repositories = options.repositories.map((repository) => {
    const aspects = applicableAspects(repository);
    const checks = aspects.map((aspect) => {
      const evidence = repository.evidence.filter((entry) => entry.aspect === aspect);
      return {
        aspect,
        status: evidence.some((entry) => entry.status === 'confirmed')
          ? 'confirmed'
          : evidence.length
            ? 'needs-confirmation'
            : 'not-inventoried',
        evidencePaths: evidence.map((entry) => entry.path),
      };
    });
    const questions = buildQuestions(repository, aspects);
    const decisions = (options.decisions || []).filter(
      (decision) => decision.repositoryId === repository.id,
    );
    const otherDecisionDirectories = (repository.decisionDirectories || []).filter(
      (directory) => directory !== 'docs/adr',
    );
    return {
      id: repository.id,
      applicableAspects: aspects,
      lifecycle: lifecycleStages(aspects),
      recommendations: aspects.map((aspect) => ({
        aspect,
        recommendation: ASPECT_RECOMMENDATIONS[aspect],
      })),
      checks,
      questions,
      adrDirectory: 'docs/adr',
      adrInventoryComplete: repository.adrInventoryComplete,
      existingAdrCount: repository.adrPaths.length,
      otherDecisionDirectories,
      decisionsToRecord: decisions.length,
    };
  });

  return {
    projectName: options.projectName,
    scopePolicy: {
      repositories: options.repositories.map((repository) => repository.id),
      defaultBoundary:
        'Use only the repositories supplied to this plan; keep each repository and ADR sequence independent.',
      expansionGate:
        'Add another repository only for an explicit workspace request or verified cross-repository contract.',
    },
    repositories,
    adrFiles,
    blockedDecisions,
    guidance:
      'This is a host-evidence plan. The MCP server does not inspect or write repositories. Confirm questions with the project owner, record every actual decision as an ADR, and keep unapproved decisions Proposed.',
  };
}
