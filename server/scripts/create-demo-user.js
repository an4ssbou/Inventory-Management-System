// Crée ou met à jour le compte de démonstration en lecture seule.
// Usage : cd server && DEMO_EMAIL=demo@inventaire.test DEMO_PASSWORD='...' node scripts/create-demo-user.js
// MONGO doit pointer vers la base visée (variable d'environnement ou server/.env).
require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../Models/User');

const main = async () => {
  const { MONGO, DEMO_EMAIL, DEMO_PASSWORD } = process.env;
  if (!MONGO || !DEMO_EMAIL || !DEMO_PASSWORD) {
    throw new Error('MONGO, DEMO_EMAIL et DEMO_PASSWORD sont obligatoires');
  }
  if (DEMO_PASSWORD.length < 8) throw new Error('DEMO_PASSWORD : 8 caractères minimum');

  await mongoose.connect(MONGO);
  const password = await bcrypt.hash(DEMO_PASSWORD, 12);
  const user = await User.findOneAndUpdate(
    { email: DEMO_EMAIL.toLowerCase() },
    { nom: 'Démo', prénom: 'Recruteur', email: DEMO_EMAIL.toLowerCase(), password, Phone: '0000000000', Role: 'Démo' },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  console.log(`Compte de démonstration prêt : ${user.email} (rôle ${user.Role})`);
  await mongoose.disconnect();
};

main().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exit(1);
});
