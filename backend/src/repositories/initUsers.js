import { ouvrirBase } from './database.js';
import { AuthService } from '../services/AuthService.js';
import { ROLES } from '../security/permissions.js';

const db = ouvrirBase();
const auth = new AuthService(db);
for (const role of ROLES) await auth.creerUtilisateur(role, process.env.DEMO_PASSWORD, role);
console.log('Comptes prêts :', ROLES.join(', '));
db.close();
