const Destination = require('../models/Destination');
const { successResponse, errorResponse } = require('../utils/response');
const { getPaginationOptions, buildSearchFilter } = require('../utils/pagination');
const { paginationMeta } = require('../utils/response');

// GET /api/destinations/popular
const getPopularDestinations = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const continent = req.query.continent;

    const filter = { isActive: true };
    if (continent) filter.continent = continent;

    const destinations = await Destination.find(filter)
      .sort({ popularityScore: -1, rating: -1 })
      .limit(limit)
      .lean();

    return successResponse(res, 'Popular destinations fetched successfully', {
      destinations,
      total: destinations.length,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/destinations/search
const searchDestinations = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = getPaginationOptions(req.query);
    const { search, continent, minBudget, maxBudget, tags } = req.query;

    const filter = { isActive: true };

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { name: regex },
        { country: regex },
        { description: regex },
        { tags: regex },
      ];
    }

    if (continent) filter.continent = continent;

    if (minBudget || maxBudget) {
      filter.averageBudgetPerDay = {};
      if (minBudget) filter.averageBudgetPerDay.$gte = parseFloat(minBudget);
      if (maxBudget) filter.averageBudgetPerDay.$lte = parseFloat(maxBudget);
    }

    if (tags) {
      const tagList = tags.split(',').map((t) => t.trim().toLowerCase());
      filter.tags = { $in: tagList };
    }

    const [destinations, total] = await Promise.all([
      Destination.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Destination.countDocuments(filter),
    ]);

    return successResponse(
      res,
      'Destinations search results',
      { destinations },
      200,
      paginationMeta(total, page, limit)
    );
  } catch (err) {
    next(err);
  }
};

// GET /api/destinations/:id
const getDestinationById = async (req, res, next) => {
  try {
    const destination = await Destination.findOne({ _id: req.params.id, isActive: true });
    if (!destination) return errorResponse(res, 'Destination not found', 404);

    return successResponse(res, 'Destination fetched successfully', { destination });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPopularDestinations, searchDestinations, getDestinationById };
