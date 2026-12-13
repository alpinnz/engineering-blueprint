import assert from 'node:assert/strict';
import test from 'node:test';
import { assertSupportedSchema, validateSchema } from '../src/mcp/schema-validation.js';
import type { ToolSchema } from '../src/mcp/schema-validation.js';
import { callTool, TOOL_DEFINITIONS } from '../src/mcp/tools.js';

test('advertised tool schemas use the supported validation subset', () => {
  for (const tool of TOOL_DEFINITIONS) {
    assertSupportedSchema(tool.inputSchema as ToolSchema);
    if ('outputSchema' in tool) assertSupportedSchema(tool.outputSchema as ToolSchema);
  }
  assert.throws(() => assertSupportedSchema({ oneOf: [] } as never), /Unsupported schema keyword/);
});

test('tool calls reject invalid nested input before dispatch', () => {
  assert.throws(
    () => callTool('blueprint_plan_docs', { action: 'invalid' }, 'portable'),
    /invalid option/,
  );
  assert.throws(
    () => callTool('blueprint_plan_docs', { action: 'init', extra: true }, 'portable'),
    /not allowed/,
  );
  assert.throws(
    () => callTool('blueprint_plan_docs', { action: 'init', topics: ['invalid'] }, 'portable'),
    /invalid option/,
  );
  assert.throws(
    () =>
      callTool(
        'blueprint_plan_bundle_upgrade',
        { existingFiles: [{ path: 'AGENTS.md', content: 3 }] },
        'portable',
      ),
    /must be string/,
  );
});

test('output schema rejects a missing required field', () => {
  const definition = TOOL_DEFINITIONS.find(({ name }) => name === 'blueprint_plan_docs');
  assert.ok(definition && 'outputSchema' in definition);
  assert.throws(
    () => validateSchema({ action: 'init', files: [] }, definition.outputSchema as ToolSchema),
    /required/,
  );
});

test('prompt hook tool returns the advertised object shape', () => {
  const response = callTool(
    'blueprint_plan_workflow',
    { task: 'Investigate deadlock', hookEventName: 'UserPromptSubmit' },
    'portable',
  );
  assert.equal(typeof response.structuredContent, 'object');
  assert.deepEqual(JSON.parse(response.content[0].text), response.structuredContent);
  assert.match(
    (response.structuredContent as { hookSpecificOutput: { additionalContext: string } })
      .hookSpecificOutput.additionalContext,
    /task mode: debug/,
  );
});
