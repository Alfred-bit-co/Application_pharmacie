import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { creerApp } from '../src/app.js';
import { ouvrirBase } from '../src/repositories/database.js';
import { AuthService } from '../src/services/AuthService.js';

const secret = crypto.randomUUID();

async function preparer(t) {
  const db = ouvrirBase(':memory:');
  await new AuthService(db).creerUtilisateur('caissier', secret, 'caissier');
  const serveur = creerApp(db).listen(0);
  t.after(() => serveur.close());
  const url = `http://localhost:${serveur.address().port}/api`;
  const login = (motDePasse = secret) => fetch(`${url}/auth/login`, { method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login: 'caissier', motDePasse }) });
  const session = async () => (await login()).headers.get('set-cookie').split(';')[0];
  return { url, login, session };
}

test('TA-01 : connexion valide avec cookie HttpOnly', async (t) => {
  const { login } = await preparer(t);
  assert.match((await login()).headers.get('set-cookie'), /HttpOnly/);
});
test('TA-01 : mauvais mot de passe refusé', async (t) => {
  const { login } = await preparer(t);
  assert.equal((await login('faux')).status, 401);
});
test('TA-02 : un caissier ne gère pas les utilisateurs', async (t) => {
  const { url, session } = await preparer(t);
  const reponse = await fetch(`${url}/utilisateurs`, { headers: { cookie: await session() } });
  assert.equal(reponse.status, 403);
});
test('TA-12 : la session est inutilisable après déconnexion', async (t) => {
  const { url, session } = await preparer(t);
  const headers = { cookie: await session() };
  await fetch(`${url}/auth/logout`, { method: 'POST', headers });
  assert.equal((await fetch(`${url}/utilisateurs`, { headers })).status, 401);
});
test('SEC-02 : blocage après 5 échecs', async (t) => {
  const { login } = await preparer(t);
  for (let i = 0; i < 5; i++) await login('faux');
  assert.equal((await login()).status, 401);
});
