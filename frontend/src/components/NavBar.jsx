import { useDispatch, useSelector } from 'react-redux';
import { postData } from '../api.js';
import { deconnecter, vider } from '../store/store.js';
import { isAuthentificated, whoIsAuthentificated, isEmploye } from '../auth.js';

export default function NavBar({ onNavigate }) {
  const dispatch = useDispatch();
  useSelector((s) => s.auth); 
  const nbArticles = useSelector((s) => s.panier.reduce((n, l) => n + l.quantite, 0));
  const aller = (page) => (e) => { e.preventDefault(); onNavigate(page); };

  const logout = async (e) => {
    e.preventDefault();
    await postData('/api/user/logout').catch(() => {});
    dispatch(deconnecter());
    dispatch(vider());
    onNavigate('accueil');
  };

  return (
 
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top">
      <div className="container">
        <a className="navbar-brand d-flex align-items-center gap-2" href="#" onClick={aller('accueil')}>
          <span className="spinner-grow spinner-grow-sm text-warning" role="status"></span>
          Fleurs à domicile
        </a>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="menu">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><a className="nav-link" href="#" onClick={aller('accueil')}>Accueil</a></li>

            <li className="nav-item"><a className="nav-link" href="#" onClick={aller('bouquets')}>Bouquets</a></li>


            {isEmploye() && (
              <li className="nav-item"><a className="nav-link" href="/backoffice">Backoffice</a></li>
            )}

          </ul>

          <ul className="navbar-nav">
            {isAuthentificated() && (
              <li className="nav-item">
                <a className="nav-link" href="#" onClick={aller('panier')}>
                  🛒 Panier <span className="badge text-bg-warning">{nbArticles}</span>
                </a>
              </li>
            )}
  
            <li className="nav-item dropdown">
              <a className="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown">{whoIsAuthentificated()}</a>
              <ul className="dropdown-menu dropdown-menu-end">
                {isAuthentificated() ? (
                  <>
                    <li><a className="dropdown-item" href="#" onClick={aller('achats')}>Mes achats</a></li>
                    <li><hr className="dropdown-divider" /></li>
                    <li><a className="dropdown-item" href="#" onClick={logout}>Logout</a></li>
                  </>
                ) : (
                  <li><a className="dropdown-item" href="#" onClick={aller('login')}>Se connecter</a></li>
                )}

                
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
