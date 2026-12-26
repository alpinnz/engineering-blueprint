import { markDocument } from '../catalog/artifact-catalog.js';
import type { ClientFile, ClientName } from './client-adapters.js';
import { planBundleUpgrade } from './plan-bundle-upgrade.js';
import type { ExistingBundleFile } from './plan-bundle-upgrade.js';
import type { BundleManifest } from './compose-bundle.js';

export interface RepoModule {
  path: string;
  description: string;
  specs: string[];
  externalSpecs?: { repositoryId: string; path: string }[];
}

export interface RepoBaselineInput {
  id: string;
  description?: string;
  framework?: string;
  language?: string;
  rules?: string[];
  modules: RepoModule[];
  documentPaths: string[];
  documentContents?: { path: string; content: string }[];
  directoryPaths?: string[];
  existingFiles: ExistingBundleFile[];
  inventoryComplete?: boolean;
  baseline?: BundleManifest;
}

export interface WorkspaceBaselineInput {
  id: string;
  existingFiles: ExistingBundleFile[];
  inventoryComplete?: boolean;
  baseline?: BundleManifest;
}

export interface RepoBaselineOptions {
  repositories: RepoBaselineInput[];
  workspace?: WorkspaceBaselineInput;
  clients?: ClientName[];
  include?: string[];
  agents?: string[];
  skills?: string[];
  rules?: string[];
  detail?: 'full' | 'summary';
}

function isSafePath(value: string): boolean {
  return (
    typeof value === 'string' &&
    value.length <= 240 &&
    /^[A-Za-z0-9._/-]+$/.test(value) &&
    value.split('/').every((part) => part !== '' && part !== '.' && part !== '..')
  );
}

function requireUniquePaths(paths: string[], label: string): void {
  if (paths.some((path) => !isSafePath(path)) || new Set(paths).size !== paths.length)
    throw new Error(`${label} need unique, safe relative paths.`);
}

function validateRepository(repo: RepoBaselineInput): void {
  if (!repo || typeof repo !== 'object' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(repo.id))
    throw new Error('Each repository needs a safe id.');
  if (
    repo.description !== undefined &&
    (typeof repo.description !== 'string' ||
      repo.description.length > 300 ||
      /[\r\n\0]/.test(repo.description))
  )
    throw new Error('Repository description must be one line of at most 300 characters.');
  if (!Array.isArray(repo.modules) || repo.modules.length > 50)
    throw new Error('Modules must be an array of at most 50 entries.');
  requireUniquePaths(
    repo.modules.map((module) => module.path),
    'Module paths',
  );
  for (const module of repo.modules) {
    if (
      typeof module.description !== 'string' ||
      module.description.length > 300 ||
      /[\r\n\0]/.test(module.description) ||
      !Array.isArray(module.specs) ||
      module.specs.length > 30
    )
      throw new Error('Each module needs a single-line description and specs array.');
    requireUniquePaths(module.specs, 'Spec paths');
    if (!Array.isArray(module.externalSpecs || []) || (module.externalSpecs?.length || 0) > 30)
      throw new Error('External specs must be an array of at most 30 entries.');
    for (const reference of module.externalSpecs || [])
      if (
        !reference ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(reference.repositoryId) ||
        !isSafePath(reference.path)
      )
        throw new Error('External specs need a safe repository id and relative path.');
  }
  if (!Array.isArray(repo.documentPaths) || repo.documentPaths.length > 200)
    throw new Error('Document paths must be an array of at most 200 entries.');
  requireUniquePaths(repo.documentPaths, 'Document paths');
  if (repo.directoryPaths !== undefined) {
    if (!Array.isArray(repo.directoryPaths) || repo.directoryPaths.length > 200)
      throw new Error('Directory paths must be an array of at most 200 entries.');
    requireUniquePaths(repo.directoryPaths, 'Directory paths');
  }
  if (repo.documentContents !== undefined) {
    if (!Array.isArray(repo.documentContents) || repo.documentContents.length > 200)
      throw new Error('Document contents must be an array of at most 200 entries.');
    requireUniquePaths(
      repo.documentContents.map((document) => document.path),
      'Document content paths',
    );
    if (
      repo.documentContents.reduce((total, document) => total + document.content.length, 0) > 250000
    )
      throw new Error('Document contents exceed 250000 characters per repository.');
    for (const document of repo.documentContents)
      if (
        !repo.documentPaths.includes(document.path) ||
        typeof document.content !== 'string' ||
        document.content.length > 100000
      )
        throw new Error(
          'Document content needs an inventoried path and at most 100000 characters.',
        );
  }
}

function documentState(repo: RepoBaselineInput, documentPath: string): string {
  const content = repo.documentContents?.find(
    (document) => document.path === documentPath,
  )?.content;
  if (content === undefined) return 'not-supplied';
  if (!content.trim()) return 'empty';
  if (/^\s*Status:\s*DRAFT\b/im.test(content.replaceAll('*', ''))) return 'draft';
  return 'content-supplied';
}

function createModuleMap(
  repo: RepoBaselineInput,
  repositories: Map<string, RepoBaselineInput>,
): ClientFile {
  const documentEntries = (module: RepoModule) => [
    ...module.specs
      .filter((spec) => repo.documentPaths.includes(spec))
      .map((spec) => ({ label: spec, state: documentState(repo, spec) })),
    ...(module.externalSpecs || []).flatMap((reference) => {
      const source = repositories.get(reference.repositoryId);
      return source?.documentPaths.includes(reference.path)
        ? [
            {
              label: `${reference.repositoryId}:${reference.path}`,
              state: documentState(source, reference.path),
            },
          ]
        : [];
    }),
  ];
  const sections = repo.modules.map((module) => {
    const confirmedSpecs = documentEntries(module);
    return [
      `### \`${module.path}\``,
      '',
      module.description,
      '',
      ...(confirmedSpecs.length
        ? [
            'Referenced documents (verify status and contents):',
            '',
            ...confirmedSpecs.map(
              ({ label, state }) => `- \`${label}\`${state === 'draft' ? ' (draft)' : ''}`,
            ),
          ]
        : ['No specification path was confirmed in the supplied inventory.']),
    ].join('\n');
  });
  return {
    path: 'docs/REPO_BASELINE.md',
    kind: 'repo-baseline',
    content: markDocument(
      [
        `# ${repo.id} Repository Baseline`,
        '',
        'This map records module locations and specification paths supplied by the repository host. Check current source and documents before acting; this file does not replace a specification.',
        '',
        '## Modules',
        '',
        ...(sections.length ? [sections.join('\n\n')] : ['No modules were supplied.']),
        '',
      ].join('\n'),
    ),
  };
}

function createModuleFiles(
  repo: RepoBaselineInput,
  repositories: Map<string, RepoBaselineInput>,
  clients: ClientName[],
): ClientFile[] {
  return repo.modules
    .filter((module) => repo.directoryPaths?.includes(module.path))
    .flatMap((module) => {
      const references = [
        ...module.specs
          .filter((spec) => repo.documentPaths.includes(spec))
          .map((spec) => ({ label: spec, state: documentState(repo, spec) })),
        ...(module.externalSpecs || []).flatMap((reference) => {
          const source = repositories.get(reference.repositoryId);
          return source?.documentPaths.includes(reference.path)
            ? [
                {
                  label: `${reference.repositoryId}/${reference.path}`,
                  state: documentState(source, reference.path),
                },
              ]
            : [];
        }),
      ];
      const files: ClientFile[] = [
        {
          path: `${module.path}/AGENTS.md`,
          kind: 'module-instructions',
          content: markDocument(
            [
              `# ${module.path} Module Instructions`,
              '',
              module.description,
              '',
              'Read the repository root AGENTS.md and docs/REPO_BASELINE.md before changing this module. Check the current source and contracts.',
              'Document paths are relative to the repository root; paths prefixed with another repository name are relative to the workspace root.',
              ...(references.length
                ? [
                    '',
                    'Relevant documents:',
                    '',
                    ...references.map(
                      ({ label, state }) =>
                        `- \`${label}\`${state === 'draft' ? ' (draft; confirm decisions before implementation)' : ''}`,
                    ),
                  ]
                : []),
              '',
            ].join('\n'),
          ),
        },
      ];
      if (clients.includes('claude'))
        files.push({
          path: `${module.path}/CLAUDE.md`,
          kind: 'module-client-instructions',
          content: markDocument('@AGENTS.md\n'),
        });
      return files;
    });
}

function createWorkspaceFiles(
  workspace: WorkspaceBaselineInput,
  repositories: RepoBaselineInput[],
  clients: ClientName[],
): ClientFile[] {
  const entries = repositories.map(
    (repo) => `- \`${repo.id}/\`${repo.description ? ` — ${repo.description}` : ''}`,
  );
  const files: ClientFile[] = [
    {
      path: 'AGENTS.md',
      kind: 'workspace-instructions',
      content: markDocument(
        [
          `# ${workspace.id} Workspace Instructions`,
          '',
          'This workspace contains independent repositories. Identify the target repository before changing files. Read its AGENTS.md and docs/REPO_BASELINE.md, then follow module instructions where present.',
          ...(clients.includes('codex')
            ? [
                'For Codex, also read .codex/rules/workspace.md for cross-repository coordination rules.',
              ]
            : []),
          '',
          'For work crossing repositories, inspect contracts and changes in each affected repository. Keep Git operations, checks, and commits scoped to the appropriate repository.',
          '',
          'Read docs/REPO_BASELINE.md for the repository map.',
          '',
        ].join('\n'),
      ),
    },
    {
      path: 'docs/REPO_BASELINE.md',
      kind: 'workspace-map',
      content: markDocument(
        [
          `# ${workspace.id} Repository Map`,
          '',
          'Each directory below is an independent repository with its own baseline and checks.',
          '',
          ...entries,
          '',
        ].join('\n'),
      ),
    },
  ];
  if (clients.includes('codex'))
    files.push({
      path: '.codex/rules/workspace.md',
      kind: 'workspace-client-rule',
      content: markDocument(
        [
          '# Workspace Coordination',
          '',
          'Use this file for work that spans independent repositories in this workspace.',
          '',
          '- Keep a task inside one owning repository by default. Read another repository only to verify an explicit dependency or contract; edit across repositories only when requested or required by verified evidence.',
          '- Before editing, map each planned file to the requested outcome. Include only required correctness or compatibility work and focused checks; exclude adjacent refactors, unrelated docs or configuration, dependencies, and tooling.',
          "- Read the owning repository's AGENTS.md and docs/REPO_BASELINE.md, then check applicable module instructions. Treat each repository as an independent Git root and keep commands, status checks, and commits scoped accordingly.",
          '- If essential scope is ambiguous, ask one focused question. Otherwise state the bounded assumption and inspect the final diff for unrelated changes.',
          '- For an approved cross-repository change, verify the source and contract in every affected repository. Keep shared API or document paths tied to their owning repository.',
          '- Keep workspace coordination guidance here; keep implementation, framework, and domain rules in the owning repository.',
          '',
        ].join('\n'),
      ),
    });
  if (clients.includes('claude'))
    files.push({
      path: 'CLAUDE.md',
      kind: 'workspace-client-instructions',
      content: markDocument('@AGENTS.md\n@.claude/rules/workspace.md\n'),
    });
  if (clients.includes('claude'))
    files.push({
      path: '.claude/rules/workspace.md',
      kind: 'workspace-client-rule',
      content: markDocument(
        [
          '# Workspace Coordination',
          '',
          'Use this file for work that spans independent repositories in this workspace.',
          '',
          '- Keep a task inside one owning repository by default. Read another repository only to verify an explicit dependency or contract; edit across repositories only when requested or required by verified evidence.',
          '- Before editing, map each planned file to the requested outcome. Include only required correctness or compatibility work and focused checks; exclude adjacent refactors, unrelated docs or configuration, dependencies, and tooling.',
          "- Read the owning repository's AGENTS.md and docs/REPO_BASELINE.md, then check applicable module instructions. Treat each repository as an independent Git root and keep commands, status checks, and commits scoped accordingly.",
          '- If essential scope is ambiguous, ask one focused question. Otherwise state the bounded assumption and inspect the final diff for unrelated changes.',
          '- For an approved cross-repository change, verify the source and contract in every affected repository. Keep shared API or document paths tied to their owning repository.',
          '- Keep workspace coordination guidance here; keep implementation, framework, and domain rules in the owning repository.',
          '',
        ].join('\n'),
      ),
    });
  return files;
}

function preserveProjectInstructions(
  files: ReturnType<typeof planBundleUpgrade>['files'],
  existingFiles: ExistingBundleFile[],
) {
  const owned = new Set(
    existingFiles
      .filter((file) => file.path.endsWith('/AGENTS.md') || file.path === 'AGENTS.md')
      .filter(
        (file) =>
          file.content !== undefined &&
          !file.content.includes('<!-- generated by engineering-blueprint'),
      )
      .map((file) => file.path),
  );
  return { files: files.filter((file) => !owned.has(file.path)), ownedPaths: [...owned] };
}

export function planRepoBaseline(options: RepoBaselineOptions) {
  if (
    !Array.isArray(options.repositories) ||
    options.repositories.length < 1 ||
    options.repositories.length > 20
  )
    throw new Error('Repositories must contain 1 to 20 entries.');
  const ids = options.repositories.map((repo) => repo?.id);
  if (new Set(ids).size !== ids.length) throw new Error('Repository ids must be unique.');
  options.repositories.forEach(validateRepository);
  const repositories = new Map(options.repositories.map((repo) => [repo.id, repo]));
  const clients = options.clients || ['codex', 'claude'];
  const workspace =
    options.workspace &&
    (() => {
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(options.workspace.id))
        throw new Error('Workspace needs a safe id.');
      const upgrade = planBundleUpgrade({
        clients,
        include: [],
        existingFiles: options.workspace.existingFiles,
        inventoryComplete: options.workspace.inventoryComplete,
        baseline: options.workspace.baseline,
        detail: options.detail,
        additionalFiles: createWorkspaceFiles(options.workspace, options.repositories, clients),
      });
      const proposed = preserveProjectInstructions(upgrade.files, options.workspace.existingFiles);
      return {
        ...upgrade,
        files: proposed.files,
        preservedPaths: [...upgrade.preservedPaths, ...proposed.ownedPaths],
        manifest: {
          version: 1 as const,
          files: proposed.files.map((file) => ({ path: file.path, sha256: file.proposedHash })),
        },
      };
    })();
  return {
    ...(workspace ? { workspace } : {}),
    repositories: options.repositories.map((repo) => {
      const knownDocuments = new Set(repo.documentPaths);
      const moduleChecks = repo.modules.map((module) => ({
        path: module.path,
        status: repo.directoryPaths?.includes(module.path)
          ? 'present-in-inventory'
          : repo.directoryPaths && repo.inventoryComplete
            ? 'missing-from-inventory'
            : 'not-inspected',
      }));
      const specChecks = repo.modules.flatMap((module) => [
        ...module.specs.map((path) => ({
          module: module.path,
          repositoryId: repo.id,
          path,
          status: knownDocuments.has(path)
            ? 'present-in-inventory'
            : repo.inventoryComplete
              ? 'missing-from-inventory'
              : 'not-inspected',
          documentState: knownDocuments.has(path) ? documentState(repo, path) : 'not-supplied',
        })),
        ...(module.externalSpecs || []).map((reference) => {
          const source = repositories.get(reference.repositoryId);
          const present = source?.documentPaths.includes(reference.path) || false;
          return {
            module: module.path,
            repositoryId: reference.repositoryId,
            path: reference.path,
            status: !source
              ? 'repository-not-in-request'
              : present
                ? 'present-in-inventory'
                : source.inventoryComplete
                  ? 'missing-from-inventory'
                  : 'not-inspected',
            documentState:
              present && source ? documentState(source, reference.path) : 'not-supplied',
          };
        }),
      ]);
      const upgrade = planBundleUpgrade({
        clients,
        include: options.include || ['instructions', 'agents', 'skills', 'rules', 'framework'],
        agents: options.agents,
        skills: options.skills,
        rules: repo.rules || options.rules,
        detail: options.detail,
        framework: repo.framework,
        language: repo.language,
        existingFiles: repo.existingFiles,
        inventoryComplete: repo.inventoryComplete,
        baseline: repo.baseline,
        additionalFiles: [
          createModuleMap(repo, repositories),
          ...(options.include === undefined || options.include.includes('instructions')
            ? createModuleFiles(repo, repositories, clients)
            : []),
        ],
      });
      const projectInstructions = repo.existingFiles.find((file) => file.path === 'AGENTS.md');
      const proposed = preserveProjectInstructions(upgrade.files, repo.existingFiles);
      const proposedFiles = proposed.files;
      return {
        id: repo.id,
        ...upgrade,
        files: proposedFiles,
        preservedPaths: [...upgrade.preservedPaths, ...proposed.ownedPaths],
        instructionCheck: proposed.ownedPaths.includes('AGENTS.md')
          ? projectInstructions?.content?.includes('docs/REPO_BASELINE.md')
            ? 'project-instructions-linked'
            : 'link-project-instructions'
          : 'toolkit-instructions',
        specChecks,
        moduleChecks,
        manifest: {
          version: 1 as const,
          files: proposedFiles.map((file) => ({ path: file.path, sha256: file.proposedHash })),
        },
      };
    }),
    guidance:
      'Each repository is independent. The host must inspect its files and specs, review proposed changes, and apply them in that repository. The MCP server never reads or writes repositories.',
  };
}
