// controllers/authController.js
const bcrypt = require('bcryptjs');
const generateJWT = require('../utils/generateJWT');
const {
  createUser,
  findUserByEmail,
  findUserById
} = require('../models/userModel');

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      res.status(400);
      throw new Error('All fields (name, email, password, phone) are required.');
    }
    if (!isValidEmail(email)) {
      res.status(400);
      throw new Error('Please provide a valid email address.');
    }
    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long.');
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      res.status(400);
      throw new Error('An account with this email already exists.');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUserId = await createUser(name, email, hashedPassword, phone);

    const token = generateJWT(newUserId, 'user');

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: { id: newUserId, name, email, phone, role: 'user' }
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Email and password are required.');
    }

    const user = await findUserByEmail(email);
    if (!user) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    const token = generateJWT(user.id, user.role);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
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

module.exports = { registerUser, loginUser, getMe };
