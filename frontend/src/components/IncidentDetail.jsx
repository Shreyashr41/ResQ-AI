/**
 * IncidentDetail Component
 * Detailed view of a selected incident with resource assignment
 */

import { useState, useEffect } from 'react'
import { 
  X, MapPin, Clock, Users, AlertTriangle, 
  CheckCircle, Truck, ArrowRight, Zap, 
  Flame, Droplets, Car, Heart, Building, Cloud
} from 'lucide-react'
import { 
  updateIncidentStatus, 
  assignResource, 
  getRecommendations 
} from '../services/api'

const INCIDENT_ICONS = {
  fire: Flame,
  flood: Droplets,
  accident: Car,
  earthquake: AlertTriangle,
  medical: Heart,
  hazmat: AlertTriangle,
  structural: Building,
  weather: Cloud
}

const STATUS_OPTIONS = [
  'reported',
  'acknowledged', 
  'responding',
  'on-scene',
  'contained',
  'resolved'
]

const SEVERITY_STYLES = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  low: 'bg-green-500/20 text-green-400 border-green-500/30'
}

function formatDate(date) {
  return new Date(date).toLocaleString()
}

export default function IncidentDetail({ 
  incident, 
  resources, 
  onClose, 
  onUpdate,
  darkMode 
}) {
  const [isUpdating, setIsUpdating] = useState(false)
  const [recommendations, setRecommendations] = useState([])
  const [loadingRecs, setLoadingRecs] = useState(false)
  const [activeTab, setActiveTab] = useState('details')

  const Icon = INCIDENT_ICONS[incident.type] || AlertTriangle

  // Load recommendations
  useEffect(() => {
    loadRecommendations()
  }, [incident._id])

  const loadRecommendations = async () => {
    setLoadingRecs(true)
    try {
      const data = await getRecommendations(incident._id)
      setRecommendations(data.recommendations || [])
    } catch (error) {
      console.error('Error loading recommendations:', error)
    }
    setLoadingRecs(false)
  }

  const handleStatusChange = async (newStatus) => {
    setIsUpdating(true)
    try {
      await updateIncidentStatus(incident._id, newStatus)
      onUpdate()
    } catch (error) {
      console.error('Error updating status:', error)
    }
    setIsUpdating(false)
  }

  const handleAssignResource = async (resourceId) => {
    setIsUpdating(true)
    try {
      await assignResource(incident._id, resourceId)
      onUpdate()
      loadRecommendations()
    } catch (error) {
      console.error('Error assigning resource:', error)
    }
    setIsUpdating(false)
  }

  const availableResources = resources.filter(r => r.status === 'available')

  return (
    <div className={`h-full flex flex-col ${darkMode ? 'bg-slate-800/50' : 'bg-white'}`}>
      {/* Header */}
      <div className={`p-4 border-b ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              incident.severity === 'critical' ? 'bg-red-500/20' :
              incident.severity === 'high' ? 'bg-orange-500/20' :
              incident.severity === 'medium' ? 'bg-yellow-500/20' :
              'bg-green-500/20'
            }`}>
              <Icon className={`w-5 h-5 ${
                incident.severity === 'critical' ? 'text-red-500' :
                incident.severity === 'high' ? 'text-orange-500' :
                incident.severity === 'medium' ? 'text-yellow-500' :
                'text-green-500'
              }`} />
            </div>
            <div>
              <h2 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {incident.title}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs px-2 py-0.5 rounded border ${SEVERITY_STYLES[incident.severity]}`}>
                  {incident.severity}
                </span>
                <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                  Score: {incident.severityScore || 'N/A'}
                </span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className={`p-1 rounded hover:bg-slate-700 ${
              darkMode ? 'text-slate-400' : 'text-gray-500'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className={`flex border-b ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}>
        {['details', 'resources', 'timeline'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? `${darkMode ? 'text-white border-b-2 border-blue-500' : 'text-blue-600 border-b-2 border-blue-500'}`
                : `${darkMode ? 'text-slate-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'details' && (
          <div className="space-y-4">
            {/* Description */}
            <div>
              <h3 className={`text-sm font-medium mb-2 ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                Description
              </h3>
              <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                {incident.description}
              </p>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              <InfoItem 
                icon={MapPin} 
                label="Location" 
                value={incident.location?.address || `${incident.location?.lat.toFixed(4)}, ${incident.location?.lng.toFixed(4)}`}
                darkMode={darkMode}
              />
              <InfoItem 
                icon={Users} 
                label="People Affected" 
                value={incident.peopleAffected || 0}
                darkMode={darkMode}
              />
              <InfoItem 
                icon={Clock} 
                label="Reported" 
                value={formatDate(incident.createdAt)}
                darkMode={darkMode}
              />
              <InfoItem 
                icon={AlertTriangle} 
                label="Type" 
                value={incident.type}
                darkMode={darkMode}
              />
            </div>

            {/* Keywords */}
            {incident.keywords?.length > 0 && (
              <div>
                <h3 className={`text-sm font-medium mb-2 ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                  Keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {incident.keywords.map((kw, idx) => (
                    <span 
                      key={idx}
                      className={`text-xs px-2 py-1 rounded ${
                        darkMode ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Status Update */}
            <div>
              <h3 className={`text-sm font-medium mb-2 ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                Update Status
              </h3>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map(status => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    disabled={isUpdating || incident.status === status}
                    className={`text-xs px-3 py-1.5 rounded-full capitalize transition-colors ${
                      incident.status === status
                        ? 'bg-blue-500 text-white'
                        : darkMode
                          ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    } disabled:opacity-50`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="space-y-4">
            {/* AI Recommendations */}
            <div>
              <h3 className={`text-sm font-medium mb-2 flex items-center gap-2 ${
                darkMode ? 'text-slate-300' : 'text-gray-700'
              }`}>
                <Zap className="w-4 h-4 text-yellow-500" />
                AI Recommendations
              </h3>
              {loadingRecs ? (
                <div className={`text-sm ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                  Analyzing...
                </div>
              ) : recommendations.length > 0 ? (
                <div className="space-y-2">
                  {recommendations.map((rec, idx) => (
                    <div 
                      key={idx}
                      className={`p-3 rounded-lg border ${
                        darkMode ? 'border-slate-600 bg-slate-700/50' : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            {rec.resourceType}
                          </p>
                          <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                            {rec.distance}km • ETA {rec.estimatedTime}min
                          </p>
                          <p className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-gray-400'}`}>
                            {rec.reason}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`text-xs px-2 py-1 rounded ${
                            rec.suitabilityScore >= 0.7 ? 'bg-green-500/20 text-green-400' :
                            rec.suitabilityScore >= 0.5 ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>
                            {(rec.suitabilityScore * 100).toFixed(0)}%
                          </div>
                          <button
                            onClick={() => handleAssignResource(rec.resourceId)}
                            disabled={isUpdating}
                            className="p-1.5 rounded bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                  No recommendations available
                </p>
              )}
            </div>

            {/* Assigned Resources */}
            {incident.assignedResources?.length > 0 && (
              <div>
                <h3 className={`text-sm font-medium mb-2 ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                  Assigned Resources
                </h3>
                <div className="space-y-2">
                  {incident.assignedResources.map((res, idx) => (
                    <div 
                      key={idx}
                      className={`p-2 rounded flex items-center gap-2 ${
                        darkMode ? 'bg-green-500/20' : 'bg-green-100'
                      }`}
                    >
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className={`text-sm ${darkMode ? 'text-green-300' : 'text-green-700'}`}>
                        {res.name || res.callSign || `Resource ${idx + 1}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Available Resources */}
            <div>
              <h3 className={`text-sm font-medium mb-2 ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                Available Resources ({availableResources.length})
              </h3>
              <div className="space-y-2">
                {availableResources.slice(0, 5).map(resource => (
                  <div 
                    key={resource._id}
                    className={`p-3 rounded-lg border flex items-center justify-between ${
                      darkMode ? 'border-slate-600 bg-slate-700/50' : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Truck className={`w-4 h-4 ${darkMode ? 'text-slate-400' : 'text-gray-500'}`} />
                      <div>
                        <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {resource.name}
                        </p>
                        <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                          {resource.callSign} • {resource.type}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleAssignResource(resource._id)}
                      disabled={isUpdating}
                      className={`text-xs px-3 py-1 rounded ${
                        darkMode 
                          ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30' 
                          : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                      } disabled:opacity-50`}
                    >
                      Assign
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="space-y-4">
            <h3 className={`text-sm font-medium ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
              Event Timeline
            </h3>
            <div className="relative">
              <div className={`absolute left-2 top-0 bottom-0 w-0.5 ${
                darkMode ? 'bg-slate-600' : 'bg-gray-200'
              }`} />
              <div className="space-y-4">
                {incident.timeline?.map((event, idx) => (
                  <div key={idx} className="relative pl-8">
                    <div className={`absolute left-0 w-4 h-4 rounded-full border-2 ${
                      idx === 0 
                        ? 'bg-blue-500 border-blue-500' 
                        : darkMode ? 'bg-slate-700 border-slate-500' : 'bg-white border-gray-300'
                    }`} />
                    <div>
                      <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {event.event}
                      </p>
                      <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                        {event.details}
                      </p>
                      <p className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-gray-400'}`}>
                        {formatDate(event.timestamp)}
                      </p>
                    </div>
                  </div>
                )) || (
                  <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                    No timeline events
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Info Item Component
function InfoItem({ icon: Icon, label, value, darkMode }) {
  return (
    <div className={`p-3 rounded-lg ${darkMode ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-3 h-3 ${darkMode ? 'text-slate-400' : 'text-gray-500'}`} />
        <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
          {label}
        </span>
      </div>
      <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        {value}
      </p>
    </div>
  )
}
