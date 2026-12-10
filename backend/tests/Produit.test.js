import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Produit } from '../src/domain/Produit.js';
import { ValidationError } from '../src/domain/errors.js';

const donnees = { code: 'p-a', nom: 'Médicament A', categorie: 'Test',
  unite: 'boîte', prixVente: 2500, seuilAlerte: 5 };
const creer = (changements) => new Produit({ ...donnees, ...changements });

test('met le code en majuscules', () => assert.equal(creer().code, 'P-A'));
test('refuse un prix négatif', () => assert.throws(() => creer({ prixVente: -1 }), ValidationError));
test('refuse un prix décimal', () => assert.throws(() => creer({ prixVente: 10.5 }), ValidationError));
test('interdit de modifier le code', () => assert.throws(() => { creer().code = 'X'; }, TypeError));
test('désactive un produit', () => {
  const produit = creer();
  produit.desactiver();
  assert.equal(produit.actif, false);
});
test('signale un stock faible', () => assert.equal(creer().estStockFaible(5), true));
