const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
let server, base;
before(async () => { server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); }); base = `http://127.0.0.1:${server.address().port}`; });
after(() => new Promise(resolve => server.close(resolve)));
test('API disponible y ruta inexistente devuelve 404 JSON', async () => {
  assert.equal((await fetch(base)).status, 200);
  const res = await fetch(`${base}/api/no-existe`); assert.equal(res.status, 404); assert.equal((await res.json()).success, false);
});
test('ninguna mutación de productos admite acceso sin token', async () => {
  for (const [method, path] of [['POST', '/api/products'], ['PUT', '/api/products/1'], ['DELETE', '/api/products/1']]) {
    const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, ...(method !== 'DELETE' ? { body: '{}' } : {}) });
    assert.equal(res.status, 401); assert.equal((await res.json()).data, null);
  }
});
test('rechaza tokens manipulados antes de acceder a la base', async () => {
  const res = await fetch(`${base}/api/products`, { method: 'POST', headers: { Authorization: 'Bearer falso.token.manipulado', 'Content-Type': 'application/json' }, body: '{}' }); assert.equal(res.status, 401);
});
test('registro valida correo y contraseña', async () => {
  const res = await fetch(`${base}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: 'Prueba', email: 'incorrecto', password: '123', role: 'ADMIN' }) }); assert.equal(res.status, 400);
});
test('CORS autoriza el frontend local y no refleja un dominio ajeno', async () => {
  const allowed = await fetch(base, { headers: { Origin: 'http://localhost:3000' } }); assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:3000');
  const denied = await fetch(base, { headers: { Origin: 'https://otro.example' } }); assert.equal(denied.headers.get('access-control-allow-origin'), null);
});
test('JSON inválido no revela detalles del servidor', async () => {
  const res = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' }); assert.equal(res.status, 400); assert.equal((await res.json()).message, 'Datos inválidos');
});
