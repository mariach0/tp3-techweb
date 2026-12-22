import store from './store/store.js';

export const isAuthentificated = () => store.getState().auth.connecte;
export const whoIsAuthentificated = () => store.getState().auth.nomComplet || 'Mon Compte';
export const isEmploye = () => store.getState().auth.role === 'employe';