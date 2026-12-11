import argon2 from 'argon2';
import crypto from 'node:crypto';
import { ROLES } from '../security/permissions.js';
import { ValidationError } from '../domain/errors.js';

const empreinte = (jeton) => crypto.createHash('sha256').update(jeton).digest('hex');

export class AuthService {
  #db;
  #leurre = argon2.hash(crypto.randomUUID());

  constructor(db) { this.#db = db; }

  async creerUtilisateur(login, motDePasse, role) {
    if (!ROLES.includes(role) || typeof motDePasse !== 'string' || motDePasse.length < 12) {
      throw new ValidationError('Rôle inconnu ou mot de passe de moins de 12 caractères');
    }
    this.#db.prepare(`INSERT OR IGNORE INTO utilisateurs (login, mot_de_passe_hache, role)
      VALUES (?, ?, ?)`).run(login, await argon2.hash(motDePasse), role);
  }

  async connecter(login, motDePasse) {
    if (typeof login !== 'string' || typeof motDePasse !== 'string' || motDePasse.length > 128) return null;
    const lire = this.#db.prepare('SELECT * FROM utilisateurs WHERE login = ?');
    // Un faux hachage évite de révéler (par le temps de réponse) qu'un compte n'existe pas
    const hache = lire.get(login)?.mot_de_passe_hache ?? await this.#leurre;
    const correct = await argon2.verify(hache, motDePasse);
    const u = lire.get(login); // relu après l'attente : état à jour

    if (!u || !u.actif || u.bloque_jusqua > Date.now() || !correct) {
      if (u && !correct) {
        this.#db.prepare(`UPDATE utilisateurs SET echecs = echecs + 1,
          bloque_jusqua = CASE WHEN echecs + 1 >= 5 THEN ? ELSE bloque_jusqua END
          WHERE id = ?`).run(Date.now() + 15 * 60_000, u.id);
      }
      this.auditer(u?.id, 'connexion', 'refus');
      return null;
    }

    const jeton = crypto.randomBytes(32).toString('hex');
    this.#db.prepare('UPDATE utilisateurs SET echecs = 0 WHERE id = ?').run(u.id);
    this.#db.prepare('INSERT INTO sessions VALUES (?, ?, ?)')
      .run(empreinte(jeton), u.id, Date.now() + 30 * 60_000);
    this.auditer(u.id, 'connexion', 'succes');
    return jeton;
  }

  utilisateurDe(jeton) {
    if (!jeton) return null;
    return this.#db.prepare(`SELECT u.id, u.login, u.role FROM sessions s
      JOIN utilisateurs u ON u.id = s.utilisateur_id
      WHERE s.jeton_hache = ? AND s.expire_le > ? AND u.actif = 1`).get(empreinte(jeton), Date.now()) ?? null;
  }

  deconnecter(jeton) {
    this.#db.prepare('DELETE FROM sessions WHERE jeton_hache = ?').run(empreinte(jeton));
  }

  auditer(acteurId, action, resultat) {
    this.#db.prepare('INSERT INTO audit_logs (acteur_id, action, resultat) VALUES (?, ?, ?)')
      .run(acteurId ?? null, action, resultat);
  }
}
