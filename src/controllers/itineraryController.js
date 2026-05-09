const Itinerary = require('../models/Itinerary');
const Trip = require('../models/Trip');
const { successResponse, errorResponse } = require('../utils/response');

// Verify trip ownership helper
const verifyTripOwner = async (tripId, userId) => {
  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    const err = new Error('Trip not found or not authorized');
    err.statusCode = 404;
    throw err;
  }
  return trip;
};

// GET /api/trips/:tripId/itinerary
const getActivities = async (req, res, next) => {
  try {
    await verifyTripOwner(req.params.tripId, req.user._id);

    const { day } = req.query;
    const filter = { tripId: req.params.tripId };
    if (day) filter.day = parseInt(day);

    const activities = await Itinerary.find(filter).sort({ day: 1, order: 1 });

    // Group by day
    const grouped = activities.reduce((acc, item) => {
      const d = item.day;
      if (!acc[d]) acc[d] = [];
      acc[d].push(item);
      return acc;
    }, {});

    return successResponse(res, 'Activities fetched successfully', {
      activities,
      groupedByDay: grouped,
      totalActivities: activities.length,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/trips/:tripId/itinerary
const addActivity = async (req, res, next) => {
  try {
    await verifyTripOwner(req.params.tripId, req.user._id);

    const activity = await Itinerary.create({
      tripId: req.params.tripId,
      userId: req.user._id,
      ...req.body,
    });

    return successResponse(res, 'Activity added successfully', { activity }, 201);
  } catch (err) {
    next(err);
  }
};

// PUT /api/trips/:tripId/itinerary/:activityId
const updateActivity = async (req, res, next) => {
  try {
    await verifyTripOwner(req.params.tripId, req.user._id);

    const activity = await Itinerary.findOneAndUpdate(
      { _id: req.params.activityId, tripId: req.params.tripId },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!activity) return errorResponse(res, 'Activity not found', 404);

    return successResponse(res, 'Activity updated successfully', { activity });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/trips/:tripId/itinerary/:activityId
const deleteActivity = async (req, res, next) => {
  try {
    await verifyTripOwner(req.params.tripId, req.user._id);

    const activity = await Itinerary.findOneAndDelete({
      _id: req.params.activityId,
      tripId: req.params.tripId,
    });

    if (!activity) return errorResponse(res, 'Activity not found', 404);

    return successResponse(res, 'Activity deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getActivities, addActivity, updateActivity, deleteActivity };
