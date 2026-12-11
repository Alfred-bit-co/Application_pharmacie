import { ValidationError } from './errors.js';

export class Lot {
  #numero; #codeProduit; #datePeremption; #quantite; #bloque = false;

  constructor({ numero, codeProduit, datePeremption, quantite }) {
    if (!numero?.trim() || !codeProduit?.trim()) {
      throw new ValidationError('Numéro de lot et code produit obligatoires');
    }
    if (!Lot.#dateValide(datePeremption)) {
      throw new ValidationError('Date attendue : AAAA-MM-JJ');
    }
    if (!Number.isSafeInteger(quantite) || quantite < 0) {
      throw new ValidationError('Quantité invalide');
    }
    this.#numero = numero.trim();
    this.#codeProduit = codeProduit.trim();
    this.#datePeremption = datePeremption;
    this.#quantite = quantite;
  }

  static #dateValide(texte) {
    const date = new Date(`${texte}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === texte;
  }

  get numero() { return this.#numero; }
  get codeProduit() { return this.#codeProduit; }
  get datePeremption() { return this.#datePeremption; }
  get quantite() { return this.#quantite; }

  bloquer() { this.#bloque = true; }

  // Règle choisie : le jour de la péremption, on ne vend plus
  estVendable(aujourdhui) {
    return !this.#bloque && this.#quantite > 0 && this.#datePeremption > aujourdhui;
  }
}
