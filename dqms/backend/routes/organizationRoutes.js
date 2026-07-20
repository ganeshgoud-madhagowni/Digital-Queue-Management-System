// routes/organizationRoutes.js
const express = require('express');
const router = express.Router();

const {
  getOrganizations,
  searchOrgs,
  getOrganizationDetails,
  createOrg,
  updateOrg,
  deleteOrg
} = require('../controllers/organizationController');
const { getServicesForOrganization } = require('../controllers/serviceController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/search', searchOrgs);
router.get('/', getOrganizations);
router.get('/:id', getOrganizationDetails);
router.get('/:id/services', getServicesForOrganization);

router.post('/', authMiddleware, adminMiddleware, createOrg);
router.put('/:id', authMiddleware, adminMiddleware, updateOrg);
router.delete('/:id', authMiddleware, adminMiddleware, deleteOrg);

module.exports = router;
