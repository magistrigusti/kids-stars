import test from 'node:test';
import assert from 'node:assert/strict';
import { corsPreflight, corsReply, rejectOtherOrigin } from '../lib/network/staticFrontendCors.ts';
const front = 'https://kids-stars.onrender.com';
const url = 'https://kids-stars-clerk.onrender.com/api/network/progress';
test('only the configured old static origin can use progress API with Clerk bearer', () => {
  process.env.KINGSTARS_STATIC_FRONTEND_ORIGIN = front;
  const req = (origin, authorization) => new Request(url, {headers: {
    origin, 'access-control-request-method': 'PUT', 'access-control-request-headers': 'authorization, content-type',
    ...(authorization ? {authorization} : {}),
  }});
  const pre = corsPreflight(req(front), ['GET', 'PUT', 'POST']);
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), front);
  assert.equal(pre.headers.has('access-control-allow-credentials'), false);
  assert.equal(corsPreflight(req('https://unrelated.example'), ['PUT']).status, 403);
  assert.equal(corsPreflight(req(front), ['GET']).status, 403);
  assert.equal(rejectOtherOrigin(req(front)).status, 401);
  assert.equal(rejectOtherOrigin(req('https://unrelated.example', 'Bearer fixture')).status, 403);
  assert.equal(rejectOtherOrigin(req(front, 'Bearer fixture')), null);
  const own = corsReply(req(front, 'Bearer fixture'), Response.json({progress:{}}));
  assert.equal(own.headers.get('cache-control'), 'private, no-store');
  assert.equal(own.headers.get('access-control-allow-origin'), front);
});
