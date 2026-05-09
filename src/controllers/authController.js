const authService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/response');

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  profileImage: user.profileImage,
  bio: user.bio,
  country: user.country,
  lastLogin: user.lastLogin,
  createdAt: user.createdAt,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const { user, token } = await authService.register({ name, email, password });
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user: formatUser(user), token }
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login({ email, password });
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user: formatUser(user), token }
    });
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    return successResponse(res, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const { resetToken } = await authService.forgotPassword(email);
    const responseData = process.env.NODE_ENV === 'development' ? { resetToken } : {};
    return successResponse(res, 'Password reset instructions sent', responseData);
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    await authService.resetPassword({ token, password });
    return successResponse(res, 'Password reset successfully');
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword({
      userId: req.user._id,
      currentPassword,
      newPassword,
    });
    return successResponse(res, 'Password changed successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, forgotPassword, resetPassword, changePassword };