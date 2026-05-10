// ============================================
// BOOKING CONTROLLER
// ============================================

const { Booking, PG, User } = require('../models');
const { AppError } = require('../middleware/errorHandler');

// ============================================
// CREATE BOOKING (User only)
// ============================================

exports.createBooking = async (req, res, next) => {
  try {
    const { pgId, checkInDate, checkOutDate, roomsBooked, guestName, guestEmail, guestPhone, specialRequirements } = req.body;

    // Validate dates
    const checkin = new Date(checkInDate);
    const checkout = checkOutDate ? new Date(checkOutDate) : null;

    if (checkout && checkout <= checkin) {
      return next(new AppError('Check-out date must be after check-in date', 400));
    }

    // Get PG
    const pg = await PG.findById(pgId);
    if (!pg) {
      return next(new AppError('PG not found', 404));
    }

    if (!pg.isApproved) {
      return next(new AppError('This PG is not approved yet', 400));
    }

    // Check availability
    const isAvailable = await Booking.checkAvailability(
      pgId,
      checkin,
      checkout || new Date(checkin.getTime() + 24 * 60 * 60 * 1000)
    );

    if (!isAvailable) {
      return next(new AppError('PG is not available for selected dates', 400));
    }

    // Check rooms availability
    if (roomsBooked > pg.roomsAvailable) {
      return next(new AppError(`Only ${pg.roomsAvailable} rooms available`, 400));
    }

    // Calculate number of days
    let numberOfDays = 1;
    if (checkout) {
      numberOfDays = Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24));
    }

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      pg: pgId,
      checkInDate: checkin,
      checkOutDate: checkout,
      roomsBooked,
      numberOfDays,
      pricePerDay: pg.price,
      guestName,
      guestEmail,
      guestPhone,
      specialRequirements,
      status: 'pending'
    });

    // Populate details
    await booking.populate('pg', 'title location price');
    await booking.populate('user', 'name email phone');

    res.status(201).json({
      status: 'success',
      message: 'Booking created successfully. Pending owner approval.',
      data: {
        booking
      }
    });

  } catch (error) {
    next(error);
  }
};

// ============================================
// GET USER BOOKINGS
// ============================================

exports.getUserBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = { user: req.user._id };
    if (status) {
      filter.status = status;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Booking.countDocuments(filter);

    // Get bookings
    const bookings = await Booking.find(filter)
      .populate('pg', 'title location price city images')
      .sort('-checkInDate')
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      status: 'success',
      data: {
        bookings,
        pagination: {
          total,
          pages: Math.ceil(total / parseInt(limit)),
          currentPage: parseInt(page)
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

// ============================================
// GET BOOKING DETAILS
// ============================================

exports.getBookingDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id)
      .populate('user', 'name email phone')
      .populate('pg', 'title location price facilities');

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // Check authorization
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to view this booking', 403));
    }

    res.status(200).json({
      status: 'success',
      data: { booking }
    });

  } catch (error) {
    next(error);
  }
};

// ============================================
// CANCEL BOOKING (User)
// ============================================

exports.cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const booking = await Booking.findById(id);

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // Check authorization
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to cancel this booking', 403));
    }

    if (booking.status === 'completed') {
      return next(new AppError('Cannot cancel a completed booking', 400));
    }

    await booking.cancelBooking(reason, 'user');

    res.status(200).json({
      status: 'success',
      message: 'Booking cancelled successfully',
      data: { booking }
    });

  } catch (error) {
    next(error);
  }
};

// ============================================
// ADD REVIEW (User - after booking completion)
// ============================================

exports.addReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, review } = req.body;

    const booking = await Booking.findById(id);

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // Check authorization
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to review this booking', 403));
    }

    await booking.addReview(rating, review);

    // Update PG average rating
    const pg = await PG.findById(booking.pg);
    if (pg) {
      const avgRating = await Booking.aggregate([
        { $match: { pg: pg._id, rating: { $ne: null } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } }
      ]);
      if (avgRating.length > 0) {
        pg.rating = avgRating[0].avgRating;
        await pg.save();
      }
    }

    res.status(200).json({
      status: 'success',
      message: 'Review added successfully',
      data: { booking }
    });

  } catch (error) {
    next(error);
  }
};

// ============================================
// GET OWNER'S BOOKINGS
// ============================================

exports.getOwnerBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    // Get owner's PGs first
    const ownerPGs = await PG.find({ owner: req.user._id }).select('_id');
    const pgIds = ownerPGs.map(pg => pg._id);

    // Build filter
    const filter = { pg: { $in: pgIds } };
    if (status) {
      filter.status = status;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Booking.countDocuments(filter);

    // Get bookings
    const bookings = await Booking.find(filter)
      .populate('pg', 'title location price')
      .populate('user', 'name email phone')
      .sort('-checkInDate')
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      status: 'success',
      data: {
        bookings,
        pagination: {
          total,
          pages: Math.ceil(total / parseInt(limit)),
          currentPage: parseInt(page)
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

// ============================================
// CONFIRM BOOKING (Owner)
// ============================================

exports.confirmBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id).populate('pg');

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // Check if user is the owner of the PG
    if (booking.pg.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to confirm this booking', 403));
    }

    await booking.confirmBooking();

    res.status(200).json({
      status: 'success',
      message: 'Booking confirmed successfully',
      data: { booking }
    });

  } catch (error) {
    next(error);
  }
};
