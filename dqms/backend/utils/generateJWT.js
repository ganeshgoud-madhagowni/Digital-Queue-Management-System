// utils/generateJWT.js
const jwt = require('jsonwebtoken');

const generateJWT = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

module.exports = generateJWT;
