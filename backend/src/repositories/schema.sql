CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY, nom TEXT NOT NULL UNIQUE
) STRICT;

CREATE TABLE IF NOT EXISTS fournisseurs (
  id INTEGER PRIMARY KEY, nom TEXT NOT NULL UNIQUE, contact TEXT,
  actif INTEGER NOT NULL DEFAULT 1 CHECK (actif IN (0, 1))
) STRICT;

CREATE TABLE IF NOT EXISTS produits (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  nom TEXT NOT NULL,
  categorie_id INTEGER NOT NULL REFERENCES categories(id),
  unite TEXT NOT NULL,
  prix_vente INTEGER NOT NULL CHECK (prix_vente >= 0),
  seuil_alerte INTEGER NOT NULL CHECK (seuil_alerte >= 0),
  actif INTEGER NOT NULL DEFAULT 1 CHECK (actif IN (0, 1))
) STRICT;

CREATE TABLE IF NOT EXISTS lots (
  id INTEGER PRIMARY KEY,
  produit_id INTEGER NOT NULL REFERENCES produits(id),
  numero TEXT NOT NULL,
  date_peremption TEXT NOT NULL CHECK (date(date_peremption) IS date_peremption),
  quantite INTEGER NOT NULL CHECK (quantite >= 0),
  statut TEXT NOT NULL DEFAULT 'disponible' CHECK (statut IN ('disponible', 'bloque')),
  UNIQUE (produit_id, numero)
) STRICT;

CREATE TABLE IF NOT EXISTS mouvements_stock (
  id INTEGER PRIMARY KEY,
  lot_id INTEGER NOT NULL REFERENCES lots(id),
  type TEXT NOT NULL CHECK (type IN ('reception', 'vente', 'annulation', 'ajustement')),
  quantite INTEGER NOT NULL CHECK (quantite <> 0),
  motif TEXT,
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
) STRICT;

CREATE TABLE IF NOT EXISTS utilisateurs (
  id INTEGER PRIMARY KEY, login TEXT NOT NULL UNIQUE,
  mot_de_passe_hache TEXT NOT NULL, role TEXT NOT NULL,
  actif INTEGER NOT NULL DEFAULT 1,
  echecs INTEGER NOT NULL DEFAULT 0, bloque_jusqua INTEGER NOT NULL DEFAULT 0
) STRICT;
CREATE TABLE IF NOT EXISTS sessions (
  jeton_hache TEXT PRIMARY KEY,
  utilisateur_id INTEGER NOT NULL REFERENCES utilisateurs(id),
  expire_le INTEGER NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY, cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  acteur_id INTEGER, action TEXT NOT NULL, resultat TEXT NOT NULL
) STRICT;
CREATE TRIGGER IF NOT EXISTS audit_sans_modification BEFORE UPDATE ON audit_logs
BEGIN SELECT RAISE(ABORT, 'audit non modifiable'); END;
CREATE TRIGGER IF NOT EXISTS audit_sans_suppression BEFORE DELETE ON audit_logs
BEGIN SELECT RAISE(ABORT, 'audit non modifiable'); END;
