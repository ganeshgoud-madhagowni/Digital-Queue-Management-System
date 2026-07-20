// controllers/userController.js
const { findUserById, updateUserProfile } = require('../models/userModel');

const getProfile = async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      res.status(400);
      throw new Error('name and phone are required.');
    }

    const existing = await findUserById(req.user.id);
    if (!existing) {
      res.status(404);
      throw new Error('User not found.');
    }

    await updateUserProfile(req.user.id, name, phone);
    const updatedUser = await findUserById(req.user.id);

    res.status(200).json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile };
