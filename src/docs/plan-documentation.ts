export type DocumentationAction = 'init' | 'update' | 'audit';
export type DocumentationTopic =
  | 'overview'
  | 'architecture'
  | 'quality'
  | 'api'
  | 'database'
  | 'deployment'
  | 'prd'
  | 'nfr'
  | 'adr'
  | 'runbook';

export interface ExistingDocument {
  path: string;
  content?: string;
}

export interface DocumentationInput {
  action: DocumentationAction;
  topics?: DocumentationTopic[];
  documents?: ExistingDocument[];
  evidence?: DocumentationEvidence[];
  changedPaths?: string[];
}

export interface DocumentationEvidence {
  documentPath: string;
  requirement: string;
  source: string;
}

interface DocumentDefinition {
  path: string;
  purpose: string;
  evidence: string[];
  sections: string[];
}

const DOCUMENTS: Record<DocumentationTopic, DocumentDefinition> = {
  overview: {
    path: 'docs/product/PROJECT_OVERVIEW.md',
    purpose: 'Explain the project purpose and ownership.',
    evidence: ['product or repository owner', 'confirmed scope and consumers'],
    sections: [
      'Purpose and scope',
      'Ownership and boundaries',
      'Consumers and dependencies',
      'References',
    ],
  },
  architecture: {
    path: 'docs/architecture/ARCHITECTURE.md',
    purpose: 'Record the observed system shape and intended boundaries.',
    evidence: ['source layout and manifests', 'runtime and integration configuration'],
    sections: [
      'Repository evidence',
      'System boundaries',
      'Components and data flow',
      'Decisions and known gaps',
    ],
  },
  quality: {
    path: 'docs/engineering/QUALITY_GATES.md',
    purpose: 'Record configured checks and their execution state.',
    evidence: ['project scripts and CI configuration', 'actual command results, if run'],
    sections: ['Required checks', 'Execution state', 'Exceptions and owners'],
  },
  api: {
    path: 'docs/contracts/API_CONTRACT.md',
    purpose: 'Point to the authoritative API contract and shared protocol rules.',
    evidence: ['route or schema source', 'canonical OpenAPI or equivalent contract'],
    sections: [
      'Authority and scope',
      'Authentication and authorization',
      'Shared request and response rules',
      'Compatibility and validation',
    ],
  },
  database: {
    path: 'docs/contracts/DATABASE.md',
    purpose: 'Record data ownership, invariants, and migration rules.',
    evidence: ['schema and migration source', 'transaction and retention requirements'],
    sections: [
      'Ownership and persistence',
      'Invariants and transactions',
      'Migrations',
      'Retention and recovery',
    ],
  },
  deployment: {
    path: 'docs/operations/DEPLOYMENT.md',
    purpose: 'Record verified deployment topology and safe release procedure.',
    evidence: [
      'deployment configuration and pipeline',
      'operations owner approval and rollback evidence',
    ],
    sections: [
      'Observed deployment evidence',
      'Environments and configuration',
      'Release procedure',
      'Verification and rollback',
    ],
  },
  prd: {
    path: 'docs/product/PRD.md',
    purpose: 'Record product requirements and acceptance criteria.',
    evidence: ['product owner decision', 'verified user and business requirements'],
    sections: [
      'Business context',
      'Requirements register',
      'Business rules and failure cases',
      'Scope and open decisions',
    ],
  },
  nfr: {
    path: 'docs/architecture/NON_FUNCTIONAL_REQUIREMENTS.md',
    purpose: 'Distinguish approved quality targets from measurements and proposals.',
    evidence: ['target owner and approval', 'measurement method and environment'],
    sections: [
      'Quality attributes and targets',
      'Measurement method',
      'Capacity assumptions',
      'Trade-offs and open decisions',
    ],
  },
  adr: {
    path: 'docs/adr/ADR_TEMPLATE.md',
    purpose: 'Provide a template for one consequential architecture decision.',
    evidence: ['decision owner', 'alternatives and rationale'],
    sections: [
      'Context',
      'Decision',
      'Alternatives considered',
      'Consequences',
      'Revisit when',
      'References',
    ],
  },
  runbook: {
    path: 'docs/operations/RUNBOOK.md',
    purpose: 'Document safe diagnosis and recovery for an owned service.',
    evidence: ['operations owner', 'rehearsed diagnostic and recovery steps'],
    sections: [
      'Trigger and escalation',
      'Prerequisites',
      'Diagnosis',
      'Recovery and stop conditions',
      'Verification and follow-up',
    ],
  },
};

const DEFAULT_TOPICS: DocumentationTopic[] = ['overview', 'architecture', 'quality'];
const PATH_PATTERN = /^docs\/(?:[a-z0-9-]+\/)*[A-Za-z0-9_-]+\.md$/;

const IMPACT_RULES: { topic: DocumentationTopic; pattern: RegExp; reason: string }[] = [
  {
    topic: 'api',
    pattern: /(?:^|\/)(?:api|routes?|controllers?|openapi|swagger)(?:\/|\.|$)/i,
    reason: 'API routes or contract changed.',
  },
  {
    topic: 'database',
    pattern: /(?:^|\/)(?:migrations?|models?|schema|database|seeders?)(?:\/|\.|$)/i,
    reason: 'Persistence or schema source changed.',
  },
  {
    topic: 'deployment',
    pattern:
      /(?:^|\/)(?:deploy|deployment|infra|\.github\/workflows)(?:\/|\.|$)|(?:^|\/)(?:Dockerfile|compose[^/]*\.(?:yml|yaml))$/i,
    reason: 'Deployment configuration changed.',
  },
  {
    topic: 'quality',
    pattern:
      /(?:^|\/)(?:test|tests|__tests__|\.github\/workflows)(?:\/|\.|$)|(?:^|\/)(?:package\.json|pyproject\.toml|Cargo\.toml|go\.mod)$/i,
    reason: 'Test or quality configuration changed.',
  },
  {
    topic: 'architecture',
    pattern: /(?:^|\/)(?:architecture|bootstrap|module-boundaries)(?:\/|\.|$)/i,
    reason: 'Architecture boundary or bootstrap changed.',
  },
  {
    topic: 'nfr',
    pattern: /(?:^|\/)docs\/architecture\/NON_FUNCTIONAL_REQUIREMENTS\.md$/i,
    reason: 'Quality targets or measurements changed.',
  },
  {
    topic: 'prd',
    pattern: /(?:^|\/)docs\/product\/(?:PRD|ROADMAP)\.md$/i,
    reason: 'Product requirements or roadmap changed.',
  },
  {
    topic: 'adr',
    pattern: /(?:^|\/)docs\/adr\//i,
    reason: 'Architecture decision records changed.',
  },
  {
    topic: 'runbook',
    pattern: /(?:^|\/)(?:runbooks?|incident)(?:\/|\.|$)/i,
    reason: 'Operational procedure changed.',
  },
];

function template(definition: DocumentDefinition): string {
  return [
    `# ${definition.path.split('/').at(-1)?.replace(/\.md$/, '').replaceAll('_', ' ')}`,
    '',
    '**Status:** DRAFT',
    '**Owner:** Unassigned',
    '',
    `> ${definition.purpose} Complete this document from repository evidence before treating it as authoritative.`,
    '',
    ...definition.sections.flatMap((section) => [
      `## ${section}`,
      '',
      '[Evidence and owner required.]',
      '',
    ]),
  ].join('\n');
}

function findings(document: ExistingDocument): string[] {
  if (document.content === undefined) return ['Content not supplied; host must inspect this file.'];
  const issues: string[] = [];
  if (!/^\*\*Status:\*\*/m.test(document.content)) issues.push('No explicit document status.');
  if (
    /\bTODO\b|\bTBD\b|Owner input required|\[Evidence and owner required\.\]/i.test(
      document.content,
    )
  )
    issues.push('Contains unresolved placeholder; assign an owner and follow-up.');
  if (
    /^\*\*Status:\*\*\s*(VERIFIED|APPROVED)/im.test(document.content) &&
    !/\]\([^)]+\)|\bEvidence\b|\bReferences\b/i.test(document.content)
  )
    issues.push(
      'Claims verified or approved status without an evident reference; host must confirm authority.',
    );
  issues.push('Host must verify links, factual claims, freshness, and project-specific commands.');
  return issues;
}

export function planDocumentation(input: DocumentationInput) {
  if (!['init', 'update', 'audit'].includes(input.action))
    throw new Error('Unknown documentation action.');
  const topics = input.topics ?? (input.action === 'init' ? DEFAULT_TOPICS : []);
  if (
    !Array.isArray(topics) ||
    topics.length > 10 ||
    topics.some((topic) => !Object.hasOwn(DOCUMENTS, topic))
  )
    throw new Error('Unknown documentation topic.');
  const documents = input.documents ?? [];
  const changedPaths = input.changedPaths ?? [];
  if (
    !Array.isArray(changedPaths) ||
    changedPaths.length > 100 ||
    changedPaths.some(
      (path) => typeof path !== 'string' || !path || path.length > 500 || /[\r\n\0]/.test(path),
    )
  )
    throw new Error('Changed paths must be nonempty single-line strings.');
  if (
    !Array.isArray(documents) ||
    documents.length > 100 ||
    documents.some(
      (document) =>
        !document ||
        typeof document.path !== 'string' ||
        !PATH_PATTERN.test(document.path) ||
        (document.content !== undefined &&
          (typeof document.content !== 'string' || document.content.length > 100000)),
    )
  )
    throw new Error(
      'Documents must use relative Markdown paths and optional text content of at most 100000 characters.',
    );
  if (
    (input.action === 'audit' && documents.length === 0) ||
    (input.action === 'update' && documents.length === 0 && changedPaths.length === 0)
  )
    throw new Error('Update requires documents or changed paths; audit requires documents.');

  const evidence = input.evidence ?? [];
  if (
    !Array.isArray(evidence) ||
    evidence.length > 100 ||
    evidence.some(
      (entry) =>
        !entry ||
        typeof entry.documentPath !== 'string' ||
        !PATH_PATTERN.test(entry.documentPath) ||
        typeof entry.requirement !== 'string' ||
        entry.requirement.length > 200 ||
        typeof entry.source !== 'string' ||
        !entry.source.trim() ||
        entry.source.length > 500 ||
        /[\r\n\0]/.test(entry.source),
    )
  )
    throw new Error(
      'Evidence must have a documentation path, requirement, and single-line source.',
    );

  const existing = new Map(documents.map((document) => [document.path, document]));
  const selected =
    input.action !== 'init' && input.topics === undefined
      ? [...existing.keys()].map(
          (path) =>
            Object.values(DOCUMENTS).find((definition) => definition.path === path) ?? {
              path,
              purpose: 'Review this document against current repository evidence.',
              evidence: ['current source, decisions, and operational evidence'],
              sections: [],
            },
        )
      : [...new Set(topics)].map((topic) => DOCUMENTS[topic]);
  if (
    evidence.some(
      (entry) =>
        !selected.some(
          (definition) =>
            definition.path === entry.documentPath &&
            definition.evidence.includes(entry.requirement),
        ),
    )
  )
    throw new Error('Evidence must match a selected document and required evidence item.');
  return {
    action: input.action,
    impactedDocuments: IMPACT_RULES.map((rule) => ({
      path: DOCUMENTS[rule.topic].path,
      topic: rule.topic,
      changedPaths: changedPaths.filter((path) => rule.pattern.test(path.replaceAll('\\', '/'))),
      reason: rule.reason,
    })).filter((impact) => impact.changedPaths.length > 0),
    files: selected.map((definition) => {
      const current = existing.get(definition.path);
      const suppliedEvidence = evidence.filter((entry) => entry.documentPath === definition.path);
      return {
        path: definition.path,
        operation:
          input.action === 'init'
            ? current
              ? 'preserve'
              : 'propose-create'
            : current
              ? 'review-existing'
              : 'not-supplied',
        purpose: definition.purpose,
        requiredEvidence: definition.evidence,
        evidenceCoverage: {
          supplied: suppliedEvidence,
          missing: definition.evidence.filter(
            (requirement) => !suppliedEvidence.some((entry) => entry.requirement === requirement),
          ),
          note: 'References are host-supplied and have not been verified by this server.',
        },
        ...(input.action === 'init' && !current ? { proposedContent: template(definition) } : {}),
        ...(current && input.action !== 'init' ? { findings: findings(current) } : {}),
      };
    }),
    guidance:
      input.action === 'init'
        ? 'Host: inspect repository evidence and existing paths before applying proposed files. Replace placeholders with verified facts or keep DRAFT.'
        : 'Host: compare supplied documents with current repository evidence, preserve human decisions, propose a reviewable diff, and record unresolved claims. This tool does not verify runtime facts or edit files.',
  };
}
