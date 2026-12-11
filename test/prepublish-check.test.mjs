import test from 'node:test';
import assert from 'node:assert/strict';
import { assertVersionCanBePublished } from '../scripts/prepublish-check.mjs';

test('pre-publish registry check allows a missing package and an unused version', async () => {
  await assert.doesNotReject(
    assertVersionCanBePublished('create-engineering-blueprint', '4.0.0', async (url) => {
      assert.equal(url, 'https://registry.npmjs.org/create-engineering-blueprint');
      return { status: 404, ok: false };
    }),
  );

  await assert.doesNotReject(
    assertVersionCanBePublished('create-engineering-blueprint', '4.0.0', async () => ({
      status: 200,
      ok: true,
      json: async () => ({ versions: { '3.3.0': {} } }),
    })),
  );
});

test('pre-publish registry check rejects versions already published', async () => {
  await assert.rejects(
    assertVersionCanBePublished('create-engineering-blueprint', '4.0.0', async () => ({
      status: 200,
      ok: true,
      json: async () => ({ versions: { '4.0.0': {} } }),
    })),
    /already exists on npm Registry/,
  );
});

test('pre-publish registry check fails closed on registry errors', async () => {
  await assert.rejects(
    assertVersionCanBePublished('create-engineering-blueprint', '4.0.0', async () => ({
      status: 503,
      ok: false,
    })),
    /HTTP 503/,
  );

  await assert.rejects(
    assertVersionCanBePublished('create-engineering-blueprint', '4.0.0', async () => {
      throw new Error('network unavailable');
    }),
    /Could not query npm Registry.*network unavailable/,
  );
});
