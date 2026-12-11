import { StockError, ValidationError } from '../domain/errors.js';

export class StockService {
  // Calcule le plan de prélèvement sans modifier les lots
  static repartirFEFO(lots, codeProduit, quantite, aujourdhui) {
    if (!Number.isSafeInteger(quantite) || quantite <= 0) {
      throw new ValidationError('La quantité doit être un entier positif');
    }

    const admissibles = lots
      .filter((lot) => lot.codeProduit === codeProduit && lot.estVendable(aujourdhui))
      .sort((a, b) => a.datePeremption.localeCompare(b.datePeremption));

    const plan = [];
    let reste = quantite;

    for (const lot of admissibles) {
      if (reste === 0) break;
      const prise = Math.min(reste, lot.quantite);
      plan.push({ lot: lot.numero, quantite: prise });
      reste -= prise;
    }

    if (reste > 0) throw new StockError('Stock disponible insuffisant');
    return plan;
  }
}
