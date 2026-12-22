const router = require('express').Router();
const { Achat, Bouquet, Fleur } = require('../models');
const { connexionRequise } = require('../auth');

router.post('/', connexionRequise, async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Panier vide' });

  const achat = await Achat.create({ UserId: req.userId }); 
  for (const item of items) {
    const bouquet = await Bouquet.findByPk(item.bouquetId);
    if (bouquet) await achat.addBouquet(bouquet, { through: { quantite: item.quantite } });
  }
  res.status(201).json({ id: achat.id });
});

router.get('/', connexionRequise, async (req, res) => {
  const achats = await Achat.findAll({
    where: { UserId: req.userId },
    include: [{ model: Bouquet, include: [Fleur] }],
    order: [['date', 'DESC']],
  });

  const resultat = achats.map((a) => {
    const bouquets = a.Bouquets.map((b) => {
      const prixUnitaire = b.Fleurs.reduce(
        (total, f) => total + f.Composition.quantite * f.prixUnitaire, 0
      );
      const quantite = b.AchatBouquet.quantite;
      return {
        id: b.id,
        nom: b.nom,
        quantite,
        prixUnitaire: Math.round(prixUnitaire * 100) / 100,
        sousTotal: Math.round(prixUnitaire * quantite * 100) / 100,
      };
    });
    const total = bouquets.reduce((t, b) => t + b.sousTotal, 0);
    return {
      id: a.id,
      date: a.date,
      bouquets,
      total: Math.round(total * 100) / 100,
    };
  });

  res.json(resultat);
});

module.exports = router;
