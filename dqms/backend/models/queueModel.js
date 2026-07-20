// models/queueModel.js
const { pool } = require('../config/db');

const getToday = () => new Date().toISOString().split('T')[0];

const getNextTokenNumber = async (organizationId, serviceId) => {
  const today = getToday();

  const [existing] = await pool.query(
    `SELECT * FROM queue_counters WHERE organization_id = ? AND service_id = ? AND queue_date = ?`,
    [organizationId, serviceId, today]
  );

  if (existing.length === 0) {
    await pool.query(
      `INSERT INTO queue_counters (organization_id, service_id, queue_date, last_token_number)
       VALUES (?, ?, ?, 1)`,
      [organizationId, serviceId, today]
    );
    return 1;
  }

  const newTokenNumber = existing[0].last_token_number + 1;
  await pool.query(
    `UPDATE queue_counters SET last_token_number = ? WHERE id = ?`,
    [newTokenNumber, existing[0].id]
  );
  return newTokenNumber;
};

const joinQueue = async (userId, organizationId, serviceId, tokenNumber) => {
  const today = getToday();
  const [result] = await pool.query(
    `INSERT INTO queues (user_id, organization_id, service_id, token_number, status, queue_date)
     VALUES (?, ?, ?, ?, 'waiting', ?)`,
    [userId, organizationId, serviceId, tokenNumber, today]
  );
  return result.insertId;
};

const getQueueById = async (id) => {
  const [rows] = await pool.query(`SELECT * FROM queues WHERE id = ?`, [id]);
  return rows[0];
};

const getActiveQueuesForUser = async (userId) => {
  const [rows] = await pool.query(
    `SELECT q.*, o.name AS organization_name, s.service_name
     FROM queues q
     JOIN organizations o ON q.organization_id = o.id
     JOIN services s ON q.service_id = s.id
     WHERE q.user_id = ? AND q.status IN ('waiting', 'serving')
     ORDER BY q.created_at DESC`,
    [userId]
  );
  return rows;
};

const getQueueHistoryForUser = async (userId) => {
  const [rows] = await pool.query(
    `SELECT q.*, o.name AS organization_name, s.service_name
     FROM queues q
     JOIN organizations o ON q.organization_id = o.id
     JOIN services s ON q.service_id = s.id
     WHERE q.user_id = ? AND q.status IN ('completed', 'cancelled', 'skipped')
     ORDER BY q.updated_at DESC`,
    [userId]
  );
  return rows;
};

const getPositionInQueue = async (organizationId, serviceId, queueDate, tokenNumber) => {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS position FROM queues
     WHERE organization_id = ? AND service_id = ? AND queue_date = ?
       AND status = 'waiting' AND token_number < ?`,
    [organizationId, serviceId, queueDate, tokenNumber]
  );
  return rows[0].position + 1;
};

const getCurrentServingToken = async (organizationId, serviceId, queueDate) => {
  const [rows] = await pool.query(
    `SELECT * FROM queues
     WHERE organization_id = ? AND service_id = ? AND queue_date = ? AND status = 'serving'
     LIMIT 1`,
    [organizationId, serviceId, queueDate]
  );
  return rows[0];
};

const cancelQueue = async (id) => {
  await pool.query(`UPDATE queues SET status = 'cancelled' WHERE id = ? AND status = 'waiting'`, [id]);
};

const getTodaysQueue = async (organizationId, serviceId) => {
  const today = getToday();
  const [rows] = await pool.query(
    `SELECT q.*, u.name AS user_name, u.phone
     FROM queues q
     JOIN users u ON q.user_id = u.id
     WHERE q.organization_id = ? AND q.service_id = ? AND q.queue_date = ?
       AND q.status IN ('waiting', 'serving')
     ORDER BY q.token_number ASC`,
    [organizationId, serviceId, today]
  );
  return rows;
};

const searchQueueByToken = async (organizationId, tokenNumber) => {
  const today = getToday();
  const [rows] = await pool.query(
    `SELECT q.*, u.name AS user_name, s.service_name
     FROM queues q
     JOIN users u ON q.user_id = u.id
     JOIN services s ON q.service_id = s.id
     WHERE q.organization_id = ? AND q.queue_date = ? AND q.token_number = ?`,
    [organizationId, today, tokenNumber]
  );
  return rows[0];
};

const setQueueStatus = async (id, status) => {
  await pool.query(`UPDATE queues SET status = ? WHERE id = ?`, [status, id]);
};

const getNextWaitingToken = async (organizationId, serviceId) => {
  const today = getToday();
  const [rows] = await pool.query(
    `SELECT * FROM queues
     WHERE organization_id = ? AND service_id = ? AND queue_date = ? AND status = 'waiting'
     ORDER BY token_number ASC LIMIT 1`,
    [organizationId, serviceId, today]
  );
  return rows[0];
};

const getQueueStats = async (organizationId) => {
  const today = getToday();
  const [rows] = await pool.query(
    `SELECT
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_today,
        SUM(CASE WHEN status = 'waiting' THEN 1 ELSE 0 END) AS waiting_now,
        SUM(CASE WHEN status = 'skipped' THEN 1 ELSE 0 END) AS skipped_today
     FROM queues
     WHERE organization_id = ? AND queue_date = ?`,
    [organizationId, today]
  );
  return rows[0];
};

module.exports = {
  getNextTokenNumber,
  joinQueue,
  getQueueById,
  getActiveQueuesForUser,
  getQueueHistoryForUser,
  getPositionInQueue,
  getCurrentServingToken,
  cancelQueue,
  getTodaysQueue,
  searchQueueByToken,
  setQueueStatus,
  getNextWaitingToken,
  getQueueStats,
  getToday
};
