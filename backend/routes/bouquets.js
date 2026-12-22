const router = require('express').Router();
const { Bouquet, Fleur} = require('../models');
const { connexionRequise , requireRole } = require('../auth');

async function formater(b, connecte, userId) {
  const fleurs = b.Fleurs.map((f) => ({
    nom: f.nom,
    quantite: f.Composition.quantite,
    prixUnitaire: f.prixUnitaire,
  }));
  const prix = fleurs.reduce((total, f) => total + f.quantite * f.prixUnitaire, 0);
  const resultat = { id: b.id, nom: b.nom, description: b.description, image: b.image, fleurs, prix: Math.round(prix * 100) / 100 };
  
  if (connecte) {
    resultat.likes = await b.countLikers();
    resultat.liked = await b.hasLiker(userId);
  }
  return resultat;
}

async function ajouterFleurs(bouquet, fleurs) {
  for (const f of fleurs)
    await bouquet.addFleur(f.fleurId, { through: { quantite: f.quantite } });
}

router.get('/', async (req, res) => {
  const bouquets = await Bouquet.findAll({ include: Fleur, order: [['id', 'ASC']] });
  const result = await Promise.all(bouquets.map((b) => formater(b, !!req.userId, req.userId)))
  res.status(200).json(result);
});


router.get('/:id', async (req, res) => {
  const b = await Bouquet.findByPk(req.params.id, { include: Fleur });
  if (!b)
    return res.status(404).json({ error: 'Bouquet introuvable' });
  const result = await formater(b, !!req.userId, req.userId)
  res.json(result);
});


router.post('/', connexionRequise, requireRole("employe"), async (req, res) => {
  const { nom, description, image, fleurs } = req.body;
  if (!nom || !Array.isArray(fleurs) || fleurs.length === 0) {
    return res.status(400).json({ error: 'nom et fleurs sont obligatoires' });
  }
  const b = await Bouquet.create({ nom, description, image });
  await ajouterFleurs(b, fleurs);
  res.status(201).json({ id: b.id });
});

router.put('/:id', connexionRequise, requireRole("employe"), async (req, res) => {
  const b = await Bouquet.findByPk(req.params.id);
  if (!b)
    return res.status(404).json({ error: 'Bouquet introuvable' });
  await b.update(req.body);
  if (req.body.fleurs) {
    await b.setFleurs([]);
    await ajouterFleurs(b, req.body.fleurs);
  }
  res.json({ id: b.id });
});

router.delete('/:id', connexionRequise, requireRole('employe') , async (req, res) => {
  const b = await Bouquet.findByPk(req.params.id);
  if (!b)
    return res.status(404).json({ error: 'Bouquet introuvable' });
  await b.destroy();
  res.status(204).end();
});

router.get('/:id/likes', connexionRequise, async (req, res) => {
  const b = await Bouquet.findByPk(req.params.id);
  if (!b)
    return res.status(404).json({ error: 'Bouquet introuvable' });
  res.json({ likes: await b.countLikers() });
});

router.get('/:id/likers', connexionRequise, async (req, res) => {
  const b = await Bouquet.findByPk(req.params.id);
  if (!b)
    return res.status(404).json({ error: 'Bouquet introuvable' });
  const users = await b.getLikers();
  const result = users.map((u) => ({ id: u.id, nomComplet: u.nomComplet }))
  res.status(200).json(result);
});

module.exports = router;