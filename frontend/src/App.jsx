import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import NavBar from './components/NavBar.jsx';
import Slider from './components/Slider.jsx';
import Promo from './components/Promo.jsx';
import Footer from './components/Footer.jsx';
import Login from './components/Login.jsx';
import Panier from './components/Panier.jsx';
import LikersModal from './components/LikersModal.jsx';
import BouquetsLoader from './components/BouquetsLoader.jsx';
import BouquetsPage from './components/BouquetsPage.jsx';
import MesAchats from './components/MesAchats.jsx';
import { fetchData } from './api.js';
import { lireBouquets, sauverBouquets } from './storage.js';
import { ajouter, connecter, deconnecter } from './store/store.js';


export default function App() {
  const dispatch = useDispatch();
  const [bouquets, setBouquets] = useState(lireBouquets); 
  const [page, setPage] = useState('accueil');          
  const [bouquetVu, setBouquetVu] = useState(null);      
  const connecte = useSelector((s) => s.auth.connecte);


  useEffect(() => {
    fetchData('/api/user/me')
      .then((u) => dispatch(connecter({ nomComplet: u.nomComplet, role: u.role })))
      .catch(() => dispatch(deconnecter()));
  }, []);

  function liker(bouquet) {
    const liked = !bouquet.liked;
    fetchData(`/like?id=${bouquet.id}&liked=${liked}`).then(({ likes }) => {
      const maj = bouquets.map((b) => (b.id === bouquet.id ? { ...b, liked, likes } : b));
      setBouquets(maj);
      sauverBouquets(maj);
    });
  }

  return (
    <>
      <NavBar onNavigate={setPage} />
      <BouquetsLoader token={connecte} onLoaded={setBouquets} />

      {page === 'login' && <Login onDone={() => setPage('accueil')} />}

      {page === 'panier' && (connecte
        ? <Panier bouquets={bouquets} onDone={() => setPage('accueil')} />
        : <Login onDone={() => setPage('panier')} />)}
      
      {page === 'accueil' && (
        <>
          <Slider />
          <BouquetsPage
            bouquets={bouquets}
            onBouquetsChange={setBouquets}
            onLike={liker}
            onShowLikers={setBouquetVu}
            onAddToCart={(b) => dispatch(ajouter(b.id))}
          />
          <Promo />
        </>
      )}

      {page === 'bouquets' && (
        <BouquetsPage
          bouquets={bouquets}
          onBouquetsChange={setBouquets}
          onLike={liker}
          onShowLikers={setBouquetVu}
          onAddToCart={(b) => dispatch(ajouter(b.id))}
        />
      )}

      {page === 'achats' && (connecte
        ? <MesAchats />
        : <Login onDone={() => setPage('achats')} />)}

        
      {bouquetVu && <LikersModal bouquet={bouquetVu} onClose={() => setBouquetVu(null)} />}
      <Footer />
    </>
  );
}
