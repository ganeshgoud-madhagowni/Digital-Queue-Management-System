// controllers/serviceController.js
const {
  getServicesByOrganization,
  getServiceById,
  createService,
  updateService,
  deleteService
} = require('../models/serviceModel');
const { getOrganizationById } = require('../models/organizationModel');

const getServicesForOrganization = async (req, res, next) => {
  try {
    const organization = await getOrganizationById(req.params.id);
    if (!organization) {
      res.status(404);
      throw new Error('Organization not found.');
    }
    const services = await getServicesByOrganization(req.params.id);
    res.status(200).json({ services });
  } catch (error) {
    next(error);
  }
};

const createSvc = async (req, res, next) => {
  try {
    const { organization_id, service_name, avg_service_time_minutes } = req.body;
    if (!organization_id || !service_name || !avg_service_time_minutes) {
      res.status(400);
      throw new Error('organization_id, service_name and avg_service_time_minutes are required.');
    }
    const organization = await getOrganizationById(organization_id);
    if (!organization) {
      res.status(404);
      throw new Error('Organization not found.');
    }
    const id = await createService(req.body);
    res.status(201).json({ message: 'Service created', id });
  } catch (error) {
    next(error);
  }
};

const updateSvc = async (req, res, next) => {
  try {
    const existing = await getServiceById(req.params.id);
    if (!existing) {
      res.status(404);
      throw new Error('Service not found.');
    }
    await updateService(req.params.id, { ...existing, ...req.body });
    res.status(200).json({ message: 'Service updated' });
  } catch (error) {
    next(error);
  }
};

const deleteSvc = async (req, res, next) => {
  try {
    const existing = await getServiceById(req.params.id);
    if (!existing) {
      res.status(404);
      throw new Error('Service not found.');
    }
    await deleteService(req.params.id);
    res.status(200).json({ message: 'Service deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getServicesForOrganization,
  createSvc,
  updateSvc,
  deleteSvc
};
