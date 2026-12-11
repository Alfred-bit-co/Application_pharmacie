import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrirBase } from '../src/repositories/database.js';
import { semer } from '../src/repositories/seed.js';

const base = () => { const db = ouvrirBase(':memory:'); semer(db); return db; };

test('charge les 7 lots du cahier', () => {
  assert.equal(base().prepare('SELECT COUNT(*) AS n FROM lots').get().n, 7);
});
test('TA-03 : refuse un code produit en double', () => {
  assert.throws(() => base().exec(`INSERT INTO produits
    (code, nom, categorie_id, unite, prix_vente, seuil_alerte) VALUES ('P-A', 'X', 1, 'u', 1, 1)`), /UNIQUE/);
});
test('refuse un stock négatif', () => {
  assert.throws(() => base().exec('UPDATE lots SET quantite = -1'), /CHECK/);
});
