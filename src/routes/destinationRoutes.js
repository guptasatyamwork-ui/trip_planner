const express = require('express');
const router = express.Router();
const { getPopularDestinations, searchDestinations, getDestinationById } = require('../controllers/destinationController');
const { mongoIdValidator } = require('../middleware/validators');

// Public — no auth required
router.get('/popular', getPopularDestinations);
router.get('/search', searchDestinations);
router.get('/:id', mongoIdValidator('id'), getDestinationById);

module.exports = router;
