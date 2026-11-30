import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  BlueprintError,
  inject,
  detectFramework,
  selectTools,
  getTools,
  getProfiles,
  audit,
  tune,
  newFeature,
  newAdr,
} from '../src/core.mjs';

const base = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const bin = path.join(base, 'bin', 'create-engineering-blueprint.mjs');
const temp = () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'eb-test-'));
  return { directory, cleanup: () => fs.rmSync(directory, { recursive: true, force: true }) };
};
const project = (root, name = 'project') => {
  const dir = path.join(root, name);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
};
const silent = { log: () => {}, warn: () => {} };
const file = (root, rel) => path.join(root, ...rel.split('/'));
const manifest = (root) =>
  JSON.parse(fs.readFileSync(file(root, '.engineering/blueprint-manifest.json'), 'utf8'));
const exec = (...args) =>
  spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });

// A complete real CLI test suite, independent of Python, network or npm credentials.
test('profiles/tools are data-driven and contain all v1 adapters', () => {
  assert.equal(Object.keys(getProfiles()).length, 15);
  assert.equal(Object.keys(getTools()).length, 12);
  assert.equal(selectTools('portable').length, 0);
  assert.equal(selectTools('all').length, 12);
  assert.deepEqual(selectTools('claude,codex,claude'), ['claude', 'codex']);
  assert.throws(() => selectTools('claude,all'), BlueprintError);
  assert.throws(() => selectTools('random-tool'), BlueprintError);
});
test('CLI doctor/help/profiles/tools are executable and platform-neutral', () => {
  for (const cmd of ['--help', 'doctor', 'profiles', 'tools', '--version']) {
    const p = exec(cmd);
    assert.equal(p.status, 0, p.stderr);
    assert.ok(p.stdout.length > 5);
  }
  assert.match(exec('tools').stdout, /cursor/);
});
test('dry-run creates absolutely nothing, including missing target directories', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = file(tmp.directory, 'new-project');
  const result = inject({ target: p, framework: 'go', createTarget: true, ...silent });
  assert.equal(result.applied, false);
  assert.ok(result.summary.create > 40);
  assert.equal(fs.existsSync(p), false);
});
test('apply to new target includes 45 baseline templates, native rules and framework docs', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = file(tmp.directory, 'go-module');
  const result = inject({ target: p, framework: 'go', createTarget: true, apply: true, ...silent });
  assert.ok(result.summary.create >= 45);
  assert.equal(manifest(p).framework, 'go');
  assert.equal(manifest(p).blueprint_version, '3.4.0');
  assert.equal(manifest(p).tools.length, 12);
  for (const name of [
    'AGENTS.md',
    'CLAUDE.md',
    'GEMINI.md',
    '.cursor/rules/engineering-blueprint.mdc',
    '.github/copilot-instructions.md',
    'docs/architecture/ARCHITECTURE.md',
    'docs/engineering/SECURITY.md',
    'docs/product/PRD.md',
    'docs/framework/TUNING_LOOP.md',
  ]) {
    assert.ok(fs.existsSync(file(p, name)), name);
  }
  assert.match(
    fs.readFileSync(file(p, 'docs/framework/FRAMEWORK_GUIDE.md'), 'utf8'),
    /Go Engineering Guide/,
  );
  assert.match(fs.readFileSync(file(p, 'CLAUDE.md'), 'utf8'), /@AGENTS.md/);
});
test('re-inject is idempotent and preserves all content', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  inject({ target: p, framework: 'react', apply: true, ...silent });
  const before = fs.readFileSync(file(p, 'AGENTS.md'), 'utf8');
  const output = inject({ target: p, ...silent });
  assert.equal(output.summary.create, 0);
  assert.equal(output.summary.update, 0);
  assert.equal(output.summary.protected, 0);
  assert.equal(output.summary.same > 40, true);
  assert.equal(fs.readFileSync(file(p, 'AGENTS.md'), 'utf8'), before);
});
test('protected existing content and edited managed file cannot be overwritten', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  fs.writeFileSync(file(p, 'README.md'), 'Custom README\n');
  inject({ target: p, framework: 'flutter', tools: 'claude', apply: true, ...silent });
  assert.equal(fs.readFileSync(file(p, 'README.md'), 'utf8'), 'Custom README\n');
  fs.writeFileSync(file(p, 'CLAUDE.md'), 'Custom agent rules\n');
  const result = inject({ target: p, apply: true, ...silent });
  assert.ok(result.summary.protected >= 2);
  assert.equal(fs.readFileSync(file(p, 'CLAUDE.md'), 'utf8'), 'Custom agent rules\n');
  assert.ok(
    Object.hasOwn(manifest(p).files, 'CLAUDE.md'),
    'ownership provenance must be retained for future safe updates',
  );
});
test('portable mode persists and tools can be reselected non-destructively', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  inject({ target: p, framework: 'react', tools: 'portable', apply: true, ...silent });
  assert.deepEqual(manifest(p).tools, []);
  assert.ok(!fs.existsSync(file(p, 'GEMINI.md')));
  inject({ target: p, apply: true, ...silent });
  assert.deepEqual(manifest(p).tools, []);
  inject({ target: p, tools: 'claude,codex,cursor', apply: true, ...silent });
  assert.deepEqual(manifest(p).tools, ['claude', 'codex', 'cursor']);
  inject({ target: p, tools: 'gemini', apply: true, ...silent });
  assert.ok(fs.existsSync(file(p, 'CLAUDE.md')));
  assert.ok(fs.existsSync(file(p, 'GEMINI.md')));
  assert.deepEqual(manifest(p).tools, ['gemini']);
});
test('all framework profiles can inject without altering application code', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  for (const framework of Object.keys(getProfiles())) {
    const p = project(tmp.directory, framework);
    fs.mkdirSync(file(p, 'src'));
    fs.writeFileSync(file(p, 'src/main.test'), 'User application code\n');
    inject({ target: p, framework, tools: 'claude,codex', apply: true, ...silent });
    assert.equal(fs.readFileSync(file(p, 'src/main.test'), 'utf8'), 'User application code\n');
    assert.match(fs.readFileSync(file(p, 'AGENTS.md'), 'utf8'), new RegExp('Framework:'));
  }
});
test('auto detect recognizes the original six frameworks from native manifests', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  for (const [fw, resource, contents] of [
    ['react', 'package.json', '{"dependencies":{"react":"*"}}'],
    ['nextjs', 'package.json', '{"dependencies":{"react":"*","next":"*"}}'],
    ['express', 'package.json', '{"dependencies":{"express":"*"}}'],
    ['go', 'go.mod', 'module github.com/example/test\ngo 1.25\n'],
    ['flutter', 'pubspec.yaml', 'name: app\ndependencies:\n  flutter:\n    sdk: flutter\n'],
    ['fastapi', 'pyproject.toml', '[project]\ndependencies = ["fastapi>=0.1"]\n'],
  ]) {
    const p = project(tmp.directory, fw);
    fs.writeFileSync(file(p, resource), contents);
    assert.equal(detectFramework(p).framework, fw);
    inject({ target: p, apply: true, ...silent });
    assert.equal(manifest(p).framework, fw);
  }
});
test('ambiguous root cannot auto detect but explicit one framework is allowed', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  fs.writeFileSync(file(p, 'package.json'), '{"dependencies":{"express":"*","react":"*"}}');
  assert.throws(() => inject({ target: p, ...silent }), /Multiple frameworks/);
  inject({ target: p, framework: 'express', apply: true, ...silent });
  assert.equal(manifest(p).framework, 'express');
  assert.throws(
    () => inject({ target: p, framework: 'react', apply: true, ...silent }),
    /already managed/,
  );
});
test('existing 1.1 Python manifest synchronizes without overwriting docs', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  inject({ target: p, framework: 'go', tools: 'portable', apply: true, ...silent });
  const old = manifest(p);
  delete old.tools;
  old.blueprint_version = '1.1.0';
  fs.writeFileSync(file(p, '.engineering/blueprint-manifest.json'), JSON.stringify(old));
  const before = fs.readFileSync(file(p, 'AGENTS.md'));
  inject({ target: p, apply: true, ...silent });
  assert.equal(manifest(p).blueprint_version, '3.4.0');
  assert.equal(manifest(p).tools.length, 12);
  assert.deepEqual(fs.readFileSync(file(p, 'AGENTS.md')), before);
});
test('bad manifest is refused and never overwritten', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  fs.mkdirSync(file(p, '.engineering'));
  fs.writeFileSync(file(p, '.engineering/blueprint-manifest.json'), '{bad json');
  assert.throws(() => inject({ target: p, framework: 'go', apply: true, ...silent }), /manifest/);
  assert.equal(
    fs.readFileSync(file(p, '.engineering/blueprint-manifest.json'), 'utf8'),
    '{bad json',
  );
});
test('reject symlink output escape and leave outside files untouched', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  const outside = project(tmp.directory, 'outside');
  try {
    fs.symlinkSync(outside, file(p, '.cursor'), process.platform === 'win32' ? 'junction' : 'dir');
  } catch {
    t.skip('Creating symlinks requires privileges on this host');
    return;
  }
  assert.throws(
    () => inject({ target: p, framework: 'go', tools: 'cursor', apply: true, ...silent }),
    /symlink/,
  );
  assert.equal(fs.readdirSync(outside).length, 0);
  assert.equal(fs.existsSync(file(p, 'AGENTS.md')), false);
});
test('reject unsafe/malformed tool choices without target writes', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  assert.throws(
    () => inject({ target: p, framework: 'react', tools: 'bad', apply: true, ...silent }),
    /Unknown AI tool/,
  );
  assert.equal(fs.existsSync(file(p, 'AGENTS.md')), false);
});
test('CLI supports paths with spaces and portable one-line command syntax', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = file(tmp.directory, 'my react app');
  const result = exec(
    'init',
    '--target',
    p,
    '--framework',
    'react',
    '--tools',
    'claude,codex',
    '--create-target',
    '--apply',
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(manifest(p).framework, 'react');
  assert.ok(fs.existsSync(file(p, 'CLAUDE.md')));
});
test('new-feature creates spec/plan/tasks without Spec Kit or overwrites', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  newFeature({ target: p, name: 'Product Import', ...silent });
  assert.equal(fs.existsSync(file(p, 'docs/features/product-import/spec.md')), false);
  const generated = newFeature({ target: p, name: 'Product Import', apply: true, ...silent });
  assert.equal(generated.length, 3);
  assert.match(
    fs.readFileSync(file(p, 'docs/features/product-import/spec.md'), 'utf8'),
    /Product Import/,
  );
  assert.throws(
    () => newFeature({ target: p, name: 'Product Import', apply: true, ...silent }),
    /exists/,
  );
});
test('new-adr numbering follows existing decision records', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  const first = newAdr({ target: p, title: 'Adopt PostgreSQL', apply: true, ...silent });
  const second = newAdr({ target: p, title: 'Use REST APIs', apply: true, ...silent });
  assert.match(first, /0001-adopt-postgresql\.md$/);
  assert.match(second, /0002-use-rest-apis\.md$/);
});
test('audit creates evidence without claiming business accuracy', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  fs.writeFileSync(file(p, 'go.mod'), 'module example.org/test\ngo 1.25\n');
  inject({ target: p, apply: true, ...silent });
  const text = audit({ target: p, write: true, ...silent });
  assert.match(text, /Framework: \*\*go\*\*/);
  assert.match(text, /not verified/i);
  assert.match(text, /Source: `go\.mod`/);
  assert.match(text, /JavaScript package manager: not detected/);
  assert.match(text, /Evidence limits/);
  assert.ok(fs.existsSync(file(p, '.engineering/reports/PROJECT_AUDIT.md')));
});
test('audit cites detected sources and flags conflicting package-manager signals', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  fs.writeFileSync(
    file(p, 'package.json'),
    JSON.stringify({
      name: 'pilot-frontend',
      packageManager: 'npm@11.0.0',
      dependencies: { next: '15.0.0', react: '19.0.0', zustand: '5.0.0' },
    }),
  );
  fs.writeFileSync(file(p, 'pnpm-lock.yaml'), 'lockfileVersion: 9.0\n');
  fs.writeFileSync(file(p, 'compose.dev.yaml'), 'services: {}\n');
  fs.writeFileSync(file(p, 'compose.prod.yaml'), 'services: {}\n');
  fs.writeFileSync(file(p, 'tsconfig.json'), '{}');
  fs.mkdirSync(file(p, 'src/app'), { recursive: true });

  const text = audit({ target: p, ...silent });
  assert.match(text, /Framework: \*\*nextjs\*\*/);
  assert.match(text, /package\.json.*→ `npm`/);
  assert.match(text, /`pnpm-lock\.yaml` → `pnpm`/);
  assert.match(text, /conflicting package-manager signals/);
  assert.match(text, /`compose\.dev\.yaml`/);
  assert.match(text, /`compose\.prod\.yaml`/);
  assert.match(text, /\*\*Observed:\*\* Client state\/cache: `zustand`/);
  assert.match(text, /\*\*Observed:\*\* Router directory signals: src\/app/);
  assert.match(text, /Source: `package\.json`/);
  assert.match(text, /Source: `tsconfig\.json`/);
  assert.match(text, /Source: `src\/app\/`/);
});
test('audit reports immediate child repositories from Git markers only', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  for (const name of ['aqilova-api', 'aqilova-web'])
    fs.mkdirSync(file(p, `${name}/.git`), { recursive: true });
  fs.mkdirSync(file(p, '.idea/.git'), { recursive: true });
  fs.mkdirSync(file(p, 'node_modules/.git'), { recursive: true });

  const text = audit({ target: p, ...silent });
  assert.match(text, /Immediate child Git repositories .*: `aqilova-api`, `aqilova-web`/);
  assert.doesNotMatch(text, /`\.idea`|`node_modules`/);
});
test('tuning reports NOT RUN by default, PASS/FAIL and records evidence only', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory);
  const pkg = {
    name: 'tiny-sample',
    version: '0.0.1',
    scripts: { lint: 'node -e "process.exit(0)"', test: 'node -e "process.exit(1)"' },
  };
  fs.writeFileSync(
    file(p, 'package.json'),
    JSON.stringify({ ...pkg, dependencies: { react: '*' } }),
  );
  inject({ target: p, apply: true, ...silent });
  const preview = tune({ target: p, ...silent });
  assert.match(preview.content, /NOT RUN/);
  assert.ok(!preview.failed);
  const actual = tune({ target: p, execute: true, record: true, timeout: 30, ...silent });
  assert.equal(actual.failed, true);
  assert.match(actual.content, /PASS/);
  assert.match(actual.content, /FAIL/);
  assert.ok(fs.readFileSync(file(p, 'docs/engineering/ITERATION_LOG.md'), 'utf8').includes('FAIL'));
});
test('CLI rejects invalid options and no-target mutation default', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  assert.equal(
    exec('inject', '--target', path.join(tmp.directory, 'missing'), '--framework', 'go', '--apply')
      .status,
    2,
  );
  assert.equal(exec('inject', '--framework', 'react', '--tools', 'bad', '--apply').status, 2);
  assert.equal(exec('tools', '--apply').status, 2);
  assert.equal(exec('tune', '--timeout', '0').status, 2);
  assert.equal(
    exec(
      'init',
      '--framework',
      'go',
      '--target',
      path.join(tmp.directory, 'newfolder'),
      '--create-target',
    ).status,
    0,
  );
  assert.equal(fs.existsSync(path.join(tmp.directory, 'newfolder')), false);
});

// Wizard regression: every path is driven by the real injector without a TTY dependency.
test('wizard: recommended defaults for existing React repo, full docs, five agents and audit', async (t) => {
  const { runWizard } = await import('../src/wizard.mjs');
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory, 'frontend');
  fs.writeFileSync(
    file(p, 'package.json'),
    '500'.replace('500', JSON.stringify({ name: 'frontend', dependencies: { react: '^19.0.0' } })),
  );
  fs.mkdirSync(file(p, 'src'));
  fs.writeFileSync(file(p, 'src/main.tsx'), '// keep my implementation\n');
  const outputs = [];
  const responses = ['', '', '', '', '', 'y'];
  const result = await runWizard({
    cwd: p,
    ask: async () => responses.shift(),
    say: (msg) => outputs.push(msg),
  });
  assert.equal(result.applied, true);
  assert.equal(result.framework, 'react');
  assert.deepEqual(manifest(p).tools, ['claude', 'codex', 'copilot', 'cursor', 'gemini']);
  assert.ok(fs.existsSync(file(p, '.engineering/reports/PROJECT_AUDIT.md')));
  assert.ok(!fs.existsSync(file(p, '.github/workflows/engineering-docs.yml')));
  assert.equal(fs.readFileSync(file(p, 'src/main.tsx'), 'utf8'), '// keep my implementation\n');
  assert.match(outputs.join('\n'), /Full docs|full docs/);
  assert.ok(fs.existsSync(file(p, 'docs/architecture/ARCHITECTURE.md')));
});
test('wizard: team preset creates docs-only Go repository plus CI and audit', async (t) => {
  const { runWizard } = await import('../src/wizard.mjs');
  const tmp = temp();
  t.after(tmp.cleanup);
  const responses = ['2', './fresh', 'go', '2', '2', 'yes'];
  const result = await runWizard({
    cwd: tmp.directory,
    ask: async () => responses.shift(),
    say: () => {},
  });
  const p = file(tmp.directory, 'fresh');
  assert.equal(result.applied, true);
  assert.equal(manifest(p).framework, 'go');
  assert.equal(manifest(p).tools.length, 12);
  assert.equal(manifest(p).include_ci, true);
  assert.ok(fs.existsSync(file(p, '.github/workflows/engineering-docs.yml')));
  assert.ok(fs.existsSync(file(p, '.engineering/reports/PROJECT_AUDIT.md')));
  assert.ok(!fs.existsSync(file(p, 'go.mod')), 'generator does not fabricate application scaffold');
});
test('wizard: custom AI selection by index, custom CI and audit choices', async (t) => {
  const { runWizard } = await import('../src/wizard.mjs');
  const tmp = temp();
  t.after(tmp.cleanup);
  const responses = ['2', './flutter-repo', 'flutter', '4', '2,5', '4', 'yes', 'no', 'yes'];
  const result = await runWizard({
    cwd: tmp.directory,
    ask: async () => responses.shift(),
    say: () => {},
  });
  const p = file(tmp.directory, 'flutter-repo');
  assert.equal(result.applied, true);
  assert.deepEqual(manifest(p).tools, ['claude', 'continue']);
  assert.equal(manifest(p).include_ci, true);
  assert.equal(manifest(p).framework, 'flutter');
  assert.ok(!fs.existsSync(file(p, '.engineering/reports/PROJECT_AUDIT.md')));
});
test('wizard: sync uses stored choices and protects edited documents', async (t) => {
  const { runWizard } = await import('../src/wizard.mjs');
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory, 'existing');
  inject({
    target: p,
    framework: 'go',
    tools: 'claude,codex',
    includeCi: true,
    apply: true,
    ...silent,
  });
  fs.writeFileSync(file(p, 'AGENTS.md'), 'Human-maintained agent rules\n');
  const responses = ['3', '', 'y'];
  const result = await runWizard({ cwd: p, ask: async () => responses.shift(), say: () => {} });
  assert.equal(result.applied, true);
  assert.deepEqual(manifest(p).tools, ['claude', 'codex']);
  assert.equal(manifest(p).include_ci, true);
  assert.equal(fs.readFileSync(file(p, 'AGENTS.md'), 'utf8'), 'Human-maintained agent rules\n');
});
test('wizard: preview cancellation creates no files or directories', async (t) => {
  const { runWizard } = await import('../src/wizard.mjs');
  const tmp = temp();
  t.after(tmp.cleanup);
  const responses = ['2', './cancelled', '', '3', '3', 'no'];
  const result = await runWizard({
    cwd: tmp.directory,
    ask: async () => responses.shift(),
    say: () => {},
  });
  assert.equal(result.applied, false);
  assert.equal(fs.existsSync(file(tmp.directory, 'cancelled')), false);
});
test('wizard: new repository refuses nonempty target rather than writing', async (t) => {
  const { runWizard } = await import('../src/wizard.mjs');
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = project(tmp.directory, 'not-empty');
  fs.writeFileSync(file(p, 'config.json'), '{}');
  const responses = ['2', './not-empty'];
  await assert.rejects(
    runWizard({ cwd: tmp.directory, ask: async () => responses.shift(), say: () => {} }),
    /target directory is not empty/,
  );
  assert.equal(fs.readFileSync(file(p, 'config.json'), 'utf8'), '{}');
});
test('wizard: validates unknown selections and does not silently skip invalid choices', async (t) => {
  const { runWizard } = await import('../src/wizard.mjs');
  const tmp = temp();
  t.after(tmp.cleanup);
  const logs = [];
  const responses = ['99', '2', './unknown', '25', '2', '3', '3', 'n'];
  const result = await runWizard({
    cwd: tmp.directory,
    ask: async () => responses.shift(),
    say: (msg) => logs.push(msg),
  });
  assert.equal(result.applied, false);
  assert.match(logs.join(' '), /Invalid selection/);
});
test('CLI --preset can be used non-interactively and never overwrites existing audit', (t) => {
  const tmp = temp();
  t.after(tmp.cleanup);
  const p = file(tmp.directory, 'api-project');
  let output = exec(
    'inject',
    '--target',
    p,
    '--framework',
    'express',
    '--tools',
    'portable',
    '--preset',
    'team',
    '--create-target',
    '--apply',
  );
  assert.equal(output.status, 0, output.stderr);
  assert.equal(manifest(p).include_ci, true);
  const report = file(p, '.engineering/reports/PROJECT_AUDIT.md');
  fs.writeFileSync(report, 'manually annotated baseline\n');
  output = exec('inject', '--target', p, '--preset', 'standard', '--apply');
  assert.equal(output.status, 0, output.stderr);
  assert.equal(fs.readFileSync(report, 'utf8'), 'manually annotated baseline\n');
  assert.equal(exec('inject', '--target', p, '--preset', 'invalid').status, 2);
});
