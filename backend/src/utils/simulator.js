/**
 * Demo Simulator
 * Generates mock data and simulates real-time updates
 * Run: node src/utils/simulator.js
 */

const mongoose = require('mongoose');
const http = require('http');
require('dotenv').config();

const Incident = require('../models/Incident');
const Resource = require('../models/Resource');

const API_URL = process.env.API_URL || 'http://localhost:5000';

// Demo incident templates
const incidentTemplates = [
  {
    title: 'Warehouse Fire',
    description: 'Large fire at industrial warehouse. Flames spreading rapidly. Multiple workers trapped inside.',
    type: 'fire',
    peopleAffected: 15
  },
  {
    title: 'Traffic Collision',
    description: 'Multi-vehicle accident on main highway. Several injured. Traffic backed up for miles.',
    type: 'accident',
    peopleAffected: 6
  },
  {
    title: 'Flooding Emergency',
    description: 'Flash flooding in residential area. Water levels rising. Evacuation needed.',
    type: 'flood',
    peopleAffected: 30
  },
  {
    title: 'Building Collapse',
    description: 'Partial building collapse in construction zone. Workers missing. Rescue teams needed.',
    type: 'structural',
    peopleAffected: 8
  },
  {
    title: 'Chemical Spill',
    description: 'Hazardous material spill at factory. Area being evacuated. Hazmat response required.',
    type: 'hazmat',
    peopleAffected: 20
  },
  {
    title: 'Medical Emergency',
    description: 'Mass casualty event at public gathering. Multiple victims requiring immediate care.',
    type: 'medical',
    peopleAffected: 12
  }
];

// Generate random coordinates near NYC
function randomLocation() {
  const baseLat = 40.7128;
  const baseLng = -74.0060;
  return {
    lat: baseLat + (Math.random() - 0.5) * 0.1,
    lng: baseLng + (Math.random() - 0.5) * 0.1,
    address: `${Math.floor(Math.random() * 999) + 1} ${['Main', 'Oak', 'Park', 'Broadway', 'River'][Math.floor(Math.random() * 5)]} St`
  };
}

// Create a new incident
async function createRandomIncident() {
  const template = incidentTemplates[Math.floor(Math.random() * incidentTemplates.length)];
  
  const incident = new Incident({
    ...template,
    location: randomLocation(),
    status: 'reported',
    timeline: [{
      event: 'Incident Reported',
      details: 'New emergency call received'
    }]
  });
  
  await incident.save();
  console.log(`📍 New incident created: ${incident.title}`);
  return incident;
}

// Update incident severity dynamically
async function updateRandomIncident() {
  const incidents = await Incident.find({ 
    status: { $nin: ['resolved', 'contained'] } 
  });
  
  if (incidents.length === 0) return;
  
  const incident = incidents[Math.floor(Math.random() * incidents.length)];
  
  const updates = [
    { 
      change: 'severity escalated',
      update: { 
        severity: 'critical', 
        severityScore: Math.min(100, incident.severityScore + 20),
        $push: { timeline: { event: 'Severity Escalated', details: 'Situation worsening' } }
      }
    },
    { 
      change: 'more people affected',
      update: { 
        peopleAffected: incident.peopleAffected + Math.floor(Math.random() * 10),
        $push: { timeline: { event: 'Update', details: 'Additional victims reported' } }
      }
    },
    { 
      change: 'status progressed',
      update: { 
        status: incident.status === 'reported' ? 'acknowledged' : 
                incident.status === 'acknowledged' ? 'responding' : 
                incident.status === 'responding' ? 'on-scene' : 'contained',
        $push: { timeline: { event: 'Status Update', details: 'Response progressing' } }
      }
    }
  ];
  
  const selected = updates[Math.floor(Math.random() * updates.length)];
  await Incident.findByIdAndUpdate(incident._id, selected.update);
  console.log(`📝 Incident updated (${incident.title}): ${selected.change}`);
}

// Simulate resource movement
async function moveResources() {
  const resources = await Resource.find({ 
    status: { $in: ['dispatched', 'returning'] } 
  });
  
  for (const resource of resources) {
    // Move slightly towards destination or base
    const targetLat = resource.status === 'dispatched' 
      ? resource.location.lat + (Math.random() - 0.5) * 0.005
      : resource.baseLocation.lat;
    const targetLng = resource.status === 'dispatched'
      ? resource.location.lng + (Math.random() - 0.5) * 0.005
      : resource.baseLocation.lng;
    
    const newLat = resource.location.lat + (targetLat - resource.location.lat) * 0.1;
    const newLng = resource.location.lng + (targetLng - resource.location.lng) * 0.1;
    
    await Resource.findByIdAndUpdate(resource._id, {
      location: { lat: newLat, lng: newLng }
    });
    
    console.log(`🚗 Resource ${resource.callSign} moving...`);
  }
}

// Main simulation loop
async function runSimulation() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/resqai';
    
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected!\n');
    
    console.log('🎮 Starting ResQ-AI Simulation...');
    console.log('━'.repeat(40));
    
    // Create initial incidents if none exist
    const existingIncidents = await Incident.countDocuments();
    if (existingIncidents === 0) {
      console.log('📦 Creating initial demo data...');
      for (let i = 0; i < 5; i++) {
        await createRandomIncident();
      }
      console.log('');
    }
    
    // Simulation intervals
    setInterval(async () => {
      if (Math.random() > 0.7) {
        await createRandomIncident();
      }
    }, 30000); // New incident every ~30s
    
    setInterval(async () => {
      if (Math.random() > 0.5) {
        await updateRandomIncident();
      }
    }, 15000); // Update every ~15s
    
    setInterval(async () => {
      await moveResources();
    }, 5000); // Move resources every 5s
    
    console.log('\n🚀 Simulation running! Press Ctrl+C to stop.\n');
    
  } catch (error) {
    console.error('Simulation error:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\n🛑 Stopping simulation...');
  await mongoose.disconnect();
  console.log('👋 Goodbye!');
  process.exit(0);
});

// Run if called directly
if (require.main === module) {
  runSimulation();
}

module.exports = { runSimulation, createRandomIncident };
