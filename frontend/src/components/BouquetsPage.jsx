import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { isEmploye } from '../auth.js';
import { fetchData, deleteData } from '../api.js';
import { sauverBouquets } from '../storage.js';
import BouquetCard from './BouquetCard.jsx';
import BouquetForm from './BouquetForm.jsx';

export default function BouquetsPage({ bouquets, onBouquetsChange, onLike, onShowLikers, onAddToCart }) {
    const auth = useSelector((s) => s.auth);
    const employe = isEmploye();
    const [formOuvert, setFormOuvert] = useState(false);
    const [bouquetEdite, setBouquetEdite] = useState(null);
    const [message, setMessage] = useState(''); 


    useEffect(() => {
        if (!message) return;
        const t = setTimeout(() => setMessage(''), 2000);
        return () => clearTimeout(t);
    }, [message]);

    function rafraichir() {
        return fetchData('/api/bouquets').then((liste) => {
            sauverBouquets(liste);
            onBouquetsChange(liste);
        });
    }

    async function supprimer(bouquet) {
        if (!window.confirm(`Supprimer « ${bouquet.nom} » ?`)) return;
        try {
            await deleteData(`/api/bouquets/${bouquet.id}`);
            setMessage(`« ${bouquet.nom} » a été supprimé.`);
            await rafraichir();
        } catch (e) {
            setMessage('Erreur : ' + e.message);
        }
    }

    function ouvrirCreation() {
        setBouquetEdite(null);
        setFormOuvert(true);
    }

    function ouvrirEdition(bouquet) {
        setBouquetEdite(bouquet);
        setFormOuvert(true);
    }

    async function apresEnregistrement(msg) {
        setFormOuvert(false);
        setMessage(msg);
        await rafraichir();
    }

    if (formOuvert) {
        return (
            <BouquetForm
                bouquet={bouquetEdite}
                onDone={apresEnregistrement}
                onCancel={() => setFormOuvert(false)}
            />
        );
    }

    return (
        <main className="container section">
            <h2 className="section-title">{employe ? 'Backoffice — Bouquets' : 'Nos bouquets'}</h2>

            {message && (
                <div className="alert alert-success text-center bouquet-action-message" role="alert">
                    {message}
                </div>
            )}

            {employe && (
                <div className="text-center mb-4">
                    <button className="btn btn-primary" onClick={ouvrirCreation}>➕ Ajouter un bouquet</button>
                </div>
            )}

            <div className="row g-4">
                {bouquets.map((b) => (
                    <div className="col-12 col-md-6 col-xl-3" key={b.id}>
                        <BouquetCard
                            bouquet={b}
                            onLike={() => onLike(b)}
                            onShowLikers={() => onShowLikers(b)}
                            onAddToCart={() => onAddToCart(b)}
                            onEdit={employe ? () => ouvrirEdition(b) : undefined}
                            onDelete={employe ? () => supprimer(b) : undefined}
                        />
                    </div>
                ))}
            </div>
        </main>
    );
}