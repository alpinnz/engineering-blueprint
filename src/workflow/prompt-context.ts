import { recommendWorkflow } from './plan-workflow.js';
import type { WorkflowInput, WorkflowPlan } from './plan-workflow.js';

function workflowContext(workflow: WorkflowPlan): string {
  const areas =
    workflow.domains[0] === 'general-software-engineering'
      ? 'general software engineering'
      : workflow.domains.join(', ');
  return [
    `Engineering Blueprint task mode: ${workflow.mode}. Relevant areas: ${areas}.`,
    `Use these specialist perspectives where useful: ${workflow.agents.join(', ') || 'general engineer'}.`,
    `Load only the relevant skills: ${workflow.skills.join(', ')}.`,
    `Apply these engineering rules: ${workflow.rules.join(', ')}.`,
    `Scope policy: ${workflow.scopePolicy.defaultBoundary} Include ${workflow.scopePolicy.include.join(' ')} Exclude by default ${workflow.scopePolicy.excludedByDefault.join(' ')} ${workflow.scopePolicy.expansionGate.join(' ')}`,
    `Workflow: ${workflow.phases.join(' ')}`,
    'Inspect repository instructions, manifests, code, Git provider, and configured tools yourself before relying on this recommendation; the MCP server does not read the project.',
  ].join('\n');
}

export function getPromptHookContext(input: WorkflowInput = {}): string {
  const task = typeof input.task === 'string' ? input.task.trim() : '';
  const output = {
    hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: '' },
  };
  if (!task) return JSON.stringify(output);
  const workflow = recommendWorkflow(input);
  if (
    !workflow.selectionEvidence.modeSignal &&
    workflow.domains[0] === 'general-software-engineering'
  )
    return JSON.stringify(output);
  output.hookSpecificOutput.additionalContext = workflowContext(workflow);
  return JSON.stringify(output);
}
