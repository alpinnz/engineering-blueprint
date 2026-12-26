import { createHash } from 'node:crypto';
import {
  getAgentDescription,
  getArtifact,
  listArtifacts,
  markDocument,
  recommendedRules,
  validateArtifactContext,
} from '../catalog/artifact-catalog.js';
import { createClientAdapter } from './client-adapters.js';
import type { ClientFile, ClientName } from './client-adapters.js';

export interface BundleOptions {
  framework?: string;
  language?: string;
  clients?: ClientName[];
  include?: string[];
  agents?: string[];
  skills?: string[];
  rules?: string[];
  paths?: string[];
}

export interface Bundle {
  framework: string;
  language: string;
  clients: ClientName[];
  files: ClientFile[];
  manifest: BundleManifest;
}

export interface BundleManifest {
  version: 1;
  files: { path: string; sha256: string }[];
}

export function contentHash(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}

function addFile(files: ClientFile[], filePath: string, content: string, kind: string): void {
  files.push({ path: filePath, kind, content });
}

export function composeBundle({
  framework = 'generic',
  language = '',
  clients = ['portable'],
  include = ['instructions', 'agents', 'skills', 'rules', 'framework', 'hooks'],
  agents = ['architect', 'reviewer', 'security'],
  skills = ['repository-discovery', 'implementation-planning', 'code-style'],
  rules = recommendedRules(framework),
  paths,
}: BundleOptions = {}): Bundle {
  validateArtifactContext(framework, language);
  if (
    !Array.isArray(clients) ||
    clients.some((client) => !['portable', 'codex', 'claude'].includes(client))
  ) {
    throw new Error('Clients must contain portable, codex, and/or claude.');
  }
  const selectedClients = [...new Set(clients)];
  const clientAdapters = selectedClients.map(createClientAdapter);
  if (
    !Array.isArray(include) ||
    include.some(
      (kind) => !['instructions', 'agents', 'skills', 'rules', 'framework', 'hooks'].includes(kind),
    )
  ) {
    throw new Error(
      'Include must contain instructions, agents, skills, rules, framework, and/or hooks.',
    );
  }
  const agentIds = new Set(listArtifacts({ kind: 'agent' }).map(({ id }) => id));
  const skillIds = new Set(listArtifacts({ kind: 'skill' }).map(({ id }) => id));
  const ruleIds = new Set(listArtifacts({ kind: 'rule' }).map(({ id }) => id));
  if (!Array.isArray(agents) || agents.some((id) => !agentIds.has(id)))
    throw new Error('Unknown agent selection.');
  if (!Array.isArray(skills) || skills.some((id) => !skillIds.has(id)))
    throw new Error('Unknown skill selection.');
  if (!Array.isArray(rules) || rules.some((id) => !ruleIds.has(id)))
    throw new Error('Unknown rule selection.');

  const files: ClientFile[] = [];
  const wants = (kind: string) => include.includes(kind);
  if (wants('instructions')) {
    addFile(
      files,
      'AGENTS.md',
      getArtifact({ id: 'instructions', kind: 'instructions' }),
      'instructions',
    );
    addFile(
      files,
      'docs/ENGINEERING_MEMORY.md',
      markDocument(getArtifact({ id: 'project-memory', kind: 'instructions' })),
      'instructions',
    );
    files.push(
      ...clientAdapters.flatMap((adapter) => adapter.instructionFiles({ markDocument, include })),
    );
  }
  if (wants('rules')) {
    for (const name of new Set(rules)) {
      const content = markDocument(getArtifact({ id: name, kind: 'rule' }));
      addFile(files, `.codex/rules/${name}.md`, content, 'rule');
      if (selectedClients.includes('claude'))
        addFile(files, `.claude/rules/${name}.md`, content, 'rule');
    }
  }
  if (wants('framework')) {
    addFile(
      files,
      'docs/framework/FRAMEWORK_GUIDE.md',
      markDocument(getArtifact({ id: framework, kind: 'framework' })),
      'framework',
    );
  }
  if (wants('skills')) {
    const skillDirectories = new Set(clientAdapters.map((adapter) => adapter.skillDirectory));
    for (const directory of skillDirectories)
      for (const id of new Set(skills))
        addFile(
          files,
          `${directory}/${id}/SKILL.md`,
          markDocument(getArtifact({ id, kind: 'skill', framework, language })),
          'skill',
        );
  }
  if (wants('agents')) {
    for (const id of new Set(agents)) {
      const context = { id, description: getAgentDescription(id), markDocument };
      files.push(...clientAdapters.flatMap((adapter) => adapter.agentFiles(context)));
    }
  }
  if (wants('hooks')) {
    const hookContext = { framework, language };
    for (const adapter of clientAdapters)
      files.push(...adapter.configFiles(), ...adapter.hookFiles(hookContext));
  }
  if (
    paths !== undefined &&
    (!Array.isArray(paths) ||
      paths.length > 500 ||
      paths.some(
        (filePath) => typeof filePath !== 'string' || !files.some((file) => file.path === filePath),
      ))
  )
    throw new Error('Requested bundle paths must exist in the selected bundle.');
  const selectedFiles =
    paths === undefined ? files : files.filter((file) => paths.includes(file.path));
  return {
    framework,
    language,
    clients: selectedClients,
    files: selectedFiles,
    manifest: {
      version: 1,
      files: selectedFiles.map((file) => ({ path: file.path, sha256: contentHash(file.content) })),
    },
  };
}

export function summarizeBundle(bundle: Bundle) {
  return {
    framework: bundle.framework,
    language: bundle.language,
    clients: bundle.clients,
    files: bundle.files.map((file) => ({
      path: file.path,
      kind: file.kind,
      bytes: Buffer.byteLength(file.content, 'utf8'),
      sha256: contentHash(file.content),
    })),
    manifest: bundle.manifest,
  };
}
