const User = require('../Models/User')

const isAdmin = async (req, res, next) => {
  const user = await User.findById(req.user.id)
  // Le compte de démonstration voit les écrans administrateur en lecture seule.
  const isDemoRead = user && user.Role === "Démo" && req.method === "GET";
  if (user && (user.Role === "Admin" || isDemoRead)) {
    next();
  } else {
    return res
      .status(403)
      .json({ message: "Only admins are allowed to access this page" });
  }
};

module.exports = { isAdmin };