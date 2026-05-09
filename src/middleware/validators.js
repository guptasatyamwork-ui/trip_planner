const { validationResult, body, param, query } = require('express-validator');
const { errorResponse } = require('../utils/response');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: formatted,
    });
  }
  next();
};

// ─── Auth Validators ───────────────────────────────────────────────
const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Invalid email'),
  body('password').isLength({ min: 6 }).withMessage('Min 6 characters'),
  validate,   // ← ye last mein hona chahiye
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

const forgotPasswordValidator = [
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  validate,
];

const resetPasswordValidator = [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate,
];

const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  validate,
];

// ─── Trip Validators ───────────────────────────────────────────────
const tripValidator = [
  body('tripName').trim().notEmpty().withMessage('Trip name is required').isLength({ min: 3, max: 100 }).withMessage('Trip name must be 3–100 characters'),
  body('destination').trim().notEmpty().withMessage('Destination is required'),
  body('startDate').isISO8601().withMessage('Start date must be a valid date (ISO 8601)'),
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid date (ISO 8601)')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.startDate)) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
  body('budget').isFloat({ min: 0 }).withMessage('Budget must be a positive number'),
  body('travelType')
    .optional()
    .isIn(['adventure', 'leisure', 'business', 'family', 'solo', 'honeymoon', 'cultural', 'other'])
    .withMessage('Invalid travel type'),
  body('totalMembers').optional().isInt({ min: 1, max: 100 }).withMessage('Members must be between 1 and 100'),
  validate,
];

// ─── Itinerary Validators ──────────────────────────────────────────
const activityValidator = [
  body('day').isInt({ min: 1 }).withMessage('Day must be a positive integer'),
  body('activityName').trim().notEmpty().withMessage('Activity name is required').isLength({ max: 100 }).withMessage('Activity name cannot exceed 100 characters'),
  body('activityType')
    .optional()
    .isIn(['sightseeing', 'dining', 'transport', 'accommodation', 'adventure', 'shopping', 'relaxation', 'other'])
    .withMessage('Invalid activity type'),
  body('estimatedCost').optional().isFloat({ min: 0 }).withMessage('Estimated cost must be non-negative'),
  validate,
];

// ─── Expense Validators ────────────────────────────────────────────
const expenseValidator = [
  body('title').trim().notEmpty().withMessage('Expense title is required').isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('category')
    .optional()
    .isIn(['accommodation', 'food', 'transport', 'activities', 'shopping', 'health', 'communication', 'other'])
    .withMessage('Invalid expense category'),
  body('date').optional().isISO8601().withMessage('Date must be valid ISO 8601'),
  validate,
];

// ─── MongoDB ObjectId Param Validator ─────────────────────────────
const mongoIdValidator = (paramName = 'id') => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName} format`),
  validate,
];

module.exports = {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator,
  tripValidator,
  activityValidator,
  expenseValidator,
  mongoIdValidator,
};
