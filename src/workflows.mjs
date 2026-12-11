const DOMAIN_SIGNALS = {
  frontend:
    /\b(frontend|front-end|ui|ux|component|page|screen|react|next\.js|vue|angular|css|html|slicing|figma|accessibility|full[ -]?stack|antarmuka|tampilan|komponen|halaman)\b/i,
  backend:
    /\b(backend|back-end|server|service|worker|queue|webhook|business logic|layanan|logika bisnis)\b/i,
  api: /\b(api|rest|restful|graphql|openapi|endpoint|contract|pagination|idempotency|kontrak|endpoint)\b/i,
  database:
    /\b(database|db|sql|postgres|mysql|mongodb|schema|migration|query|index|transaction|basis data|migrasi|skema|kueri|transaksi)\b/i,
  platform:
    /\b(devops|platform|docker|container|kubernetes|k8s|terraform|infrastructure|ci\/cd|pipeline|deploy|deployment|cloud|github actions|bitbucket pipelines)\b/i,
  mobile: /\b(mobile|ios|android|flutter|react native|swiftui|jetpack compose|seluler)\b/i,
  quality:
    /\b(test|testing|qa|quality assurance|regression|coverage|e2e|end-to-end|pengujian|uji|cakupan)\b/i,
  security:
    /\b(security|auth|authorization|authentication|permission|secret|vulnerabilit|threat model|keamanan|otorisasi|autentikasi|izin)\b/i,
  performance:
    /\b(performance|latency|throughput|memory|profil|optimi[sz]|scale|performa|latensi|optimasi)\b/i,
  reliability:
    /\b(reliability|incident|outage|resilien|retry|timeout|observability|monitoring|logging|tracing|keandalan|insiden|pemantauan|pelacakan)\b/i,
  product:
    /\b(feature|user story|acceptance criteria|requirements|slice|slicing|figma|design|screen|workflow|fitur|kriteria penerimaan|kebutuhan|rancang|desain)\b/i,
};

const DOMAIN_PRACTICE = {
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
    skills: ['rest-api-design'],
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
    rules: ['frontend', 'reliability'],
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

const WORKFLOW_PHASES = {
  implement: [
    'Inspect repository instructions, relevant code, ownership boundaries, and existing toolchain.',
    'Confirm the smallest user-visible behavior and its acceptance conditions.',
    'Implement a focused vertical slice while preserving existing contracts and conventions.',
    'Run the narrowest configured checks that cover the changed behavior; report exact outcomes.',
    'Review the final diff for regressions, unrelated edits, secrets, and generated artifacts.',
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
    'Apply the smallest root-cause fix and consider a focused regression check when the repository supports it.',
    'Report evidence, root cause, fix, and checks actually completed.',
  ],
  migrate: [
    'Map current and target contracts, data shape, callers, versions, and deployment order.',
    'Plan an expand-migrate-contract sequence when compatibility or rolling deployment requires it.',
    'Protect data with constraints, backups, bounded operations, and an explicit rollback strategy.',
    'Implement only the approved migration scope and verify the actual repository checks.',
  ],
  deliver: [
    'Inspect runtime, build artifacts, environment configuration, deployment workflow, and operational constraints.',
    'Keep secrets outside images, logs, source control, and build output.',
    'Make container and pipeline changes reproducible, least-privilege, and reversible.',
    'Run configured build or validation commands only when present and report what was run.',
  ],
};

function unique(values) {
  return [...new Set(values)];
}

function taskMode(task) {
  if (
    /\b(review|audit|inspect|assess|find issues|code review|tinjau|audit|periksa|review kode)\b/i.test(
      task,
    )
  )
    return 'review';
  if (
    /\b(plan|design|propose|architecture|break down|decompose|rencana|rancang|arsitektur|uraikan|pecah)\b/i.test(
      task,
    )
  )
    return 'plan';
  if (
    /\b(debug|troubleshoot|diagnos|investigat|bug|broken|failing|incident|selidiki|cari penyebab|gagal|insiden|masalah)\b/i.test(
      task,
    )
  )
    return 'debug';
  if (
    /\b(migrat|upgrade|schema change|data conversion|cutover|migrasi|naikkan versi|perubahan skema)\b/i.test(
      task,
    )
  )
    return 'migrate';
  if (
    /\b(docker|container|deploy|deployment|ci\/cd|pipeline|terraform|kubernetes|release)\b/i.test(
      task,
    )
  )
    return 'deliver';
  return 'implement';
}

function domainsFrom(task, changedPaths) {
  const evidence = `${task}\n${changedPaths.join('\n')}`;
  const domains = Object.entries(DOMAIN_SIGNALS)
    .filter(([, signal]) => signal.test(evidence))
    .map(([domain]) => domain);

  for (const filePath of changedPaths) {
    if (/\.(ya?ml)$|Dockerfile|docker-compose|\.tf$|helm|k8s/i.test(filePath))
      domains.push('platform');
    if (/\.(sql|prisma)$|migration/i.test(filePath)) domains.push('database');
    if (/openapi|swagger|routes?|controllers?/i.test(filePath)) domains.push('api');
    if (/\.(tsx?|jsx?|vue|svelte|css|scss|html)$/i.test(filePath)) domains.push('frontend');
  }
  if (/\b(full[ -]?stack)\b/i.test(evidence)) domains.push('backend', 'api');
  return unique(domains);
}

function normalizeContext(input) {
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
  for (const field of ['framework', 'language'])
    if (
      input[field] !== undefined &&
      (typeof input[field] !== 'string' ||
        input[field].length > 120 ||
        /[\r\n\0]/.test(input[field]))
    )
      throw new Error(`${field} must be a single-line string of at most 120 characters.`);
  return { task: input.task.trim(), changedPaths: changedPaths.slice(0, 100) };
}

export function recommendWorkflow(input = {}) {
  const { task, changedPaths } = normalizeContext(input);
  const mode = taskMode(task);
  const domains = domainsFrom(task, changedPaths);
  const domainPractice = domains.map((domain) => DOMAIN_PRACTICE[domain]);
  const agents = unique([
    ...(mode === 'plan' ? ['architect'] : []),
    ...(mode === 'review' ? ['reviewer'] : []),
    ...(mode === 'debug' ? ['reliability-engineer'] : []),
    ...(mode === 'migrate' ? ['database-engineer', 'api-engineer'] : []),
    ...(mode === 'deliver' ? ['platform-engineer'] : []),
    ...domainPractice.flatMap((practice) => practice.agents),
  ]);
  const skills = unique([
    'repository-discovery',
    ...(mode === 'implement' ? ['implementation-planning'] : []),
    ...(mode === 'review' ? ['code-review'] : []),
    ...(mode === 'debug' ? ['debugging-workflow'] : []),
    ...(mode === 'migrate' ? ['database-changes', 'api-compatibility'] : []),
    ...(mode === 'deliver' ? ['container-and-delivery'] : []),
    ...domainPractice.flatMap((practice) => practice.skills),
  ]);
  const rules = unique([
    'architecture',
    'clean-code',
    ...(mode === 'review' ? ['code-review'] : []),
    ...(mode === 'debug' ? ['debugging', 'reliability'] : []),
    ...(mode === 'migrate' ? ['dependencies', 'reliability'] : []),
    ...domainPractice.flatMap((practice) => practice.rules),
  ]);
  const phases = [...WORKFLOW_PHASES[mode]];
  if (domains.length > 1)
    phases.splice(
      1,
      0,
      `Coordinate the cross-cutting areas: ${domains.join(', ')}; preserve their API and ownership boundaries.`,
    );

  return {
    mode,
    domains: domains.length ? domains : ['general-software-engineering'],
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
      'Treat specialist roles as focused perspectives; use separate subagents only when the host supports them and the task benefits from parallel work.',
      'Do not assume a Git hosting provider, framework, runtime, CI system, or deployment platform from the user prompt alone.',
      'Use the repository provider integration available in the host for remote GitHub, Bitbucket, or other hosting operations; keep local Git behavior provider-neutral.',
      'Do not invent command results, test coverage, or runtime evidence.',
    ],
  };
}
