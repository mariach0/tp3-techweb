const router = require('express').Router();
const { Fleur } = require('../models');

router.get('/', async (req, res) => {
  const fleurs = await Fleur.findAll();
  res.json(fleurs.map((f) => ({
    id: f.id,
    nom: f.nom,
    description: f.description,
    ...(req.userId && { prixUnitaire: f.prixUnitaire }),
  })));
});

module.exports = router;
