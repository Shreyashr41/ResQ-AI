/**
 * IncidentFeed Component
 * Live feed of incidents in the left panel
 */

import { 
  Flame, Droplets, Car, Activity, Heart, AlertTriangle, 
  Building, Cloud, Clock, MapPin, Users
} from 'lucide-react'

const INCIDENT_ICONS = {
  fire: Flame,
  flood: Droplets,
  accident: Car,
  earthquake: Activity,
  medical: Heart,
  hazmat: AlertTriangle,
  structural: Building,
  weather: Cloud,
  other: AlertTriangle
}

const SEVERITY_COLORS = {
  critical: 'border-red-500 bg-red-500/10',
  high: 'border-orange-500 bg-orange-500/10',
  medium: 'border-yellow-500 bg-yellow-500/10',
  low: 'border-green-500 bg-green-500/10'
}

const SEVERITY_DOT_COLORS = {
  critical: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-yellow-500',
  low: 'bg-green-500'
}

const STATUS_BADGES = {
  reported: 'bg-blue-500/20 text-blue-400',
  acknowledged: 'bg-purple-500/20 text-purple-400',
  responding: 'bg-orange-500/20 text-orange-400',
  'on-scene': 'bg-yellow-500/20 text-yellow-400',
  contained: 'bg-green-500/20 text-green-400',
  resolved: 'bg-slate-500/20 text-slate-400'
}

function formatTime(date) {
  const d = new Date(date)
  const now = new Date()
  const diff = (now - d) / 1000 / 60 // minutes
  
  if (diff < 1) return 'Just now'
  if (diff < 60) return `${Math.floor(diff)}m ago`
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`
  return d.toLocaleDateString()
}

export default function IncidentFeed({ 
  incidents, 
  selectedIncident, 
  onSelectIncident,
  isLoading,
  darkMode 
}) {
  return (
    <div className={`h-full flex flex-col ${darkMode ? 'bg-slate-800/50' : 'bg-white'}`}>
      {/* Header */}
      <div className={`p-4 border-b ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}>
        <h2 className={`text-lg font-semibold flex items-center gap-2 ${
          darkMode ? 'text-white' : 'text-gray-900'
        }`}>
          <Activity className="w-5 h-5 text-red-500" />
          Live Incidents
        </h2>
        <p className={`text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
          {incidents.length} active incidents
        </p>
      </div>

      {/* Incident List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => (
              <div 
                key={i}
                className={`h-24 rounded-lg animate-pulse ${
                  darkMode ? 'bg-slate-700/50' : 'bg-gray-100'
                }`}
              />
            ))}
          </div>
        ) : incidents.length === 0 ? (
          <div className={`p-8 text-center ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No incidents found</p>
          </div>
        ) : (
          <div className="p-2 space-y-2">
            {incidents.map(incident => {
              const Icon = INCIDENT_ICONS[incident.type] || AlertTriangle
              const isSelected = selectedIncident?._id === incident._id
              
              return (
                <button
                  key={incident._id}
                  onClick={() => onSelectIncident(incident)}
                  className={`w-full text-left p-3 rounded-lg border-l-4 transition-all ${
                    SEVERITY_COLORS[incident.severity]
                  } ${isSelected 
                    ? 'ring-2 ring-blue-500' 
                    : 'hover:ring-1 hover:ring-blue-500/50'
                  }`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className={`p-1.5 rounded ${
                        darkMode ? 'bg-white/10' : 'bg-black/5'
                      }`}>
                        <Icon className={`w-4 h-4 ${
                          incident.severity === 'critical' ? 'text-red-500' :
                          incident.severity === 'high' ? 'text-orange-500' :
                          incident.severity === 'medium' ? 'text-yellow-500' :
                          'text-green-500'
                        }`} />
                      </div>
                      <span className={`font-medium truncate ${
                        darkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        {incident.title}
                      </span>
                    </div>
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      SEVERITY_DOT_COLORS[incident.severity]
                    } ${incident.severity === 'critical' ? 'animate-pulse' : ''}`} />
                  </div>

                  {/* Description */}
                  <p className={`text-xs mt-2 line-clamp-2 ${
                    darkMode ? 'text-slate-400' : 'text-gray-500'
                  }`}>
                    {incident.description}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs flex items-center gap-1 ${
                        darkMode ? 'text-slate-400' : 'text-gray-500'
                      }`}>
                        <Clock className="w-3 h-3" />
                        {formatTime(incident.createdAt)}
                      </span>
                      {incident.peopleAffected > 0 && (
                        <span className={`text-xs flex items-center gap-1 ${
                          darkMode ? 'text-slate-400' : 'text-gray-500'
                        }`}>
                          <Users className="w-3 h-3" />
                          {incident.peopleAffected}
                        </span>
                      )}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                      STATUS_BADGES[incident.status]
                    }`}>
                      {incident.status}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
