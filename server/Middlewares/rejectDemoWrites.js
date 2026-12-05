const jwt = require('jsonwebtoken');
const { secretKey } = require('../Configuration/jwtConfig');
const User = require('../Models/User');

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Refuse toute écriture (POST, PUT, PATCH, DELETE) au compte de démonstration.
// Placé avant les routes : la protection ne dépend pas de chaque contrôleur.
const rejectDemoWrites = async (req, res, next) => {
  if (READ_METHODS.has(req.method)) return next();

  const [bearer, token] = (req.header('Authorization') || '').split(' ');
  if (bearer !== 'Bearer' || !token) return next();

  let payload;
  try {
    payload = jwt.verify(token, secretKey);
  } catch {
    return next(); // jeton invalide : la route renverra sa propre erreur
  }

  try {
    const user = await User.findById(payload.id).select('Role');
    if (user?.Role === 'Démo') {
      return res.status(403).json({
        code: 'DEMO_READ_ONLY',
        message: 'Compte de démonstration : lecture seule. Cette action est désactivée.',
      });
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { rejectDemoWrites };
