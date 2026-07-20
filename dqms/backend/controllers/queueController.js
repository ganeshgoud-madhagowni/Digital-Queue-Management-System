// controllers/queueController.js
const {
  joinQueue,
  getQueueById,
  getActiveQueuesForUser,
  getQueueHistoryForUser,
  getPositionInQueue,
  getCurrentServingToken,
  cancelQueue,
  getToday
} = require('../models/queueModel');
const { getOrganizationById } = require('../models/organizationModel');
const { getServiceById } = require('../models/serviceModel');
const { generateToken } = require('../utils/tokenGenerator');

const joinQueueHandler = async (req, res, next) => {
  try {
    const { organization_id, service_id } = req.body;
    if (!organization_id || !service_id) {
      res.status(400);
      throw new Error('organization_id and service_id are required.');
    }

    const organization = await getOrganizationById(organization_id);
    if (!organization || organization.status !== 'active') {
      res.status(404);
      throw new Error('Organization not found or not active.');
    }

    const service = await getServiceById(service_id);
    if (!service || service.status !== 'active') {
      res.status(404);
      throw new Error('Service not found or not active.');
    }

    const { tokenNumber, displayToken } = await generateToken(organization_id, service_id);
    const queueId = await joinQueue(req.user.id, organization_id, service_id, tokenNumber);

    const position = await getPositionInQueue(organization_id, service_id, getToday(), tokenNumber);

    res.status(201).json({
      message: 'Joined queue successfully',
      queue: { id: queueId, tokenNumber, displayToken, position }
    });
  } catch (error) {
    next(error);
  }
};

const getMyActiveQueues = async (req, res, next) => {
  try {
    const queues = await getActiveQueuesForUser(req.user.id);
    res.status(200).json({ queues });
  } catch (error) {
    next(error);
  }
};

const getMyQueueHistory = async (req, res, next) => {
  try {
    const queues = await getQueueHistoryForUser(req.user.id);
    res.status(200).json({ queues });
  } catch (error) {
    next(error);
  }
};

const getPosition = async (req, res, next) => {
  try {
    const queue = await getQueueById(req.params.id);
    if (!queue) {
      res.status(404);
      throw new Error('Queue entry not found.');
    }
    if (queue.user_id !== req.user.id) {
      res.status(403);
      throw new Error('You cannot view another user\'s queue.');
    }

    const service = await getServiceById(queue.service_id);
    const currentServing = await getCurrentServingToken(
      queue.organization_id, queue.service_id, queue.queue_date
    );

    if (queue.status !== 'waiting') {
      return res.status(200).json({
        status: queue.status,
        tokenNumber: queue.token_number,
        currentServingToken: currentServing ? currentServing.token_number : null
      });
    }

    const position = await getPositionInQueue(
      queue.organization_id, queue.service_id, queue.queue_date, queue.token_number
    );
    const estimatedWaitMinutes = (position - 1) * service.avg_service_time_minutes;

    res.status(200).json({
      status: queue.status,
      tokenNumber: queue.token_number,
      position,
      currentServingToken: currentServing ? currentServing.token_number : null,
      estimatedWaitMinutes
    });
  } catch (error) {
    next(error);
  }
};

const cancelMyQueue = async (req, res, next) => {
  try {
    const queue = await getQueueById(req.params.id);
    if (!queue) {
      res.status(404);
      throw new Error('Queue entry not found.');
    }
    if (queue.user_id !== req.user.id) {
      res.status(403);
      throw new Error('You cannot cancel another user\'s queue.');
    }
    if (queue.status !== 'waiting') {
      res.status(400);
      throw new Error('Only a waiting token can be cancelled.');
    }
    await cancelQueue(req.params.id);
    res.status(200).json({ message: 'Queue cancelled' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  joinQueueHandler,
  getMyActiveQueues,
  getMyQueueHistory,
  getPosition,
  cancelMyQueue
};
