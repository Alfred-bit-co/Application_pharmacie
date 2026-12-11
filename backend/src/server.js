import { creerApp } from './app.js';
import { ouvrirBase } from './repositories/database.js';

const PORT = process.env.PORT ?? 3000;

creerApp(ouvrirBase()).listen(PORT, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`Serveur : http://localhost:${PORT}`);
});
