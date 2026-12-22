const router = require('express').Router();
const { Bouquet, User } = require('../models');
const { connexionRequise } = require('../auth');

router.get('/', connexionRequise, async (req, res) => {
  const bouquet = await Bouquet.findByPk(req.query.id); 
  if (!bouquet) return res.status(404).json({ error: 'Bouquet introuvable' });
  const user = await User.findByPk(req.userId);

  if (req.query.liked === 'false') await bouquet.removeLiker(user);
  else await bouquet.addLiker(user);

  res.json({ likes: await bouquet.countLikers() });
});

module.exports = router;
