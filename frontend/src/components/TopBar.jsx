/**
 * TopBar Component
 * Contains search, filters, and theme toggle
 */

import { Search, Filter, Sun, Moon, MapPin, Activity, Layers } from 'lucide-react'

export default function TopBar({
  darkMode,
  setDarkMode,
  searchQuery,
  setSearchQuery,
  filters,
  setFilters,
  showHeatmap,
  setShowHeatmap,
  incidentCount
}) {
  return (
    <header className={`h-16 flex items-center justify-between px-4 border-b ${
      darkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white border-gray-200'
    } backdrop-blur-lg`}>
      {/* Logo & Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            ResQ-AI
          </h1>
          <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
            Disaster Intelligence Dashboard
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex items-center gap-4 flex-1 max-w-2xl mx-8">
        {/* Search */}
        <div className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg ${
          darkMode ? 'bg-slate-700/50' : 'bg-gray-100'
        }`}>
          <Search className={`w-4 h-4 ${darkMode ? 'text-slate-400' : 'text-gray-500'}`} />
          <input
            type="text"
            placeholder="Search incidents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`flex-1 bg-transparent outline-none text-sm ${
              darkMode ? 'text-white placeholder-slate-400' : 'text-gray-900 placeholder-gray-500'
            }`}
          />
        </div>

        {/* Severity Filter */}
        <select
          value={filters.severity}
          onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
          className={`px-3 py-2 rounded-lg text-sm outline-none cursor-pointer ${
            darkMode 
              ? 'bg-slate-700/50 text-white border-slate-600' 
              : 'bg-gray-100 text-gray-900'
          }`}
        >
          <option value="">All Severity</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        {/* Type Filter */}
        <select
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          className={`px-3 py-2 rounded-lg text-sm outline-none cursor-pointer ${
            darkMode 
              ? 'bg-slate-700/50 text-white border-slate-600' 
              : 'bg-gray-100 text-gray-900'
          }`}
        >
          <option value="">All Types</option>
          <option value="fire">Fire</option>
          <option value="flood">Flood</option>
          <option value="accident">Accident</option>
          <option value="earthquake">Earthquake</option>
          <option value="medical">Medical</option>
          <option value="hazmat">Hazmat</option>
        </select>

        {/* Status Filter */}
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className={`px-3 py-2 rounded-lg text-sm outline-none cursor-pointer ${
            darkMode 
              ? 'bg-slate-700/50 text-white border-slate-600' 
              : 'bg-gray-100 text-gray-900'
          }`}
        >
          <option value="">All Status</option>
          <option value="reported">Reported</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="responding">Responding</option>
          <option value="on-scene">On Scene</option>
          <option value="contained">Contained</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Active Incidents Counter */}
        <div className={`px-3 py-1.5 rounded-lg flex items-center gap-2 ${
          darkMode ? 'bg-red-500/20' : 'bg-red-100'
        }`}>
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className={`text-sm font-medium ${
            darkMode ? 'text-red-400' : 'text-red-600'
          }`}>
            {incidentCount} Active
          </span>
        </div>

        {/* Heatmap Toggle */}
        <button
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={`p-2 rounded-lg transition-colors ${
            showHeatmap
              ? 'bg-blue-500 text-white'
              : darkMode 
                ? 'bg-slate-700/50 text-slate-400 hover:text-white' 
                : 'bg-gray-100 text-gray-600 hover:text-gray-900'
          }`}
          title="Toggle Heatmap"
        >
          <Layers className="w-5 h-5" />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`p-2 rounded-lg transition-colors ${
            darkMode 
              ? 'bg-slate-700/50 text-slate-400 hover:text-white' 
              : 'bg-gray-100 text-gray-600 hover:text-gray-900'
          }`}
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </header>
  )
}
