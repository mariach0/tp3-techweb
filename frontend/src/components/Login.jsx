import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { postData } from '../api.js';
import { connecter } from '../store/store.js';

export default function Login({ onDone }) {
  const dispatch = useDispatch();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');

  async function envoyer(e) {
    e.preventDefault();
    try {
      const reponse = await postData('/api/user', { login, password });
      dispatch(connecter({ nomComplet: reponse.user.nomComplet, role: reponse.user.role }));
      onDone();
    } catch (err) {
      setErreur(err.message);
    }
  }

  return (
    <div className="login-page">
      <form className="login-box" onSubmit={envoyer}>
        <h2>Connexion</h2>
        {erreur && <div className="alert alert-danger py-2">{erreur}</div>}
        <input className="form-control mb-3" placeholder="Login" value={login} onChange={(e) => setLogin(e.target.value)} required />
        <input className="form-control mb-3" type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn btn-primary w-100">Se connecter</button>
        
      </form>
    </div>
  );
}
