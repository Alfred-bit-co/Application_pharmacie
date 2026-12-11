import { ouvrirBase } from './database.js';
import { semer } from './seed.js';

const db = ouvrirBase();
semer(db);
console.log(db.prepare('SELECT COUNT(*) AS produits FROM produits').get());
db.close();
