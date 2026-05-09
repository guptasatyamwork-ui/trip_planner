/**
 * Seed popular destinations for SmartTrip Planner
 * Run: node src/utils/seeder.js
 */
require('dotenv').config({ path: '../../.env' });
const mongoose = require('mongoose');
const Destination = require('../models/Destination');

const destinations = [
  {
    name: 'Bali',
    country: 'Indonesia',
    continent: 'Asia',
    description: 'Tropical paradise famous for rice terraces, temples, and surfing beaches.',
    tags: ['beach', 'culture', 'adventure', 'spiritual', 'budget-friendly'],
    rating: 4.8,
    popularityScore: 98,
    averageBudgetPerDay: 50,
    currency: 'IDR',
    language: 'Balinese, Indonesian',
    bestTimeToVisit: 'April to October',
    coordinates: { lat: -8.3405, lng: 115.092 },
  },
  {
    name: 'Paris',
    country: 'France',
    continent: 'Europe',
    description: 'City of love and lights, home to the Eiffel Tower, Louvre, and world-class cuisine.',
    tags: ['romantic', 'culture', 'history', 'art', 'luxury'],
    rating: 4.9,
    popularityScore: 100,
    averageBudgetPerDay: 150,
    currency: 'EUR',
    language: 'French',
    bestTimeToVisit: 'April to June, September to November',
    coordinates: { lat: 48.8566, lng: 2.3522 },
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    continent: 'Asia',
    description: 'Ultra-modern meets ancient tradition, with the best street food in the world.',
    tags: ['technology', 'culture', 'food', 'shopping', 'anime'],
    rating: 4.9,
    popularityScore: 97,
    averageBudgetPerDay: 120,
    currency: 'JPY',
    language: 'Japanese',
    bestTimeToVisit: 'March to May, September to November',
    coordinates: { lat: 35.6762, lng: 139.6503 },
  },
  {
    name: 'New York',
    country: 'United States',
    continent: 'North America',
    description: 'The city that never sleeps — iconic skyline, Broadway, Central Park.',
    tags: ['urban', 'shopping', 'culture', 'food', 'iconic'],
    rating: 4.7,
    popularityScore: 95,
    averageBudgetPerDay: 200,
    currency: 'USD',
    language: 'English',
    bestTimeToVisit: 'April to June, September to November',
    coordinates: { lat: 40.7128, lng: -74.006 },
  },
  {
    name: 'Dubai',
    country: 'United Arab Emirates',
    continent: 'Asia',
    description: 'Desert luxury — skyscrapers, desert safaris, and world-class malls.',
    tags: ['luxury', 'shopping', 'adventure', 'modern', 'desert'],
    rating: 4.6,
    popularityScore: 90,
    averageBudgetPerDay: 180,
    currency: 'AED',
    language: 'Arabic, English',
    bestTimeToVisit: 'November to March',
    coordinates: { lat: 25.2048, lng: 55.2708 },
  },
  {
    name: 'Santorini',
    country: 'Greece',
    continent: 'Europe',
    description: 'Iconic white-washed buildings, stunning sunsets, and crystal-clear waters.',
    tags: ['romantic', 'beach', 'luxury', 'scenic', 'honeymoon'],
    rating: 4.9,
    popularityScore: 93,
    averageBudgetPerDay: 160,
    currency: 'EUR',
    language: 'Greek',
    bestTimeToVisit: 'June to September',
    coordinates: { lat: 36.3932, lng: 25.4615 },
  },
  {
    name: 'Bangkok',
    country: 'Thailand',
    continent: 'Asia',
    description: 'Vibrant street food scene, ornate shrines, and buzzing nightlife.',
    tags: ['budget-friendly', 'food', 'culture', 'nightlife', 'temples'],
    rating: 4.5,
    popularityScore: 88,
    averageBudgetPerDay: 40,
    currency: 'THB',
    language: 'Thai',
    bestTimeToVisit: 'November to February',
    coordinates: { lat: 13.7563, lng: 100.5018 },
  },
  {
    name: 'Maldives',
    country: 'Maldives',
    continent: 'Asia',
    description: 'Pristine atolls, overwater bungalows, and world-class diving.',
    tags: ['luxury', 'beach', 'honeymoon', 'diving', 'romantic'],
    rating: 4.9,
    popularityScore: 92,
    averageBudgetPerDay: 300,
    currency: 'MVR',
    language: 'Dhivehi, English',
    bestTimeToVisit: 'November to April',
    coordinates: { lat: 3.2028, lng: 73.2207 },
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 Connected to MongoDB for seeding...');

    await Destination.deleteMany({});
    await Destination.insertMany(destinations);

    console.log(`✅ Seeded ${destinations.length} destinations successfully!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seed();
