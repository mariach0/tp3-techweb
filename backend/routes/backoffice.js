const router = require('express').Router();
const { Bouquet, Fleur, User, Draft } = require('../models');

const css = `body{font-family:system-ui,sans-serif;background:#fff8f6;color:#2b2230;max-width:640px;margin:2rem auto;padding:0 1rem}
h1{font-family:Georgia,serif;color:#c2255c} label{display:block;margin-top:.8rem;font-weight:600}
input,textarea{width:100%;padding:.55rem;border:1px solid #d9c2cb;border-radius:8px;box-sizing:border-box}
.flower{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-top:.4rem}.flower input{width:90px}
button{background:#c2255c;color:#fff;border:0;border-radius:8px;padding:.7rem 1.2rem;margin:1rem .5rem 0 0;cursor:pointer;font-size:1rem}
button.gris{background:#6c757d}.ok{background:#d3f9d8;padding:.7rem;border-radius:8px}`;
const menu = `<p><a href="/backoffice">➕ Nouveau bouquet</a> &nbsp;|&nbsp; <a href="/backoffice/fleur">🌷 Nouvelle fleur</a> &nbsp;|&nbsp; <a href="/">← Voir le site (port 5173)</a></p>`;
const page = (corps) => `<!doctype html><html lang="fr"><meta charset="utf-8"><style>${css}</style><body>${corps}</body></html>`;

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const IMAGE_PAR_DEFAUT = 'https://images.unsplash.com/photo-1522574836576-3fd624dc84d1?auto=format&fit=crop&w=800&q=80';

const connecte = (req, res, next) => (req.session.userId ? next() : res.redirect('/backoffice/login'));

router.get('/login', (req, res) => {
  res.send(page(`<h1>Backoffice</h1>
    <form method="post" action="/backoffice/login">
      <label>Login</label><input name="login" required>
      <label>Mot de passe</label><input name="password" type="password" required>
      <button>Se connecter</button>
    </form>${req.query.erreur ? '<p>Identifiants incorrects</p>' : ''}<p>Test : employe / employe123</p>`));
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ where: { login: req.body.login } });
  if (!user || user.password !== req.body.password) return res.redirect('/backoffice/login?erreur=1');
  req.session.userId = user.id;
  const draft = await Draft.findOne({ where: { userId: user.id } });
  req.session.draft = draft ? JSON.parse(draft.data) : {};
  res.redirect('/backoffice');
});

router.post('/logout', (req, res) => req.session.destroy(() => res.redirect('/backoffice/login')));


router.get('/', connecte, async (req, res) => {
  const d = req.session.draft || {};
  const fleurs = await Fleur.findAll();
  const lignes = fleurs.map((f) => `<div class="flower"><span>${esc(f.nom)} (${f.prixUnitaire} €)</span>
    <input type="number" min="0" name="qte_${f.id}" value="${(d.quantites && d.quantites[f.id]) || 0}"></div>`).join('');
  res.send(page(`${menu}<h1>Nouveau bouquet</h1>
    ${req.query.ok ? '<p class="ok">Bouquet créé ✔</p>' : ''}
    <form method="post" action="/backoffice">
      <label>Nom</label><input name="nom" value="${esc(d.nom)}">
      <label>Description</label><textarea name="description" rows="3">${esc(d.description)}</textarea>
      <label>Image (adresse web, facultative)</label><input name="image" value="${esc(d.image)}">
      <label>Nombre de fleurs de chaque genre</label>${lignes}
      <button name="action" value="brouillon" class="gris">Enregistrer le brouillon</button>
      <button name="action" value="creer">Créer le bouquet</button>
    </form>
    <form method="post" action="/backoffice/logout"><button class="gris">Déconnexion</button></form>`));
});

router.post('/', connecte, async (req, res) => {
  const { nom, description, image, action } = req.body;
  const quantites = {};
  for (const [cle, valeur] of Object.entries(req.body)) {
    if (cle.startsWith('qte_') && Number(valeur) > 0) quantites[cle.slice(4)] = Number(valeur);
  }

  // 1) le brouillon est gardé en session ET en base (pour survivre à une déconnexion)
  req.session.draft = { nom, description, image, quantites };
  await Draft.upsert({ userId: req.session.userId, data: JSON.stringify(req.session.draft) });

  // 2) si on finalise : création du bouquet
  if (action === 'creer' && nom && Object.keys(quantites).length > 0) {
    const bouquet = await Bouquet.create({ nom, description, image: image || IMAGE_PAR_DEFAUT });
    for (const [fleurId, quantite] of Object.entries(quantites)) {
      await bouquet.addFleur(fleurId, { through: { quantite } });
    }
    await Draft.destroy({ where: { userId: req.session.userId } });
    req.session.draft = {};
    return res.redirect('/backoffice?ok=1');
  }
  res.redirect('/backoffice');
});

// ---- Ajout d'une fleur ----
router.get('/fleur', connecte, async (req, res) => {
  const fleurs = await Fleur.findAll({ order: [['nom', 'ASC']] });
  const liste = fleurs.map((f) => `<li>${esc(f.nom)} — ${f.prixUnitaire} €</li>`).join('');
  res.send(page(`${menu}<h1>Nouvelle fleur</h1>
    ${req.query.ok ? '<p class="ok">Fleur ajoutée ✔</p>' : ''}
    ${req.query.erreur ? '<p>Nom manquant, prix invalide ou fleur déjà existante.</p>' : ''}
    <form method="post" action="/backoffice/fleur">
      <label>Nom</label><input name="nom" required>
      <label>Description</label><input name="description">
      <label>Prix unitaire (€)</label><input name="prixUnitaire" type="number" step="0.01" min="0.01" required>
      <button>Ajouter la fleur</button>
    </form>
    <h3>Fleurs existantes</h3><ul>${liste}</ul>`));
});

router.post('/fleur', connecte, async (req, res) => {
  const { nom, description, prixUnitaire } = req.body;
  try {
    if (!nom || !(Number(prixUnitaire) > 0)) throw new Error('invalide');
    await Fleur.create({ nom: nom.trim(), description, prixUnitaire: Number(prixUnitaire) });
    res.redirect('/backoffice/fleur?ok=1');
  } catch {
    res.redirect('/backoffice/fleur?erreur=1'); // par exemple : nom déjà utilisé
  }
});

module.exports = router;