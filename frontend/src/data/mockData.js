/**
 * In-Memory Demo Data
 * Use when MongoDB is not available
 */

// Demo incidents that work without database
export const mockIncidents = [
  {
    _id: '1',
    title: 'Building Fire - Downtown',
    description: 'Large fire reported at commercial building. Multiple floors affected. People may be trapped inside. Heavy smoke visible.',
    type: 'fire',
    severity: 'critical',
    severityScore: 85,
    status: 'responding',
    location: { lat: 40.7128, lng: -74.0060, address: '123 Main St, Downtown' },
    peopleAffected: 25,
    keywords: ['fire', 'trapped', 'smoke'],
    reportedBy: 'Fire Dept Dispatch',
    assignedResources: [],
    timeline: [
      { timestamp: new Date(), event: 'Incident Reported', details: 'New fire incident reported' }
    ],
    createdAt: new Date()
  },
  {
    _id: '2',
    title: 'Multi-Vehicle Accident',
    description: 'Major traffic accident involving 4 vehicles. Multiple injured persons. Road blocked. Ambulance needed urgently.',
    type: 'accident',
    severity: 'high',
    severityScore: 72,
    status: 'acknowledged',
    location: { lat: 40.7282, lng: -73.9942, address: 'I-95 Northbound Mile 42' },
    peopleAffected: 8,
    keywords: ['accident', 'injured', 'urgent'],
    reportedBy: 'Highway Patrol',
    assignedResources: [],
    timeline: [
      { timestamp: new Date(), event: 'Incident Reported', details: 'Traffic accident reported' }
    ],
    createdAt: new Date(Date.now() - 300000)
  },
  {
    _id: '3',
    title: 'Flash Flood Warning',
    description: 'Rising water levels in residential area. Several homes submerged. Evacuation in progress.',
    type: 'flood',
    severity: 'high',
    severityScore: 70,
    status: 'responding',
    location: { lat: 40.7023, lng: -73.9871, address: 'Riverside District' },
    peopleAffected: 50,
    keywords: ['flood', 'submerged', 'evacuation'],
    reportedBy: 'Emergency Services',
    assignedResources: [],
    timeline: [
      { timestamp: new Date(), event: 'Incident Reported', details: 'Flooding reported' }
    ],
    createdAt: new Date(Date.now() - 600000)
  },
  {
    _id: '4',
    title: 'Gas Leak - Industrial',
    description: 'Suspected gas leak at chemical plant. Workers evacuated. Hazmat team required.',
    type: 'hazmat',
    severity: 'medium',
    severityScore: 55,
    status: 'acknowledged',
    location: { lat: 40.6892, lng: -74.0445, address: 'Industrial Park Sector 7' },
    peopleAffected: 15,
    keywords: ['chemical', 'leak', 'evacuation'],
    reportedBy: 'Plant Security',
    assignedResources: [],
    timeline: [
      { timestamp: new Date(), event: 'Incident Reported', details: 'Gas leak reported' }
    ],
    createdAt: new Date(Date.now() - 900000)
  },
  {
    _id: '5',
    title: 'Medical Emergency',
    description: 'Person collapsed at sports event. CPR in progress. Cardiac arrest suspected.',
    type: 'medical',
    severity: 'critical',
    severityScore: 80,
    status: 'reported',
    location: { lat: 40.7506, lng: -73.9936, address: 'City Stadium Gate 4' },
    peopleAffected: 1,
    keywords: ['cardiac', 'unconscious', 'emergency'],
    reportedBy: 'Stadium Medical Staff',
    assignedResources: [],
    timeline: [
      { timestamp: new Date(), event: 'Incident Reported', details: 'Medical emergency reported' }
    ],
    createdAt: new Date(Date.now() - 120000)
  }
];

export const mockResources = [
  {
    _id: 'r1',
    name: 'Fire Engine 1',
    type: 'firetruck',
    callSign: 'FE-101',
    status: 'available',
    location: { lat: 40.7100, lng: -74.0100 },
    baseLocation: { lat: 40.7100, lng: -74.0100 },
    capacity: 6
  },
  {
    _id: 'r2',
    name: 'Fire Engine 2',
    type: 'firetruck',
    callSign: 'FE-102',
    status: 'dispatched',
    location: { lat: 40.7150, lng: -74.0030 },
    baseLocation: { lat: 40.7200, lng: -74.0080 },
    capacity: 6
  },
  {
    _id: 'r3',
    name: 'Ambulance Unit 1',
    type: 'ambulance',
    callSign: 'AMB-201',
    status: 'available',
    location: { lat: 40.7200, lng: -73.9900 },
    baseLocation: { lat: 40.7200, lng: -73.9900 },
    capacity: 4
  },
  {
    _id: 'r4',
    name: 'Ambulance Unit 2',
    type: 'ambulance',
    callSign: 'AMB-202',
    status: 'available',
    location: { lat: 40.7050, lng: -73.9950 },
    baseLocation: { lat: 40.7050, lng: -73.9950 },
    capacity: 4
  },
  {
    _id: 'r5',
    name: 'Rescue Team Alpha',
    type: 'rescue_team',
    callSign: 'RT-301',
    status: 'available',
    location: { lat: 40.7300, lng: -74.0000 },
    baseLocation: { lat: 40.7300, lng: -74.0000 },
    capacity: 8
  },
  {
    _id: 'r6',
    name: 'Hazmat Response',
    type: 'hazmat_team',
    callSign: 'HZ-401',
    status: 'available',
    location: { lat: 40.6900, lng: -74.0300 },
    baseLocation: { lat: 40.6900, lng: -74.0300 },
    capacity: 5
  },
  {
    _id: 'r7',
    name: 'Police Unit 1',
    type: 'police',
    callSign: 'PD-501',
    status: 'available',
    location: { lat: 40.7180, lng: -73.9980 },
    baseLocation: { lat: 40.7180, lng: -73.9980 },
    capacity: 2
  },
  {
    _id: 'r8',
    name: 'Medical Helicopter',
    type: 'helicopter',
    callSign: 'MH-601',
    status: 'available',
    location: { lat: 40.7400, lng: -74.0100 },
    baseLocation: { lat: 40.7400, lng: -74.0100 },
    capacity: 3
  }
];
