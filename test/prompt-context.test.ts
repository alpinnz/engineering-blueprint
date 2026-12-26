import assert from 'node:assert/strict';
import test from 'node:test';
import { getPromptHookContext } from '../src/workflow/prompt-context.js';

test('a generic task still receives a concrete prompt workflow', () => {
  const hookOutput = JSON.parse(getPromptHookContext({ task: 'Fix this issue' }));
  const context = hookOutput.hookSpecificOutput.additionalContext;

  assert.match(context, /task mode: implement/);
  assert.match(context, /Relevant areas: general software engineering/);
  assert.match(context, /Load only the relevant skills/);
  assert.match(context, /Scope policy: One requested outcome in the active repository/);
});

test('the prompt hook uses planner signals and skips unrelated prompts', () => {
  const investigation = JSON.parse(getPromptHookContext({ task: 'Investigate deadlock' }));
  const greeting = JSON.parse(getPromptHookContext({ task: 'Hello' }));

  assert.match(investigation.hookSpecificOutput.additionalContext, /task mode: debug/);
  assert.equal(greeting.hookSpecificOutput.additionalContext, '');
});
