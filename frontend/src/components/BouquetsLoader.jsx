import { useEffect } from 'react';
import { fetchData } from '../api.js';
import { sauverBouquets } from '../storage.js';


export default function BouquetsLoader({ token, onLoaded }) {
  useEffect(() => {
    fetchData('/api/bouquets')
      .then((bouquets) => {
        sauverBouquets(bouquets);
        onLoaded(bouquets);
      })
      .catch((e) => console.error('Back-end injoignable :', e.message));
  }, [token]);
  return null;
}
