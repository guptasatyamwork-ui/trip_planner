const Expense = require('../models/Expense');
const Trip = require('../models/Trip');
const { successResponse, errorResponse } = require('../utils/response');
const { getPaginationOptions } = require('../utils/pagination');
const { paginationMeta } = require('../utils/response');

const verifyTripOwner = async (tripId, userId) => {
  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    const err = new Error('Trip not found or not authorized');
    err.statusCode = 404;
    throw err;
  }
  return trip;
};

// GET /api/trips/:tripId/budget
const getBudgetSummary = async (req, res, next) => {
  try {
    const trip = await verifyTripOwner(req.params.tripId, req.user._id);

    const { page, limit, skip, sort } = getPaginationOptions(req.query);
    const filter = { tripId: req.params.tripId };
    if (req.query.category) filter.category = req.query.category;

    const [expenses, total] = await Promise.all([
      Expense.find(filter).sort(sort).skip(skip).limit(limit),
      Expense.countDocuments(filter),
    ]);

    // Aggregate totals
    const aggregation = await Expense.aggregate([
      { $match: { tripId: trip._id } },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: '$amount' },
          byCategory: {
            $push: { category: '$category', amount: '$amount' },
          },
        },
      },
    ]);

    // Category breakdown
    const categoryBreakdown = {};
    if (aggregation.length > 0) {
      aggregation[0].byCategory.forEach(({ category, amount }) => {
        categoryBreakdown[category] = (categoryBreakdown[category] || 0) + amount;
      });
    }

    const totalSpent = aggregation[0]?.totalSpent || 0;
    const remainingBudget = trip.budget - totalSpent;

    return successResponse(
      res,
      'Budget summary fetched successfully',
      {
        budget: trip.budget,
        totalSpent,
        remainingBudget,
        percentageUsed: trip.budget > 0 ? ((totalSpent / trip.budget) * 100).toFixed(2) : 0,
        categoryBreakdown,
        expenses,
      },
      200,
      paginationMeta(total, page, limit)
    );
  } catch (err) {
    next(err);
  }
};

// POST /api/trips/:tripId/budget/expenses
const addExpense = async (req, res, next) => {
  try {
    await verifyTripOwner(req.params.tripId, req.user._id);

    const expense = await Expense.create({
      tripId: req.params.tripId,
      userId: req.user._id,
      ...req.body,
    });

    return successResponse(res, 'Expense added successfully', { expense }, 201);
  } catch (err) {
    next(err);
  }
};

// PUT /api/trips/:tripId/budget/expenses/:expenseId
const updateExpense = async (req, res, next) => {
  try {
    await verifyTripOwner(req.params.tripId, req.user._id);

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.expenseId, tripId: req.params.tripId },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!expense) return errorResponse(res, 'Expense not found', 404);

    return successResponse(res, 'Expense updated successfully', { expense });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/trips/:tripId/budget/expenses/:expenseId
const deleteExpense = async (req, res, next) => {
  try {
    await verifyTripOwner(req.params.tripId, req.user._id);

    const expense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      tripId: req.params.tripId,
    });

    if (!expense) return errorResponse(res, 'Expense not found', 404);

    return successResponse(res, 'Expense deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getBudgetSummary, addExpense, updateExpense, deleteExpense };
