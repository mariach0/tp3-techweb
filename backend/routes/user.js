const router = require('express').Router();
const { User, Bouquet } = require('../models');
const { creerToken, connexionRequise } = require('../auth');

router.post('/', async (req, res) => {
  const user = await User.findOne({ where: { login: req.body.login } });
  if (!user || user.password !== req.body.password) {
    return res.status(401).json({ error: 'Login ou mot de passe incorrect' });
  }
  const token = creerToken(user);

  // Cookie httpOnly valable 1 heure
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 1000, // 1 h
  });

  const likes = [];
  for (const b of await Bouquet.findAll()) likes.push({ id: b.id, likes: await b.countLikers() });
  res.json({ token, user: { nomComplet: user.nomComplet, role: user.role }, bouquets: likes });
});

router.get('/me', connexionRequise, async (req, res) => {
  const user = await User.findByPk(req.userId);
  if (!user) return res.status(401).json({ error: 'Utilisateur introuvable' });
  res.json({ nomComplet: user.nomComplet, role: user.role });
});


router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});


module.exports = router;
