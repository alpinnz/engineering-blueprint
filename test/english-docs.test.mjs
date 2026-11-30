/**
 * Regression tests for English-first public documentation and CLI prompts.
 * No network access, npm credentials or third-party dependencies required.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { runWizard } from '../src/wizard.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const pkg = JSON.parse(read('package.json'));

test('public entry points are versioned and English-first', () => {
  assert.equal(pkg.version, '3.4.0');
  assert.match(
    read('README.md'),
    new RegExp(`# Engineering Blueprint v${pkg.version.replaceAll('.', '\\.')}`),
  );
  assert.match(
    read('QUICKSTART.md'),
    new RegExp(`Quickstart Guide \\(v${pkg.version.replaceAll('.', '\\.')}\\)`),
  );
  assert.match(read('QUICKSTART.md'), /English \(international default\)/);
  assert.match(read('docs/LANGUAGE_POLICY.md'), /English is the primary language/);
  assert.match(read('README.md'), /\]\(QUICKSTART\.md\)/);
  assert.doesNotMatch(read('README.md'), /QUICKSTART_ID|Quick Start Bahasa Indonesia/);
  assert.ok(pkg.files.includes('QUICKSTART.md'));
  assert.ok(pkg.files.includes('CONTRIBUTING.md'));
  assert.ok(!pkg.files.includes('QUICKSTART_ID.md'));
});

test('English quickstart includes all essential user workflows and accurate publication notice', () => {
  const guide = read('QUICKSTART.md');
  for (const text of [
    'npm create engineering-blueprint@latest',
    'npx create-engineering-blueprint@latest',
    'have **not been published',
    'Windows',
    'macOS',
    'Linux',
    '15',
    '12',
    'AGENTS.md',
    'update --target .',
    'status --target .',
    'validate --target .',
    'new-feature',
    'new-adr',
    'tune --target',
    '--apply',
    '--tools',
    'monorepos',
  ])
    assert.ok(guide.includes(text), `Missing documentation: ${text}`);
});

test('all primary Markdown entry points have valid local relative links', () => {
  const documents = [
    'README.md',
    'QUICKSTART.md',
    'CONTRIBUTING.md',
    'docs/CROSS_PLATFORM.md',
    'docs/LANGUAGE_POLICY.md',
    'docs/NPM_PUBLISHING.md',
  ];
  for (const name of documents) {
    const content = read(name);
    const dir = path.dirname(path.join(root, name));
    for (const match of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const href = match[1].split('#', 1)[0];
      if (!href || /^[a-z]+:\/\//i.test(href) || /^mailto:/i.test(href)) continue;
      const linked = path.resolve(dir, decodeURIComponent(href));
      assert.ok(
        linked.startsWith(root + path.sep),
        `Link points outside repository: ${name} -> ${href}`,
      );
      assert.ok(fs.existsSync(linked), `Broken link in ${name}: ${href}`);
    }
  }
});

test('interactive prompts and feedback use English', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'blueprint-english-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const answers = ['2', './untouched-project', '', '3', '3', 'n'];
  const messages = [];
  const result = await runWizard({
    cwd: tmp,
    ask: async (prompt) => {
      messages.push(prompt);
      return answers.shift();
    },
    say: (msg) => messages.push(msg),
  });
  assert.equal(result.applied, false);
  const text = messages.join('\n');
  assert.match(text, /What would you like to do/);
  assert.match(text, /Project directory/);
  assert.match(text, /Which framework does this project use/);
  assert.match(text, /Select \[/);
  assert.match(text, /Apply these changes after reviewing the preview/);
  assert.match(text, /Preview complete\. No files were changed/);
  assert.doesNotMatch(
    text,
    /\b(Pilih|Pilihan|proyek|Terapkan|Tidak|Semua|Ketik|Selanjutnya|Langkah|panduan)\b/i,
  );
  assert.ok(!fs.existsSync(path.join(tmp, 'untouched-project')));
});
