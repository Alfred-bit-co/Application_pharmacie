import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const parDefaut = path.join(import.meta.dirname, '..', '..', 'data', 'pharmacie.db');

export function ouvrirBase(fichier = parDefaut) {
  if (fichier !== ':memory:') fs.mkdirSync(path.dirname(fichier), { recursive: true });
  const db = new Database(fichier);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  const schema = fs.readFileSync(path.join(import.meta.dirname, 'schema.sql'), 'utf8');
  db.exec(schema.replace(/^\uFEFF/, '')); // retire la marque ajoutée par PowerShell
  return db;
}
