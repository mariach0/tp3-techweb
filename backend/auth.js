const jwt = require('jsonwebtoken');
const SECRET = 'secret-du-tp';

const creerToken = (user) => jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '2h' });

function lireToken(req, res, next) {
  const header = (req.headers.authorization || '').replace('Bearer ', '');
  const token = req.cookies?.token || header;
  try {
    const decoded = jwt.verify(token, SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;
  } catch {
    req.userId = null;
    req.userRole = null;
  }
  next();
}


function requireRole(role) {
  return (req, res, next) => {
    if (!req.userId) return res.status(401).json({ error: 'Connexion requise' });
    if (req.userRole !== role) return res.status(403).json({ error: 'Accès interdit' });
    next();
  };
}

function connexionRequise(req, res, next) {
  if (!req.userId) return res.status(401).json({ error: 'Connexion requise' });
  next();
}

module.exports = { creerToken, lireToken, connexionRequise, requireRole };
