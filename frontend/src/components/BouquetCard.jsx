import { useState, useEffect } from 'react';
import { isAuthentificated } from '../auth.js';

export default function BouquetCard({ bouquet, onLike, onShowLikers, onAddToCart, onEdit, onDelete }) {
  const connecte = isAuthentificated();
  const [ajoute, setAjoute] = useState(false);

  useEffect(() => {
    if (!ajoute) return;
    const timer = setTimeout(() => setAjoute(false), 1500);
    return () => clearTimeout(timer);
  }, [ajoute]);

  const handleAddToCart = () => {
    onAddToCart();
    setAjoute(true);
  };

  return (
    <div className="card bouquet-card h-100">
      <div className="card-header">{bouquet.nom}</div>

      <div className="photo">
        <img src={bouquet.image} alt={bouquet.nom} />
      </div>

      <div className="card-body">
        <p className="card-text text-muted">{bouquet.description}</p>
        {bouquet.fleurs.map((f) => (
          <span key={f.nom} className="badge rounded-pill text-bg-light border me-1">{f.quantite} × {f.nom}</span>
        ))}
      </div>

      <div className="card-footer">
        <div className="d-flex justify-content-between align-items-center">
          {bouquet.prix !== undefined
            ? <span className="price">{bouquet.prix.toFixed(2)} €</span>
            : <small className="text-muted">Connectez-vous pour voir le prix</small>}

          <div className="d-flex align-items-center gap-2">
            {/* Le bouton est grisé (disabled) si on n'est pas connecté */}
            <button className={'heart' + (bouquet.liked ? ' liked' : '')} disabled={!connecte} onClick={onLike}
              title={connecte ? 'Like' : 'Connectez-vous pour liker'}>
              {bouquet.liked ? '♥' : '♡'}
            </button>
            {/* Cliquer sur le nombre de likes affiche qui a liké */}
            {connecte && (
              <button className="btn btn-link btn-sm p-0" onClick={onShowLikers}>{bouquet.likes}</button>
            )}
          </div>
        </div>

        {connecte && (
          <button
            className={'btn btn-sm w-100 mt-3 ' + (ajoute ? 'btn-success panier-ajoute' : 'btn-primary')}
            onClick={handleAddToCart}
          >
            {ajoute ? '✓ Ajouté au panier !' : 'Ajouter au panier'}
          </button>
        )}

        {ajoute && (
          <div className="alert alert-success alert-dismissible fade show mt-2 py-1 px-2 small mb-0" role="alert">
            « {bouquet.nom} » a été ajouté à votre panier.
          </div>
        )}

        {(onEdit || onDelete) && (
          <div className="d-flex gap-2 mt-2">
            {onEdit && (
              <button className="btn btn-outline-primary btn-sm flex-grow-1" onClick={onEdit}>Modifier</button>
            )}
            {onDelete && (
              <button className="btn btn-outline-danger btn-sm flex-grow-1" onClick={onDelete}>Supprimer</button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}