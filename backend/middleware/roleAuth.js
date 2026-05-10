// ============================================
// ROLE-BASED ACCESS CONTROL MIDDLEWARE
// ============================================

const { AppError } = require('./errorHandler');

// Check if user has specific role
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Not authorized to access this route', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `User role '${req.user.role}' is not authorized to access this route. Required roles: ${roles.join(', ')}`,
          403
        )
      );
    }

    next();
  };
};

// Check if user is owner of specific resource
const isOwner = async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new AppError('Not authorized to access this route', 401));
    }

    // For route with :id parameter
    if (req.params.id) {
      const PG = require('../models/PG');
      const pg = await PG.findById(req.params.id);

      if (!pg) {
        return next(new AppError('Resource not found', 404));
      }

      if (pg.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return next(new AppError('Not authorized to access this resource', 403));
      }
    }

    next();

  } catch (error) {
    next(error);
  }
};

module.exports = {
  authorize,
  isOwner
};
