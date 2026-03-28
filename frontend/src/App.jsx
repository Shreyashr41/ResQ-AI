import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import TopBar from './components/TopBar'
import IncidentFeed from './components/IncidentFeed'
import MapView from './components/MapView'
import AIInsights from './components/AIInsights'
import IncidentDetail from './components/IncidentDetail'
import { fetchIncidents, fetchResources } from './services/api'

const SOCKET_URL = 'http://localhost:5000'

function App() {
  const [darkMode, setDarkMode] = useState(true)
  const [incidents, setIncidents] = useState([])
  const [resources, setResources] = useState([])
  const [selectedIncident, setSelectedIncident] = useState(null)
  const [filters, setFilters] = useState({ severity: '', type: '', status: '' })
  const [searchQuery, setSearchQuery] = useState('')
  const [showHeatmap, setShowHeatmap] = useState(false)
  const [socket, setSocket] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    })

    newSocket.on('connect', () => {
      console.log('Connected to server')
      newSocket.emit('subscribe:incidents')
      newSocket.emit('subscribe:resources')
    })

    newSocket.on('incident:created', (incident) => {
      setIncidents(prev => [incident, ...prev])
    })

    newSocket.on('incident:updated', (updated) => {
      setIncidents(prev => 
        prev.map(inc => inc._id === updated._id ? updated : inc)
      )
      if (selectedIncident?._id === updated._id) {
        setSelectedIncident(updated)
      }
    })

    newSocket.on('incident:deleted', (id) => {
      setIncidents(prev => prev.filter(inc => inc._id !== id))
      if (selectedIncident?._id === id) {
        setSelectedIncident(null)
      }
    })

    newSocket.on('resource:updated', (updated) => {
      setResources(prev =>
        prev.map(res => res._id === updated._id ? updated : res)
      )
    })

    newSocket.on('resource:location', (data) => {
      setResources(prev =>
        prev.map(res => 
          res._id === data.id 
            ? { ...res, location: data.location, status: data.status }
            : res
        )
      )
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
  }, [])

  // Load initial data
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [incidentsData, resourcesData] = await Promise.all([
        fetchIncidents(),
        fetchResources()
      ])
      setIncidents(incidentsData)
      setResources(resourcesData)
    } catch (error) {
      console.error('Error loading data:', error)
    }
    setIsLoading(false)
  }

  // Apply dark mode class to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Filter incidents
  const filteredIncidents = incidents.filter(incident => {
    if (filters.severity && incident.severity !== filters.severity) return false
    if (filters.type && incident.type !== filters.type) return false
    if (filters.status && incident.status !== filters.status) return false
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        incident.title?.toLowerCase().includes(query) ||
        incident.description?.toLowerCase().includes(query) ||
        incident.location?.address?.toLowerCase().includes(query)
      )
    }
    return true
  })

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-slate-900' : 'bg-gray-100'}`}>
      {/* Top Bar */}
      <TopBar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filters={filters}
        setFilters={setFilters}
        showHeatmap={showHeatmap}
        setShowHeatmap={setShowHeatmap}
        incidentCount={filteredIncidents.length}
      />

      {/* Main Content */}
      <div className="flex h-[calc(100vh-64px)]">
        {/* Left Panel - Incident Feed */}
        <div className="w-80 border-r border-slate-700/50 overflow-hidden flex flex-col">
          <IncidentFeed
            incidents={filteredIncidents}
            selectedIncident={selectedIncident}
            onSelectIncident={setSelectedIncident}
            isLoading={isLoading}
            darkMode={darkMode}
          />
        </div>

        {/* Center - Map */}
        <div className="flex-1 relative">
          <MapView
            incidents={filteredIncidents}
            resources={resources}
            selectedIncident={selectedIncident}
            onSelectIncident={setSelectedIncident}
            showHeatmap={showHeatmap}
            darkMode={darkMode}
          />
        </div>

        {/* Right Panel - AI Insights or Incident Detail */}
        <div className="w-96 border-l border-slate-700/50 overflow-hidden">
          {selectedIncident ? (
            <IncidentDetail
              incident={selectedIncident}
              resources={resources}
              onClose={() => setSelectedIncident(null)}
              onUpdate={loadData}
              darkMode={darkMode}
            />
          ) : (
            <AIInsights
              incidents={filteredIncidents}
              resources={resources}
              darkMode={darkMode}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
