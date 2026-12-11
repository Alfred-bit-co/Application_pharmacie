import express from 'express';
import path from 'node:path';
import { routesTableau } from './controllers/tableauController.js';
import { AuthService } from './services/AuthService.js';
import { peut } from './security/permissions.js';

const lireJeton = (req) =>
  req.headers.cookie?.split('; ').find((c) => c.startsWith('session='))?.slice(8);

export function creerApp(db) {
  const app = express();
  const auth = new AuthService(db);
  const cookie = { httpOnly: true, sameSite: 'strict', path: '/' };

  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));
  app.use(express.static(path.join(import.meta.dirname, '..', '..', 'frontend')));

  // Anti-CSRF : une écriture venant d'un autre site est refusée
  app.use('/api', (req, res, next) => {
    const origine = req.get('origin');
    if (req.method !== 'GET' && origine && origine !== `${req.protocol}://${req.get('host')}`) {
      return res.status(403).json({ erreur: 'Origine refusée' });
    }
    next();
  });

  const exiger = (permission) => (req, res, next) => {
    const u = auth.utilisateurDe(lireJeton(req));
    if (!u) return res.status(401).json({ erreur: 'Connexion requise' });
    if (!peut(u.role, permission)) {
      auth.auditer(u.id, permission, 'refus');
      return res.status(403).json({ erreur: 'Accès refusé' });
    }
    next();
  };

  routesTableau(app, db, auth, lireJeton);
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  app.post('/api/auth/login', async (req, res) => {
    const { login, motDePasse } = req.body ?? {};
    const jeton = await auth.connecter(login, motDePasse);
    if (!jeton) return res.status(401).json({ erreur: 'Identifiants invalides' });
    res.cookie('session', jeton, { ...cookie, secure: req.secure }).json({ ok: true });
  });

  app.post('/api/auth/logout', (req, res) => {
    const jeton = lireJeton(req);
    if (jeton) auth.deconnecter(jeton);
    res.clearCookie('session', cookie).json({ ok: true });
  });

  app.get('/api/utilisateurs', exiger('utilisateurs:lire'), (req, res) => {
    res.json(db.prepare('SELECT id, login, role, actif FROM utilisateurs').all());
  });

  // Message public générique, détail réservé au terminal
  app.use((erreur, req, res, next) => {
    console.error(erreur);
    res.status(erreur.status ?? 500).json({ erreur: 'Requête impossible' });
  });

  return app;
}

