import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { postData } from '../api.js';
import { changerQuantite, retirer, vider } from '../store/store.js';

export default function Panier({ bouquets, onDone }) {
  const dispatch = useDispatch();
  const panier = useSelector((s) => s.panier);
  const [message, setMessage] = useState('');

  const lignes = panier
    .map((l) => ({ ...l, bouquet: bouquets.find((b) => b.id === l.bouquetId) }))
    .filter((l) => l.bouquet);
  const total = lignes.reduce((somme, l) => somme + l.quantite * l.bouquet.prix, 0);

  async function acheter() {
    try {
      await postData('/api/achats', { items: panier });
      dispatch(vider());
      setMessage('Merci, votre achat est enregistré ! 🌸');
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <div className="container section">
      <h2 className="section-title">Mon panier</h2>
      {message && <div className="alert alert-info">{message}</div>}

      {lignes.length === 0 ? (
        <p className="text-muted">Votre panier est vide.</p>
      ) : (
        <>
          <ul className="list-group mb-3">
            {lignes.map((l) => (
              <li key={l.bouquetId} className="list-group-item d-flex align-items-center gap-3">
                <img src={l.bouquet.image} alt="" className="thumb" />
                <div className="flex-grow-1">
                  <strong>{l.bouquet.nom}</strong>
                  <div className="text-muted small">{l.bouquet.prix.toFixed(2)} € l'unité</div>
                </div>
                
                <div className="input-group input-group-sm quantite">
                  <button className="btn btn-outline-secondary" disabled={l.quantite <= 1}
                    onClick={() => dispatch(changerQuantite({ bouquetId: l.bouquetId, quantite: l.quantite - 1 }))}>−</button>
                  <input type="number" min="1" className="form-control text-center" value={l.quantite}
                    onChange={(e) => dispatch(changerQuantite({ bouquetId: l.bouquetId, quantite: parseInt(e.target.value, 10) || 1 }))} />
                  <button className="btn btn-outline-secondary"
                    onClick={() => dispatch(changerQuantite({ bouquetId: l.bouquetId, quantite: l.quantite + 1 }))}>+</button>
                </div>
                <strong>{(l.quantite * l.bouquet.prix).toFixed(2)} €</strong>
                <button className="btn btn-sm btn-outline-secondary" onClick={() => dispatch(retirer(l.bouquetId))}>✕</button>
              </li>
            ))}
          </ul>
          <div className="d-flex justify-content-between align-items-center">
            <h4 className="mb-0">Total : {total.toFixed(2)} €</h4>
            <button className="btn btn-primary btn-lg" onClick={acheter}>Acheter</button>
          </div>
        </>
      )}
      <button className="btn btn-link mt-3 px-0" onClick={onDone}>← Continuer mes achats</button>
    </div>
  );
}