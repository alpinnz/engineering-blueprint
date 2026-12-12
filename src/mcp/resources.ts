import {
  getArtifact,
  listArtifactIds,
  listArtifacts,
  requireArtifactId,
} from '../catalog/artifact-catalog.js';

export function listResources() {
  return [
    ...listArtifactIds('rule').map((name) => ({
      uri: `blueprint://rules/${name}`,
      name: `Rule: ${name}`,
      mimeType: 'text/markdown',
    })),
    ...listArtifacts()
      .filter((artifact) => artifact.kind !== 'rule')
      .map((artifact) => ({
        uri: `blueprint://artifacts/${artifact.kind}/${artifact.id}`,
        name: `${artifact.kind}: ${artifact.id}`,
        description: artifact.title,
        mimeType: 'text/markdown',
      })),
  ];
}

export function getResourceContents(uri: unknown): string {
  if (typeof uri !== 'string') throw new Error('Resource URI is required');
  if (uri.startsWith('blueprint://rules/')) {
    const name = requireArtifactId(uri.slice('blueprint://rules/'.length), 'rule');
    return getArtifact({ id: name, kind: 'rule' });
  }
  if (uri.startsWith('blueprint://artifacts/')) {
    const [kind, id, ...extra] = uri.slice('blueprint://artifacts/'.length).split('/');
    if (extra.length) throw new Error('Invalid artifact resource URI');
    const artifact = listArtifacts({ kind }).find((item) => item.id === id);
    if (!artifact) throw new Error('Unknown artifact resource');
    const framework =
      artifact.kind === 'framework' ? id : process.env.BLUEPRINT_FRAMEWORK || 'generic';
    return getArtifact({ id, kind, framework, language: process.env.BLUEPRINT_LANGUAGE || '' });
  }
  throw new Error('Unknown resource URI');
}
