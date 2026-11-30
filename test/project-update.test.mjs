/** Node.js-only, no external CLI/SDK, cross-OS regression tests for managed updates. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { inject, update, status } from '../src/core.mjs';
import { runWizard } from '../src/wizard.mjs';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const cli = path.join(root, 'bin/create-engineering-blueprint.mjs');
const quiet = { log: () => {}, warn: () => {} };
const hash = (value) => crypto.createHash('sha256').update(value).digest('hex');
const manifest = (p) =>
  JSON.parse(fs.readFileSync(path.join(p, '.engineering/blueprint-manifest.json'), 'utf8'));
function sandbox(t) {
  const p = fs.mkdtempSync(path.join(os.tmpdir(), 'engineering-update-'));
  t.after(() => fs.rmSync(p, { recursive: true, force: true }));
  return p;
}
function cliRun(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 30000 });
}
function setup(t, fw = 'react') {
  const p = sandbox(t);
  fs.writeFileSync(path.join(p, 'user-code.js'), '// DO NOT CHANGE THIS FILE\n');
  inject({ target: p, framework: fw, tools: 'claude,codex', apply: true, ...quiet });
  return p;
}
test('update rejects unowned projects, even in apply mode', (t) => {
  const p = sandbox(t);
  const result = cliRun('update', '--target', p, '--apply');
  assert.equal(result.status, 2);
  assert.match(result.stderr, /not managed/);
  assert.equal(fs.readdirSync(p).length, 0);
});
test('safe update previews new templates without mutating files or manifest', (t) => {
  const p = setup(t);
  const m = manifest(p);
  m.blueprint_version = '3.3.0';
  fs.writeFileSync(path.join(p, '.engineering/blueprint-manifest.json'), JSON.stringify(m));
  const raw = fs.readFileSync(path.join(p, '.engineering/blueprint-manifest.json'));
  const missing = path.join(p, 'docs', 'engineering', 'BLUEPRINT_UPDATES.md');
  fs.unlinkSync(missing);
  const result = update({ target: p, ...quiet });
  assert.equal(result.applied, false);
  assert.equal(result.previousVersion, '3.3.0');
  assert.ok(result.summary.create >= 1);
  assert.equal(fs.existsSync(missing), false);
  assert.deepEqual(fs.readFileSync(path.join(p, '.engineering/blueprint-manifest.json')), raw);
  assert.equal(cliRun('update', '--target', p, '--check').status, 1);
  assert.equal(fs.existsSync(missing), false);
});
test('apply refreshes only unchanged managed docs, adds missing new docs, keeps user code', (t) => {
  const p = setup(t);
  const file = path.join(p, 'docs', 'architecture', 'ARCHITECTURE.md');
  const m = manifest(p);
  m.blueprint_version = '3.2.0';
  const legacy = Buffer.from('# Old generated architecture\n');
  fs.writeFileSync(file, legacy);
  m.files['docs/architecture/ARCHITECTURE.md'] = hash(legacy);
  const missing = path.join(p, 'docs', 'engineering', 'BLUEPRINT_UPDATES.md');
  fs.unlinkSync(missing);
  delete m.files['docs/engineering/BLUEPRINT_UPDATES.md'];
  fs.writeFileSync(path.join(p, '.engineering/blueprint-manifest.json'), JSON.stringify(m));
  const result = update({ target: p, apply: true, ...quiet });
  assert.equal(result.applied, true);
  assert.equal(result.summary.update, 1);
  assert.ok(result.summary.create >= 1);
  assert.match(fs.readFileSync(file, 'utf8'), /Architecture/);
  assert.ok(fs.existsSync(missing));
  assert.equal(
    fs.readFileSync(path.join(p, 'user-code.js'), 'utf8'),
    '// DO NOT CHANGE THIS FILE\n',
  );
  assert.equal(manifest(p).blueprint_version, '3.4.0');
  const result2 = update({ target: p, apply: true, ...quiet });
  assert.equal(result2.summary.update, 0);
  assert.equal(result2.summary.create, 0);
  assert.equal(cliRun('update', '--target', p, '--check').status, 0);
});
test('manual edits preserve ownership hash across multiple updates and generate proposals', (t) => {
  const p = setup(t);
  const file = path.join(p, 'AGENTS.md');
  const before = manifest(p).files['AGENTS.md'];
  fs.writeFileSync(file, '# Project-specific manual rules\n');
  const old = manifest(p);
  old.blueprint_version = '3.3.0';
  fs.writeFileSync(path.join(p, '.engineering/blueprint-manifest.json'), JSON.stringify(old));
  const result = update({ target: p, apply: true, saveConflicts: true, ...quiet });
  const incoming = path.join(p, '.engineering', 'updates', '3.4.0', 'AGENTS.md.incoming');
  assert.equal(result.summary.protected >= 1, true);
  assert.equal(result.conflicts.includes('AGENTS.md'), true);
  assert.equal(fs.readFileSync(file, 'utf8'), '# Project-specific manual rules\n');
  assert.match(fs.readFileSync(incoming, 'utf8'), /Safe Blueprint updates/);
  assert.equal(manifest(p).files['AGENTS.md'], before);
  fs.writeFileSync(incoming, 'Reviewed proposal to retain\n');
  const second = update({ target: p, apply: true, saveConflicts: true, ...quiet });
  assert.ok(second.summary.protected >= 1);
  assert.equal(fs.readFileSync(incoming, 'utf8'), 'Reviewed proposal to retain\n');
  assert.equal(manifest(p).files['AGENTS.md'], before);
  const s = status({ target: p });
  assert.equal(s.blueprintVersion, '3.4.0');
  assert.ok(s.pendingReview.includes('AGENTS.md'));
  assert.equal(s.counts.modified >= 1, true);
});
test('previously tracked template becomes safely updatable after exact restoration', (t) => {
  const p = setup(t);
  const file = path.join(p, 'AGENTS.md');
  const original = fs.readFileSync(file);
  fs.writeFileSync(file, 'Human changes\n');
  update({ target: p, apply: true, ...quiet });
  assert.equal(manifest(p).files['AGENTS.md'], hash(original));
  fs.writeFileSync(file, original);
  const next = update({ target: p, apply: true, ...quiet });
  assert.equal(next.conflicts.includes('AGENTS.md'), false);
  assert.equal(manifest(p).files['AGENTS.md'], hash(original));
});
test('CLI check and apply cannot be combined; JSON plans are machine readable', (t) => {
  const p = setup(t);
  const bad = cliRun('update', '--target', p, '--check', '--apply');
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /read-only/);
  const preview = cliRun('update', '--target', p, '--json');
  assert.equal(preview.status, 0, preview.stderr);
  const json = JSON.parse(preview.stdout);
  assert.equal(json.version, '3.4.0');
  assert.equal(json.applied, false);
  assert.ok('conflicts' in json);
});
test('old managed framework and agent choices remain unchanged after update', (t) => {
  const p = setup(t, 'go');
  const m = manifest(p);
  m.blueprint_version = '1.1.0';
  delete m.tools;
  fs.writeFileSync(path.join(p, '.engineering/blueprint-manifest.json'), JSON.stringify(m));
  const result = update({ target: p, apply: true, ...quiet });
  assert.equal(result.framework, 'go');
  assert.equal(manifest(p).framework, 'go');
  assert.equal(manifest(p).tools.length, 12, 'v1 omitted tools: original default was all');
  assert.equal(
    fs.readFileSync(path.join(p, 'user-code.js'), 'utf8'),
    '// DO NOT CHANGE THIS FILE\n',
  );
});
test('wizard offers update by default for an already managed project', async (t) => {
  const p = setup(t);
  const answers = ['', '', 'yes'];
  const output = [];
  const result = await runWizard({
    cwd: p,
    ask: async () => answers.shift(),
    say: (x) => output.push(String(x)),
  });
  assert.equal(result.mode, 'update');
  assert.equal(result.applied, true);
  assert.ok(output.join(' ').includes('Update an existing Blueprint'));
});
test('generator ships no Python CLI, and the release metadata is Node-only', () => {
  assert.equal(fs.existsSync(path.join(root, 'blueprint.py')), false);
  assert.equal(fs.existsSync(path.join(root, 'tests')), false);
  assert.equal(fs.existsSync(path.join(root, '.github/workflows/legacy-python.yml')), false);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(pkg.engines.node);
  assert.ok(pkg.files.includes('src/'));
  assert.ok(!pkg.files.some((x) => x.endsWith('.py')));
});
