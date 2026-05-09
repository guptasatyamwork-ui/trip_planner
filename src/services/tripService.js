const Trip = require('../models/Trip');
const { getPaginationOptions, buildSearchFilter } = require('../utils/pagination');
const { paginationMeta } = require('../utils/response');

const tripService = {
  /**
   * Create a new trip
   */
  create: async (userId, data) => {
    const trip = await Trip.create({ userId, ...data });
    return trip;
  },

  /**
   * Get all trips for a user with pagination & search
   */
  getAll: async (userId, query) => {
    const { page, limit, skip, sort } = getPaginationOptions(query);
    const searchFilter = buildSearchFilter(query.search, ['tripName', 'destination']);

    const filter = {
      userId,
      ...searchFilter,
      ...(query.status && { status: query.status }),
      ...(query.travelType && { travelType: query.travelType }),
    };

    const [trips, total] = await Promise.all([
      Trip.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Trip.countDocuments(filter),
    ]);

    return { trips, meta: paginationMeta(total, page, limit) };
  },

  /**
   * Get single trip by ID
   */
  getById: async (tripId, userId) => {
    const trip = await Trip.findOne({ _id: tripId, userId })
      .populate('itinerary')
      .populate('expenses');

    if (!trip) {
      const err = new Error('Trip not found');
      err.statusCode = 404;
      throw err;
    }

    return trip;
  },

  /**
   * Update a trip
   */
  update: async (tripId, userId, data) => {
    const trip = await Trip.findOneAndUpdate(
      { _id: tripId, userId },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!trip) {
      const err = new Error('Trip not found or not authorized');
      err.statusCode = 404;
      throw err;
    }

    return trip;
  },

  /**
   * Delete a trip
   */
  delete: async (tripId, userId) => {
    const trip = await Trip.findOneAndDelete({ _id: tripId, userId });

    if (!trip) {
      const err = new Error('Trip not found or not authorized');
      err.statusCode = 404;
      throw err;
    }

    return trip;
  },
};

module.exports = tripService;
