// models/serviceModel.js
const { pool } = require('../config/db');

const getServicesByOrganization = async (organizationId) => {
  const [rows] = await pool.query(
    `SELECT * FROM services WHERE organization_id = ? AND status = 'active'`,
    [organizationId]
  );
  return rows;
};

const getServiceById = async (id) => {
  const [rows] = await pool.query(`SELECT * FROM services WHERE id = ?`, [id]);
  return rows[0];
};

const createService = async (data) => {
  const { organization_id, service_name, description, avg_service_time_minutes } = data;
  const [result] = await pool.query(
    `INSERT INTO services (organization_id, service_name, description, avg_service_time_minutes)
     VALUES (?, ?, ?, ?)`,
    [organization_id, service_name, description, avg_service_time_minutes]
  );
  return result.insertId;
};

const updateService = async (id, data) => {
  const { service_name, description, avg_service_time_minutes, status } = data;
  await pool.query(
    `UPDATE services SET service_name = ?, description = ?, avg_service_time_minutes = ?, status = ?
     WHERE id = ?`,
    [service_name, description, avg_service_time_minutes, status, id]
  );
};

const deleteService = async (id) => {
  await pool.query(`DELETE FROM services WHERE id = ?`, [id]);
};

module.exports = {
  getServicesByOrganization,
  getServiceById,
  createService,
  updateService,
  deleteService
};
