/**
 * Incident Model
 * Represents emergency incidents in the system
 */

const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['fire', 'flood', 'accident', 'earthquake', 'medical', 'hazmat', 'structural', 'weather', 'other'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  severityScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  status: {
    type: String,
    enum: ['reported', 'acknowledged', 'responding', 'on-scene', 'contained', 'resolved'],
    default: 'reported'
  },
  location: {
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    },
    address: {
      type: String,
      default: ''
    }
  },
  peopleAffected: {
    type: Number,
    default: 0,
    min: 0
  },
  reportedBy: {
    type: String,
    default: 'Anonymous'
  },
  keywords: [{
    type: String
  }],
  assignedResources: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resource'
  }],
  timeline: [{
    timestamp: {
      type: Date,
      default: Date.now
    },
    event: String,
    details: String
  }]
}, {
  timestamps: true
});

// Index for geospatial queries
incidentSchema.index({ 'location.lat': 1, 'location.lng': 1 });
incidentSchema.index({ status: 1, severity: 1 });

module.exports = mongoose.model('Incident', incidentSchema);
