/**
 * Assignment Controller
 * Handles resource-to-incident assignments
 */

const Assignment = require('../models/Assignment');
const Incident = require('../models/Incident');
const Resource = require('../models/Resource');
const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Get all assignments
exports.getAllAssignments = async (req, res) => {
  try {
    const { status, incidentId } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (incidentId) filter.incident = incidentId;
    
    const assignments = await Assignment.find(filter)
      .populate('incident')
      .populate('resource')
      .sort({ assignedAt: -1 });
    
    res.json({ success: true, data: assignments });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Assign resource to incident
exports.assignResource = async (req, res) => {
  try {
    const { incidentId, resourceId, notes } = req.body;
    
    // Validate incident and resource exist
    const incident = await Incident.findById(incidentId);
    if (!incident) {
      return res.status(404).json({ success: false, error: 'Incident not found' });
    }
    
    const resource = await Resource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }
    
    // Check if resource is available
    if (resource.status !== 'available') {
      return res.status(400).json({ 
        success: false, 
        error: 'Resource is not available' 
      });
    }
    
    // Calculate estimated arrival
    const distance = calculateDistance(
      resource.location.lat, resource.location.lng,
      incident.location.lat, incident.location.lng
    );
    const estimatedArrival = Math.ceil((distance / resource.speed) * 60) + 5;
    
    // Create assignment
    const assignment = new Assignment({
      incident: incidentId,
      resource: resourceId,
      estimatedArrival,
      notes: notes || ''
    });
    
    await assignment.save();
    
    // Update resource status
    resource.status = 'dispatched';
    resource.currentAssignment = incidentId;
    await resource.save();
    
    // Add resource to incident
    incident.assignedResources.push(resourceId);
    incident.timeline.push({
      event: 'Resource Assigned',
      details: `${resource.name} (${resource.callSign}) dispatched. ETA: ${estimatedArrival} min`
    });
    
    if (incident.status === 'reported') {
      incident.status = 'acknowledged';
    }
    
    await incident.save();
    
    // Emit socket events
    const io = req.app.get('io');
    if (io) {
      io.to('incidents').emit('incident:updated', incident);
      io.to('resources').emit('resource:updated', resource);
      io.emit('assignment:created', {
        assignment,
        incident,
        resource
      });
    }
    
    res.status(201).json({ 
      success: true, 
      data: {
        assignment,
        estimatedArrival
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update assignment status
exports.updateAssignmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const assignment = await Assignment.findById(req.params.id)
      .populate('incident')
      .populate('resource');
    
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }
    
    assignment.status = status;
    
    // Update timestamps
    if (status === 'arrived') {
      assignment.arrivedAt = new Date();
      
      // Update resource status
      await Resource.findByIdAndUpdate(assignment.resource._id, { 
        status: 'on-scene' 
      });
      
      // Update incident
      await Incident.findByIdAndUpdate(assignment.incident._id, {
        status: 'on-scene',
        $push: {
          timeline: {
            event: 'Resource Arrived',
            details: `${assignment.resource.name} arrived on scene`
          }
        }
      });
    }
    
    if (status === 'completed') {
      assignment.completedAt = new Date();
      
      // Update resource - return to available
      await Resource.findByIdAndUpdate(assignment.resource._id, {
        status: 'available',
        currentAssignment: null,
        location: assignment.resource.baseLocation
      });
    }
    
    await assignment.save();
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('assignment:updated', assignment);
    }
    
    res.json({ success: true, data: assignment });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Get AI recommendations for incident
exports.getRecommendations = async (req, res) => {
  try {
    const { incidentId } = req.params;
    
    const incident = await Incident.findById(incidentId);
    if (!incident) {
      return res.status(404).json({ success: false, error: 'Incident not found' });
    }
    
    // Get available resources
    const resources = await Resource.find({ status: 'available' });
    
    if (resources.length === 0) {
      return res.json({ 
        success: true, 
        data: { recommendations: [], message: 'No resources available' }
      });
    }
    
    // Call AI service for recommendations
    try {
      const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/ai/recommend`, {
        incident: {
          id: incident._id.toString(),
          type: incident.type,
          severity: incident.severity,
          location: incident.location,
          peopleAffected: incident.peopleAffected
        },
        resources: resources.map(r => ({
          id: r._id.toString(),
          type: r.type,
          location: r.location,
          available: true,
          capacity: r.capacity
        }))
      });
      
      res.json({ success: true, data: aiResponse.data });
    } catch (aiError) {
      // Fallback: return closest resources
      const withDistance = resources.map(r => ({
        ...r.toObject(),
        distance: calculateDistance(
          r.location.lat, r.location.lng,
          incident.location.lat, incident.location.lng
        )
      }));
      
      withDistance.sort((a, b) => a.distance - b.distance);
      
      res.json({ 
        success: true, 
        data: {
          recommendations: withDistance.slice(0, 5).map(r => ({
            resourceId: r._id,
            resourceType: r.type,
            distance: r.distance.toFixed(2),
            suitabilityScore: 0.5,
            reason: 'AI service unavailable - sorted by distance'
          }))
        }
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Helper function to calculate distance
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function toRad(value) {
  return value * Math.PI / 180;
}
