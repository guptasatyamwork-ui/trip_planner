const mongoose = require('mongoose');

const itinerarySchema = new mongoose.Schema(
  {
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    day: {
      type: Number,
      required: [true, 'Day number is required'],
      min: [1, 'Day must be at least 1'],
    },
    activityName: {
      type: String,
      required: [true, 'Activity name is required'],
      trim: true,
      maxlength: [100, 'Activity name cannot exceed 100 characters'],
    },
    activityType: {
      type: String,
      enum: ['sightseeing', 'dining', 'transport', 'accommodation', 'adventure', 'shopping', 'relaxation', 'other'],
      default: 'other',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters'],
      default: null,
    },
    startTime: {
      type: String, // "HH:MM" format
      default: null,
    },
    endTime: {
      type: String,
      default: null,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: null,
    },
    estimatedCost: {
      type: Number,
      default: 0,
      min: [0, 'Cost cannot be negative'],
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

itinerarySchema.index({ tripId: 1, day: 1, order: 1 });

module.exports = mongoose.model('Itinerary', itinerarySchema);
