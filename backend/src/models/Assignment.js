/**
 * Assignment Model
 * Links resources to incidents
 */

const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  incident: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Incident',
    required: true
  },
  resource: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resource',
    required: true
  },
  status: {
    type: String,
    enum: ['assigned', 'en-route', 'arrived', 'completed', 'cancelled'],
    default: 'assigned'
  },
  assignedAt: {
    type: Date,
    default: Date.now
  },
  arrivedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  estimatedArrival: {
    type: Number // minutes
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

assignmentSchema.index({ incident: 1, resource: 1 });
assignmentSchema.index({ status: 1 });

module.exports = mongoose.model('Assignment', assignmentSchema);
