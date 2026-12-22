export const lireBouquets = () => JSON.parse(localStorage.getItem('bouquets') || '[]');
export const sauverBouquets = (liste) => localStorage.setItem('bouquets', JSON.stringify(liste));
