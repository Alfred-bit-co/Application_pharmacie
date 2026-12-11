export function routesTableau(app, db, auth, lireJeton) {
  const connecte = (req, res, next) => {
    req.utilisateur = auth.utilisateurDe(lireJeton(req));
    if (!req.utilisateur) return res.status(401).json({ erreur: 'Connexion requise' });
    next();
  };

  app.get('/api/auth/me', connecte, (req, res) => res.json(req.utilisateur));

  app.get('/api/tableau-de-bord', connecte, (req, res) => {
    const { produits } = db.prepare('SELECT COUNT(*) AS produits FROM produits WHERE actif = 1').get();
    const stocksFaibles = db.prepare(`SELECT p.code, p.nom, COALESCE(SUM(l.quantite), 0) AS stock
      FROM produits p LEFT JOIN lots l ON l.produit_id = p.id
        AND l.statut = 'disponible' AND l.date_peremption > date('now')
      WHERE p.actif = 1 GROUP BY p.id HAVING stock <= p.seuil_alerte`).all();
    const peremptions = db.prepare(`SELECT p.nom, l.numero, l.date_peremption AS date, l.quantite
      FROM lots l JOIN produits p ON p.id = l.produit_id
      WHERE l.quantite > 0 AND l.date_peremption <= date('now', '+90 days')
      ORDER BY l.date_peremption`).all();
    res.json({ produits, stocksFaibles, peremptions });
  });
}
