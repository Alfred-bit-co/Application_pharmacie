const $ = (selecteur) => document.querySelector(selecteur);

async function lire(url) {
  const reponse = await fetch(url);
  if (reponse.status === 401) location.assign('index.html');
  if (!reponse.ok) throw new Error();
  return reponse.json();
}

// textContent : le texte n'est jamais exécuté comme du HTML (SEC-08)
function lister(cible, elements, formater) {
  const textes = elements.length ? elements.map(formater) : ['Aucune alerte'];
  $(cible).replaceChildren(...textes.map((texte) =>
    Object.assign(document.createElement('li'), { textContent: texte })));
}

$('#sortir').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  location.assign('index.html');
});

try {
  const moi = await lire('/api/auth/me');
  const donnees = await lire('/api/tableau-de-bord');
  $('#qui').textContent = `${moi.login} (${moi.role})`;
  $('#produits').textContent = donnees.produits;
  lister('#faibles', donnees.stocksFaibles, (p) => `${p.nom} : ${p.stock} restant(s)`);
  lister('#peremptions', donnees.peremptions,
    (l) => `${l.nom}, lot ${l.numero} : ${l.quantite} unité(s), expire le ${l.date.split('-').reverse().join('/')}`);
} catch {
  $('#erreur').textContent = 'Impossible de charger les données';
}
