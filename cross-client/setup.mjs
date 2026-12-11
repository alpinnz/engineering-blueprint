import fs from 'node:fs';
import path from 'node:path';
import { applicableRules, composeBundle } from './artifacts.mjs';

function readPath(target, relativePath) {
  const destination = path.resolve(target, relativePath);
  const prefix = `${path.resolve(target)}${path.sep}`;
  if (!destination.startsWith(prefix)) throw new Error(`Unsafe toolkit path: ${relativePath}`);

  const segments = relativePath.split(/[\\/]/);
  let current = path.resolve(target);
  for (const segment of segments) {
    current = path.join(current, segment);
    try {
      const stat = fs.lstatSync(current);
      if (stat.isSymbolicLink())
        throw new Error(`Refusing symbolic link in toolkit path: ${relativePath}`);
      if (current !== destination && !stat.isDirectory())
        throw new Error(`Toolkit path parent is not a directory: ${current}`);
      if (current === destination && !stat.isFile())
        throw new Error(`Toolkit destination is not a file: ${current}`);
      if (current === destination)
        return { destination, content: fs.readFileSync(current, 'utf8') };
    } catch (error) {
      if (error.code === 'ENOENT') return { destination, content: null };
      throw error;
    }
  }
  return { destination, content: null };
}

function createDirectories(target, relativeDirectory) {
  let current = path.resolve(target);
  for (const segment of relativeDirectory.split(/[\\/]/).filter(Boolean)) {
    current = path.join(current, segment);
    try {
      const stat = fs.lstatSync(current);
      if (stat.isSymbolicLink() || !stat.isDirectory())
        throw new Error(`Refusing unsafe toolkit directory: ${current}`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      fs.mkdirSync(current);
    }
  }
}

export function setupToolkit(target, options = {}) {
  const root = path.resolve(target);
  if (
    !fs.existsSync(root) ||
    !fs.lstatSync(root).isDirectory() ||
    fs.lstatSync(root).isSymbolicLink()
  ) {
    throw new Error('Target must be an existing, non-symbolic-link directory.');
  }
  if (options.force && !options.apply) throw new Error('--force requires --apply.');

  const include = ['instructions', 'agents', 'skills', 'rules', 'framework'];
  if (options.hooks) include.push('hooks');
  const framework = options.framework || 'generic';
  const bundle = composeBundle({
    ...options,
    framework,
    rules: options.rules ?? applicableRules(framework),
    target: root,
    include,
  });
  const changes = bundle.files.map((file) => {
    const current = readPath(root, file.path);
    const status =
      current.content === file.content
        ? 'unchanged'
        : current.content === null
          ? 'create'
          : options.force
            ? 'overwrite'
            : 'preserve';
    return { path: file.path, status, content: file.content };
  });

  if (options.apply) {
    for (const change of changes) {
      if (change.status !== 'create' && change.status !== 'overwrite') continue;
      const parent = path.posix.dirname(change.path);
      createDirectories(root, parent === '.' ? '' : parent);
      fs.writeFileSync(path.resolve(root, change.path), change.content, {
        flag: change.status === 'create' ? 'wx' : 'w',
      });
    }
  }

  return {
    framework: bundle.framework,
    language: bundle.language,
    clients: bundle.clients,
    applied: options.apply === true,
    changes: changes.map(({ path: filePath, status }) => ({ path: filePath, status })),
  };
}
