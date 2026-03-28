/**
 * MapView Component
 * Interactive map with incident markers and resource tracking
 */

import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import { 
  Flame, Droplets, Car, Activity, Heart, AlertTriangle, 
  Building, Cloud, Truck, Shield
} from 'lucide-react'

// Default center (New York City area)
const DEFAULT_CENTER = [40.7128, -74.0060]
const DEFAULT_ZOOM = 13

// Severity colors
const SEVERITY_COLORS = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e'
}

// Resource colors
const RESOURCE_COLORS = {
  firetruck: '#ef4444',
  ambulance: '#3b82f6',
  police: '#8b5cf6',
  rescue_team: '#f97316',
  helicopter: '#06b6d4',
  hazmat_team: '#eab308',
  boat: '#0891b2'
}

// Create custom icon for incidents
const createIncidentIcon = (severity) => {
  const color = SEVERITY_COLORS[severity] || SEVERITY_COLORS.medium
  
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="relative">
        <div class="w-8 h-8 rounded-full flex items-center justify-center shadow-lg ${
          severity === 'critical' ? 'animate-pulse' : ''
        }" style="background-color: ${color}">
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
          </svg>
        </div>
        <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0 
          border-l-4 border-r-4 border-t-8 border-transparent" 
          style="border-top-color: ${color}"></div>
      </div>
    `,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40]
  })
}

// Create custom icon for resources
const createResourceIcon = (type, status) => {
  const color = RESOURCE_COLORS[type] || '#6b7280'
  const isMoving = status === 'dispatched' || status === 'returning'
  
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="relative ${isMoving ? 'animate-bounce' : ''}">
        <div class="w-6 h-6 rounded-full flex items-center justify-center shadow-md border-2 border-white"
          style="background-color: ${color}">
          <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
          </svg>
        </div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  })
}

// Map controller component
function MapController({ center, zoom }) {
  const map = useMap()
  
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom || 15, { duration: 1 })
    }
  }, [center, zoom, map])
  
  return null
}

export default function MapView({
  incidents,
  resources,
  selectedIncident,
  onSelectIncident,
  showHeatmap,
  darkMode
}) {
  const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER)
  const mapRef = useRef(null)

  // Center map on selected incident
  useEffect(() => {
    if (selectedIncident?.location) {
      setMapCenter([selectedIncident.location.lat, selectedIncident.location.lng])
    }
  }, [selectedIncident])

  // Calculate center from incidents if available
  useEffect(() => {
    if (incidents.length > 0 && !selectedIncident) {
      const avgLat = incidents.reduce((sum, inc) => sum + inc.location.lat, 0) / incidents.length
      const avgLng = incidents.reduce((sum, inc) => sum + inc.location.lng, 0) / incidents.length
      setMapCenter([avgLat, avgLng])
    }
  }, [incidents])

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={mapCenter}
        zoom={DEFAULT_ZOOM}
        className={`w-full h-full ${darkMode ? 'dark' : 'light'}`}
        ref={mapRef}
      >
        {/* Map Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={darkMode 
            ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
            : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          }
        />

        {/* Map Controller */}
        <MapController 
          center={selectedIncident ? [selectedIncident.location.lat, selectedIncident.location.lng] : null}
          zoom={15}
        />

        {/* Heatmap circles */}
        {showHeatmap && incidents.map(incident => (
          <Circle
            key={`heat-${incident._id}`}
            center={[incident.location.lat, incident.location.lng]}
            radius={500}
            pathOptions={{
              color: SEVERITY_COLORS[incident.severity],
              fillColor: SEVERITY_COLORS[incident.severity],
              fillOpacity: 0.2,
              weight: 1
            }}
          />
        ))}

        {/* Incident Markers */}
        {incidents.map(incident => (
          <Marker
            key={incident._id}
            position={[incident.location.lat, incident.location.lng]}
            icon={createIncidentIcon(incident.severity)}
            eventHandlers={{
              click: () => onSelectIncident(incident)
            }}
          >
            <Popup>
              <div className={`min-w-48 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                <h3 className="font-bold text-sm">{incident.title}</h3>
                <p className="text-xs opacity-75 mt-1">{incident.description?.slice(0, 100)}...</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs px-2 py-0.5 rounded capitalize ${
                    incident.severity === 'critical' ? 'bg-red-500/30 text-red-300' :
                    incident.severity === 'high' ? 'bg-orange-500/30 text-orange-300' :
                    incident.severity === 'medium' ? 'bg-yellow-500/30 text-yellow-300' :
                    'bg-green-500/30 text-green-300'
                  }`}>
                    {incident.severity}
                  </span>
                  <span className="text-xs opacity-75">{incident.type}</span>
                </div>
                {incident.peopleAffected > 0 && (
                  <p className="text-xs mt-1 opacity-75">
                    {incident.peopleAffected} people affected
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Resource Markers */}
        {resources.map(resource => (
          <Marker
            key={resource._id}
            position={[resource.location.lat, resource.location.lng]}
            icon={createResourceIcon(resource.type, resource.status)}
          >
            <Popup>
              <div className={`min-w-40 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                <h3 className="font-bold text-sm">{resource.name}</h3>
                <p className="text-xs opacity-75">{resource.callSign}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs px-2 py-0.5 rounded capitalize ${
                    resource.status === 'available' ? 'bg-green-500/30 text-green-300' :
                    resource.status === 'dispatched' ? 'bg-orange-500/30 text-orange-300' :
                    'bg-blue-500/30 text-blue-300'
                  }`}>
                    {resource.status}
                  </span>
                  <span className="text-xs opacity-75">{resource.type}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Legend */}
      <div className={`absolute bottom-4 left-4 p-3 rounded-lg shadow-lg ${
        darkMode ? 'bg-slate-800/90' : 'bg-white/90'
      } backdrop-blur`}>
        <h4 className={`text-xs font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Legend
        </h4>
        <div className="space-y-1">
          {Object.entries(SEVERITY_COLORS).map(([level, color]) => (
            <div key={level} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
              <span className={`text-xs capitalize ${darkMode ? 'text-slate-300' : 'text-gray-600'}`}>
                {level}
              </span>
            </div>
          ))}
          <div className="border-t border-slate-600 my-2" />
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className={`text-xs ${darkMode ? 'text-slate-300' : 'text-gray-600'}`}>
              Resources
            </span>
          </div>
        </div>
      </div>

      {/* Stats Overlay */}
      <div className={`absolute top-4 right-4 p-3 rounded-lg shadow-lg ${
        darkMode ? 'bg-slate-800/90' : 'bg-white/90'
      } backdrop-blur`}>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div>
            <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {incidents.length}
            </p>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>Incidents</p>
          </div>
          <div>
            <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {resources.filter(r => r.status === 'available').length}
            </p>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>Available</p>
          </div>
        </div>
      </div>
    </div>
  )
}
