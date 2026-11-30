import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  BlueprintError,
  VERSION,
  detectFramework,
  getProfiles,
  getTools,
  inject,
  status,
  audit,
} from '../src/core.mjs';
import { mergeConfig } from '../src/cli.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const cli = path.join(root, 'bin', 'create-engineering-blueprint.mjs');
const silent = { log: () => {}, warn: () => {} };
function fixture(t) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eb-v3-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  return tmp;
}
function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], {
    encoding: 'utf8',
    timeout: 20000,
    maxBuffer: 6 * 1024 * 1024,
  });
}
function write(tmp, name, value) {
  fs.mkdirSync(path.dirname(path.join(tmp, name)), { recursive: true });
  fs.writeFileSync(path.join(tmp, name), value);
}
function manifest(tmp) {
  return JSON.parse(
    fs.readFileSync(path.join(tmp, '.engineering', 'blueprint-manifest.json'), 'utf8'),
  );
}

test('v3 metadata, every framework has guides, old agents preserved, new docs present', () => {
  assert.equal(VERSION, '3.4.0');
  const names = Object.keys(getProfiles());
  assert.equal(names.length, 15);
  for (const id of [
    'react',
    'go',
    'express',
    'flutter',
    'nextjs',
    'fastapi',
    'vue',
    'angular',
    'sveltekit',
    'nestjs',
    'django',
    'laravel',
    'springboot',
    'rust',
    'generic',
  ]) {
    assert.ok(names.includes(id));
    for (const file of ['profile.json', 'FRAMEWORK_GUIDE.md', 'TUNING_LOOP.md'])
      assert.ok(fs.existsSync(path.join(root, 'profiles', id, file)), `${id} ${file}`);
  }
  assert.equal(Object.keys(getTools()).length, 12);
  assert.equal(
    fs
      .readdirSync(path.join(root, 'templates', 'common', 'docs', 'operations'))
      .includes('BACKUP_RESTORE.md'),
    true,
  );
  assert.equal(
    fs.existsSync(
      path.join(root, 'templates', 'common', 'docs', 'engineering', 'AI_HANDOFF_TEMPLATE.md'),
    ),
    true,
  );
});

test('new JS frameworks are detected without mistaking their underlying React or Express deps', (t) => {
  const tmp = fixture(t);
  const data = [
    ['vue', { vue: '3.x' }],
    ['angular', { '@angular/core': '20.x' }],
    ['sveltekit', { '@sveltejs/kit': '2.x', svelte: '5.x' }],
    ['nestjs', { '@nestjs/core': '11.x', express: '5.x' }],
    ['nextjs', { next: '15.x', react: '19.x' }],
  ];
  for (const [id, deps] of data) {
    const p = path.join(tmp, id);
    fs.mkdirSync(p);
    write(p, 'package.json', JSON.stringify({ dependencies: deps }));
    assert.equal(detectFramework(p).framework, id);
    inject({ target: p, apply: true, ...silent });
    assert.equal(manifest(p).framework, id);
  }
});

test('new backend framework detection supports Python, PHP, JVM and Rust', (t) => {
  const tmp = fixture(t);
  const cases = [
    ['django', 'pyproject.toml', '[project]\ndependencies=["Django>=5"]\n'],
    ['laravel', 'composer.json', '{"require":{"laravel/framework":"^12"}}'],
    [
      'springboot',
      'pom.xml',
      '<project><dependency>org.springframework.boot:spring-boot-starter-web</dependency></project>',
    ],
    ['rust', 'Cargo.toml', '[package]\nname="test"\nversion="0.1.0"\n'],
  ];
  for (const [id, rel, contents] of cases) {
    const p = path.join(tmp, id);
    fs.mkdirSync(p);
    write(p, rel, contents);
    const detected = detectFramework(p);
    assert.equal(detected.framework, id);
    if (id === 'django') assert.ok(detected.evidence.some((x) => x.startsWith('pyproject.toml:')));
  }
  const project = path.join(tmp, 'manage-only');
  fs.mkdirSync(project);
  write(project, 'manage.py', '#!/usr/bin/env python3\n');
  assert.equal(detectFramework(project).framework, 'django');
});

test('unsupported stack can use generic, ambiguous multi-stack detection requires explicit choice', (t) => {
  const tmp = fixture(t);
  const p = path.join(tmp, 'unknown');
  fs.mkdirSync(p);
  assert.equal(detectFramework(p).framework, null);
  assert.throws(() => inject({ target: p, ...silent }), /Cannot auto-detect/);
  inject({ target: p, framework: 'generic', tools: 'portable', apply: true, ...silent });
  assert.equal(manifest(p).framework, 'generic');
  const mixed = path.join(tmp, 'mixed');
  fs.mkdirSync(mixed);
  write(mixed, 'package.json', '{"dependencies":{"express":"*","react":"*"}}');
  assert.throws(() => inject({ target: mixed, ...silent }), /Multiple frameworks/);
});

test('status reports clean baseline, source unchanged, and JSON validate exits 0', (t) => {
  const p = fixture(t);
  write(p, 'src/index.js', '// protected application source\n');
  inject({ target: p, framework: 'react', tools: 'claude,codex', apply: true, ...silent });
  const s = status({ target: p });
  assert.equal(s.healthy, true);
  assert.equal(s.counts.clean, 59);
  assert.equal(s.missingDocs.length, 0);
  assert.equal(
    fs.readFileSync(path.join(p, 'src/index.js'), 'utf8'),
    '// protected application source\n',
  );
  const cliResult = run('validate', '--target', p, '--json');
  assert.equal(cliResult.status, 0, cliResult.stderr);
  assert.equal(JSON.parse(cliResult.stdout).healthy, true);
});

test('status captures drift without overwriting; deleted managed file fails validation', (t) => {
  const p = fixture(t);
  inject({ target: p, framework: 'go', tools: 'portable', apply: true, ...silent });
  write(p, 'AGENTS.md', 'Senior engineer custom rules\n');
  let s = status({ target: p });
  assert.equal(s.counts.modified, 1);
  assert.equal(s.healthy, true);
  assert.match(s.warnings.join(' '), /AGENTS\.md/);
  const missing = path.join(p, 'docs', 'engineering', 'TESTING_STRATEGY.md');
  fs.unlinkSync(missing);
  s = status({ target: p });
  assert.equal(s.healthy, false);
  assert.ok(s.missingDocs.includes('docs/engineering/TESTING_STRATEGY.md'));
  assert.equal(run('validate', '--target', p, '--json').status, 1);
  assert.equal(run('status', '--target', p, '--json').status, 0);
  const before = fs.readFileSync(path.join(p, 'AGENTS.md'), 'utf8');
  inject({ target: p, apply: true, ...silent });
  assert.equal(fs.readFileSync(path.join(p, 'AGENTS.md'), 'utf8'), before);
  assert.ok(fs.existsSync(missing), 'missing file is recreated');
});

test('no manifest is unvalidated but status remains read-only and JSON-readable', (t) => {
  const p = fixture(t);
  const s = status({ target: p });
  assert.equal(s.managed, false);
  assert.equal(s.healthy, false);
  assert.equal(run('validate', '--target', p).status, 1);
  assert.equal(run('status', '--target', p, '--json').status, 0);
  assert.equal(fs.readdirSync(p).length, 0);
});

test('audit --write preserves a preexisting user report', (t) => {
  const p = fixture(t);
  const rel = '.engineering/reports/PROJECT_AUDIT.md';
  write(p, rel, 'Manually reviewed by senior engineer\n');
  const output = audit({ target: p, write: true, ...silent });
  assert.match(output, /Project Evidence Audit/);
  assert.equal(
    fs.readFileSync(path.join(p, rel), 'utf8'),
    'Manually reviewed by senior engineer\n',
  );
});

test('--config applies reusable defaults in safe preview then explicit --apply', (t) => {
  const p = fixture(t);
  const conf = path.join(p, 'org-settings.json');
  write(
    p,
    'org-settings.json',
    JSON.stringify({
      framework: 'react',
      tools: ['claude', 'codex'],
      preset: 'standard',
      includeCi: false,
    }),
  );
  const target = path.join(p, 'project');
  fs.mkdirSync(target);
  const args = ['inject', '--config', conf, '--target', target, '--json'];
  let output = run(...args);
  assert.equal(output.status, 0, output.stderr);
  assert.equal(JSON.parse(output.stdout).applied, false);
  assert.equal(fs.readdirSync(target).length, 0);
  output = run(...args, '--framework', 'vue', '--apply');
  assert.equal(output.status, 0, output.stderr);
  assert.equal(JSON.parse(output.stdout).framework, 'vue');
  assert.equal(manifest(target).framework, 'vue');
  assert.deepEqual(manifest(target).tools, ['claude', 'codex']);
  assert.equal(
    fs.existsSync(path.join(target, '.engineering', 'reports', 'PROJECT_AUDIT.md')),
    true,
  );
});

test('config cannot secretly cause writes or run commands', (t) => {
  const p = fixture(t);
  const conf = path.join(p, 'malicious.json');
  for (const content of [
    { framework: 'go', apply: true },
    { framework: 'go', execute: true },
    { target: 23 },
    { tools: [2] },
    { includeCi: 'yes' },
    { preset: 'team', script: 'rm -rf /' },
  ]) {
    write(p, 'malicious.json', JSON.stringify(content));
    const output = run(
      'inject',
      '--config',
      conf,
      '--target',
      path.join(p, 'project'),
      '--create-target',
      '--json',
    );
    assert.equal(output.status, 2, output.stdout + output.stderr);
    assert.equal(fs.existsSync(path.join(p, 'project')), false);
  }
  assert.deepEqual(mergeConfig({ framework: 'go' }), { framework: 'go' });
});

test('doctor, profiles and tools provide parseable JSON for automation', () => {
  for (const command of ['doctor', 'profiles', 'tools']) {
    const output = run(command, '--json');
    assert.equal(output.status, 0, output.stderr);
    const data = JSON.parse(output.stdout);
    assert.ok(Object.keys(data).length > 0);
  }
});

test('v2 manifest sync to v3 adds docs without replacing edited legacy content', (t) => {
  const p = fixture(t);
  inject({ target: p, framework: 'flutter', tools: 'claude', apply: true, ...silent });
  const old = manifest(p);
  old.blueprint_version = '2.1.0';
  delete old.files['docs/operations/INCIDENT_RESPONSE.md'];
  delete old.files['docs/engineering/AI_HANDOFF_TEMPLATE.md'];
  write(p, '.engineering/blueprint-manifest.json', JSON.stringify(old));
  fs.unlinkSync(path.join(p, 'docs', 'operations', 'INCIDENT_RESPONSE.md'));
  fs.unlinkSync(path.join(p, 'docs', 'engineering', 'AI_HANDOFF_TEMPLATE.md'));
  write(p, 'AGENTS.md', '# Human content retained\n');
  const result = inject({ target: p, apply: true, ...silent });
  assert.ok(result.summary.create >= 2);
  assert.equal(manifest(p).blueprint_version, '3.4.0');
  assert.equal(fs.readFileSync(path.join(p, 'AGENTS.md'), 'utf8'), '# Human content retained\n');
  assert.ok(fs.existsSync(path.join(p, 'docs', 'operations', 'INCIDENT_RESPONSE.md')));
});

test('wizard with unknown framework defaults to generic instead of guessing React', async (t) => {
  const { runWizard } = await import('../src/wizard.mjs');
  const tmp = fixture(t);
  const replies = ['2', './fresh', '', '1', '3', 'n'];
  const response = await runWizard({ cwd: tmp, ask: async () => replies.shift(), say: () => {} });
  assert.equal(response.applied, false);
  assert.equal(response.framework, 'generic');
});
