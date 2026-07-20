// routes/adminRoutes.js
const express = require('express');
const router = express.Router();

const {
  getTodaysQueueHandler,
  searchQueueHandler,
  callNext,
  skipToken,
  completeToken,
  getStats
} = require('../controllers/adminQueueController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.use(authMiddleware, adminMiddleware);

router.get('/today', getTodaysQueueHandler);
router.get('/search', searchQueueHandler);
router.put('/call-next', callNext);
router.put('/:id/skip', skipToken);
router.put('/:id/complete', completeToken);
router.get('/stats', getStats);

module.exports = router;
