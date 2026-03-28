/**
 * Resource Model
 * Represents emergency response resources (vehicles, teams, equipment)
 */

const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['ambulance', 'firetruck', 'police', 'rescue_team', 'helicopter', 'boat', 'hazmat_team', 'heavy_equipment', 'tow_truck'],
    required: true
  },
  callSign: {
    type: String,
    unique: true,
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'dispatched', 'on-scene', 'returning', 'maintenance'],
    default: 'available'
  },
  location: {
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    }
  },
  baseLocation: {
    lat: Number,
    lng: Number
  },
  capacity: {
    type: Number,
    default: 1
  },
  currentAssignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Incident',
    default: null
  },
  speed: {
    type: Number,
    default: 50 // km/h
  }
}, {
  timestamps: true
});

// Virtual for availability check
resourceSchema.virtual('isAvailable').get(function() {
  return this.status === 'available';
});

resourceSchema.index({ status: 1 });
resourceSchema.index({ 'location.lat': 1, 'location.lng': 1 });

module.exports = mongoose.model('Resource', resourceSchema);
