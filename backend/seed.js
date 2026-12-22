// Données de test
const { Fleur, Bouquet, User } = require('./models');

const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

module.exports = async function seed() {
  const fleurs = {};
  for (const [nom, description, prixUnitaire] of [
    ['Rose rouge', 'Symbole de la passion', 3.5],
    ['Tulipe', 'Fraîche et colorée', 2],
    ['Pivoine', 'Grosses fleurs parfumées', 4.5],
    ['Lys blanc', 'Élégance et pureté', 5],
    ['Gerbera', 'Joyeuse et lumineuse', 1.8],
  ]) {
    [fleurs[nom]] = await Fleur.findOrCreate({ where: { nom }, defaults: { description, prixUnitaire } });
  }

  const bouquets = [
    ['Passion', 'Des roses rouges pour déclarer sa flamme.', photo('1530062063719-e2d6fe70d7b8'), { 'Rose rouge': 12 }],
    ['Printemps', 'Un mélange de tulipes pleines de couleurs.', photo('1456415333674-42b11b9f5b7b'), { Tulipe: 10, Gerbera: 5 }],
    ['Douceur', 'Roses et pivoines aux tons tendres.', photo('1552174965-c6616f62fc4f'), { 'Rose rouge': 6, Pivoine: 6 }],
    ['Soleil', 'Tulipes jaunes pour illuminer la maison.', photo('1561024828-e8a916e83d21'), { Tulipe: 12, 'Lys blanc': 3 }],
  ];
  const crees = [];
  for (const [nom, description, image, compo] of bouquets) {
    const [b, neuf] = await Bouquet.findOrCreate({ where: { nom }, defaults: { description, image } });
    if (neuf) for (const [fleur, quantite] of Object.entries(compo)) await b.addFleur(fleurs[fleur], { through: { quantite } });
    crees.push(b);
  }

  await User.findOrCreate({
    where: { login: 'employe' },
    defaults: { password: 'employe123', nomComplet: 'Karim Fleuriste', role: 'employe' },
  });
  const [alice, nouvelle] = await User.findOrCreate({
    where: { login: 'alice' },
    defaults: { password: 'alice123', nomComplet: 'Alice Benali', role: 'client' },
  });
  if (nouvelle) await alice.addLikedBouquet(crees[0]);
};
