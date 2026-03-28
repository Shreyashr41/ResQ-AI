/**
 * Resource Controller
 * Handles resource management operations
 */

const Resource = require('../models/Resource');

// Get all resources
exports.getAllResources = async (req, res) => {
  try {
    const { status, type, available } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (available === 'true') filter.status = 'available';
    
    const resources = await Resource.find(filter)
      .populate('currentAssignment');
    
    res.json({ success: true, data: resources, count: resources.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get resource by ID
exports.getResourceById = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('currentAssignment');
    
    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }
    
    res.json({ success: true, data: resource });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create new resource
exports.createResource = async (req, res) => {
  try {
    const resourceData = req.body;
    
    // Set base location if not provided
    if (!resourceData.baseLocation) {
      resourceData.baseLocation = { ...resourceData.location };
    }
    
    const resource = new Resource(resourceData);
    await resource.save();
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('resources').emit('resource:created', resource);
    }
    
    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update resource
exports.updateResource = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    
    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('resources').emit('resource:updated', resource);
    }
    
    res.json({ success: true, data: resource });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update resource location (for real-time tracking)
exports.updateResourceLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { location: { lat, lng } },
      { new: true }
    );
    
    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }
    
    // Emit socket event for real-time location tracking
    const io = req.app.get('io');
    if (io) {
      io.to('resources').emit('resource:location', {
        id: resource._id,
        location: resource.location,
        status: resource.status
      });
    }
    
    res.json({ success: true, data: resource });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update resource status
exports.updateResourceStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('resources').emit('resource:updated', resource);
    }
    
    res.json({ success: true, data: resource });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Delete resource
exports.deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('resources').emit('resource:deleted', req.params.id);
    }
    
    res.json({ success: true, message: 'Resource deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get resource statistics
exports.getResourceStats = async (req, res) => {
  try {
    const stats = await Resource.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } },
          dispatched: { $sum: { $cond: [{ $eq: ['$status', 'dispatched'] }, 1, 0] } },
          onScene: { $sum: { $cond: [{ $eq: ['$status', 'on-scene'] }, 1, 0] } }
        }
      }
    ]);
    
    const byType = await Resource.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } }
        }
      }
    ]);
    
    res.json({ 
      success: true, 
      data: { 
        summary: stats[0] || {},
        byType 
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
