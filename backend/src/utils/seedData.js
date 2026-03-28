/**
 * Seed Data Utility
 * Creates demo data for testing the system
 */

const mongoose = require('mongoose');
require('dotenv').config();

const Incident = require('../models/Incident');
const Resource = require('../models/Resource');

// Demo incidents
const demoIncidents = [
  {
    title: 'Building Fire - Downtown',
    description: 'Large fire reported at commercial building. Multiple floors affected. People may be trapped inside. Heavy smoke visible.',
    type: 'fire',
    severity: 'critical',
    severityScore: 85,
    status: 'responding',
    location: { lat: 40.7128, lng: -74.0060, address: '123 Main St, Downtown' },
    peopleAffected: 25,
    keywords: ['fire', 'trapped', 'smoke'],
    reportedBy: 'Fire Dept Dispatch'
  },
  {
    title: 'Multi-Vehicle Accident - Highway',
    description: 'Major traffic accident involving 4 vehicles. Multiple injured persons. Road blocked. Ambulance needed urgently.',
    type: 'accident',
    severity: 'high',
    severityScore: 72,
    status: 'acknowledged',
    location: { lat: 40.7282, lng: -73.9942, address: 'I-95 Northbound Mile 42' },
    peopleAffected: 8,
    keywords: ['accident', 'injured', 'urgent'],
    reportedBy: 'Highway Patrol'
  },
  {
    title: 'Flash Flood Warning',
    description: 'Rising water levels in residential area. Several homes submerged. Evacuation in progress. Rescue boats needed.',
    type: 'flood',
    severity: 'high',
    severityScore: 70,
    status: 'responding',
    location: { lat: 40.7023, lng: -73.9871, address: 'Riverside District' },
    peopleAffected: 50,
    keywords: ['flood', 'submerged', 'evacuation'],
    reportedBy: 'Emergency Services'
  },
  {
    title: 'Gas Leak - Industrial Zone',
    description: 'Suspected gas leak at chemical plant. Workers evacuated. Hazmat team required for assessment.',
    type: 'hazmat',
    severity: 'medium',
    severityScore: 55,
    status: 'acknowledged',
    location: { lat: 40.6892, lng: -74.0445, address: 'Industrial Park Sector 7' },
    peopleAffected: 15,
    keywords: ['chemical', 'leak', 'evacuation'],
    reportedBy: 'Plant Security'
  },
  {
    title: 'Medical Emergency - Stadium',
    description: 'Person collapsed at sports event. CPR in progress. Cardiac arrest suspected.',
    type: 'medical',
    severity: 'critical',
    severityScore: 80,
    status: 'reported',
    location: { lat: 40.7506, lng: -73.9936, address: 'City Stadium Gate 4' },
    peopleAffected: 1,
    keywords: ['cardiac', 'unconscious', 'emergency'],
    reportedBy: 'Stadium Medical Staff'
  }
];

// Demo resources
const demoResources = [
  {
    name: 'Fire Engine 1',
    type: 'firetruck',
    callSign: 'FE-101',
    status: 'available',
    location: { lat: 40.7100, lng: -74.0100 },
    baseLocation: { lat: 40.7100, lng: -74.0100 },
    capacity: 6,
    speed: 50
  },
  {
    name: 'Fire Engine 2',
    type: 'firetruck',
    callSign: 'FE-102',
    status: 'dispatched',
    location: { lat: 40.7150, lng: -74.0030 },
    baseLocation: { lat: 40.7200, lng: -74.0080 },
    capacity: 6,
    speed: 50
  },
  {
    name: 'Ambulance Unit 1',
    type: 'ambulance',
    callSign: 'AMB-201',
    status: 'available',
    location: { lat: 40.7200, lng: -73.9900 },
    baseLocation: { lat: 40.7200, lng: -73.9900 },
    capacity: 4,
    speed: 60
  },
  {
    name: 'Ambulance Unit 2',
    type: 'ambulance',
    callSign: 'AMB-202',
    status: 'available',
    location: { lat: 40.7050, lng: -73.9950 },
    baseLocation: { lat: 40.7050, lng: -73.9950 },
    capacity: 4,
    speed: 60
  },
  {
    name: 'Rescue Team Alpha',
    type: 'rescue_team',
    callSign: 'RT-301',
    status: 'available',
    location: { lat: 40.7300, lng: -74.0000 },
    baseLocation: { lat: 40.7300, lng: -74.0000 },
    capacity: 8,
    speed: 45
  },
  {
    name: 'Hazmat Response Unit',
    type: 'hazmat_team',
    callSign: 'HZ-401',
    status: 'available',
    location: { lat: 40.6900, lng: -74.0300 },
    baseLocation: { lat: 40.6900, lng: -74.0300 },
    capacity: 5,
    speed: 40
  },
  {
    name: 'Police Unit 1',
    type: 'police',
    callSign: 'PD-501',
    status: 'available',
    location: { lat: 40.7180, lng: -73.9980 },
    baseLocation: { lat: 40.7180, lng: -73.9980 },
    capacity: 2,
    speed: 70
  },
  {
    name: 'Medical Helicopter',
    type: 'helicopter',
    callSign: 'MH-601',
    status: 'available',
    location: { lat: 40.7400, lng: -74.0100 },
    baseLocation: { lat: 40.7400, lng: -74.0100 },
    capacity: 3,
    speed: 200
  }
];

async function seedDatabase() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/resqai';
    
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected!');
    
    // Clear existing data
    console.log('Clearing existing data...');
    await Incident.deleteMany({});
    await Resource.deleteMany({});
    
    // Insert demo data
    console.log('Inserting demo incidents...');
    const incidents = await Incident.insertMany(demoIncidents);
    console.log(`Created ${incidents.length} incidents`);
    
    console.log('Inserting demo resources...');
    const resources = await Resource.insertMany(demoResources);
    console.log(`Created ${resources.length} resources`);
    
    console.log('\n✅ Database seeded successfully!');
    console.log('\nDemo Data Summary:');
    console.log(`- Incidents: ${incidents.length}`);
    console.log(`- Resources: ${resources.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, demoIncidents, demoResources };
