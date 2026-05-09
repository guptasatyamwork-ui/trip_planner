/**
 * Build Mongoose query options from request query params
 * Supports: page, limit, sort, order, search
 */
const getPaginationOptions = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const skip = (page - 1) * limit;

  const sortField = query.sort || 'createdAt';
  const sortOrder = query.order === 'asc' ? 1 : -1;
  const sort = { [sortField]: sortOrder };

  return { page, limit, skip, sort };
};

/**
 * Build a text search filter for mongoose
 */
const buildSearchFilter = (searchTerm, fields) => {
  if (!searchTerm) return {};
  const regex = new RegExp(searchTerm, 'i');
  return { $or: fields.map((f) => ({ [f]: regex })) };
};

module.exports = { getPaginationOptions, buildSearchFilter };
