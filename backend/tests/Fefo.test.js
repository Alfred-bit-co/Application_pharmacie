import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Lot } from '../src/domain/Lot.js';
import { StockService } from '../src/services/StockService.js';
import { StockError, ValidationError } from '../src/domain/errors.js';

const lot = (numero, datePeremption, quantite) =>
  new Lot({ numero, codeProduit: 'P-A', datePeremption, quantite });
const lots = () => [lot('L-A2', '2027-09-30', 12), lot('L-A1', '2027-03-31', 8)];
const vendre = (liste, q) => StockService.repartirFEFO(liste, 'P-A', q, '2026-12-10');

test('TA-06 : 10 unités = 8 de L-A1 + 2 de L-A2', () => {
  assert.deepEqual(vendre(lots(), 10),
    [{ lot: 'L-A1', quantite: 8 }, { lot: 'L-A2', quantite: 2 }]);
});
test('TA-05 : exclut un lot expiré', () => {
  assert.throws(() => vendre([lot('OLD', '2026-01-01', 5)], 1), StockError);
});
test('exclut un lot bloqué', () => {
  const bloque = lot('B', '2027-01-01', 5);
  bloque.bloquer();
  assert.throws(() => vendre([bloque], 1), StockError);
});
test('TA-07 : refuse une vente au-delà du stock', () => {
  assert.throws(() => vendre(lots(), 21), StockError);
});
test('refuse une quantité nulle', () => {
  assert.throws(() => vendre(lots(), 0), ValidationError);
});
