/**
 * Resource Routes
 */

const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');

// GET /api/resources - Get all resources
router.get('/', resourceController.getAllResources);

// GET /api/resources/stats - Get resource statistics
router.get('/stats', resourceController.getResourceStats);

// GET /api/resources/:id - Get resource by ID
router.get('/:id', resourceController.getResourceById);

// POST /api/resources - Create new resource
router.post('/', resourceController.createResource);

// PUT /api/resources/:id - Update resource
router.put('/:id', resourceController.updateResource);

// PUT /api/resources/:id/location - Update resource location
router.put('/:id/location', resourceController.updateResourceLocation);

// PUT /api/resources/:id/status - Update resource status
router.put('/:id/status', resourceController.updateResourceStatus);

// DELETE /api/resources/:id - Delete resource
router.delete('/:id', resourceController.deleteResource);

module.exports = router;
