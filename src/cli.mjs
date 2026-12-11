import { getProfiles } from '../cross-client/profiles.mjs';
import { setupToolkit } from '../cross-client/setup.mjs';
import { VERSION } from './version.mjs';

const VALUE_OPTIONS = new Set([
  'target',
  'framework',
  'language',
  'clients',
  'agents',
  'skills',
  'rules',
]);
const FLAG_OPTIONS = new Set(['apply', 'force', 'hooks', 'json']);

function parseArgs(tokens) {
  const args = {};
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (!token.startsWith('--')) throw new Error(`Unexpected argument: ${token}`);
    const [key, inlineValue] = token.slice(2).split(/=(.*)/s, 2);
    if (FLAG_OPTIONS.has(key)) {
      if (inlineValue !== undefined) throw new Error(`--${key} is a flag without a value.`);
      args[key] = true;
      continue;
    }
    if (!VALUE_OPTIONS.has(key)) throw new Error(`Unknown option: --${key}`);
    const value = inlineValue ?? tokens[++index];
    if (!value || value.startsWith('--')) throw new Error(`Missing value for --${key}`);
    args[key] = value;
  }
  return args;
}

function list(value) {
  return value
    ?.split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function usage() {
  return `Engineering Blueprint Agent Toolkit v${VERSION}

Usage:
  engineering-blueprint setup [options]
  engineering-blueprint profiles [--json]

Setup options:
  --target PATH       Existing project directory (default: .)
  --framework NAME    Framework profile (default: generic)
  --language NAME     Language guidance, such as typescript
  --clients LIST      codex,claude (default: both)
  --agents LIST       architect,reviewer,security (default: all)
  --skills LIST       architecture-review,code-review,security-review,testing-strategy,code-style
  --rules LIST        Rule documents (default: all general engineering rules)
  --hooks             Include optional MCP-backed client hooks
  --apply             Write missing files; preview is the default
  --force             Overwrite conflicts; requires --apply
  --json              Print a machine-readable result

Example:
  npx create-engineering-blueprint@latest setup --framework react --language typescript --agents reviewer --skills testing-strategy
`;
}

export async function main(argv = process.argv.slice(2)) {
  const [first, ...rest] = argv;
  if (first === '--version' || first === '-v') {
    console.log(VERSION);
    return 0;
  }
  if (!first || first === '--help' || first === '-h' || first === 'help') {
    console.log(usage());
    return 0;
  }
  if (first === 'profiles') {
    if (rest.some((argument) => argument !== '--json'))
      throw new Error('profiles accepts only --json.');
    const profiles = getProfiles();
    if (rest.includes('--json')) console.log(JSON.stringify(profiles, null, 2));
    else
      for (const [id, profile] of Object.entries(profiles))
        console.log(`${id.padEnd(12)} ${profile.title}`);
    return 0;
  }
  if (first !== 'setup') throw new Error(`Unknown command: ${first}. Run --help for usage.`);
  if (rest.includes('--help') || rest.includes('-h')) {
    console.log(usage());
    return 0;
  }

  const args = parseArgs(rest);
  const result = setupToolkit(args.target || '.', {
    framework: args.framework || 'generic',
    language: args.language || '',
    clients: list(args.clients),
    agents: list(args.agents),
    skills: list(args.skills),
    rules: list(args.rules),
    hooks: args.hooks,
    apply: args.apply,
    force: args.force,
  });
  if (args.json) console.log(JSON.stringify(result, null, 2));
  else {
    console.log(
      `Agent toolkit: ${result.framework}${result.language ? ` + ${result.language}` : ''}`,
    );
    console.log(`Clients: ${result.clients.join(', ')}`);
    for (const change of result.changes) console.log(`${change.status.padEnd(10)} ${change.path}`);
    console.log(
      args.apply ? 'Toolkit setup complete.' : 'Preview only. Re-run with --apply to create files.',
    );
  }
  return 0;
}
