const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

const authService = {
  register: async ({ name, email, password }) => {
    const existing = await User.findOne({ email });
    if (existing) {
      const err = new Error('Email already registered');
      err.statusCode = 409;
      throw err;
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    return { user, token };
  },

  login: async ({ email, password }) => {
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      throw err;
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);

    return { user, token };
  },

  forgotPassword: async (email) => {
    const user = await User.findOne({ email });
    if (!user) {
      const err = new Error('No user found with this email');
      err.statusCode = 404;
      throw err;
    }

    const resetToken = user.generateResetToken();
    await user.save({ validateBeforeSave: false });

    return { user, resetToken };
  },

  resetPassword: async ({ token, password }) => {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      const err = new Error('Reset token is invalid or has expired');
      err.statusCode = 400;
      throw err;
    }

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    await user.save();

    return user;
  },

  changePassword: async ({ userId, currentPassword, newPassword }) => {
    const user = await User.findById(userId).select('+password');
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      const err = new Error('Current password is incorrect');
      err.statusCode = 400;
      throw err;
    }

    user.password = newPassword;
    await user.save();

    return user;
  },
};

module.exports = authService;