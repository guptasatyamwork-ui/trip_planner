const tripService = require('../services/tripService');
const { successResponse, errorResponse } = require('../utils/response');

// POST /api/trips
const createTrip = async (req, res, next) => {
  try {
    const trip = await tripService.create(req.user._id, req.body);
    return successResponse(res, 'Trip created successfully', { trip }, 201);
  } catch (err) {
    next(err);
  }
};

// GET /api/trips
const getAllTrips = async (req, res, next) => {
  try {
    const { trips, meta } = await tripService.getAll(req.user._id, req.query);
    return successResponse(res, 'Trips fetched successfully', { trips }, 200, meta);
  } catch (err) {
    next(err);
  }
};

// GET /api/trips/:id
const getSingleTrip = async (req, res, next) => {
  try {
    const trip = await tripService.getById(req.params.id, req.user._id);
    return successResponse(res, 'Trip fetched successfully', { trip });
  } catch (err) {
    next(err);
  }
};

// PUT /api/trips/:id
const updateTrip = async (req, res, next) => {
  try {
    const trip = await tripService.update(req.params.id, req.user._id, req.body);
    return successResponse(res, 'Trip updated successfully', { trip });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/trips/:id
const deleteTrip = async (req, res, next) => {
  try {
    await tripService.delete(req.params.id, req.user._id);
    return successResponse(res, 'Trip deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { createTrip, getAllTrips, getSingleTrip, updateTrip, deleteTrip };
