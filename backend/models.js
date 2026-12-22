const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize({ dialect: 'sqlite', storage: 'database.sqlite', logging: false });

const Fleur = sequelize.define('Fleur', {
  nom: { type: DataTypes.STRING, unique: true },
  description: DataTypes.TEXT,
  prixUnitaire: DataTypes.FLOAT,
});

const Bouquet = sequelize.define('Bouquet', {
  nom: DataTypes.STRING,
  description: DataTypes.TEXT,
  image: DataTypes.STRING,
});

const User = sequelize.define('User', {
  login: { type: DataTypes.STRING, unique: true },
  password: DataTypes.STRING,
  nomComplet: DataTypes.STRING,
  role: {
    type: DataTypes.STRING,
    defaultValue: 'client',
    validate: { isIn: [['client', 'employe']] },
  },
});

const Achat = sequelize.define('Achat', {
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

const Draft = sequelize.define('Draft', {
  userId: { type: DataTypes.INTEGER, unique: true },
  data: DataTypes.TEXT, // JSON
});

const Composition = sequelize.define('Composition', { quantite: DataTypes.INTEGER });
const AchatBouquet = sequelize.define('AchatBouquet', { quantite: DataTypes.INTEGER });

Bouquet.belongsToMany(Fleur, { through: Composition });
Fleur.belongsToMany(Bouquet, { through: Composition });

User.belongsToMany(Bouquet, { through: 'Likes', as: 'likedBouquets' });
Bouquet.belongsToMany(User, { through: 'Likes', as: 'likers' });

User.hasMany(Achat);
Achat.belongsTo(User);
Achat.belongsToMany(Bouquet, { through: AchatBouquet });
Bouquet.belongsToMany(Achat, { through: AchatBouquet });

module.exports = { sequelize, Fleur, Bouquet, User, Achat, Draft };
