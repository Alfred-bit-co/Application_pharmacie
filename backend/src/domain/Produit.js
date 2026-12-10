import { ValidationError } from './errors.js';

export class Produit {
  // Champs privés : inaccessibles depuis l'extérieur
  #code; #nom; #categorie; #unite; #prixVente; #seuilAlerte; #actif = true;

  constructor({ code, nom, categorie, unite, prixVente, seuilAlerte = 0 }) {
    this.#code = Produit.#texte(code, 'code').toUpperCase();
    this.nom = nom; // passe par le setter
    this.#categorie = Produit.#texte(categorie, 'catégorie');
    this.#unite = Produit.#texte(unite, 'unité');
    this.prixVente = prixVente;
    this.#seuilAlerte = Produit.#entier(seuilAlerte, "seuil d'alerte");
  }

  static #texte(valeur, champ) {
    if (typeof valeur !== 'string' || !valeur.trim() || valeur.trim().length > 100) {
      throw new ValidationError(`Champ invalide : ${champ}`);
    }
    return valeur.trim();
  }

  static #entier(valeur, champ) {
    if (!Number.isSafeInteger(valeur) || valeur < 0) {
      throw new ValidationError(`Entier positif ou nul attendu : ${champ}`);
    }
    return valeur;
  }

  get code() { return this.#code; }
  get nom() { return this.#nom; }
  get categorie() { return this.#categorie; }
  get unite() { return this.#unite; }
  get prixVente() { return this.#prixVente; }
  get seuilAlerte() { return this.#seuilAlerte; }
  get actif() { return this.#actif; }

  set nom(valeur) { this.#nom = Produit.#texte(valeur, 'nom'); }
  set prixVente(valeur) { this.#prixVente = Produit.#entier(valeur, 'prix de vente'); }

  desactiver() { this.#actif = false; }
  estStockFaible(quantite) { return quantite <= this.#seuilAlerte; }
}
