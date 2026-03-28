/**
 * AI Controller
 * Proxy routes to AI microservice
 */

const axios = require('axios');
const Incident = require('../models/Incident');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Analyze severity
exports.analyzeSeverity = async (req, res) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/api/ai/severity`, req.body);
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'AI service unavailable',
      details: error.message 
    });
  }
};

// Process NLP
exports.processNLP = async (req, res) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/api/ai/nlp`, req.body);
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'AI service unavailable',
      details: error.message 
    });
  }
};

// Cluster incidents
exports.clusterIncidents = async (req, res) => {
  try {
    // Fetch active incidents
    const incidents = await Incident.find({
      status: { $nin: ['resolved', 'contained'] }
    });
    
    if (incidents.length < 2) {
      return res.json({ 
        success: true, 
        data: { hotspots: [], noise: [], totalClusters: 0 }
      });
    }
    
    const response = await axios.post(`${AI_SERVICE_URL}/api/ai/cluster`, {
      incidents: incidents.map(inc => ({
        id: inc._id.toString(),
        lat: inc.location.lat,
        lng: inc.location.lng,
        severity: inc.severity,
        type: inc.type
      })),
      eps: req.body.eps || 0.01,
      minSamples: req.body.minSamples || 2
    });
    
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'AI service unavailable',
      details: error.message 
    });
  }
};

// Get AI service health
exports.healthCheck = async (req, res) => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/health`);
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(503).json({ 
      success: false, 
      error: 'AI service unavailable' 
    });
  }
};
