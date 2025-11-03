// middleware/auth.js
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;

function auth(req, res, next) {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing auth token" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // payload should contain id/email/usertype per token creation
    req.user = {
      id: payload.id,
      email: payload.email,
      usertype: payload.usertype,
    };
    return next();
  } catch (err) {
    console.error("JWT verify failed", err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = auth;
