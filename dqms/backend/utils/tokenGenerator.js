// utils/tokenGenerator.js
const { getNextTokenNumber } = require('../models/queueModel');

const generateToken = async (organizationId, serviceId) => {
  const tokenNumber = await getNextTokenNumber(organizationId, serviceId);
  const displayToken = `T-${String(tokenNumber).padStart(3, '0')}`;
  return { tokenNumber, displayToken };
};

module.exports = { generateToken };
