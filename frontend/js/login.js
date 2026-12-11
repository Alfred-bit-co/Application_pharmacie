const formulaire = document.querySelector('#formulaire');
const erreur = document.querySelector('#erreur');

formulaire.addEventListener('submit', async (event) => {
  event.preventDefault();
  const bouton = formulaire.querySelector('button');
  bouton.disabled = true;
  erreur.textContent = '';
  try {
    const reponse = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(formulaire))),
    });
    if (reponse.ok) return location.assign('dashboard.html');
    erreur.textContent = 'Identifiants invalides';
  } catch {
    erreur.textContent = 'Serveur injoignable';
  }
  bouton.disabled = false;
});
