import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import "./styles/index.css"
import "./styles/App.css"
// Import the setupAxios function to configure axios globally
import { setupAxios } from "./config/api"

/**
 * NOTE: CORS Configuration
 * If you're experiencing CORS issues with the backend API, you'll need to ensure:
 *
 * 1. The backend has proper CORS headers:
 *    - Access-Control-Allow-Origin: http://localhost:3000
 *    - Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
 *    - Access-Control-Allow-Headers: Content-Type, Authorization
 *
 * 2. For API requests that don't require authentication:
 *    - Use: axios.get(url, { requiresAuth: false })
 *    - Include user_id as a query parameter: ?user_id=${userId}
 *    - Set withCredentials: false
 */

// Initialize axios with default configuration
setupAxios()

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
