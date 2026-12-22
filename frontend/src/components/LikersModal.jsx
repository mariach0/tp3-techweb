import { useEffect, useState } from 'react';
import { fetchData } from '../api.js';

// Fenêtre qui liste les utilisateurs ayant liké un bouquet
export default function LikersModal({ bouquet, onClose }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchData(`/api/bouquets/${bouquet.id}/likers`).then(setUsers).catch(() => {});
  }, [bouquet.id]);

  return (
    <>
      <div className="modal d-block" onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Ils aiment « {bouquet.nom} »</h5>
              <button className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              {users.length === 0
                ? <p className="text-muted mb-0">Personne pour le moment.</p>
                : <ul className="list-group">{users.map((u) => <li key={u.id} className="list-group-item">{u.nomComplet}</li>)}</ul>}
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show"></div>
    </>
  );
}
