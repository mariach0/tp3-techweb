const express = require('express');
const session = require('express-session');
const cors = require('cors');
const { sequelize } = require('./models');
const cookieParser = require('cookie-parser');
const seed = require('./seed');
const { lireToken } = require('./auth');

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true })); // le front (port 5173) peut appeler ce back (port 3000)
app.use(express.json());  
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));  
app.use(session({ secret: 'session-du-tp', resave: false, saveUninitialized: false }));
app.use(lireToken); 

app.use('/api/bouquets', require('./routes/bouquets'));
app.use('/api/user', require('./routes/user'));
app.use('/api/achats', require('./routes/achats'));
app.use('/api/fleurs', require('./routes/fleurs'));
app.use('/fleurs', require('./routes/fleurs'));
app.use('/like', require('./routes/like'));
app.use('/backoffice', require('./routes/backoffice'));

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function demarrer() {
  await sequelize.sync();   // crée les tables si besoin
  await seed();             // insère les données de test
  app.listen(3000, () => console.log('Backend : http://localhost:3000'));
}
demarrer();
