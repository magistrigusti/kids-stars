import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('identity update lets addToSet initialize productIds exactly once', async () => {
  const file = await readFile(new URL('../lib/network/users.ts', import.meta.url), 'utf8');
  const body = file.slice(file.indexOf('async function upsertNetworkIdentities'), file.indexOf('async function touchNetworkUser'));
  assert.doesNotMatch(body, /\$setOnInsert:\s*\{[^}]*productIds\s*:/);
  assert.match(body, /\$addToSet:\s*\{\s*productIds:\s*productId/);
});
