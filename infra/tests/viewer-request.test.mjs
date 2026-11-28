import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const { handler } = require('../main/functions/viewer-request.js');

const ev = (uri, headers = {}, querystring = {}) => ({ request: { uri, headers, querystring } });
const host = { host: { value: 'x.dev' } };

test('root redirects to /en/ when the first language is English', () => {
  const res = handler(ev('/', { 'accept-language': { value: 'en-US,en;q=0.9' }, ...host }));
  assert.equal(res.statusCode, 302);
  assert.equal(res.headers.location.value, '/en/');
  assert.equal(res.headers.vary.value, 'accept-language');
});

test('root redirects to /fr/ without Accept-Language', () => {
  assert.equal(handler(ev('/', host)).headers.location.value, '/fr/');
});

test('root redirects to /fr/ for another language', () => {
  const res = handler(ev('/', { 'accept-language': { value: 'de-DE' }, ...host }));
  assert.equal(res.headers.location.value, '/fr/');
});

test('only the first language counts', () => {
  const res = handler(ev('/', { 'accept-language': { value: 'fr-FR,en;q=0.8' }, ...host }));
  assert.equal(res.headers.location.value, '/fr/');
});

test('trailing slash maps to index.html', () => {
  assert.equal(handler(ev('/fr/blog/', host)).uri, '/fr/blog/index.html');
});

test('extensionless path redirects 301 to the slash form', () => {
  const res = handler(ev('/fr/blog', host));
  assert.equal(res.statusCode, 301);
  assert.equal(res.headers.location.value, '/fr/blog/');
});

test('the query string survives the slash redirect', () => {
  const res = handler(ev('/fr/blog', host, { page: { value: '2' } }));
  assert.equal(res.headers.location.value, '/fr/blog/?page=2');
});

test('files with an extension pass through', () => {
  assert.equal(handler(ev('/_astro/a.css', host)).uri, '/_astro/a.css');
  assert.equal(handler(ev('/404.html', host)).uri, '/404.html');
});

test('www redirects 301 to the bare domain, same path', () => {
  const res = handler(ev('/fr/', { host: { value: 'www.x.dev' } }));
  assert.equal(res.statusCode, 301);
  assert.equal(res.headers.location.value, 'https://x.dev/fr/');
});

test('www root keeps the path and is not language-redirected first', () => {
  const res = handler(ev('/', { host: { value: 'www.x.dev' } }));
  assert.equal(res.statusCode, 301);
  assert.equal(res.headers.location.value, 'https://x.dev/');
});
