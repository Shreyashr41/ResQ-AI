/**
 * API Service
 * Handles all HTTP requests to the backend
 * Falls back to mock data if backend is unavailable
 */

import axios from 'axios'
import { mockIncidents, mockResources } from '../data/mockData'

const API_BASE = 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 5000
})

// Track if we're using mock data
let usingMockData = false

// Incidents
export const fetchIncidents = async (params = {}) => {
  try {
    const response = await api.get('/incidents', { params })
    usingMockData = false
    return response.data.data || []
  } catch (error) {
    console.log('Backend unavailable, using mock data')
    usingMockData = true
    return mockIncidents
  }
}

export const fetchIncidentById = async (id) => {
  const response = await api.get(`/incidents/${id}`)
  return response.data.data
}

export const createIncident = async (incidentData) => {
  const response = await api.post('/incidents', incidentData)
  return response.data.data
}

export const updateIncidentStatus = async (id, status) => {
  const response = await api.put(`/incidents/${id}/status`, { status })
  return response.data.data
}

export const deleteIncident = async (id) => {
  await api.delete(`/incidents/${id}`)
}

export const fetchIncidentStats = async () => {
  const response = await api.get('/incidents/stats')
  return response.data.data
}

// Resources
export const fetchResources = async (params = {}) => {
  try {
    const response = await api.get('/resources', { params })
    return response.data.data || []
  } catch (error) {
    console.log('Backend unavailable, using mock resources')
    return mockResources
  }
}

export const fetchResourceById = async (id) => {
  const response = await api.get(`/resources/${id}`)
  return response.data.data
}

export const createResource = async (resourceData) => {
  const response = await api.post('/resources', resourceData)
  return response.data.data
}

export const updateResourceStatus = async (id, status) => {
  const response = await api.put(`/resources/${id}/status`, { status })
  return response.data.data
}

export const updateResourceLocation = async (id, location) => {
  const response = await api.put(`/resources/${id}/location`, location)
  return response.data.data
}

export const fetchResourceStats = async () => {
  const response = await api.get('/resources/stats')
  return response.data.data
}

// Assignments
export const assignResource = async (incidentId, resourceId, notes = '') => {
  const response = await api.post('/assignments', { incidentId, resourceId, notes })
  return response.data.data
}

export const getRecommendations = async (incidentId) => {
  const response = await api.get(`/assignments/recommend/${incidentId}`)
  return response.data.data
}

// AI Services
export const analyzeSeverity = async (description, type, peopleAffected) => {
  const response = await api.post('/ai/severity', { description, type, peopleAffected })
  return response.data.data
}

export const processNLP = async (text) => {
  const response = await api.post('/ai/nlp', { text })
  return response.data.data
}

export const clusterIncidents = async (eps = 0.01, minSamples = 2) => {
  const response = await api.post('/ai/cluster', { eps, minSamples })
  return response.data.data
}

export const checkAIHealth = async () => {
  try {
    const response = await api.get('/ai/health')
    return response.data.success
  } catch {
    return false
  }
}

export default api
