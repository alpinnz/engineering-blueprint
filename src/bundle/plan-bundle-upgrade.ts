import { composeBundle, contentHash } from './compose-bundle.js';
import type { BundleManifest, BundleOptions } from './compose-bundle.js';
import type { ClientFile } from './client-adapters.js';

export interface ExistingBundleFile {
  path: string;
  content?: string;
}

export interface BundleUpgradeOptions extends BundleOptions {
  existingFiles: ExistingBundleFile[];
  inventoryComplete?: boolean;
  baseline?: BundleManifest;
  detail?: 'full' | 'summary';
  additionalFiles?: ClientFile[];
}

function isSafeRelativePath(filePath: string): boolean {
  return (
    /^[A-Za-z0-9._/-]+$/.test(filePath) &&
    filePath.split('/').every((segment) => segment !== '' && segment !== '.' && segment !== '..')
  );
}

export function planBundleUpgrade(options: BundleUpgradeOptions) {
  const {
    existingFiles,
    inventoryComplete = false,
    baseline,
    detail = 'full',
    additionalFiles = [],
    ...bundleOptions
  } = options;
  if (!['full', 'summary'].includes(detail))
    throw new Error('Bundle detail must be full or summary.');
  if (
    !Array.isArray(existingFiles) ||
    existingFiles.length > 500 ||
    existingFiles.some(
      (file) =>
        !file ||
        typeof file.path !== 'string' ||
        !isSafeRelativePath(file.path) ||
        (file.content !== undefined &&
          (typeof file.content !== 'string' || file.content.length > 250000)),
    )
  )
    throw new Error(
      'Existing files need safe relative paths and optional content up to 250000 characters.',
    );
  if (typeof inventoryComplete !== 'boolean')
    throw new Error('inventoryComplete must be a boolean.');
  if (
    baseline !== undefined &&
    (!baseline ||
      typeof baseline !== 'object' ||
      baseline.version !== 1 ||
      !Array.isArray(baseline.files) ||
      baseline.files.length > 500 ||
      baseline.files.some(
        (file) =>
          !file ||
          typeof file.path !== 'string' ||
          !isSafeRelativePath(file.path) ||
          typeof file.sha256 !== 'string' ||
          !/^[a-f0-9]{64}$/.test(file.sha256),
      ) ||
      new Set(baseline.files.map((file) => file.path)).size !== baseline.files.length)
  )
    throw new Error('Baseline must be a unique version 1 bundle manifest with SHA-256 hashes.');
  const paths = existingFiles.map((file) => file.path);
  if (new Set(paths).size !== paths.length) throw new Error('Existing file paths must be unique.');

  const bundle = composeBundle(bundleOptions);
  if (additionalFiles.some((file) => !isSafeRelativePath(file.path)))
    throw new Error('Additional files need safe relative paths.');
  if (
    new Set([...bundle.files, ...additionalFiles].map((file) => file.path)).size !==
    bundle.files.length + additionalFiles.length
  )
    throw new Error('Proposed file paths must be unique.');
  const proposedFiles = [...bundle.files, ...additionalFiles];
  const existing = new Map(existingFiles.map((file) => [file.path, file]));
  const baselineHashes = new Map(baseline?.files.map((file) => [file.path, file.sha256]));
  const desiredPaths = new Set(proposedFiles.map((file) => file.path));
  return {
    clients: bundle.clients,
    files: proposedFiles.map((file) => {
      const current = existing.get(file.path);
      const currentHash = current?.content === undefined ? undefined : contentHash(current.content);
      const proposedHash = contentHash(file.content);
      const baselineHash = baselineHashes.get(file.path);
      const operation = current
        ? current.content === undefined
          ? 'inspect-existing'
          : current.content === file.content
            ? 'unchanged'
            : baselineHash && currentHash === baselineHash
              ? 'review-toolkit-change'
              : baselineHash && proposedHash === baselineHash
                ? 'preserve-user-change'
                : baselineHash
                  ? 'review-conflict'
                  : 'review-change'
        : inventoryComplete
          ? 'propose-create'
          : 'inspect-absence';
      return {
        path: file.path,
        kind: file.kind,
        operation,
        proposedHash,
        bytes: Buffer.byteLength(file.content, 'utf8'),
        ...(currentHash !== undefined ? { currentHash } : {}),
        ...(baselineHash !== undefined ? { baselineHash } : {}),
        ...(detail === 'full' && (operation === 'propose-create' || operation.startsWith('review-'))
          ? { proposedContent: file.content }
          : {}),
      };
    }),
    preservedPaths: paths.filter((path) => !desiredPaths.has(path)),
    guidance:
      'The host must verify the supplied inventory and current hashes before applying a reviewable diff. Preserve unrelated files and human edits. This plan never writes project files.',
  };
}
