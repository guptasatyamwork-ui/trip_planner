const express = require('express');
const router = express.Router();
const { createTrip, getAllTrips, getSingleTrip, updateTrip, deleteTrip } = require('../controllers/tripController');
const { addActivity, updateActivity, deleteActivity, getActivities } = require('../controllers/itineraryController');
const { getBudgetSummary, addExpense, updateExpense, deleteExpense } = require('../controllers/budgetController');
const { protect } = require('../middleware/auth');
const { tripValidator, activityValidator, expenseValidator, mongoIdValidator } = require('../middleware/validators');

router.use(protect); // All trip routes protected

// Trip CRUD
router.post('/', tripValidator, createTrip);
router.get('/', getAllTrips);
router.get('/:id', mongoIdValidator('id'), getSingleTrip);
router.put('/:id', mongoIdValidator('id'), updateTrip);
router.delete('/:id', mongoIdValidator('id'), deleteTrip);

// Itinerary (nested under trip)
router.get('/:tripId/itinerary', mongoIdValidator('tripId'), getActivities);
router.post('/:tripId/itinerary', mongoIdValidator('tripId'), activityValidator, addActivity);
router.put('/:tripId/itinerary/:activityId', mongoIdValidator('tripId'), updateActivity);
router.delete('/:tripId/itinerary/:activityId', mongoIdValidator('tripId'), deleteActivity);

// Budget & Expenses (nested under trip)
router.get('/:tripId/budget', mongoIdValidator('tripId'), getBudgetSummary);
router.post('/:tripId/budget/expenses', mongoIdValidator('tripId'), expenseValidator, addExpense);
router.put('/:tripId/budget/expenses/:expenseId', mongoIdValidator('tripId'), updateExpense);
router.delete('/:tripId/budget/expenses/:expenseId', mongoIdValidator('tripId'), deleteExpense);

module.exports = router;
