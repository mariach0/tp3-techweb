import { useEffect, useState } from 'react';
import { fetchData } from '../api.js';

// Historique des achats de l'utilisateur connecté
export default function MesAchats() {
    const [achats, setAchats] = useState([]);
    const [erreur, setErreur] = useState('');

    useEffect(() => {
        fetchData('/api/achats')
            .then(setAchats)
            .catch((e) => setErreur(e.message));
    }, []);

    return (
        <main className="container section">
            <h2 className="section-title">Mes achats</h2>

            {erreur && <div className="alert alert-danger">{erreur}</div>}

            {achats.length === 0 && !erreur && (
                <p className="text-center text-muted">Vous n'avez encore rien acheté.</p>
            )}

            {achats.map((a) => (
                <div className="card bouquet-card mb-4" key={a.id}>
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <span>Achat du {new Date(a.date).toLocaleDateString('fr-FR', {
                            day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}</span>
                        <span className="price">{a.total.toFixed(2)} €</span>
                    </div>
                    <div className="card-body">
                        <ul className="list-group list-group-flush">
                            {a.bouquets.map((b) => (
                                <li className="list-group-item d-flex justify-content-between align-items-center" key={b.id}>
                                    <span>
                                        {b.quantite} × {b.nom}
                                        <small className="text-muted ms-2">({b.prixUnitaire.toFixed(2)} € l'unité)</small>
                                    </span>
                                    <span className="fw-bold">{b.sousTotal.toFixed(2)} €</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            ))}
        </main>
    );
}