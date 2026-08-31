/**
 * API configuration file
 * Contains the base URL for all API requests
 */
import axios from "axios"

// Base API URL
export const API_BASE = "http://localhost:8000/api"

// Auth API endpoint
export const AUTH_API = `${API_BASE}/auth`

// Manager API endpoint
export const MANAGER_API = `${API_BASE}/manager`

// Admin API endpoint
export const ADMIN_API = `${API_BASE}/admin`

// Helper function to construct full API URLs
export const getApiUrl = (endpoint) => {
  // Add the API prefix to all endpoints
  const prefixedEndpoint = `${
    endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  }`

  return `${API_BASE}${prefixedEndpoint}`
}

// Configure axios with defaults for the application
export const setupAxios = () => {
  // Set default base URL
  axios.defaults.baseURL = API_BASE

  // Set default headers
  axios.defaults.headers.common["Content-Type"] = "application/json"

  // Disable withCredentials by default to avoid CORS preflight issues
  axios.defaults.withCredentials = false

  // Add authorization header interceptor to only add when needed
  axios.interceptors.request.use(
    (config) => {
      // Only add Authorization header if explicitly requested
      if (config.requiresAuth !== false) {
        const token = localStorage.getItem("auth_token")
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
      }
      return config
    },
    (error) => Promise.reject(error)
  )

  // Add interceptor to handle 401 Unauthorized errors
  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        // Redirect to login if unauthorized
        console.warn("Unauthorized access, redirecting to login")
        localStorage.removeItem("auth_token")
        localStorage.removeItem("user_id")
        localStorage.removeItem("role")
        window.location.href = "/login"
      }
      return Promise.reject(error)
    }
  )

  return axios
}

// Create a pre-configured axios instance
export const api = setupAxios()
