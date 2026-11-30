import fs from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import {
  BlueprintError,
  VERSION,
  getProfiles,
  getTools,
  status,
  audit,
  tune,
  newFeature,
  newAdr,
  update,
} from './core.mjs';
import { runWizard, runPresetInject } from './wizard.mjs';

const COMMANDS = new Set([
  'init',
  'inject',
  'sync',
  'update',
  'profiles',
  'tools',
  'audit',
  'tune',
  'new-feature',
  'new-adr',
  'status',
  'validate',
  'doctor',
  'help',
]);
const FLAGS = new Set([
  'apply',
  'create-target',
  'include-ci',
  'write',
  'execute',
  'record',
  'verbose',
  'json',
  'help',
  'version',
  'check',
  'save-conflicts',
]);
const VALUES = new Set([
  'target',
  'framework',
  'tools',
  'project-name',
  'name',
  'title',
  'focus',
  'goal',
  'timeout',
  'next-action',
  'preset',
  'config',
]);
const options = {
  init: [
    'target',
    'framework',
    'tools',
    'project-name',
    'include-ci',
    'apply',
    'create-target',
    'preset',
    'config',
    'json',
  ],
  inject: [
    'target',
    'framework',
    'tools',
    'project-name',
    'include-ci',
    'apply',
    'create-target',
    'preset',
    'config',
    'json',
    'save-conflicts',
  ],
  sync: [
    'target',
    'framework',
    'tools',
    'project-name',
    'include-ci',
    'apply',
    'create-target',
    'preset',
    'config',
    'json',
    'save-conflicts',
  ],
  update: [
    'target',
    'framework',
    'tools',
    'project-name',
    'include-ci',
    'apply',
    'preset',
    'config',
    'json',
    'check',
    'save-conflicts',
  ],
  status: ['target', 'json'],
  validate: ['target', 'json'],
  audit: ['target', 'write'],
  tune: ['target', 'focus', 'goal', 'next-action', 'timeout', 'execute', 'record', 'verbose'],
  'new-feature': ['target', 'name', 'apply'],
  'new-adr': ['target', 'title', 'apply'],
  profiles: ['json'],
  tools: ['json'],
  doctor: ['json'],
  help: [],
};
function usage() {
  return `Engineering Blueprint v${VERSION} — multi-framework, multi-agent, cross-platform docs generator

Interactive (AFTER npm publication):
  npm create engineering-blueprint@latest
  npx create-engineering-blueprint@latest

Commands:
  create-engineering-blueprint [init]                     Interactive six-step wizard
  create-engineering-blueprint profiles [--json]         List framework profiles
  create-engineering-blueprint tools [--json]            List AI adapters
  create-engineering-blueprint inject --target . --framework react [--tools all] [--preset standard] [--apply]
  create-engineering-blueprint inject --target . --config ./blueprint.config.json [--apply]
  create-engineering-blueprint update --target .             Preview safe updates to an existing injection
  create-engineering-blueprint update --target . --check     CI check: 0 up-to-date, 1 changes pending
  create-engineering-blueprint update --target . --apply     Apply safe updates; preserve manual edits
  create-engineering-blueprint update --target . --apply --save-conflicts  Save proposed versions of conflicting files
  create-engineering-blueprint sync --target . --apply       Backward-compatible alias
  create-engineering-blueprint status --target . [--json] List managed clean/modified/missing files
  create-engineering-blueprint validate --target .       Verify docs inventory and managed outputs
  create-engineering-blueprint audit --target . [--write] Evidence-only audit (protects existing report)
  create-engineering-blueprint tune --target . --focus quality [--execute] [--record]
  create-engineering-blueprint new-feature --target . --name auth [--apply]
  create-engineering-blueprint new-adr --target . --title 'Use PostgreSQL' [--apply]
  create-engineering-blueprint doctor [--json]

Presets (all retain FULL engineering documentation):
  docs      Documentation only; no baseline audit or extra CI
  standard  Full docs + evidence-only baseline audit
  team      Full docs + audit + docs-presence GitHub Actions workflow

Safety: Preview by default; --apply is mandatory for writes. Existing edited docs/source code protected.
        --execute runs user project scripts only with explicit consent. No automatic source scaffolding.
        One framework profile per package root; use 'generic' for unlisted stacks.
        Config file is opt-in and cannot enable --apply or --execute.
        Node.js 22+ (prefer active LTS); no Python, Spec Kit or runtime npm dependencies.

Examples:
  npm create engineering-blueprint@latest -- --target . --framework go --tools claude,codex --apply
  npm create engineering-blueprint@latest -- update --target . --apply
  npx create-engineering-blueprint@latest inject --target ./web --framework nextjs --preset team --apply
  npx create-engineering-blueprint@latest validate --target ./web --json
`;
}
function parseArgs(tokens, command) {
  const result = {};
  const allowed = new Set(options[command]);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token === '--') continue;
    if (!token.startsWith('--')) {
      if ((command === 'init' || command === 'inject' || command === 'sync') && !result.target) {
        result.target = token;
        continue;
      }
      throw new BlueprintError(`Unexpected argument: ${token}. See --help.`);
    }
    const [rawKey, inlineValue] = token.slice(2).split(/=(.*)/s, 2);
    if (rawKey === 'help') {
      result.help = true;
      continue;
    }
    if (!allowed.has(rawKey))
      throw new BlueprintError(`Unsupported option for ${command}: --${rawKey}`);
    if (FLAGS.has(rawKey)) {
      if (inlineValue !== undefined)
        throw new BlueprintError(`--${rawKey} is a flag without a value.`);
      result[rawKey.replace(/-([a-z])/g, (_, x) => x.toUpperCase())] = true;
    } else if (VALUES.has(rawKey)) {
      const value = inlineValue ?? tokens[++i];
      if (!value || (value.startsWith('--') && inlineValue === undefined))
        throw new BlueprintError(`Missing value for --${rawKey}`);
      result[rawKey.replace(/-([a-z])/g, (_, x) => x.toUpperCase())] = value;
    } else throw new BlueprintError(`Unknown option: --${rawKey}`);
  }
  return result;
}
/** Opt-in reusable config. Command-line flags override it; write/execute flags are forbidden in the JSON file. */
export function mergeConfig(args) {
  if (!args.config) return args;
  const source = path.resolve(args.config);
  let data;
  try {
    if (fs.lstatSync(source).isSymbolicLink() || !fs.statSync(source).isFile())
      throw new Error('not a regular file');
    data = JSON.parse(fs.readFileSync(source, 'utf8'));
  } catch (err) {
    throw new BlueprintError(`Unable to load --config ${source}: ${err.message}`);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw new BlueprintError('Blueprint config must be a JSON object.');
  const allowed = new Set([
    'target',
    'framework',
    'tools',
    'preset',
    'projectName',
    'includeCi',
    'createTarget',
  ]);
  for (const [key, value] of Object.entries(data)) {
    if (!allowed.has(key)) throw new BlueprintError(`Unrecognized or unsafe config field: ${key}`);
    if (['includeCi', 'createTarget'].includes(key) && typeof value !== 'boolean')
      throw new BlueprintError(`Config ${key} must be true or false.`);
    if (
      ['target', 'framework', 'preset', 'projectName'].includes(key) &&
      (typeof value !== 'string' || !value.trim())
    )
      throw new BlueprintError(`Config ${key} must be a nonempty string.`);
    if (
      key === 'tools' &&
      !(
        typeof value === 'string' ||
        (Array.isArray(value) && value.every((x) => typeof x === 'string'))
      )
    )
      throw new BlueprintError('Config tools must be a string or array.');
  }
  const { config, ...explicit } = args;
  return { ...data, ...explicit };
}
async function wizard(defaultPath = '.') {
  if (!stdin.isTTY || !stdout.isTTY) {
    console.log(usage());
    console.error(
      'Non-interactive terminal: use inject --target PATH --framework FRAMEWORK --preset standard --apply.',
    );
    return 2;
  }
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    await runWizard({ ask: (question) => rl.question(question), initialTarget: defaultPath });
    return 0;
  } finally {
    rl.close();
  }
}
function formatOutput(data, args, fallback) {
  if (args.json) console.log(JSON.stringify(data, null, 2));
  else fallback();
}
export async function main(argv = process.argv.slice(2)) {
  if (argv.includes('--version') || argv[0] === '-v') {
    console.log(VERSION);
    return 0;
  }
  if (argv[0] === '--help' || argv[0] === '-h' || argv[0] === 'help') {
    console.log(usage());
    return 0;
  }
  const explicit = COMMANDS.has(argv[0]);
  const command = explicit ? argv[0] : 'init';
  const parsed = parseArgs(explicit ? argv.slice(1) : argv, command);
  if (parsed.help) {
    console.log(usage());
    return 0;
  }
  const args = ['init', 'inject', 'sync', 'update'].includes(command)
    ? mergeConfig(parsed)
    : parsed;
  switch (command) {
    case 'help':
      console.log(usage());
      return 0;
    case 'profiles': {
      const entries = getProfiles();
      formatOutput(entries, args, () => {
        for (const [id, p] of Object.entries(entries))
          console.log(`${id.padEnd(12)} ${p.title.padEnd(24)} ${p.description}`);
      });
      return 0;
    }
    case 'tools': {
      const entries = getTools();
      formatOutput(entries, args, () => {
        for (const [id, p] of Object.entries(entries))
          console.log(
            `${id.padEnd(12)} ${p.title.padEnd(22)} ${Object.values(p.files).join(', ') || 'AGENTS.md / manual bootstrap'}`,
          );
      });
      return 0;
    }
    case 'doctor': {
      const result = {
        node: process.version,
        supported: Number(process.versions.node.split('.')[0]) >= 22,
        os: process.platform,
        arch: process.arch,
        frameworks: Object.keys(getProfiles()),
        tools: Object.keys(getTools()),
        pythonRequired: false,
      };
      formatOutput(result, args, () =>
        console.log(
          `Node.js: ${result.node} (${result.supported ? 'supported' : 'unsupported'})\nOS: ${result.os} (${result.arch})\nFrameworks: ${result.frameworks.join(', ')}\nAI tools: ${result.tools.join(', ')}\nNo Python requirement.`,
        ),
      );
      return result.supported ? 0 : 2;
    }
    case 'status':
    case 'validate': {
      const result = status(args);
      formatOutput(result, args, () => {
        console.log(
          `Project: ${result.project} | Framework: ${result.framework || 'unknown'} | Managed: ${result.managed}`,
        );
        console.log(
          `Managed outputs: ${Object.entries(result.counts)
            .map(([k, v]) => `${k}=${v}`)
            .join(', ')}`,
        );
        console.log(`Required docs missing: ${result.missingDocs.length}`);
        for (const err of result.failures) console.log(`ERROR: ${err}`);
        for (const warn of result.warnings) console.log(`WARN: ${warn}`);
        if (result.healthy) console.log('OK: Required docs present; managed outputs not missing.');
      });
      return command === 'validate' && !result.healthy ? 1 : 0;
    }
    case 'init': {
      if (
        args.apply ||
        args.createTarget ||
        args.preset ||
        parsed.config ||
        args.json ||
        (!stdin.isTTY && (args.framework || args.tools))
      ) {
        const log = args.json ? () => {} : console.log;
        const result = runPresetInject(
          { ...args, log, warn: args.json ? () => {} : console.error },
          log,
        );
        if (args.json) console.log(JSON.stringify(result, null, 2));
        return 0;
      }
      return wizard(args.target || '.');
    }
    case 'update': {
      if (args.check && args.apply)
        throw new BlueprintError('--check is read-only and cannot be combined with --apply.');
      // Use the same preset handling, but require an existing manifest.
      const log = args.json ? () => {} : console.log;
      const result = update({ ...args, log, warn: args.json ? () => {} : console.error });
      if (args.json) console.log(JSON.stringify(result, null, 2));
      if (args.check) {
        const pending = result.summary.create + result.summary.update;
        if (!args.json)
          console.log(
            pending || result.previousVersion !== result.version
              ? `UPDATE AVAILABLE: ${pending} safe file change(s); generator ${result.previousVersion || 'unknown'} -> ${result.version}.`
              : 'UP TO DATE: no safe file changes pending.',
          );
        return pending || result.previousVersion !== result.version ? 1 : 0;
      }
      return 0;
    }
    case 'inject':
    case 'sync': {
      const log = args.json ? () => {} : console.log;
      const result = runPresetInject(
        { ...args, log, warn: args.json ? () => {} : console.error },
        log,
      );
      if (args.json) console.log(JSON.stringify(result, null, 2));
      return 0;
    }
    case 'audit':
      audit(args);
      return 0;
    case 'tune':
      return tune(args).failed ? 1 : 0;
    case 'new-feature':
      if (!args.name) throw new BlueprintError('--name is required.');
      newFeature(args);
      return 0;
    case 'new-adr':
      if (!args.title) throw new BlueprintError('--title is required.');
      newAdr(args);
      return 0;
    default:
      throw new BlueprintError(`Unknown command ${command}`);
  }
}
