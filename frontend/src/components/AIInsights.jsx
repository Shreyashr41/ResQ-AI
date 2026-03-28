/**
 * AIInsights Component
 * Shows AI-powered analytics and recommendations
 */

import { useState, useEffect } from 'react'
import { 
  Brain, TrendingUp, AlertCircle, Target, Zap, 
  BarChart3, PieChart, Activity, Shield
} from 'lucide-react'
import { clusterIncidents, checkAIHealth } from '../services/api'

export default function AIInsights({ incidents, resources, darkMode }) {
  const [aiStatus, setAiStatus] = useState('checking')
  const [hotspots, setHotspots] = useState([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  // Check AI service health
  useEffect(() => {
    checkAIStatus()
    const interval = setInterval(checkAIStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const checkAIStatus = async () => {
    const healthy = await checkAIHealth()
    setAiStatus(healthy ? 'online' : 'offline')
  }

  // Analyze clusters when incidents change
  useEffect(() => {
    if (incidents.length >= 2 && aiStatus === 'online') {
      analyzeHotspots()
    }
  }, [incidents, aiStatus])

  const analyzeHotspots = async () => {
    setIsAnalyzing(true)
    try {
      const data = await clusterIncidents()
      setHotspots(data.hotspots || [])
    } catch (error) {
      console.error('Error analyzing hotspots:', error)
    }
    setIsAnalyzing(false)
  }

  // Calculate statistics
  const stats = {
    total: incidents.length,
    critical: incidents.filter(i => i.severity === 'critical').length,
    high: incidents.filter(i => i.severity === 'high').length,
    medium: incidents.filter(i => i.severity === 'medium').length,
    low: incidents.filter(i => i.severity === 'low').length,
    responding: incidents.filter(i => i.status === 'responding' || i.status === 'on-scene').length,
    totalAffected: incidents.reduce((sum, i) => sum + (i.peopleAffected || 0), 0),
    availableResources: resources.filter(r => r.status === 'available').length,
    deployedResources: resources.filter(r => r.status !== 'available').length
  }

  // Incident type breakdown
  const typeBreakdown = incidents.reduce((acc, inc) => {
    acc[inc.type] = (acc[inc.type] || 0) + 1
    return acc
  }, {})

  // Risk assessment
  const riskScore = Math.min(100, 
    (stats.critical * 25) + (stats.high * 15) + (stats.medium * 5) + 
    (stats.totalAffected * 0.5)
  )

  const getRiskLevel = (score) => {
    if (score >= 75) return { level: 'CRITICAL', color: 'text-red-500' }
    if (score >= 50) return { level: 'HIGH', color: 'text-orange-500' }
    if (score >= 25) return { level: 'ELEVATED', color: 'text-yellow-500' }
    return { level: 'NORMAL', color: 'text-green-500' }
  }

  const risk = getRiskLevel(riskScore)

  return (
    <div className={`h-full flex flex-col ${darkMode ? 'bg-slate-800/50' : 'bg-white'}`}>
      {/* Header */}
      <div className={`p-4 border-b ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}>
        <div className="flex items-center justify-between">
          <h2 className={`text-lg font-semibold flex items-center gap-2 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            <Brain className="w-5 h-5 text-purple-500" />
            AI Insights
          </h2>
          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs ${
            aiStatus === 'online' 
              ? 'bg-green-500/20 text-green-400' 
              : aiStatus === 'offline'
                ? 'bg-red-500/20 text-red-400'
                : 'bg-yellow-500/20 text-yellow-400'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${
              aiStatus === 'online' ? 'bg-green-500' : 
              aiStatus === 'offline' ? 'bg-red-500' : 'bg-yellow-500'
            }`} />
            AI {aiStatus}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Risk Assessment */}
        <div className={`p-4 rounded-lg ${darkMode ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-sm font-medium flex items-center gap-2 ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              <Shield className="w-4 h-4" />
              Risk Assessment
            </h3>
            <span className={`text-xl font-bold ${risk.color}`}>
              {risk.level}
            </span>
          </div>
          <div className="relative h-2 rounded-full bg-slate-600 overflow-hidden">
            <div 
              className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${
                riskScore >= 75 ? 'bg-red-500' :
                riskScore >= 50 ? 'bg-orange-500' :
                riskScore >= 25 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${riskScore}%` }}
            />
          </div>
          <p className={`text-xs mt-2 ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
            Risk Score: {riskScore.toFixed(0)}/100 • {stats.totalAffected} people affected
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={AlertCircle}
            label="Critical"
            value={stats.critical}
            color="text-red-500"
            bgColor="bg-red-500/20"
            darkMode={darkMode}
          />
          <StatCard
            icon={TrendingUp}
            label="High Priority"
            value={stats.high}
            color="text-orange-500"
            bgColor="bg-orange-500/20"
            darkMode={darkMode}
          />
          <StatCard
            icon={Activity}
            label="Active Response"
            value={stats.responding}
            color="text-blue-500"
            bgColor="bg-blue-500/20"
            darkMode={darkMode}
          />
          <StatCard
            icon={Shield}
            label="Resources Ready"
            value={stats.availableResources}
            color="text-green-500"
            bgColor="bg-green-500/20"
            darkMode={darkMode}
          />
        </div>

        {/* Incident Types */}
        <div className={`p-4 rounded-lg ${darkMode ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
          <h3 className={`text-sm font-medium flex items-center gap-2 mb-3 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            <PieChart className="w-4 h-4" />
            Incident Types
          </h3>
          <div className="space-y-2">
            {Object.entries(typeBreakdown).map(([type, count]) => (
              <div key={type} className="flex items-center gap-2">
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className={`text-xs capitalize ${
                      darkMode ? 'text-slate-300' : 'text-gray-600'
                    }`}>
                      {type}
                    </span>
                    <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                      {count}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-600 overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${(count / stats.total) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hotspots */}
        {hotspots.length > 0 && (
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
            <h3 className={`text-sm font-medium flex items-center gap-2 mb-3 ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              <Target className="w-4 h-4 text-red-500" />
              Detected Hotspots
            </h3>
            <div className="space-y-2">
              {hotspots.slice(0, 3).map((hotspot, idx) => (
                <div 
                  key={hotspot.clusterId}
                  className={`p-3 rounded border ${
                    darkMode ? 'border-slate-600 bg-slate-800/50' : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      Cluster #{idx + 1}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded capitalize ${
                      hotspot.severityLevel === 'critical' ? 'bg-red-500/20 text-red-400' :
                      hotspot.severityLevel === 'high' ? 'bg-orange-500/20 text-orange-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {hotspot.severityLevel}
                    </span>
                  </div>
                  <div className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                    {hotspot.incidentCount} incidents • {hotspot.dominantType || 'Mixed'} • {hotspot.radius.toFixed(1)}km radius
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Recommendations */}
        <div className={`p-4 rounded-lg ${darkMode ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
          <h3 className={`text-sm font-medium flex items-center gap-2 mb-3 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            <Zap className="w-4 h-4 text-yellow-500" />
            AI Recommendations
          </h3>
          <div className="space-y-2">
            {stats.critical > 0 && (
              <RecommendationItem
                priority="high"
                text={`Prioritize ${stats.critical} critical incident(s). Immediate response required.`}
                darkMode={darkMode}
              />
            )}
            {stats.availableResources < stats.responding && (
              <RecommendationItem
                priority="medium"
                text="Consider requesting additional resources. Current availability is low."
                darkMode={darkMode}
              />
            )}
            {hotspots.length > 0 && (
              <RecommendationItem
                priority="info"
                text={`${hotspots.length} incident cluster(s) detected. Consider coordinated response.`}
                darkMode={darkMode}
              />
            )}
            {stats.total === 0 && (
              <RecommendationItem
                priority="success"
                text="No active incidents. All systems nominal."
                darkMode={darkMode}
              />
            )}
          </div>
        </div>

        {/* Resource Status */}
        <div className={`p-4 rounded-lg ${darkMode ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
          <h3 className={`text-sm font-medium flex items-center gap-2 mb-3 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            <BarChart3 className="w-4 h-4" />
            Resource Status
          </h3>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className={`text-xs ${darkMode ? 'text-slate-300' : 'text-gray-600'}`}>
                  Available
                </span>
                <span className={`text-xs ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                  {stats.availableResources}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-600 overflow-hidden">
                <div 
                  className="h-full rounded-full bg-green-500"
                  style={{ 
                    width: `${resources.length > 0 
                      ? (stats.availableResources / resources.length) * 100 
                      : 0}%` 
                  }}
                />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className={`text-xs ${darkMode ? 'text-slate-300' : 'text-gray-600'}`}>
                  Deployed
                </span>
                <span className={`text-xs ${darkMode ? 'text-orange-400' : 'text-orange-600'}`}>
                  {stats.deployedResources}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-600 overflow-hidden">
                <div 
                  className="h-full rounded-full bg-orange-500"
                  style={{ 
                    width: `${resources.length > 0 
                      ? (stats.deployedResources / resources.length) * 100 
                      : 0}%` 
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Stat Card Component
function StatCard({ icon: Icon, label, value, color, bgColor, darkMode }) {
  return (
    <div className={`p-3 rounded-lg ${darkMode ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
      <div className={`w-8 h-8 rounded-lg ${bgColor} flex items-center justify-center mb-2`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        {value}
      </p>
      <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
        {label}
      </p>
    </div>
  )
}

// Recommendation Item Component
function RecommendationItem({ priority, text, darkMode }) {
  const colors = {
    high: 'border-red-500 bg-red-500/10',
    medium: 'border-yellow-500 bg-yellow-500/10',
    info: 'border-blue-500 bg-blue-500/10',
    success: 'border-green-500 bg-green-500/10'
  }

  return (
    <div className={`p-2 rounded border-l-2 ${colors[priority]}`}>
      <p className={`text-xs ${darkMode ? 'text-slate-300' : 'text-gray-600'}`}>
        {text}
      </p>
    </div>
  )
}
