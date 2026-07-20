// routes/queueRoutes.js
const express = require('express');
const router = express.Router();

const {
  joinQueueHandler,
  getMyActiveQueues,
  getMyQueueHistory,
  getPosition,
  cancelMyQueue
} = require('../controllers/queueController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/join', joinQueueHandler);
router.get('/active', getMyActiveQueues);
router.get('/history', getMyQueueHistory);
router.get('/:id/position', getPosition);
router.put('/:id/cancel', cancelMyQueue);

module.exports = router;
