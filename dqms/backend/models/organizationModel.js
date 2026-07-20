// models/organizationModel.js
const { pool } = require('../config/db');

const getAllOrganizations = async () => {
  const [rows] = await pool.query(
    `SELECT * FROM organizations WHERE status = 'active' ORDER BY created_at DESC`
  );
  return rows;
};

const getOrganizationById = async (id) => {
  const [rows] = await pool.query(`SELECT * FROM organizations WHERE id = ?`, [id]);
  return rows[0];
};

const searchOrganizations = async (query) => {
  const likeQuery = `%${query}%`;
  const [rows] = await pool.query(
    `SELECT * FROM organizations
     WHERE status = 'active' AND (name LIKE ? OR category LIKE ? OR city LIKE ?)`,
    [likeQuery, likeQuery, likeQuery]
  );
  return rows;
};

const createOrganization = async (data) => {
  const { name, category, description, address, city, image_url, opening_time, closing_time } = data;
  const [result] = await pool.query(
    `INSERT INTO organizations
      (name, category, description, address, city, image_url, opening_time, closing_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, category, description, address, city, image_url, opening_time, closing_time]
  );
  return result.insertId;
};

const updateOrganization = async (id, data) => {
  const { name, category, description, address, city, image_url, opening_time, closing_time, status } = data;
  await pool.query(
    `UPDATE organizations SET
      name = ?, category = ?, description = ?, address = ?, city = ?,
      image_url = ?, opening_time = ?, closing_time = ?, status = ?
     WHERE id = ?`,
    [name, category, description, address, city, image_url, opening_time, closing_time, status, id]
  );
};

const deleteOrganization = async (id) => {
  await pool.query(`DELETE FROM organizations WHERE id = ?`, [id]);
};

module.exports = {
  getAllOrganizations,
  getOrganizationById,
  searchOrganizations,
  createOrganization,
  updateOrganization,
  deleteOrganization
};
