/**
 * Incident Routes
 */

const express = require('express');
const router = express.Router();
const incidentController = require('../controllers/incidentController');

// GET /api/incidents - Get all incidents
router.get('/', incidentController.getAllIncidents);

// GET /api/incidents/stats - Get incident statistics
router.get('/stats', incidentController.getIncidentStats);

// GET /api/incidents/:id - Get incident by ID
router.get('/:id', incidentController.getIncidentById);

// POST /api/incidents - Create new incident
router.post('/', incidentController.createIncident);

// PUT /api/incidents/:id - Update incident
router.put('/:id', incidentController.updateIncident);

// PUT /api/incidents/:id/status - Update incident status
router.put('/:id/status', incidentController.updateIncidentStatus);

// DELETE /api/incidents/:id - Delete incident
router.delete('/:id', incidentController.deleteIncident);

module.exports = router;
