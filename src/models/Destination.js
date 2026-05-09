const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
      unique: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    continent: {
      type: String,
      enum: ['Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania', 'Antarctica'],
      default: 'Asia',
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    image: {
      type: String,
      default: null,
    },
    tags: [
      {
        type: String,
        lowercase: true,
        trim: true,
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    popularityScore: {
      type: Number,
      default: 0,
    },
    averageBudgetPerDay: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    language: {
      type: String,
      default: null,
    },
    bestTimeToVisit: {
      type: String,
      default: null,
    },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

destinationSchema.index({ name: 'text', country: 'text', tags: 'text' });
destinationSchema.index({ popularityScore: -1 });

module.exports = mongoose.model('Destination', destinationSchema);
