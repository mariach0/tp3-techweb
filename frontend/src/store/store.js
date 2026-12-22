import { configureStore, createSlice } from '@reduxjs/toolkit';

const brut = JSON.parse(localStorage.getItem('auth') || 'null');
const sauvegarde = brut
  ? {
    connecte: brut.connecte ?? Boolean(brut.token),
    nomComplet: brut.nomComplet ?? null,
    role: brut.role ?? null,
    token: null, // on ne garde plus le token en clair
  }
  : null;

//const sauvegarde = JSON.parse(localStorage.getItem('auth') || 'null');

const authSlice = createSlice({
  name: 'auth',
  initialState: sauvegarde || { connecte: false, nomComplet: null, role: null, token: null },
  reducers: {
    // payload : { nomComplet, role, token? }
    connecter: (state, action) => ({
      connecte: true,
      nomComplet: action.payload.nomComplet,
      role: action.payload.role,
      token: action.payload.token || null,
    }),
    deconnecter: () => ({ connecte: false, nomComplet: null, role: null, token: null }),
  },
});

const panierSlice = createSlice({
  name: 'panier',
  initialState: [], // [{ bouquetId, quantite }]
  reducers: {
    ajouter(state, action) {
      const ligne = state.find((l) => l.bouquetId === action.payload);
      if (ligne) ligne.quantite += 1;
      else state.push({ bouquetId: action.payload, quantite: 1 });
    },
    // action.payload = { bouquetId, quantite }  (au minimum 1)
    changerQuantite(state, action) {
      const ligne = state.find((l) => l.bouquetId === action.payload.bouquetId);
      if (ligne) ligne.quantite = Math.max(1, action.payload.quantite);
    },
    retirer: (state, action) => state.filter((l) => l.bouquetId !== action.payload),
    vider: () => [],
  },
});

export const { connecter, deconnecter } = authSlice.actions;
export const { ajouter, changerQuantite, retirer, vider } = panierSlice.actions;

const store = configureStore({ reducer: { auth: authSlice.reducer, panier: panierSlice.reducer } });
store.subscribe(() => localStorage.setItem('auth', JSON.stringify(store.getState().auth)));
export default store;