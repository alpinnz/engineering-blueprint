const DOMAIN_SIGNALS = {
  frontend:
    /\b(frontend|front-end|ui|ux|component|page|screen|react|next\.js|vue|angular|css|html|slicing|figma|accessibility|full[ -]?stack|antarmuka|tampilan|komponen|halaman)\b/i,
  backend:
    /\b(backend|back-end|server|service|worker|queue|webhook|mcp|json-rpc|jsonrpc|business logic|business rule|opening balance|closing books|saldo awal|tutup buku|aturan bisnis|layanan|logika bisnis)\b/i,
  api: /\b(api|rest|restful|graphql|openapi|endpoint|contract|pagination|idempotency|kontrak)\b/i,
  database:
    /\b(database|db|sql|postgres|mysql|mongodb|schema|migration|index|transaction|basis data|migrasi|skema|transaksi)\b/i,
  platform:
    /\b(devops|platform|docker|container|kubernetes|k8s|terraform|infrastructure|ci\/cd|pipeline|deploy|deployment|cloud|github actions|bitbucket pipelines)\b/i,
  mobile: /\b(mobile|ios|android|flutter|react native|swiftui|jetpack compose|seluler)\b/i,
  quality:
    /\b(test|testing|qa|quality assurance|regression test|test regression|coverage|e2e|end-to-end|pengujian|uji|cakupan)\b/i,
  security:
    /\b(security|auth|authorization|authentication|permission|secret|vulnerabilit\w*|path traversal|sql injection|command injection|code injection|header injection|xss|csrf|ssrf|threat model|keamanan|otorisasi|autentikasi|izin)\b/i,
  performance:
    /\b(performance|latency|throughput|memory|profil|optim\w*|scale|performa|latensi)\b/i,
  reliability:
    /\b(reliability|incident|outage|resilien\w*|retries?|timeouts?|duplicate delivery|duplicate webhook|observability|monitoring|logging|tracing|percobaan ulang|duplikasi|keandalan|insiden|pemantauan|pelacakan)\b/i,
  product:
    /\b(feature|user story|acceptance criteria|requirements|slice|slicing|figma|design|screen|workflow|fitur|kriteria penerimaan|kebutuhan|rancang|desain)\b/i,
};

type Domain = keyof typeof DOMAIN_SIGNALS;
type WorkflowMode = 'implement' | 'plan' | 'review' | 'debug' | 'migrate' | 'deliver';

export interface WorkflowInput {
  task?: string;
  changedPaths?: string[];
  repositoryProvider?: string;
  framework?: string;
  language?: string;
  hookEventName?: 'UserPromptSubmit';
}

export interface WorkflowPlan {
  mode: WorkflowMode;
  domains: string[];
  scopePolicy: {
    defaultBoundary: string;
    include: string[];
    excludedByDefault: string[];
    expansionGate: string[];
  };
  selectionEvidence: {
    mode: string;
    modeSignal: string;
    domains: { task: Domain[]; changedPaths: Domain[] };
  };
  repositoryProvider: string;
  framework: string;
  language: string;
  agents: string[];
  skills: string[];
  rules: string[];
  phases: string[];
  constraints: string[];
}

const DOMAIN_PRACTICE: Record<Domain, { agents: string[]; skills: string[]; rules: string[] }> = {
  frontend: {
    agents: ['frontend-engineer'],
    skills: ['frontend-engineering', 'accessibility-review'],
    rules: ['frontend'],
  },
  backend: {
    agents: ['backend-engineer'],
    skills: ['backend-engineering'],
    rules: ['backend-api'],
  },
  api: {
    agents: ['api-engineer'],
    skills: ['api-contracts'],
    rules: ['backend-api', 'reliability'],
  },
  database: {
    agents: ['database-engineer'],
    skills: ['database-changes'],
    rules: ['backend-api', 'reliability'],
  },
  platform: {
    agents: ['platform-engineer'],
    skills: ['container-and-delivery'],
    rules: ['reliability', 'security', 'observability'],
  },
  mobile: {
    agents: ['mobile-engineer'],
    skills: ['mobile-engineering', 'accessibility-review'],
    rules: ['reliability'],
  },
  quality: {
    agents: ['quality-engineer'],
    skills: ['testing-strategy'],
    rules: ['testing', 'reliability'],
  },
  security: {
    agents: ['security'],
    skills: ['security-review'],
    rules: ['security'],
  },
  performance: {
    agents: ['performance-engineer'],
    skills: ['performance-investigation'],
    rules: ['performance', 'observability'],
  },
  reliability: {
    agents: ['reliability-engineer'],
    skills: ['production-readiness'],
    rules: ['reliability', 'observability'],
  },
  product: {
    agents: ['product-engineer'],
    skills: ['feature-slicing'],
    rules: [],
  },
};

const WORKFLOW_PHASES: Record<WorkflowMode, string[]> = {
  implement: [
    'Inspect repository instructions, relevant code, ownership boundaries, and existing toolchain.',
    'Confirm the smallest user-visible behavior and its acceptance conditions.',
    'Define a focused verification plan; add or update a regression test before implementation when practical.',
    'Implement a focused vertical slice while preserving existing contracts and conventions.',
    'Review the change from the acceptance conditions and inspect the final diff for regressions, unrelated edits, secrets, and generated artifacts.',
    'Run the narrowest configured checks that cover the changed behavior; report exact outcomes.',
  ],
  plan: [
    'Inspect repository instructions, current architecture, callers, and deployment boundaries.',
    'Compare viable approaches against compatibility, risk, reversibility, and operational cost.',
    'Recommend a staged plan with explicit dependencies, acceptance conditions, and rollback points.',
    'Do not edit until implementation is requested or clearly part of the task.',
  ],
  review: [
    'Inspect the complete diff and trace affected callers and data boundaries.',
    'Check correctness, authorization, failure paths, compatibility, reliability, and meaningful performance risks.',
    'Report only actionable findings, ordered by severity, with exact file and line references.',
    'Separate confirmed defects from assumptions and unanswered questions; do not edit reviewed code.',
  ],
  debug: [
    'Reproduce the symptom or identify the earliest available runtime evidence.',
    'Trace the violated invariant to the responsible layer before changing code.',
    'Add a focused failing regression test when practical, apply the smallest root-cause fix, and verify the regression test passes.',
    'Report evidence, root cause, fix, and checks actually completed.',
  ],
  migrate: [
    'Map current and target contracts, affected callers, versions, and deployment order; inspect stored data where relevant.',
    'Plan an expand-migrate-contract sequence when compatibility or rolling deployment requires it.',
    'Define compatibility checks and add focused regression tests for affected contracts when the repository supports them.',
    'Implement only the approved migration scope and verify the actual repository checks.',
  ],
  deliver: [
    'Inspect runtime, build artifacts, environment configuration, deployment workflow, and operational constraints.',
    'Keep secrets outside images, logs, source control, and build output.',
    'Make container and pipeline changes reproducible, least-privilege, and reversible.',
    'Run configured build or validation commands only when present and report what was run.',
  ],
};

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

const CHANGE_VERBS =
  'implement|build|create|add|write|update|modify|repair|fix|refactor|optimize|optimise|buat|tambahkan|perbaiki|ubah|optimalkan';
const LEADING_CHANGE_SIGNAL = new RegExp(
  `^\\s*(?:(?:please|can you|could you|help me|tolong|bisa|mohon)\\s+)*(?:help(?: me)?\\s+)?(${CHANGE_VERBS})\\b`,
  'i',
);
const REVIEW_THEN_CHANGE_SIGNAL = new RegExp(
  `\\b(?:review|audit|inspect|assess|tinjau|periksa)\\b[\\s\\S]{0,160}?\\b(?:and|then|followed by|lalu|kemudian|serta)\\s+(${CHANGE_VERBS})\\b`,
  'i',
);

function taskMode(task: string): { mode: WorkflowMode; signal: string } {
  const leadingChange = task.match(LEADING_CHANGE_SIGNAL);
  const reviewThenChange = task.match(REVIEW_THEN_CHANGE_SIGNAL);
  const changeSignal = leadingChange || reviewThenChange;
  const migrationSignal = task.match(
    /\b(migrat\w*|migrasi|upgrade|schema change|data conversion|cutover|naikkan versi|perubahan skema)\b/i,
  );
  const reviewSignal = task.match(
    /\b(review|audit|inspect|assess|find issues|code review|tinjau|periksa|review kode)\b/i,
  );
  const planSignal = task.match(
    /^\s*(?:(?:please|can you|could you|help me|tolong|bisa|mohon)\s+)*(plan|propose|design|rencanakan|rancang)\b/i,
  );
  if (planSignal) return { mode: 'plan', signal: planSignal[1].toLowerCase() };
  if (migrationSignal && changeSignal)
    return { mode: 'migrate', signal: migrationSignal[0].toLowerCase() };
  if (changeSignal && reviewSignal)
    return { mode: 'implement', signal: changeSignal[0].toLowerCase() };
  if (reviewSignal) return { mode: 'review', signal: reviewSignal[0].toLowerCase() };
  const debugSignal = task.match(
    /\b(debug|troubleshoot|diagnos\w*|investigat\w*|bug|broken|failing|incident|selidiki|cari penyebab|gagal|insiden|masalah)\b/i,
  );
  if (debugSignal) return { mode: 'debug', signal: debugSignal[0].toLowerCase() };
  if (migrationSignal) return { mode: 'migrate', signal: migrationSignal[0].toLowerCase() };
  const deliverySignal = task.match(
    /\b(docker|container|deploy|deployment|ci\/cd|pipeline|terraform|kubernetes|release)\b/i,
  );
  if (deliverySignal) return { mode: 'deliver', signal: deliverySignal[0].toLowerCase() };
  return { mode: 'implement', signal: changeSignal?.[0].toLowerCase() || '' };
}

function domainsFrom(task: string, changedPaths: string[], framework = '') {
  const taskDomains = (Object.entries(DOMAIN_SIGNALS) as [Domain, RegExp][])
    .filter(([, signal]) => signal.test(task))
    .map(([domain]) => domain);

  const pathDomains: Domain[] = [];

  for (const filePath of changedPaths) {
    if (/\.(ya?ml)$|Dockerfile|docker-compose|\.tf$|helm|k8s/i.test(filePath))
      pathDomains.push('platform');
    if (/\.(sql|prisma)$|migration/i.test(filePath)) pathDomains.push('database');
    const normalizedPath = filePath.replaceAll('\\', '/');
    const hasApiPath = /(^|\/)(api|openapi|swagger)(\/|$)/i.test(normalizedPath);
    const hasControllerPath = /(^|\/)controllers?(\/|$)/i.test(normalizedPath);
    const hasRoutePath = /(^|\/)routes?(\/|$)/i.test(normalizedPath);
    const isLaravelWebRoutes =
      /^laravel$/i.test(framework) && /(^|\/)routes\/web\.php$/i.test(normalizedPath);
    const frontendFrameworkRoutes = /^(react|next(?:\.js)?|vue|angular|sveltekit)$/i.test(
      framework,
    );
    if (
      hasApiPath ||
      hasControllerPath ||
      (hasRoutePath && !isLaravelWebRoutes && !frontendFrameworkRoutes)
    )
      pathDomains.push('api');
    if (/^laravel$/i.test(framework) && /(^|\/)routes\/api\.php$/i.test(normalizedPath))
      pathDomains.push('api');
    if (/(^|[/\\])mcp([/\\]|$)/i.test(filePath)) pathDomains.push('backend');
    if (/\.(tsx|jsx|vue|svelte|css|scss|html)$/i.test(filePath)) pathDomains.push('frontend');
    if (
      /\.(jsx?|tsx?)$/i.test(filePath) &&
      /(^|[/\\])(components?|pages?|views?|screens?|frontend|web)([/\\]|$)/i.test(filePath)
    )
      pathDomains.push('frontend');
    if (/\.component\.(ts|js)$/i.test(filePath)) pathDomains.push('frontend');
  }
  if (/\b(full[ -]?stack)\b/i.test(task)) taskDomains.push('backend', 'api');

  return {
    domains: unique([...taskDomains, ...pathDomains]),
    evidence: {
      task: unique(taskDomains),
      changedPaths: unique(pathDomains),
    },
  };
}

function normalizeContext(input: WorkflowInput) {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new Error('Workflow context must be an object.');
  if (typeof input.task !== 'string' || !input.task.trim())
    throw new Error('A non-empty task description is required.');
  if (input.task.length > 12000) throw new Error('Task description exceeds 12000 characters.');
  const changedPaths = input.changedPaths ?? [];
  if (
    !Array.isArray(changedPaths) ||
    changedPaths.some((value) => typeof value !== 'string' || value.length > 4096)
  )
    throw new Error('changedPaths must be an array of strings.');
  if (
    input.repositoryProvider !== undefined &&
    (typeof input.repositoryProvider !== 'string' || input.repositoryProvider.length > 120)
  )
    throw new Error('repositoryProvider must be a string of at most 120 characters.');
  for (const field of ['framework', 'language'] as const)
    if (
      input[field] !== undefined &&
      (typeof input[field] !== 'string' ||
        input[field].length > 120 ||
        /[\r\n\0]/.test(input[field]))
    )
      throw new Error(`${field} must be a single-line string of at most 120 characters.`);
  return {
    task: input.task.trim(),
    changedPaths: changedPaths.slice(0, 100),
  };
}

export function recommendWorkflow(input: WorkflowInput = {}): WorkflowPlan {
  const { task, changedPaths } = normalizeContext(input);
  const { mode, signal: modeSignal } = taskMode(task);
  const { domains, evidence: domainEvidence } = domainsFrom(task, changedPaths, input.framework);
  const domainPractice = domains.map((domain) => DOMAIN_PRACTICE[domain]);
  const includesReviewRequest =
    REVIEW_THEN_CHANGE_SIGNAL.test(task) ||
    (LEADING_CHANGE_SIGNAL.test(task) &&
      /(?:\b(?:fix|repair|update|modify|perbaiki|ubah)\b.{0,100}\b(?:review|findings?|issues?)\b|\b(?:review|code review)\b.{0,100}\b(?:findings?|issues?)\b)/i.test(
        task,
      ));
  const usesRestApi =
    /\b(rest|restful|openapi)\b/i.test(task) ||
    changedPaths.some((filePath) => /(^|[/\\])(openapi|swagger)([/\\]|$)/i.test(filePath));
  const agents = unique([
    ...(mode === 'plan' ? ['architect'] : []),
    ...(mode === 'review' ? ['reviewer'] : []),
    ...(includesReviewRequest ? ['reviewer'] : []),
    ...(mode === 'debug' ? ['reliability-engineer'] : []),
    ...(mode === 'deliver' ? ['platform-engineer'] : []),
    ...domainPractice.flatMap((practice) => practice.agents),
  ]);
  const skills = unique([
    'repository-discovery',
    ...(mode === 'implement' ? ['implementation-planning', 'testing-strategy'] : []),
    ...(mode === 'review' ? ['code-review'] : []),
    ...(includesReviewRequest ? ['code-review'] : []),
    ...(mode === 'debug' ? ['debugging-workflow', 'testing-strategy'] : []),
    ...(mode === 'migrate' ? ['testing-strategy'] : []),
    ...(mode === 'migrate' && domains.includes('api') ? ['api-compatibility'] : []),
    ...(mode === 'deliver' ? ['container-and-delivery'] : []),
    ...domains.flatMap((domain) =>
      domain === 'api' && usesRestApi ? ['rest-api-design'] : DOMAIN_PRACTICE[domain].skills,
    ),
  ]);
  const rules = unique([
    'architecture',
    'clean-code',
    ...(mode === 'review' ? ['code-review'] : []),
    ...(includesReviewRequest ? ['code-review'] : []),
    ...(mode === 'debug' ? ['debugging', 'reliability'] : []),
    ...(mode === 'migrate' ? ['dependencies', 'reliability'] : []),
    ...domainPractice.flatMap((practice) => practice.rules),
  ]);
  const phases = [...WORKFLOW_PHASES[mode]];
  if (mode === 'migrate' && domains.includes('database'))
    phases.splice(
      2,
      0,
      'Protect stored data with constraints, backups, bounded operations, and an explicit rollback strategy.',
    );
  if (domains.length > 1)
    phases.splice(
      1,
      0,
      `Coordinate the cross-cutting areas: ${domains.join(', ')}; preserve their API and ownership boundaries.`,
    );

  return {
    mode,
    domains: domains.length ? domains : ['general-software-engineering'],
    scopePolicy: {
      defaultBoundary: 'One requested outcome in the active repository.',
      include: [
        'Include requested behavior, required correctness or compatibility fixes, and focused checks.',
      ],
      excludedByDefault: [
        'Exclude other repositories, adjacent refactors, unrelated docs or config, dependencies, and tooling.',
      ],
      expansionGate: [
        'Expand only on user request or verified contract or regression evidence.',
        'Explain the dependency before cross-repository edits.',
      ],
    },
    selectionEvidence: {
      mode: modeSignal
        ? `Selected ${mode} from task phrase: ${modeSignal}.`
        : 'Selected implementation because no specific task mode matched.',
      modeSignal,
      domains: domainEvidence,
    },
    repositoryProvider:
      typeof input.repositoryProvider === 'string' ? input.repositoryProvider : '',
    framework: typeof input.framework === 'string' ? input.framework : '',
    language: typeof input.language === 'string' ? input.language : '',
    agents,
    skills,
    rules,
    phases,
    constraints: [
      'Discover actual repository conventions and tool availability before applying this plan.',
      'Treat phases as a suggested sequence and adjust them to the task and repository evidence.',
      'Treat specialist roles as focused perspectives; use separate subagents only when the host supports them and the task benefits from parallel work.',
      'Do not assume a Git hosting provider, framework, runtime, CI system, or deployment platform from the user prompt alone.',
      'Use the repository provider integration available in the host for remote GitHub, Bitbucket, or other hosting operations; keep local Git behavior provider-neutral.',
      'Do not invent command results, test coverage, or runtime evidence.',
    ],
  };
}
