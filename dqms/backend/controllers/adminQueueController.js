// controllers/adminQueueController.js
const {
  getTodaysQueue,
  searchQueueByToken,
  setQueueStatus,
  getNextWaitingToken,
  getCurrentServingToken,
  getQueueById,
  getQueueStats,
  getToday
} = require('../models/queueModel');

const getTodaysQueueHandler = async (req, res, next) => {
  try {
    const { organization_id, service_id } = req.query;
    if (!organization_id || !service_id) {
      res.status(400);
      throw new Error('organization_id and service_id query params are required.');
    }
    const queue = await getTodaysQueue(organization_id, service_id);
    res.status(200).json({ queue });
  } catch (error) {
    next(error);
  }
};

const searchQueueHandler = async (req, res, next) => {
  try {
    const { token, organization_id } = req.query;
    if (!token || !organization_id) {
      res.status(400);
      throw new Error('token and organization_id query params are required.');
    }
    const result = await searchQueueByToken(organization_id, token);
    if (!result) {
      res.status(404);
      throw new Error('No queue entry found for that token today.');
    }
    res.status(200).json({ queue: result });
  } catch (error) {
    next(error);
  }
};

const callNext = async (req, res, next) => {
  try {
    const { organization_id, service_id } = req.body;
    if (!organization_id || !service_id) {
      res.status(400);
      throw new Error('organization_id and service_id are required.');
    }

    const today = getToday();

    const currentServing = await getCurrentServingToken(organization_id, service_id, today);
    if (currentServing) {
      await setQueueStatus(currentServing.id, 'completed');
    }

    const next_ = await getNextWaitingToken(organization_id, service_id);
    if (!next_) {
      return res.status(200).json({ message: 'No one is waiting in this queue.', nextToken: null });
    }

    await setQueueStatus(next_.id, 'serving');
    res.status(200).json({
      message: 'Next token is now being served',
      nextToken: { id: next_.id, tokenNumber: next_.token_number, userId: next_.user_id }
    });
  } catch (error) {
    next(error);
  }
};

const skipToken = async (req, res, next) => {
  try {
    const queue = await getQueueById(req.params.id);
    if (!queue) {
      res.status(404);
      throw new Error('Queue entry not found.');
    }
    await setQueueStatus(req.params.id, 'skipped');
    res.status(200).json({ message: 'Token skipped' });
  } catch (error) {
    next(error);
  }
};

const completeToken = async (req, res, next) => {
  try {
    const queue = await getQueueById(req.params.id);
    if (!queue) {
      res.status(404);
      throw new Error('Queue entry not found.');
    }
    await setQueueStatus(req.params.id, 'completed');
    res.status(200).json({ message: 'Token marked as completed' });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const { organization_id } = req.query;
    if (!organization_id) {
      res.status(400);
      throw new Error('organization_id query param is required.');
    }
    const stats = await getQueueStats(organization_id);
    res.status(200).json({ stats });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTodaysQueueHandler,
  searchQueueHandler,
  callNext,
  skipToken,
  completeToken,
  getStats
};
