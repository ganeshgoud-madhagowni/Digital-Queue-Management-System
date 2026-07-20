// routes/serviceRoutes.js
const express = require('express');
const router = express.Router();

const { createSvc, updateSvc, deleteSvc } = require('../controllers/serviceController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.post('/', authMiddleware, adminMiddleware, createSvc);
router.put('/:id', authMiddleware, adminMiddleware, updateSvc);
router.delete('/:id', authMiddleware, adminMiddleware, deleteSvc);

module.exports = router;
