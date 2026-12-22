import store, { deconnecter } from './store/store.js';

function entetes() {
  const { token } = store.getState().auth;
  const h = { 'Content-Type': 'application/json' };
  if (token) h.Authorization = 'Bearer ' + token;
  return h;
}

async function traiter(reponse) {
  const data = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    if (reponse.status === 401 && store.getState().auth.connecte) {
      store.dispatch(deconnecter()); // jeton expiré ou cookie invalide
    }
    throw new Error(data.error || 'Erreur ' + reponse.status);
  }
  return data;
}

const options = (extra = {}) => ({
  credentials: 'include',
  headers: entetes(),
  ...extra,
});

export const fetchData = (url) => fetch(url, options()).then(traiter);

export const postData = (url, body = {}) =>
  fetch(url, options({ method: 'POST', body: JSON.stringify(body) })).then(traiter);

export const putData = (url, body = {}) =>
  fetch(url, options({ method: 'PUT', body: JSON.stringify(body) })).then(traiter);

export const deleteData = (url) =>
  fetch(url, options({ method: 'DELETE' })).then(traiter);