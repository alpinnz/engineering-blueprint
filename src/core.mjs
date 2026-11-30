/**
 * Engineering Blueprint: Node.js-only core.
 * Zero third-party runtime dependencies; cross-platform, project-aware injector.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const COMMON = path.join(ROOT, 'templates', 'common');
const PROFILES = path.join(ROOT, 'profiles');
const ADAPTERS = path.join(ROOT, 'adapters');
const MANIFEST = '.engineering/blueprint-manifest.json';
const FRAMEWORK_FILES = {
  'FRAMEWORK_GUIDE.md': 'docs/framework/FRAMEWORK_GUIDE.md',
  'TUNING_LOOP.md': 'docs/framework/TUNING_LOOP.md',
};
const OPTIONAL_ASSETS = {
  '.github/workflows/engineering-docs.yml': 'examples/engineering-docs.yml',
};

export class BlueprintError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BlueprintError';
  }
}
const exists = (p) => {
  try {
    fs.lstatSync(p);
    return true;
  } catch (e) {
    if (e.code === 'ENOENT') return false;
    throw e;
  }
};
const isFile = (p) => {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
};
const isDir = (p) => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};
const utf8 = (p) => fs.readFileSync(p, 'utf8');
const now = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const normal = (p) => p.split(path.sep).join('/');
function validRel(raw) {
  if (
    typeof raw !== 'string' ||
    !raw ||
    raw.startsWith('/') ||
    raw.includes('\\') ||
    raw.includes(':') ||
    raw.includes('\0')
  )
    return false;
  const parts = raw.split('/');
  return parts.every((part) => part && part !== '.' && part !== '..');
}
function checkRel(raw) {
  if (!validRel(raw)) throw new BlueprintError(`Unsafe relative path: ${raw}`);
  return raw;
}
function jsonFile(file, fallback = null) {
  if (!exists(file)) return fallback;
  if (fs.lstatSync(file).isSymbolicLink()) return fallback;
  try {
    return JSON.parse(utf8(file));
  } catch {
    return fallback;
  }
}
export function getProfiles() {
  const profiles = {};
  for (const id of fs.readdirSync(PROFILES).sort()) {
    const jsonPath = path.join(PROFILES, id, 'profile.json');
    if (!isFile(jsonPath)) continue;
    const spec = jsonFile(jsonPath);
    if (
      !spec ||
      spec.id !== id ||
      typeof spec.title !== 'string' ||
      !Array.isArray(spec.checks) ||
      typeof spec.focus !== 'object'
    ) {
      throw new BlueprintError(`Invalid framework profile: ${jsonPath}`);
    }
    profiles[id] = spec;
  }
  return profiles;
}
export function getTools() {
  const out = {};
  for (const id of fs.readdirSync(ADAPTERS).sort()) {
    const desc = path.join(ADAPTERS, id, 'tool.json');
    if (!isFile(desc)) continue;
    const spec = jsonFile(desc);
    if (
      !spec ||
      !/^[a-z][a-z0-9-]{1,40}$/.test(id) ||
      spec.id !== id ||
      typeof spec.title !== 'string' ||
      typeof spec.description !== 'string' ||
      !spec.files ||
      typeof spec.files !== 'object' ||
      Array.isArray(spec.files)
    )
      throw new BlueprintError(`Invalid agent adapter: ${desc}`);
    for (const [src, dest] of Object.entries(spec.files)) {
      if (!validRel(src) || !validRel(dest))
        throw new BlueprintError(`Unsafe adapter path: ${src} -> ${dest}`);
      const source = path.join(ADAPTERS, id, ...src.split('/'));
      if (!isFile(source) || fs.lstatSync(source).isSymbolicLink())
        throw new BlueprintError(`Missing/unsafe adapter source: ${source}`);
    }
    out[id] = spec;
  }
  if (!Object.keys(out).length)
    throw new BlueprintError('No coding tool adapter definitions found.');
  return out;
}
export function selectTools(value, available = getTools()) {
  if (value === 'all' || value === undefined || value === null)
    return Object.keys(available).sort();
  if (value === 'portable' || (Array.isArray(value) && value.length === 0)) return [];
  const parts = typeof value === 'string' ? value.split(',') : value;
  if (
    !Array.isArray(parts) ||
    !parts.length ||
    parts.some((x) => typeof x !== 'string' || !x.trim())
  )
    throw new BlueprintError('Use --tools all, portable, or a comma-separated list from `tools`.');
  const selected = [...new Set(parts.map((x) => x.trim().toLowerCase()))].sort();
  if (selected.includes('all') || selected.includes('portable'))
    throw new BlueprintError('Use --tools all, portable, or a comma-separated list from `tools`.');
  const unknown = selected.filter((x) => !Object.hasOwn(available, x));
  if (unknown.length)
    throw new BlueprintError(
      `Unknown AI tool(s): ${unknown.join(', ')}. Run 'tools' to list supported agents.`,
    );
  return selected;
}
export function packageManager(target) {
  for (const [file, manager] of Object.entries({
    'pnpm-lock.yaml': 'pnpm',
    'yarn.lock': 'yarn',
    'bun.lock': 'bun',
    'bun.lockb': 'bun',
    'package-lock.json': 'npm',
  })) {
    if (isFile(path.join(target, file))) return manager;
  }
  const pkg = jsonFile(path.join(target, 'package.json'), {});
  const candidate = typeof pkg?.packageManager === 'string' ? pkg.packageManager.split('@')[0] : '';
  return ['npm', 'pnpm', 'yarn', 'bun'].includes(candidate) ? candidate : 'npm';
}
export function detectFramework(target, ambiguousOk = false) {
  const evidence = [];
  const matches = new Set();
  const pkg = jsonFile(path.join(target, 'package.json'), {});
  const deps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
  const has = (key) => Object.hasOwn(deps, key);
  // A specialized framework commonly bundles its lower-level platform. Select
  // the top-level application framework rather than creating false ambiguity.
  if (has('next')) {
    matches.add('nextjs');
    evidence.push('package.json: next');
  } else if (has('@nestjs/core')) {
    matches.add('nestjs');
    evidence.push('package.json: @nestjs/core');
  } else if (has('@sveltejs/kit')) {
    matches.add('sveltekit');
    evidence.push('package.json: @sveltejs/kit');
  } else if (has('@angular/core')) {
    matches.add('angular');
    evidence.push('package.json: @angular/core');
  } else if (has('vue')) {
    matches.add('vue');
    evidence.push('package.json: vue');
  } else if (has('react')) {
    matches.add('react');
    evidence.push('package.json: react');
  } else if (has('express')) {
    matches.add('express');
    evidence.push('package.json: express');
  }
  // Explicitly declared dual stacks still need a package-root decision.
  if (
    has('express') &&
    (has('react') || has('vue') || has('@angular/core') || has('@sveltejs/kit')) &&
    !has('next') &&
    !has('@nestjs/core')
  ) {
    matches.add('express');
    evidence.push('package.json: express (also present)');
  }
  const pubspec = path.join(target, 'pubspec.yaml');
  if (
    isFile(pubspec) &&
    !fs.lstatSync(pubspec).isSymbolicLink() &&
    /^\s*flutter\s*:/m.test(utf8(pubspec).slice(0, 150000))
  ) {
    matches.add('flutter');
    evidence.push('pubspec.yaml: flutter');
  }
  if (isFile(path.join(target, 'go.mod'))) {
    matches.add('go');
    evidence.push('go.mod');
  }
  if (isFile(path.join(target, 'Cargo.toml'))) {
    matches.add('rust');
    evidence.push('Cargo.toml');
  }
  const composer = jsonFile(path.join(target, 'composer.json'), {});
  if (Object.hasOwn(composer?.require || {}, 'laravel/framework')) {
    matches.add('laravel');
    evidence.push('composer.json: laravel/framework');
  }
  const pythonSources = [];
  for (const name of ['pyproject.toml', 'requirements.txt', 'Pipfile']) {
    const f = path.join(target, name);
    if (isFile(f) && !fs.lstatSync(f).isSymbolicLink())
      pythonSources.push({ name, content: utf8(f).slice(0, 150000) });
  }
  const fastapiSource = pythonSources.find(({ content }) => /\bfastapi\b/i.test(content));
  if (fastapiSource) {
    matches.add('fastapi');
    evidence.push(`${fastapiSource.name}: fastapi dependency`);
  }
  const djangoSource = pythonSources.find(({ content }) => /\bdjango\b/i.test(content));
  const hasManagePy = isFile(path.join(target, 'manage.py'));
  if (djangoSource || (hasManagePy && !fastapiSource)) {
    matches.add('django');
    evidence.push(djangoSource ? `${djangoSource.name}: django dependency` : 'manage.py');
  }
  for (const candidate of ['pom.xml', 'build.gradle', 'build.gradle.kts']) {
    const f = path.join(target, candidate);
    if (
      isFile(f) &&
      !fs.lstatSync(f).isSymbolicLink() &&
      /spring-boot/i.test(utf8(f).slice(0, 250000))
    ) {
      matches.add('springboot');
      evidence.push(`${candidate}: spring-boot`);
      break;
    }
  }
  if (matches.size > 1) {
    const summary = `Multiple frameworks: ${[...matches].sort().join(', ')}`;
    if (ambiguousOk) return { framework: null, evidence: [...evidence, summary] };
    throw new BlueprintError(
      `${summary}. Choose a single --framework or target an individual subproject.`,
    );
  }
  return { framework: [...matches][0] || null, evidence };
}

function resolveTarget(input, allowMissing = false) {
  if (typeof input !== 'string' || !input.trim())
    throw new BlueprintError('Target directory is required.');
  const expanded =
    input === '~'
      ? os.homedir()
      : input.startsWith('~/') || input.startsWith('~\\')
        ? path.join(os.homedir(), input.slice(2))
        : input;
  const target = path.resolve(expanded);
  if (exists(target)) {
    const stats = fs.lstatSync(target);
    if (stats.isSymbolicLink() || !stats.isDirectory())
      throw new BlueprintError(`Target must be a real directory, not a symlink/file: ${target}`);
  } else if (!allowMissing) {
    throw new BlueprintError(
      `Target directory does not exist: ${target}. Use --create-target with --apply to create it.`,
    );
  }
  if (target === ROOT || target.startsWith(ROOT + path.sep))
    throw new BlueprintError('Do not inject into the generator package or its internal folders.');
  // Reject paths with inaccessible ancestor or symbolic links INSIDE the target (not e.g. macOS /var).
  return target;
}
function safeDest(target, relative) {
  checkRel(relative);
  const output = path.resolve(target, ...relative.split('/'));
  if (!output.startsWith(target + path.sep))
    throw new BlueprintError(`Output escapes project: ${relative}`);
  let segment = target;
  for (const part of relative.split('/')) {
    segment = path.join(segment, part);
    if (exists(segment) && fs.lstatSync(segment).isSymbolicLink())
      throw new BlueprintError(`Refusing symlink destination: ${segment}`);
  }
  return output;
}
function loadManifest(target) {
  const file = safeDest(target, MANIFEST);
  if (!exists(file)) return null;
  let data;
  try {
    data = JSON.parse(utf8(file));
  } catch {
    throw new BlueprintError('Cannot read blueprint manifest; refusing to overwrite it.');
  }
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    typeof data.framework !== 'string' ||
    !data.files ||
    typeof data.files !== 'object' ||
    Array.isArray(data.files)
  )
    throw new BlueprintError('Invalid existing blueprint manifest.');
  if (
    data.tools !== undefined &&
    (!Array.isArray(data.tools) || data.tools.some((x) => typeof x !== 'string'))
  )
    throw new BlueprintError('Invalid tools in existing blueprint manifest.');
  for (const [name, hash] of Object.entries(data.files)) {
    checkRel(name);
    if (typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash))
      throw new BlueprintError('Invalid manifest file hash.');
  }
  return data;
}
function walkFiles(dir) {
  const out = [];
  for (const entry of fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) throw new BlueprintError(`Template symlink refused: ${full}`);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}
function templateFiles(framework, includeCi, selected) {
  const files = new Map();
  for (const file of walkFiles(COMMON)) {
    const rel = normal(path.relative(COMMON, file));
    files.set(rel, file);
  }
  for (const [source, dest] of Object.entries(FRAMEWORK_FILES)) {
    const file = path.join(PROFILES, framework, source);
    if (!isFile(file)) throw new BlueprintError(`Missing framework file: ${file}`);
    files.set(dest, file);
  }
  const adapters = getTools();
  for (const tool of selected) {
    for (const [src, dest] of Object.entries(adapters[tool].files)) {
      if (files.has(dest)) throw new BlueprintError(`Output collision in adapter ${tool}: ${dest}`);
      files.set(dest, path.join(ADAPTERS, tool, ...src.split('/')));
    }
  }
  if (includeCi) {
    for (const [dest, src] of Object.entries(OPTIONAL_ASSETS))
      files.set(dest, path.join(ROOT, src));
  }
  return [...files.entries()].sort(([a], [b]) => a.localeCompare(b));
}
function render(file, values) {
  let raw = utf8(file);
  for (const [key, value] of Object.entries(values)) raw = raw.split(key).join(value);
  return Buffer.from(raw, 'utf8');
}
export function inject(opts = {}) {
  const log = opts.log || console.log;
  const warn = opts.warn || console.error;
  const target = resolveTarget(opts.target ?? '.', !!opts.createTarget);
  const profiles = getProfiles();
  const old = loadManifest(target);
  const tools = selectTools(opts.tools === undefined ? (old?.tools ?? 'all') : opts.tools);
  const detected = detectFramework(
    target,
    (opts.framework !== undefined && opts.framework !== 'auto') || !!old,
  );
  const framework =
    opts.framework && opts.framework !== 'auto'
      ? opts.framework
      : (old?.framework ?? detected.framework);
  if (!framework)
    throw new BlueprintError(
      `Cannot auto-detect framework. Choose: ${Object.keys(profiles).join(', ')}.`,
    );
  if (!Object.hasOwn(profiles, framework))
    throw new BlueprintError(`Unknown framework: ${framework}`);
  if (old && old.framework !== framework)
    throw new BlueprintError(
      `Repository already managed as ${old.framework}; refusing to switch to ${framework}.`,
    );
  if (detected.framework && framework !== detected.framework)
    warn(
      `WARNING: detected ${detected.framework} but selected ${framework}; review the package root.`,
    );
  if (detected.evidence.some((x) => x.startsWith('Multiple frameworks')))
    warn('WARNING: multiple frameworks in root; select the intended package root.');
  const projectName = old?.project_name || opts.projectName || path.basename(target);
  if (typeof projectName !== 'string' || !/^[\p{L}\p{N}_ .-]{1,100}$/u.test(projectName))
    throw new BlueprintError('Invalid project name (max 100 characters).');
  const vars = {
    '{{PROJECT_NAME}}': projectName,
    '{{FRAMEWORK}}': profiles[framework].title,
    '{{FRAMEWORK_ID}}': framework,
    '{{DATE}}': old?.created_at?.slice(0, 10) || today(),
    '{{PACKAGE_MANAGER}}': packageManager(target),
  };
  const includeCi = !!opts.includeCi || !!old?.include_ci;
  const files = templateFiles(framework, includeCi, tools);
  // Preserve the original managed hash for a manually edited file. This keeps
  // its provenance intact and allows a later reconciliation without takeover.
  const managed = { ...(old?.files || {}) };
  const actions = [];
  const summary = { create: 0, update: 0, same: 0, protected: 0 };
  for (const [rel, src] of files) {
    const dest = safeDest(target, rel);
    const bytes = render(src, vars);
    const newHash = sha(bytes);
    let action;
    if (!exists(dest)) action = 'create';
    else if (!fs.lstatSync(dest).isFile()) action = 'protected';
    else {
      const current = sha(fs.readFileSync(dest));
      if (current === newHash) action = 'same';
      else if (Object.hasOwn(old?.files || {}, rel) && old.files[rel] === current)
        action = 'update';
      else action = 'protected';
    }
    summary[action] += 1;
    actions.push({ action, rel, dest, bytes });
    log(`${action.toUpperCase().padEnd(9)} ${rel}`);
    if (['create', 'update', 'same'].includes(action)) managed[rel] = newHash;
    // Protected/unowned files retain their previous manifest hash if owned.
    // Never adopt a file that was present before the first injection.
  }
  log(
    `\nFramework: ${framework} | Project: ${projectName} | package manager: ${packageManager(target)}`,
  );
  log(`AI tools: ${tools.length ? tools.join(', ') : 'portable (AGENTS.md only)'}`);
  log(
    `Summary: ${JSON.stringify(summary)} | mode: ${opts.apply ? 'APPLY' : 'PREVIEW (nothing written)'}`,
  );
  if (!opts.apply) {
    log(
      'Use --apply to create/update safe managed files. Use --create-target for a new directory.',
    );
    if (opts.saveConflicts && summary.protected)
      log(
        'With --apply, --save-conflicts writes new template proposals under .engineering/updates/<version>/.',
      );
    return {
      target,
      framework,
      tools,
      projectName,
      summary,
      previousVersion: old?.blueprint_version || null,
      version: VERSION,
      applied: false,
      conflicts: actions.filter((x) => x.action === 'protected').map((x) => x.rel),
    };
  }
  if (!exists(target)) fs.mkdirSync(target, { recursive: true });
  // Do not rely on checking only at preview time. Validate path before every write.
  for (const { action, rel, bytes } of actions) {
    if (action !== 'create' && action !== 'update') continue;
    const dest = safeDest(target, rel);
    if (action === 'create' && exists(dest))
      throw new BlueprintError(`Destination conflict: ${dest}`);
    if (action === 'update' && (!isFile(dest) || sha(fs.readFileSync(dest)) !== old.files[rel]))
      throw new BlueprintError(`File changed during sync: ${dest}`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (action === 'create') fs.writeFileSync(dest, bytes, { flag: 'wx' });
    else fs.writeFileSync(dest, bytes);
  }
  let snapshots = 0;
  if (opts.saveConflicts)
    for (const { action, rel, bytes } of actions) {
      if (action !== 'protected') continue;
      const preview = safeDest(target, `.engineering/updates/${VERSION}/${rel}.incoming`);
      // Never replace a reviewed incoming proposal or a symlink.
      if (exists(preview)) {
        log(`PRESERVED existing proposal: ${normal(path.relative(target, preview))}`);
        continue;
      }
      fs.mkdirSync(path.dirname(preview), { recursive: true });
      fs.writeFileSync(preview, bytes, { flag: 'wx' });
      snapshots++;
      log(`PROPOSAL  ${normal(path.relative(target, preview))}`);
    }
  const stamp = now();
  const data = {
    blueprint_version: VERSION,
    framework,
    tools,
    project_name: projectName,
    include_ci: includeCi,
    created_at: old?.created_at || stamp,
    synced_at: stamp,
    conflicts: actions.filter((x) => x.action === 'protected').map((x) => x.rel),
    files: Object.fromEntries(Object.entries(managed).sort(([a], [b]) => a.localeCompare(b))),
  };
  const manifestPath = safeDest(target, MANIFEST);
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(data, null, 2) + '\n');
  log(`\nApplied. Next: review AGENTS.md, docs/engineering/AI_TOOLS.md and audit your project.`);
  if (summary.protected) log(`Protected ${summary.protected} existing or manually edited file(s).`);
  return {
    target,
    framework,
    tools,
    projectName,
    summary,
    snapshots,
    conflicts: data.conflicts,
    previousVersion: old?.blueprint_version || null,
    version: VERSION,
    applied: true,
  };
}

/** Update a previously injected project; never silently initialize an unrelated project. */
export function update(opts = {}) {
  const target = resolveTarget(opts.target ?? '.');
  const old = loadManifest(target);
  if (!old)
    throw new BlueprintError(
      'Project is not managed by Engineering Blueprint. Run inject first, then use update.',
    );
  if (opts.createTarget) throw new BlueprintError('--create-target is not valid for update.');
  return inject({ ...opts, target });
}

/** Read-only inventory of the managed project and documented requirements. */
export function status(opts = {}) {
  const target = resolveTarget(opts.target ?? '.');
  const manifest = loadManifest(target);
  const docs = [
    'AGENTS.md',
    'docs/product/PROJECT_OVERVIEW.md',
    'docs/product/PRD.md',
    'docs/product/DOMAIN_MODEL.md',
    'docs/architecture/ARCHITECTURE.md',
    'docs/engineering/CODING_STANDARDS.md',
    'docs/engineering/TESTING_STRATEGY.md',
    'docs/engineering/SECURITY.md',
    'docs/contracts/API_CONTRACT.md',
    'docs/operations/DEPLOYMENT.md',
    'docs/framework/FRAMEWORK_GUIDE.md',
  ];
  const required = docs.map((rel) => ({ file: rel, exists: isFile(safeDest(target, rel)) }));
  const counts = { clean: 0, modified: 0, missing: 0, other: 0 };
  const files = [];
  for (const [rel, hash] of Object.entries(manifest?.files || {}).sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    const dest = safeDest(target, rel);
    const state = !exists(dest)
      ? 'missing'
      : !fs.lstatSync(dest).isFile()
        ? 'other'
        : sha(fs.readFileSync(dest)) === hash
          ? 'clean'
          : 'modified';
    counts[state] += 1;
    files.push({ file: rel, state });
  }
  const missingDocs = required.filter((x) => !x.exists).map((x) => x.file);
  const failures = [
    ...missingDocs.map((file) => `Required document missing: ${file}`),
    ...files
      .filter((x) => x.state === 'missing' || x.state === 'other')
      .map((x) => `Managed output ${x.state}: ${x.file}`),
  ];
  const warnings = files
    .filter((x) => x.state === 'modified')
    .map((x) => `Human-modified document (protected during update): ${x.file}`);
  const pendingReview = Array.isArray(manifest?.conflicts) ? manifest.conflicts : [];
  if (pendingReview.length)
    warnings.push(
      `${pendingReview.length} file(s) need manual review; run update --save-conflicts --apply to generate proposals.`,
    );
  if (manifest && manifest.blueprint_version !== VERSION)
    warnings.push(
      `Blueprint generator update available: ${manifest.blueprint_version || 'unknown'} -> ${VERSION}. Run update --target . --apply.`,
    );
  if (!manifest)
    warnings.unshift('Blueprint manifest not found; inject a framework profile before validating.');
  const result = {
    version: VERSION,
    project: path.basename(target),
    target,
    managed: !!manifest,
    blueprintVersion: manifest?.blueprint_version || null,
    generatorVersion: VERSION,
    updateAvailable: !!manifest && manifest.blueprint_version !== VERSION,
    pendingReview,
    framework: manifest?.framework || detectFramework(target, true).framework || null,
    tools: manifest?.tools || [],
    counts,
    missingDocs,
    required,
    files,
    failures,
    warnings,
    healthy: !!manifest && failures.length === 0,
  };
  if (opts.log)
    opts.log(`Project: ${result.project} | Framework: ${result.framework || 'undetected'} | Blueprint managed: ${result.managed}
Managed files: ${JSON.stringify(counts)} | Missing required docs: ${missingDocs.length}
${[...failures.map((x) => 'ERROR ' + x), ...warnings.map((x) => 'WARN ' + x)].join('\n') || 'All required docs found; managed files clean.'}`);
  return result;
}

function frameworkFacts(target, framework) {
  const facts = [];
  const addFact = (observation, sources, status = 'observed') =>
    facts.push({ observation, sources, status });
  const pkg = jsonFile(path.join(target, 'package.json'), {});
  const deps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
  const categories = {
    Routing: ['react-router', 'react-router-dom', '@tanstack/react-router'],
    'Client state/cache': [
      '@tanstack/react-query',
      'zustand',
      '@reduxjs/toolkit',
      'redux',
      'jotai',
    ],
    Validation: ['zod', 'joi', 'yup', 'express-validator'],
    Database: ['prisma', '@prisma/client', 'typeorm', 'sequelize', 'knex', 'pg'],
    Testing: [
      'vitest',
      'jest',
      '@testing-library/react',
      'supertest',
      'playwright',
      '@playwright/test',
    ],
    'HTTP security': ['helmet', 'express-rate-limit', 'cors'],
  };
  for (const [label, candidates] of Object.entries(categories)) {
    const found = candidates.filter((x) => Object.hasOwn(deps, x));
    if (found.length)
      addFact(`${label}: ${found.map((x) => '`' + x + '`').join(', ')}`, ['package.json']);
  }
  if (isFile(path.join(target, 'tsconfig.json')))
    addFact('TypeScript config detected (strict mode not verified).', ['tsconfig.json']);
  if (framework === 'nextjs') {
    const routers = ['app', 'src/app', 'pages', 'src/pages'].filter((x) =>
      isDir(path.join(target, x)),
    );
    addFact(
      'Router directory signals: ' + (routers.join(', ') || 'none detected'),
      routers.length ? routers.map((x) => `${x}/`) : ['app/', 'src/app/', 'pages/', 'src/pages/'],
      routers.length ? 'observed' : 'not detected',
    );
  }
  if (framework === 'go' && isFile(path.join(target, 'go.mod'))) {
    const src = utf8(path.join(target, 'go.mod')).slice(0, 150000);
    const goVersion = src.match(/^go\s+\S+/m)?.[0];
    if (goVersion) addFact(`Go version directive: \`${goVersion}\`.`, ['go.mod']);
    else addFact('No Go version directive detected.', ['go.mod'], 'not detected');
    const deps = [
      'github.com/gin-gonic/gin',
      'github.com/go-chi/chi',
      'github.com/labstack/echo',
      'gorm.io/gorm',
      'github.com/jackc/pgx',
    ];
    const found = deps.filter((x) => src.includes(x));
    if (found.length) addFact('Go dependencies mentioned: ' + found.join(', '), ['go.mod']);
  }
  if (framework === 'flutter' && isFile(path.join(target, 'pubspec.yaml'))) {
    const src = utf8(path.join(target, 'pubspec.yaml')).slice(0, 150000);
    const found = [
      'flutter_riverpod',
      'flutter_bloc',
      'provider',
      'go_router',
      'dio',
      'integration_test',
    ].filter((x) => new RegExp(`^\\s*${x}:`, 'm').test(src));
    if (found.length) addFact('Flutter packages mentioned: ' + found.join(', '), ['pubspec.yaml']);
  }
  return facts.length
    ? facts
    : [
        {
          observation: 'No configured framework-specific tool signal was detected.',
          sources: [],
          status: 'not detected',
        },
      ];
}
export function audit(opts = {}) {
  const target = resolveTarget(opts.target ?? '.');
  const old = loadManifest(target);
  const detected = detectFramework(target, true);
  const fw = old?.framework ?? detected.framework ?? 'UNKNOWN';
  const rootEntries = fs.readdirSync(target, { withFileTypes: true });
  const composeFiles = rootEntries
    .map((entry) => entry.name)
    .filter((name) => /^(?:docker-)?compose(?:\.[a-z0-9_-]+)?\.ya?ml$/i.test(name))
    .filter((name) => {
      const filePath = path.join(target, name);
      return isFile(filePath) && !fs.lstatSync(filePath).isSymbolicLink();
    });
  const childRepositories = rootEntries
    .filter(
      (entry) =>
        entry.isDirectory() &&
        !entry.name.startsWith('.') &&
        entry.name !== 'node_modules' &&
        exists(path.join(target, entry.name, '.git')),
    )
    .map((entry) => entry.name)
    .sort();
  const signals = [
    'go.mod',
    'pubspec.yaml',
    'package.json',
    'pyproject.toml',
    'Dockerfile',
    'docker-compose.yml',
    'docker-compose.yaml',
    'compose.yml',
    'compose.yaml',
    'tsconfig.json',
    '.env.example',
    'README.md',
  ]
    .filter((x) => isFile(path.join(target, x)))
    .map((x) => '`' + x + '`');
  signals.push(
    ...composeFiles.filter((x) => !signals.includes('`' + x + '`')).map((x) => '`' + x + '`'),
  );
  signals.push(
    ...['src', 'lib', 'internal', 'cmd', 'test', 'tests', '.github/workflows']
      .filter((x) => isDir(path.join(target, x)))
      .map((x) => '`' + x + '/`'),
  );
  const pkg = jsonFile(path.join(target, 'package.json'), {});
  const scripts =
    pkg?.scripts && typeof pkg.scripts === 'object' ? Object.keys(pkg.scripts).sort() : [];
  const scriptsSource = isFile(path.join(target, 'package.json'))
    ? '`package.json`'
    : 'no `package.json` found';
  const packageManagerSignals = [
    ['pnpm-lock.yaml', 'pnpm'],
    ['yarn.lock', 'yarn'],
    ['bun.lock', 'bun'],
    ['bun.lockb', 'bun'],
    ['package-lock.json', 'npm'],
  ]
    .filter(([file]) => isFile(path.join(target, file)))
    .map(([source, manager]) => ({ source, manager }));
  const declaredManager =
    typeof pkg?.packageManager === 'string' ? pkg.packageManager.split('@')[0] : '';
  if (['npm', 'pnpm', 'yarn', 'bun'].includes(declaredManager))
    packageManagerSignals.push({ source: 'package.json#packageManager', manager: declaredManager });
  const packageManagerName = packageManager(target);
  const packageManagerNames = [...new Set(packageManagerSignals.map(({ manager }) => manager))];
  const packageManagerLine = packageManagerSignals.length
    ? `- JavaScript package manager: \`${packageManagerName}\` (signals: ${packageManagerSignals.map(({ source, manager }) => `\`${source}\` → \`${manager}\``).join(', ')})`
    : isFile(path.join(target, 'package.json'))
      ? '- JavaScript package manager: `npm` by default; no lockfile or `packageManager` signal detected.'
      : '- JavaScript package manager: not detected; no recognized lockfile or `package.json` found.';
  const required = [
    ['README.md', 'Project setup'],
    ['AGENTS.md', 'Agent rules'],
    ['docs/product/PRD.md', 'Business requirements'],
    ['docs/architecture/ARCHITECTURE.md', 'System architecture'],
    ['docs/engineering/TESTING_STRATEGY.md', 'Testing strategy'],
    ['docs/engineering/SECURITY.md', 'Security rules'],
    ['docs/contracts/API_CONTRACT.md', 'API contracts'],
    ['docs/operations/DEPLOYMENT.md', 'Deployment'],
  ];
  const text = [
    '# Project Evidence Audit',
    '',
    `> Generated: ${now()}. Manifest-level evidence only; no implementation claims.`,
    '',
    '## Detection',
    `- Project: \`${path.basename(target)}\``,
    `- Framework: **${fw}**`,
    `- Selection source: ${old?.framework ? '`.engineering/blueprint-manifest.json`' : 'root-level detection signals'}`,
    '- Evidence:',
    ...(detected.evidence.length
      ? detected.evidence
      : ['No supported framework signal detected; select a profile or use `generic`.']
    ).map((x) => '- ' + x),
    packageManagerLine,
    ...(packageManagerNames.length > 1
      ? [
          `- Warning: conflicting package-manager signals found for ${packageManagerNames.map((x) => `\`${x}\``).join(', ')}; review the lockfiles and declaration above.`,
        ]
      : []),
    '',
    '## Repository evidence',
    `- Signals: ${signals.join(', ') || 'None'}`,
    `- Immediate child Git repositories (source: child \`.git\` markers): ${childRepositories.length ? childRepositories.map((name) => `\`${name}\``).join(', ') : 'None detected'}`,
    `- Available package scripts (source: ${scriptsSource}): ${scripts.length ? scripts.map((x) => '`' + x + '`').join(', ') : 'None detected'}`,
    '',
    '## Framework-specific observations (source declarations, not verified runtime behavior)',
    ...frameworkFacts(target, fw).flatMap(({ observation, sources, status }) => [
      `- **${status === 'observed' ? 'Observed' : 'Not detected'}:** ${observation}`,
      `  - Source: ${sources.length ? sources.map((source) => `\`${source}\``).join(', ') : 'No configured source matched'}`,
    ]),
    '',
    '## Documentation inventory',
    '| File | Status | Purpose |',
    '|---|---|---|',
    ...required.map(
      ([f, purpose]) =>
        `| \`${f}\` | ${isFile(path.join(target, f)) ? 'Found' : 'Missing'} | ${purpose} |`,
    ),
    '',
    '## Evidence limits',
    '- A dependency declaration or file path proves its presence only; this audit does not verify runtime usage or application behavior.',
    '- A missing signal means it was not detected in the configured root-level checks, not that the capability is absent.',
    '- Confirm architecture, business rules, authorization, security behavior, test quality and deployment readiness against source and CI.',
    '',
    '## Human / agent verification needed',
    '- [ ] Confirm actual runtime framework/version and architecture from source.',
    '- [ ] Identify business invariants, data ownership and external integrations.',
    '- [ ] Validate auth, permission boundaries and secret handling.',
    '- [ ] Confirm commands run on target OS and CI.',
    '- [ ] Replace sample documentation TODOs only with verified facts.',
    '',
    '## Next steps',
    '1. Review AGENTS.md and framework guide.',
    '2. Complete PRD, architecture, security and API contracts.',
    '3. Run tuning checks only after reviewing relevant project scripts.',
    '',
  ].join('\n');
  (opts.log || console.log)(text);
  if (opts.write) {
    const dest = safeDest(target, '.engineering/reports/PROJECT_AUDIT.md');
    if (exists(dest))
      (opts.log || console.log)(
        `Preserved existing audit report: ${dest} (delete manually to regenerate)`,
      );
    else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, text, { encoding: 'utf8', flag: 'wx' });
      (opts.log || console.log)(`Wrote ${dest}`);
    }
  }
  return text;
}
function buildChecks(profile, target) {
  const pkg = jsonFile(path.join(target, 'package.json'), {});
  const scripts = pkg?.scripts && typeof pkg.scripts === 'object' ? pkg.scripts : {};
  const checks = [];
  for (const check of profile.checks || []) {
    if (check.when_script && !Object.hasOwn(scripts, check.when_script)) continue;
    if (check.when_file && !isFile(path.join(target, check.when_file))) continue;
    if (check.when_directory && !isDir(path.join(target, check.when_directory))) continue;
    if (!Array.isArray(check.argv) || check.argv.some((x) => typeof x !== 'string'))
      throw new BlueprintError('Invalid quality check profile.');
    checks.push({
      name: check.name,
      command: check.argv.map((x) => x.replaceAll('{pm}', packageManager(target))),
    });
  }
  return checks;
}
export function tune(opts = {}) {
  const target = resolveTarget(opts.target ?? '.');
  const old = loadManifest(target);
  const detected = detectFramework(target, true);
  const framework = old?.framework ?? detected.framework;
  const profile = getProfiles()[framework];
  if (!profile)
    throw new BlueprintError(
      'Unknown framework. Run inject first or add a recognized framework manifest.',
    );
  const focus = opts.focus || 'quality';
  const focusText = profile.focus[focus];
  if (!focusText) throw new BlueprintError('Unknown tuning focus: ' + focus);
  const timeout = opts.timeout === undefined ? 120 : Number(opts.timeout);
  if (!Number.isInteger(timeout) || timeout <= 0 || timeout > 3600)
    throw new BlueprintError('--timeout must be between 1 and 3600 seconds.');
  const lines = [
    `## Iteration ${now()} — ${framework} / ${focus}`,
    '',
    `- Goal: ${opts.goal || 'Identify and improve a measurable engineering outcome'}`,
    `- Focus: ${focusText}`,
    '- Cycle: inspect -> baseline -> plan -> patch -> validate -> review -> record',
    '- Implementation status: **not performed by this CLI**',
    '',
    '### Checks',
  ];
  let failed = false;
  const checks = buildChecks(profile, target);
  if (!checks.length)
    lines.push('- No applicable checks detected; no quality gate is claimed as passing.');
  for (const { name, command } of checks) {
    if (!opts.execute) {
      lines.push(`- NOT RUN: \`${command.join(' ')}\` (${name})`);
      continue;
    }
    // Windows package managers are .cmd shims; invoke cmd.exe explicitly to avoid
    // Node's deprecated shell:true argument handling. Profile commands are static.
    const windows = process.platform === 'win32';
    const spawnCommand = windows ? 'cmd.exe' : command[0];
    const spawnArgs = windows ? ['/d', '/s', '/c', command.join(' ')] : command.slice(1);
    const result = spawnSync(spawnCommand, spawnArgs, {
      cwd: target,
      encoding: 'utf8',
      timeout: timeout * 1000,
      maxBuffer: 2 * 1024 * 1024,
      windowsHide: true,
    });
    if (result.error && result.error.code === 'ENOENT') {
      lines.push(`- SKIPPED (tool missing): \`${command.join(' ')}\``);
      continue;
    }
    if (result.error?.code === 'ETIMEDOUT') {
      failed = true;
      lines.push(`- FAIL(timeout>${timeout}s): \`${command.join(' ')}\``);
      continue;
    }
    if (result.error) {
      failed = true;
      lines.push(`- FAIL(spawn error): \`${command.join(' ')}\` (${name})`);
      continue;
    }
    if (result.status !== 0) {
      failed = true;
      lines.push(`- FAIL(exit=${result.status ?? 'unknown'}): \`${command.join(' ')}\` (${name})`);
      lines.push(
        '  - Details: inspect failure locally; console output is not saved to avoid logging secrets.',
      );
      if (opts.verbose)
        (opts.warn || console.error)(
          `\n${name} diagnostics (review for secrets):\n${((result.stdout || '') + '\n' + (result.stderr || '')).slice(-2000)}`,
        );
    } else lines.push(`- PASS: \`${command.join(' ')}\` (${name})`);
  }
  lines.push(
    '',
    '### Review checklist',
    '- [ ] Compare change with acceptance criteria and architecture boundaries.',
    '- [ ] Review authorization, validation and private data risks.',
    '- [ ] Capture before/after performance evidence where applicable.',
    '- [ ] Update docs and ADR if decisions changed.',
    '',
    '### Next action',
    `- ${opts.nextAction || 'Fix the first failing check or document an evidence-based improvement, then repeat.'}`,
    '',
  );
  const content = lines.join('\n');
  (opts.log || console.log)(content);
  if (opts.record) {
    const dest = safeDest(target, 'docs/engineering/ITERATION_LOG.md');
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (!exists(dest) || fs.statSync(dest).size === 0)
      fs.appendFileSync(
        dest,
        '# Engineering Iteration Log\n\n> Verified results only. Never log secrets or personal data.\n\n',
      );
    fs.appendFileSync(dest, content + '\n');
    (opts.log || console.log)(`Recorded in ${dest}`);
  }
  return { failed, checks: checks.length, content };
}
function slugify(name) {
  if (typeof name !== 'string') throw new BlueprintError('Name must be a string.');
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (!slug || slug.length > 80)
    throw new BlueprintError('Use a short name containing letters and numbers.');
  return slug;
}
export function newFeature(opts = {}) {
  const target = resolveTarget(opts.target ?? '.');
  const slug = slugify(opts.name);
  const files = ['spec.md', 'plan.md', 'tasks.md'];
  const actions = files.map((file) => ({
    dest: safeDest(target, `docs/features/${slug}/${file}`),
    source: path.join(ROOT, 'examples', 'feature', file),
  }));
  for (const entry of actions) {
    if (exists(entry.dest))
      throw new BlueprintError(`Feature file exists; refusing overwrite: ${entry.dest}`);
    (opts.log || console.log)(`${opts.apply ? 'CREATE' : 'PREVIEW'} ${entry.dest}`);
  }
  if (opts.apply)
    for (const { dest, source } of actions) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, render(source, { '{{FEATURE_NAME}}': opts.name }), { flag: 'wx' });
    }
  return actions.map((x) => x.dest);
}
export function newAdr(opts = {}) {
  const target = resolveTarget(opts.target ?? '.');
  const folder = path.join(target, 'docs', 'architecture', 'decisions');
  const previous = isDir(folder)
    ? fs
        .readdirSync(folder)
        .map((x) => /^([0-9]{4})-.*\.md$/.exec(x)?.[1])
        .filter(Boolean)
        .map(Number)
    : [];
  const number = String(Math.max(0, ...previous) + 1).padStart(4, '0');
  const slug = slugify(opts.title);
  const dest = safeDest(target, `docs/architecture/decisions/${number}-${slug}.md`);
  if (exists(dest)) throw new BlueprintError(`ADR exists; refusing overwrite: ${dest}`);
  (opts.log || console.log)(`${opts.apply ? 'CREATE' : 'PREVIEW'} ${dest}`);
  if (opts.apply) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(
      dest,
      render(path.join(ROOT, 'examples', 'ADR_TEMPLATE.md'), {
        '{{ADR_TITLE}}': opts.title,
        '{{DATE}}': today(),
      }),
      { flag: 'wx' },
    );
  }
  return dest;
}
