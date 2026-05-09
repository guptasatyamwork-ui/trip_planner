const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tripName: {
      type: String,
      required: [true, 'Trip name is required'],
      trim: true,
      minlength: [3, 'Trip name must be at least 3 characters'],
      maxlength: [100, 'Trip name cannot exceed 100 characters'],
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
      maxlength: [100, 'Destination cannot exceed 100 characters'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: [0, 'Budget cannot be negative'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: null,
    },
    travelType: {
      type: String,
      enum: {
        values: ['adventure', 'leisure', 'business', 'family', 'solo', 'honeymoon', 'cultural', 'other'],
        message: '{VALUE} is not a valid travel type',
      },
      default: 'leisure',
    },
    totalMembers: {
      type: Number,
      default: 1,
      min: [1, 'At least 1 member required'],
      max: [100, 'Maximum 100 members allowed'],
    },
    coverImage: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

tripSchema.pre('validate', function () {
  if (this.endDate <= this.startDate) {
    this.invalidate('endDate', 'End date must be after start date');
  }
});

// Virtual: duration in days
tripSchema.virtual('durationDays').get(function () {
  if (this.startDate && this.endDate) {
    return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24));
  }
  return 0;
});

// Virtual: itinerary items
tripSchema.virtual('itinerary', {
  ref: 'Itinerary',
  localField: '_id',
  foreignField: 'tripId',
});

// Virtual: expenses
tripSchema.virtual('expenses', {
  ref: 'Expense',
  localField: '_id',
  foreignField: 'tripId',
});

// Index for faster search
tripSchema.index({ userId: 1, createdAt: -1 });
tripSchema.index({ destination: 'text', tripName: 'text' });

module.exports = mongoose.model('Trip', tripSchema);
