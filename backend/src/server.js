import express from 'express';
import path from 'node:path';

const app = express();
const PORT = process.env.PORT ?? 3000;
const frontendDir = path.join(import.meta.dirname, '..', '..', 'frontend');

app.disable('x-powered-by'); // ne pas révéler la technologie utilisée
app.use(express.json({ limit: '10kb' })); // lire le JSON, taille limitée
app.use(express.static(frontendDir)); // servir les pages

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// 127.0.0.1 : accessible uniquement depuis ton PC
app.listen(PORT, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`Serveur : http://localhost:${PORT}`);
});
