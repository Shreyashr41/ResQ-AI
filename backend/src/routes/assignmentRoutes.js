/**
 * Assignment Routes
 */

const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');

// GET /api/assignments - Get all assignments
router.get('/', assignmentController.getAllAssignments);

// POST /api/assignments - Assign resource to incident
router.post('/', assignmentController.assignResource);

// Also support /api/resources/assign endpoint
router.post('/assign', assignmentController.assignResource);

// PUT /api/assignments/:id/status - Update assignment status
router.put('/:id/status', assignmentController.updateAssignmentStatus);

// GET /api/assignments/recommend/:incidentId - Get AI recommendations
router.get('/recommend/:incidentId', assignmentController.getRecommendations);

module.exports = router;
