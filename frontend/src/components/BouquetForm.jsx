import { useState, useEffect } from 'react';
import { fetchData, postData, putData } from '../api.js';


export default function BouquetForm({ bouquet, onDone, onCancel }) {
    const [nom, setNom] = useState(bouquet?.nom || '');
    const [description, setDescription] = useState(bouquet?.description || '');
    const [image, setImage] = useState(bouquet?.image || '');
    const [fleurs, setFleurs] = useState([]);      
    const [quantites, setQuantites] = useState({}); 
    const [erreur, setErreur] = useState('');

    useEffect(() => {
        fetchData('/api/fleurs').then((liste) => {
            setFleurs(liste);
            const q = {};
            if (bouquet?.fleurs) {
                for (const f of bouquet.fleurs) {
                    const trouve = liste.find((x) => x.nom === f.nom);
                    if (trouve) q[trouve.id] = f.quantite;
                }
            }
            setQuantites(q);
        }).catch(() => setErreur('Impossible de charger les fleurs.'));
    }, [bouquet]);

    async function envoyer(e) {
        e.preventDefault();
        setErreur('');
        const fleursChoisies = Object.entries(quantites)
            .filter(([, q]) => Number(q) > 0)
            .map(([id, q]) => ({ fleurId: Number(id), quantite: Number(q) }));
        if (!nom || fleursChoisies.length === 0) {
            setErreur('Le nom et au moins une fleur sont obligatoires.');
            return;
        }
        try {
            if (bouquet) {
                await putData(`/api/bouquets/${bouquet.id}`, { nom, description, image, fleurs: fleursChoisies });
                onDone(`« ${nom} » a été modifié.`);
            } else {
                await postData('/api/bouquets', { nom, description, image, fleurs: fleursChoisies });
                onDone(`« ${nom} » a été ajouté.`);
            }
        } catch (err) {
            setErreur(err.message);
        }
    }

    const prixTotal = fleurs.reduce((total, f) => {
        const q = Number(quantites[f.id]) || 0;
        return total + q * (f.prixUnitaire || 0);
    }, 0);

    return (
        <div className="login-page">
            <form className="login-box bouquet-form" onSubmit={envoyer}>
                <h2>{bouquet ? 'Modifier le bouquet' : 'Nouveau bouquet'}</h2>
                {erreur && <div className="alert alert-danger py-2">{erreur}</div>}
                <label className="form-label">Nom</label>
                <input className="form-control mb-3" value={nom} onChange={(e) => setNom(e.target.value)} required />
                <label className="form-label">Description</label>
                <textarea className="form-control mb-3" rows="2" value={description} onChange={(e) => setDescription(e.target.value)} />
                <label className="form-label">Image (URL)</label>
                <input className="form-control mb-3" value={image} onChange={(e) => setImage(e.target.value)} />
                <label className="form-label">Fleurs</label>
                {fleurs.map((f) => (
                    <div key={f.id} className="d-flex justify-content-between align-items-center mb-2">
                        <span>{f.nom}</span>
                        <input
                            className="form-control quantite"
                            type="number" min="0"
                            value={quantites[f.id] || 0}
                            onChange={(e) => setQuantites({ ...quantites, [f.id]: e.target.value })}
                        />
                    </div>
                ))}
                
                <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                    <span className="fw-bold">Prix du bouquet</span>
                    <span className="price">{prixTotal.toFixed(2)} €</span>
                </div>

                <div className="d-flex gap-2 mt-3">
                    <button className="btn btn-primary flex-grow-1">{bouquet ? 'Enregistrer' : 'Créer'}</button>
                    <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Annuler</button>
                </div>
            </form>
        </div>
    );
}