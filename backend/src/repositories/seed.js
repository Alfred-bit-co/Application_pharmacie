import { Produit } from '../domain/Produit.js';
import { Lot } from '../domain/Lot.js';

const produits = [
  ['P-A', 'Médicament pédagogique A', 2500, 5, [['L-A1', '2027-03-31', 8], ['L-A2', '2027-09-30', 12]]],
  ['P-B', 'Produit pédagogique B', 1500, 4, [['L-B1', '2027-06-30', 15]]],
  ['P-C', 'Consommable pédagogique C', 800, 8, [['L-C1', '2027-12-31', 20]]],
  ['P-D', 'Produit pédagogique D', 3200, 3, [['L-D1', '2027-02-28', 4]]],
  ['P-E', 'Produit pédagogique E', 4000, 2, [['L-E1', '2027-08-31', 7]]],
  ['P-F', 'Consommable pédagogique F', 1000, 6, [['L-F1', '2027-05-31', 10]]],
];

export function semer(db) {
  if (db.prepare('SELECT 1 FROM produits').get()) return; // déjà rempli

  const ajouterProduit = db.prepare(`INSERT INTO produits
    (code, nom, categorie_id, unite, prix_vente, seuil_alerte) VALUES (?, ?, ?, ?, ?, ?)`);
  const ajouterLot = db.prepare(
    'INSERT INTO lots (produit_id, numero, date_peremption, quantite) VALUES (?, ?, ?, ?)');
  const tracer = db.prepare(
    "INSERT INTO mouvements_stock (lot_id, type, quantite) VALUES (?, 'reception', ?)");

  db.transaction(() => {
    const categorie = db.prepare("INSERT INTO categories (nom) VALUES ('Démonstration')")
      .run().lastInsertRowid;

    for (const [code, nom, prixVente, seuilAlerte, lots] of produits) {
      const p = new Produit({ code, nom, categorie: 'Démonstration', unite: 'boîte', prixVente, seuilAlerte });
      const produitId = ajouterProduit.run(p.code, p.nom, categorie, p.unite, p.prixVente, p.seuilAlerte).lastInsertRowid;

      for (const [numero, datePeremption, quantite] of lots) {
        const l = new Lot({ numero, codeProduit: code, datePeremption, quantite });
        const lotId = ajouterLot.run(produitId, l.numero, l.datePeremption, l.quantite).lastInsertRowid;
        tracer.run(lotId, l.quantite);
      }
    }
  })();
}
