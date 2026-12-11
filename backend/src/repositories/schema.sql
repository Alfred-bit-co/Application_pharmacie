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
