const status = document.querySelector('#status');

try {
  const response = await fetch('/api/health');
  if (!response.ok) throw new Error();
  status.textContent = 'Serveur connecté ✅';
} catch {
  status.textContent = 'Serveur injoignable';
}
