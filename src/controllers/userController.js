const User = require('../models/User');
const Trip = require('../models/Trip');
const { successResponse, errorResponse } = require('../utils/response');
const fs = require('fs');
const path = require('path');

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  profileImage: user.profileImage
    ? `${process.env.BASE_URL || ''}/uploads/profiles/${path.basename(user.profileImage)}`
    : null,
  bio: user.bio,
  country: user.country,
  lastLogin: user.lastLogin,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// GET /api/user/profile
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return errorResponse(res, 'User not found', 404);

    const tripCount = await Trip.countDocuments({ userId: user._id });

    return successResponse(res, 'Profile fetched successfully', {
      ...formatUser(user),
      tripCount,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/user/profile
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'bio', 'country'];
    const updates = {};
    allowedFields.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return successResponse(res, 'Profile updated successfully', formatUser(user));
  } catch (err) {
    next(err);
  }
};

// POST /api/user/profile/image
const uploadProfileImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return errorResponse(res, 'No image file uploaded', 400);
    }

    // Delete old image if exists
    const currentUser = await User.findById(req.user._id);
    if (currentUser.profileImage && fs.existsSync(currentUser.profileImage)) {
      fs.unlinkSync(currentUser.profileImage);
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: req.file.path },
      { new: true }
    );

    return successResponse(res, 'Profile image uploaded successfully', {
      profileImage: `${process.env.BASE_URL || ''}/uploads/profiles/${req.file.filename}`,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/user/account
const deleteAccount = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { isActive: false },
      { new: true }
    );

    if (!user) return errorResponse(res, 'User not found', 404);

    return successResponse(res, 'Account deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile, uploadProfileImage, deleteAccount };
