/**
 * AI Service Routes
 */

const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// POST /api/ai/severity - Analyze severity
router.post('/severity', aiController.analyzeSeverity);

// POST /api/ai/nlp - Process text with NLP
router.post('/nlp', aiController.processNLP);

// POST /api/ai/cluster - Cluster incidents
router.post('/cluster', aiController.clusterIncidents);

// GET /api/ai/health - AI service health check
router.get('/health', aiController.healthCheck);

module.exports = router;
