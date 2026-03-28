/**
 * Incident Controller
 * Handles all incident-related operations
 */

const Incident = require('../models/Incident');
const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Get all incidents
exports.getAllIncidents = async (req, res) => {
  try {
    const { status, severity, type, limit = 100 } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (type) filter.type = type;
    
    const incidents = await Incident.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('assignedResources');
    
    res.json({ success: true, data: incidents, count: incidents.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get incident by ID
exports.getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('assignedResources');
    
    if (!incident) {
      return res.status(404).json({ success: false, error: 'Incident not found' });
    }
    
    res.json({ success: true, data: incident });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create new incident
exports.createIncident = async (req, res) => {
  try {
    const incidentData = req.body;
    
    // Get AI severity scoring
    try {
      const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/ai/severity`, {
        description: incidentData.description,
        type: incidentData.type,
        peopleAffected: incidentData.peopleAffected || 0
      });
      
      incidentData.severityScore = aiResponse.data.score;
      incidentData.severity = aiResponse.data.level;
      
      // Get NLP keywords
      const nlpResponse = await axios.post(`${AI_SERVICE_URL}/api/ai/nlp`, {
        text: incidentData.description
      });
      incidentData.keywords = nlpResponse.data.keywords;
      
    } catch (aiError) {
      console.log('AI service unavailable, using defaults');
    }
    
    // Add initial timeline event
    incidentData.timeline = [{
      event: 'Incident Reported',
      details: `New ${incidentData.type} incident reported`
    }];
    
    const incident = new Incident(incidentData);
    await incident.save();
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('incidents').emit('incident:created', incident);
    }
    
    res.status(201).json({ success: true, data: incident });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update incident status
exports.updateIncidentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, error: 'Incident not found' });
    }
    
    incident.status = status;
    incident.timeline.push({
      event: 'Status Updated',
      details: `Status changed to ${status}`
    });
    
    await incident.save();
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('incidents').emit('incident:updated', incident);
    }
    
    res.json({ success: true, data: incident });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update incident
exports.updateIncident = async (req, res) => {
  try {
    const updates = req.body;
    
    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      { 
        ...updates,
        $push: { 
          timeline: { 
            event: 'Incident Updated', 
            details: 'Incident details modified' 
          } 
        }
      },
      { new: true }
    );
    
    if (!incident) {
      return res.status(404).json({ success: false, error: 'Incident not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('incidents').emit('incident:updated', incident);
    }
    
    res.json({ success: true, data: incident });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Delete incident
exports.deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    
    if (!incident) {
      return res.status(404).json({ success: false, error: 'Incident not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('incidents').emit('incident:deleted', req.params.id);
    }
    
    res.json({ success: true, message: 'Incident deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get incident statistics
exports.getIncidentStats = async (req, res) => {
  try {
    const stats = await Incident.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          critical: { $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] } },
          high: { $sum: { $cond: [{ $eq: ['$severity', 'high'] }, 1, 0] } },
          medium: { $sum: { $cond: [{ $eq: ['$severity', 'medium'] }, 1, 0] } },
          low: { $sum: { $cond: [{ $eq: ['$severity', 'low'] }, 1, 0] } },
          active: { $sum: { $cond: [{ $nin: ['$status', ['resolved', 'contained']] }, 1, 0] } },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } }
        }
      }
    ]);
    
    res.json({ success: true, data: stats[0] || {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
