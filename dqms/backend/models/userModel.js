// models/userModel.js
const { pool } = require('../config/db');

const createUser = async (name, email, hashedPassword, phone) => {
  const [result] = await pool.query(
    `INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)`,
    [name, email, hashedPassword, phone]
  );
  return result.insertId;
};

const findUserByEmail = async (email) => {
  const [rows] = await pool.query(`SELECT * FROM users WHERE email = ?`, [email]);
  return rows[0];
};

const findUserById = async (id) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?`,
    [id]
  );
  return rows[0];
};

const updateUserProfile = async (id, name, phone) => {
  await pool.query(
    `UPDATE users SET name = ?, phone = ? WHERE id = ?`,
    [name, phone, id]
  );
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserProfile
};
