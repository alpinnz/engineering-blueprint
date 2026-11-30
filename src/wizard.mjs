/**
 * Cross-platform, dependency-free interactive setup wizard.
 * Every preset installs the entire shared documentation library.
 * Presets change only the AI adapters, docs CI, and the evidence baseline.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  BlueprintError,
  getProfiles,
  getTools,
  detectFramework,
  selectTools,
  inject,
  audit,
  update,
} from './core.mjs';

const FRAMEWORK_ORDER = [
  'react',
  'nextjs',
  'vue',
  'angular',
  'sveltekit',
  'go',
  'express',
  'nestjs',
  'flutter',
  'fastapi',
  'django',
  'laravel',
  'springboot',
  'rust',
  'generic',
];
const COMMON_AGENTS = ['codex', 'claude', 'cursor', 'copilot', 'gemini'];
const MANIFEST = path.join('.engineering', 'blueprint-manifest.json');
const AUDIT_REPORT = path.join('.engineering', 'reports', 'PROJECT_AUDIT.md');

function directoryIsPopulated(dir) {
  return fs.existsSync(dir) && fs.statSync(dir).isDirectory() && fs.readdirSync(dir).length !== 0;
}
function readCurrentManifest(target) {
  const file = path.join(target, MANIFEST);
  if (!fs.existsSync(file)) return null;
  let current;
  try {
    current = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    throw new BlueprintError(`Existing Blueprint manifest is unreadable: ${file}`);
  }
  if (
    !current ||
    typeof current.framework !== 'string' ||
    (!Array.isArray(current.tools) && current.tools !== undefined)
  )
    throw new BlueprintError(`Existing Blueprint manifest has invalid metadata: ${file}`);
  return current;
}
function recommendedAgents(available) {
  return COMMON_AGENTS.filter((name) => Object.hasOwn(available, name));
}
function yes(value, defaultValue = false) {
  const v = String(value ?? '')
    .trim()
    .toLowerCase();
  if (v === '') return defaultValue;
  if (['y', 'yes', 'ya'].includes(v)) return true;
  if (['n', 'no', 'tidak'].includes(v)) return false;
  return null;
}
async function askYesNo(ask, say, question, defaultYes = false) {
  while (true) {
    const answer = yes(await ask(`${question} [${defaultYes ? 'Y/n' : 'y/N'}]: `), defaultYes);
    if (answer !== null) return answer;
    say('  Enter y or n.');
  }
}
async function choose(ask, say, title, options, defaultId) {
  say(`\n${title}`);
  for (const [index, option] of options.entries()) {
    say(`  ${index + 1}. ${option.label}${option.description ? ` — ${option.description}` : ''}`);
  }
  const defaultNumber = options.findIndex((item) => item.id === defaultId) + 1;
  while (true) {
    const response = String((await ask(`Select [${defaultNumber}]: `)) ?? '')
      .trim()
      .toLowerCase();
    if (!response) return defaultId;
    const idx = Number(response);
    if (/^\d+$/.test(response) && idx >= 1 && idx <= options.length) return options[idx - 1].id;
    const named = options.find((item) => item.id === response);
    if (named) return named.id;
    say(`  Invalid selection. Enter a number from 1 to ${options.length}, or the option ID.`);
  }
}
async function customAgentSelection(ask, say, available, suggested) {
  const ids = Object.keys(available).sort();
  say('\nSelect one or more AI agents (comma-separated):');
  for (const [index, id] of ids.entries()) say(`  ${index + 1}. ${available[id].title} (${id})`);
  const defaultValue = suggested.join(',') || 'portable';
  while (true) {
    const response = String((await ask(`Agent numbers or IDs [${defaultValue}]: `)) ?? '').trim();
    if (!response) return suggested.length ? suggested : [];
    if (response.toLowerCase() === 'portable') return [];
    const selection = response
      .split(',')
      .map((raw) => raw.trim())
      .map((raw) => {
        if (/^\d+$/.test(raw)) return ids[Number(raw) - 1] || raw;
        return raw.toLowerCase();
      });
    try {
      return selectTools(selection, available);
    } catch (error) {
      if (!(error instanceof BlueprintError)) throw error;
      say(`  ${error.message}`);
    }
  }
}
function summarizeActions(logs, label) {
  return logs
    .filter((line) => line.startsWith(label.padEnd(9) + ' '))
    .map((line) => line.slice(10));
}

/**
 * Testable wizard: ask(question) returns user input, say(message) displays feedback.
 * In a real terminal, src/cli.mjs supplies readline/promises.
 */
export async function runWizard({ ask, say = console.log, cwd = '.', initialTarget = '.' } = {}) {
  if (typeof ask !== 'function') throw new BlueprintError('Wizard requires an interactive prompt.');
  const origin = path.resolve(cwd);
  const base = path.resolve(origin, initialTarget);
  const defaultMode = fs.existsSync(path.join(base, MANIFEST))
    ? 'update'
    : directoryIsPopulated(base)
      ? 'existing'
      : 'new';
  say('\nEngineering Blueprint — Interactive Setup');
  say('All presets include the complete engineering documentation baseline. No Spec Kit required.');

  const mode = await choose(
    ask,
    say,
    '[1/6] What would you like to do?',
    [
      {
        id: 'existing',
        label: 'Inject into an existing project',
        description: 'Protects application code and manually edited documents',
      },
      {
        id: 'new',
        label: 'Create a new engineering docs repository',
        description: 'Documentation and AI rules only; no application scaffolding',
      },
      {
        id: 'update',
        label: 'Update an existing Blueprint',
        description: 'Safely upgrades older templates; keeps framework and AI selections',
      },
    ],
    defaultMode,
  );

  const defaultPath = mode === 'new' && initialTarget === '.' ? './my-project' : initialTarget;
  const pathInput = String(
    (await ask(`\n[2/6] Project directory [${defaultPath}]: `)) ?? '',
  ).trim();
  const target = path.resolve(origin, pathInput || defaultPath);
  if (mode === 'new' && directoryIsPopulated(target))
    throw new BlueprintError(
      'The target directory is not empty. Choose "Inject into an existing project" to protect existing files.',
    );
  if (mode !== 'new' && (!fs.existsSync(target) || !fs.statSync(target).isDirectory()))
    throw new BlueprintError(
      'The target directory does not exist. Select an existing directory or create a new docs repository.',
    );
  const manifest = readCurrentManifest(target);
  if (mode === 'update' && !manifest)
    throw new BlueprintError(
      'No Blueprint manifest was found. Choose "Inject into an existing project" instead.',
    );

  const profiles = getProfiles();
  const available = getTools();
  let framework;
  let tools;
  let includeCi = !!manifest?.include_ci;
  let writeAudit = false;
  let preset = 'standard';

  if (mode === 'update') {
    framework = manifest.framework;
    tools = manifest.tools === undefined ? 'all' : manifest.tools;
    say(`\n[3/6] Framework: ${framework} (saved; unchanged)`);
    say(
      `[4/6] AI tools: ${Array.isArray(tools) && tools.length === 0 ? 'portable' : Array.isArray(tools) ? tools.join(', ') : tools} (saved)`,
    );
    say(`[5/6] Docs CI: ${includeCi ? 'enabled' : 'disabled'} (saved)`);
    preset = 'update';
  } else {
    const detected = fs.existsSync(target)
      ? detectFramework(target, true)
      : { framework: null, evidence: [] };
    if (manifest?.framework) say(`\nSaved framework: ${manifest.framework}`);
    else if (detected.framework)
      say(`\nAuto-detected framework: ${detected.framework} (${detected.evidence.join('; ')})`);
    else if (detected.evidence.length)
      say(`\nAmbiguous framework detection: ${detected.evidence.join('; ')}`);
    const orderedIds = [
      ...FRAMEWORK_ORDER.filter((id) => Object.hasOwn(profiles, id)),
      ...Object.keys(profiles).filter((id) => !FRAMEWORK_ORDER.includes(id)),
    ];
    const options = orderedIds.map((id) => ({ id, label: profiles[id].title }));
    framework = await choose(
      ask,
      say,
      '[3/6] Which framework does this project use?',
      options,
      manifest?.framework || detected.framework || 'generic',
    );

    const popular = recommendedAgents(available);
    const agentOptions = [
      { id: 'recommended', label: 'Recommended', description: `${popular.join(' + ')}` },
      {
        id: 'all',
        label: 'All supported agents',
        description: 'All available adapters, including Generic',
      },
      {
        id: 'portable',
        label: 'Portable',
        description: 'AGENTS.md only, for portable AI guidance',
      },
      { id: 'custom', label: 'Custom', description: 'Choose individual agents' },
    ];
    if (manifest?.tools)
      agentOptions.unshift({
        id: 'keep',
        label: 'Keep current',
        description: 'Reuse the agents in the Blueprint manifest',
      });
    const agentMode = await choose(
      ask,
      say,
      '[4/6] AI coding tools?',
      agentOptions,
      manifest?.tools ? 'keep' : 'recommended',
    );
    if (agentMode === 'keep') tools = manifest.tools;
    else if (agentMode === 'recommended') tools = popular;
    else if (agentMode === 'all') tools = 'all';
    else if (agentMode === 'portable') tools = 'portable';
    else tools = await customAgentSelection(ask, say, available, popular);

    preset = await choose(
      ask,
      say,
      '[5/6] Engineering preset?',
      [
        {
          id: 'standard',
          label: 'Standard (recommended)',
          description: 'Full docs + baseline audit',
        },
        { id: 'team', label: 'Team', description: 'Full docs + baseline audit + docs CI' },
        {
          id: 'docs',
          label: 'Docs Only',
          description: 'Full docs, without optional CI or baseline audit',
        },
        { id: 'custom', label: 'Custom', description: 'Customize CI and baseline audit' },
      ],
      'standard',
    );
    if (preset === 'team') {
      includeCi = true;
      writeAudit = true;
    }
    if (preset === 'standard') writeAudit = true;
    if (preset === 'custom') {
      includeCi = await askYesNo(ask, say, 'Include documentation CI checks?', includeCi);
      writeAudit = await askYesNo(ask, say, 'Create a baseline audit if missing?', true);
    }
  }

  const selected = selectTools(tools, available);
  const opts = { target, framework, tools, includeCi, createTarget: mode === 'new', apply: false };
  const lines = [];
  const preview = (mode === 'update' ? update : inject)({
    ...opts,
    log: (text) => lines.push(String(text)),
    warn: (text) => say(String(text)),
  });
  say('\n[6/6] Review & Apply');
  say(`  Mode        : ${mode}`);
  say(`  Target      : ${preview.target}`);
  say(`  Framework   : ${framework}`);
  say(`  AI tools    : ${selected.length ? selected.join(', ') : 'portable (AGENTS.md)'}`);
  say(`  Engineering : ${preset} (ALL shared docs included)`);
  say(`  Docs CI     : ${includeCi ? 'yes' : 'no'}`);
  say(`  Audit       : ${writeAudit ? 'create baseline report if absent' : 'skip'}`);
  say(
    `  Files       : ${preview.summary.create} create, ${preview.summary.update} update, ${preview.summary.same} unchanged, ${preview.summary.protected} protected`,
  );
  const protectedFiles = summarizeActions(lines, 'PROTECTED');
  if (protectedFiles.length) {
    say(
      `  Protected   : ${protectedFiles.slice(0, 8).join(', ')}${protectedFiles.length > 8 ? ', ...' : ''}`,
    );
  }
  if (mode === 'new')
    say(
      '  NOTE        : Creates documentation only, not a React/Go/Flutter application. Use the framework’s official scaffolding tool if needed.',
    );
  say('  Safety      : Application source and manually edited files are preserved.');
  const confirmed = await askYesNo(
    ask,
    say,
    '\nApply these changes after reviewing the preview?',
    false,
  );
  if (!confirmed) {
    say('\nPreview complete. No files were changed.');
    return { applied: false, mode, framework, tools: selected, target, preset, preview };
  }
  const result = (mode === 'update' ? update : inject)({
    ...opts,
    apply: true,
    log: () => {},
    warn: (text) => say(String(text)),
  });
  say(
    `\nSUCCESS: ${result.summary.create} created, ${result.summary.update} updated; ${result.summary.protected} protected.`,
  );
  const auditFile = path.join(target, AUDIT_REPORT);
  if (writeAudit) {
    if (fs.existsSync(auditFile))
      say('An existing baseline audit was preserved (not overwritten).');
    else {
      audit({ target, write: true, log: () => {} });
      say(`Baseline audit: ${path.relative(target, auditFile)}`);
    }
  }
  say(
    'Next: review AGENTS.md, complete the PRD and architecture docs, then follow the framework tuning loop.',
  );
  return { applied: true, mode, framework, tools: selected, target, preset, result };
}

/** CLI preset for reproducible/non-interactive workflows; opt-in only. */
export function withPresetOptions(opts) {
  const preset = opts.preset;
  if (preset === undefined) return { options: opts, writeAudit: false };
  if (!['docs', 'standard', 'team'].includes(preset))
    throw new BlueprintError('--preset must be docs, standard, or team.');
  return {
    options: { ...opts, includeCi: !!opts.includeCi || preset === 'team' },
    writeAudit: preset !== 'docs',
  };
}
export function runPresetInject(opts, log = console.log) {
  const { options, writeAudit } = withPresetOptions(opts);
  const result = inject(options);
  if (result.applied && writeAudit) {
    const output = path.join(result.target, AUDIT_REPORT);
    if (!fs.existsSync(output)) {
      audit({ target: result.target, write: true, log: () => {} });
      log(`Baseline audit created: ${output}`);
    } else log(`Baseline audit protected: ${output}`);
  }
  return result;
}
