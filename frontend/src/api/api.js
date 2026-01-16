/**
 * API client for backend communication.
 * This module handles all HTTP requests to the FastAPI backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

/**
 * Get authentication token from Supabase session.
 * @returns {Promise<string|null>} JWT token or null if not authenticated
 */
async function getAuthToken() {
  const { supabase } = await import('../supabaseClient.js')
  const { data: { session } } = await supabase.auth.getSession()
  return session?.access_token || null
}

/**
 * Make an authenticated API request.
 * Automatically adds JWT token from Supabase session to Authorization header.
 * 
 * @param {string} endpoint - API endpoint (without base URL)
 * @param {object} options - Fetch options (method, body, etc.)
 * @returns {Promise<Response>} Fetch response
 * @throws {Error} If request fails or authentication is required but token is missing
 */
async function apiRequest(endpoint, options = {}) {
  const token = await getAuthToken()
  
  // All protected endpoints require JWT token
  if (!token) {
    throw new Error('Authentication required. Please log in.')
  }
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }
  
  // Extract JWT from Authorization: Bearer <token> format
  // Add Authorization header with Bearer token
  headers['Authorization'] = `Bearer ${token}`
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })
  
  if (!response.ok) {
    // Handle authentication errors
    if (response.status === 401) {
      const error = await response.json().catch(() => ({ detail: 'Authentication failed' }))
      throw new Error(error.detail || 'Invalid or expired token. Please log in again.')
    }
    
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail || `HTTP error! status: ${response.status}`)
  }
  
  return response.json()
}

/**
 * Get weather for a city.
 * @param {string} city - City name
 * @param {string} units - Temperature units (metric/imperial)
 * @returns {Promise<object>} Weather data
 */
export async function getWeather(city, units = 'metric') {
  return apiRequest(`/api/weather?city=${encodeURIComponent(city)}&units=${units}`)
}

/**
 * Create a new favorite location.
 * @param {object} favoriteData - Favorite data {city, country?, notes?}
 * @returns {Promise<object>} Created favorite
 */
export async function createFavorite(favoriteData) {
  return apiRequest('/api/favorites', {
    method: 'POST',
    body: JSON.stringify(favoriteData),
  })
}

/**
 * Get all favorites for the current user.
 * @returns {Promise<Array>} List of favorites
 */
export async function getFavorites() {
  return apiRequest('/api/favorites')
}

/**
 * Delete a favorite by ID.
 * @param {number} favoriteId - Favorite ID to delete
 * @returns {Promise<object>} Success message
 */
export async function deleteFavorite(favoriteId) {
  return apiRequest(`/api/favorites/${favoriteId}`, {
    method: 'DELETE',
  })
}
