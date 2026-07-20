// controllers/organizationController.js
const {
  getAllOrganizations,
  getOrganizationById,
  searchOrganizations,
  createOrganization,
  updateOrganization,
  deleteOrganization
} = require('../models/organizationModel');

const getOrganizations = async (req, res, next) => {
  try {
    const organizations = await getAllOrganizations();
    res.status(200).json({ organizations });
  } catch (error) {
    next(error);
  }
};

const searchOrgs = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query) {
      res.status(400);
      throw new Error('Search query is required.');
    }
    const organizations = await searchOrganizations(query);
    res.status(200).json({ organizations });
  } catch (error) {
    next(error);
  }
};

const getOrganizationDetails = async (req, res, next) => {
  try {
    const organization = await getOrganizationById(req.params.id);
    if (!organization) {
      res.status(404);
      throw new Error('Organization not found.');
    }
    res.status(200).json({ organization });
  } catch (error) {
    next(error);
  }
};

const createOrg = async (req, res, next) => {
  try {
    const { name, category, address, city, opening_time, closing_time } = req.body;
    if (!name || !category || !address || !city || !opening_time || !closing_time) {
      res.status(400);
      throw new Error('name, category, address, city, opening_time and closing_time are required.');
    }
    const id = await createOrganization(req.body);
    res.status(201).json({ message: 'Organization created', id });
  } catch (error) {
    next(error);
  }
};

const updateOrg = async (req, res, next) => {
  try {
    const existing = await getOrganizationById(req.params.id);
    if (!existing) {
      res.status(404);
      throw new Error('Organization not found.');
    }
    await updateOrganization(req.params.id, { ...existing, ...req.body });
    res.status(200).json({ message: 'Organization updated' });
  } catch (error) {
    next(error);
  }
};

const deleteOrg = async (req, res, next) => {
  try {
    const existing = await getOrganizationById(req.params.id);
    if (!existing) {
      res.status(404);
      throw new Error('Organization not found.');
    }
    await deleteOrganization(req.params.id);
    res.status(200).json({ message: 'Organization deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrganizations,
  searchOrgs,
  getOrganizationDetails,
  createOrg,
  updateOrg,
  deleteOrg
};
