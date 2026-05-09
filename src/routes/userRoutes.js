const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, uploadProfileImage, deleteAccount } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../config/multer');

router.use(protect); // All user routes are protected

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/profile/image', upload.single('profileImage'), uploadProfileImage);
router.delete('/account', deleteAccount);

module.exports = router;
