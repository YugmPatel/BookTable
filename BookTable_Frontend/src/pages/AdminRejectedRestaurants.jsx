// src/pages/AdminRejectedRestaurants.jsx
import React, { useState, useEffect } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  FiXCircle,
  FiEye,
  FiAlertCircle,
  FiRefreshCw,
  FiMapPin,
  FiPhone,
  FiMail,
  FiCalendar,
  FiUser,
} from "react-icons/fi"
import { MdRestaurant, MdDescription } from "react-icons/md"
import AdminNavBar from "../components/AdminNavBar"
import "../styles/AdminRejectedRestaurants.css"

const AdminRejectedRestaurants = () => {
  const navigate = useNavigate()
  const [rejectedRestaurants, setRejectedRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null)
  const [showReconsiderModal, setShowReconsiderModal] = useState(false)
  const [reconsiderNote, setReconsiderNote] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortOption, setSortOption] = useState("date")

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("auth_token")
    const role = localStorage.getItem("role")

    if (!token || role !== "admin") {
      navigate("/login")
      return
    }

    fetchRejectedRestaurants()
  }, [navigate])

  const fetchRejectedRestaurants = async () => {
    try {
      setLoading(true)
      setError(null)

      const API_BASE =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
      const response = await axios.get(
        `${API_BASE}/api/admin/rejected-restaurants`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      )

      console.log("Rejected restaurants data:", response.data)

      // Debug: Log the structure of the first restaurant to understand its format
      if (response.data && response.data.length > 0) {
        console.log(
          "First restaurant structure:",
          JSON.stringify(response.data[0], null, 2)
        )
      }

      // Transform the data to match our component's expected format
      const formattedData = response.data
        .map((restaurant) => {
          // Handle the case where restaurant might be undefined or null
          if (!restaurant) return null

          // Format address properly - handle if it's an object or string
          let formattedAddress = "No address provided"
          if (restaurant.address) {
            if (typeof restaurant.address === "object") {
              // Handle address as an object with properties
              const addressParts = []
              if (restaurant.address.street)
                addressParts.push(restaurant.address.street)
              if (restaurant.address.city)
                addressParts.push(restaurant.address.city)
              if (restaurant.address.state)
                addressParts.push(restaurant.address.state)
              if (restaurant.address.zip)
                addressParts.push(restaurant.address.zip)
              formattedAddress = addressParts.join(", ")
            } else {
              // Handle address as a string
              formattedAddress = restaurant.address
              if (restaurant.city) formattedAddress += `, ${restaurant.city}`
            }
          } else if (restaurant.city) {
            formattedAddress = restaurant.city
          }

          // Format cuisine properly - handle if it's an object or array
          let formattedCuisine = "Not specified"
          if (restaurant.cuisine) {
            if (
              typeof restaurant.cuisine === "object" &&
              !Array.isArray(restaurant.cuisine)
            ) {
              // Handle cuisine as an object
              formattedCuisine = JSON.stringify(restaurant.cuisine)
            } else if (Array.isArray(restaurant.cuisine)) {
              // Handle cuisine as an array
              formattedCuisine = restaurant.cuisine.join(", ")
            } else {
              // Handle cuisine as a string
              formattedCuisine = restaurant.cuisine
            }
          }

          // Format description properly
          let formattedDescription = "No description provided"
          if (restaurant.description) {
            if (typeof restaurant.description === "object") {
              formattedDescription = JSON.stringify(restaurant.description)
            } else {
              formattedDescription = restaurant.description
            }
          }

          return {
            id: restaurant._id || "",
            name: restaurant.name || "Unnamed Restaurant",
            address: formattedAddress,
            description: formattedDescription,
            cuisine: formattedCuisine,
            email: restaurant.email || "No email provided",
            phone: restaurant.phone || "No phone provided",
            owner: restaurant.manager_id || "Unknown",
            photos: formatPhotoPaths(restaurant.photos || [], API_BASE),
            rejectedDate: restaurant.updated_at
              ? new Date(restaurant.updated_at).toLocaleDateString()
              : "Unknown",
            rejectionReason:
              restaurant.rejection_reason || "No reason provided",
            openingHours: restaurant.opening_hours || "09:00",
            closingHours: restaurant.closing_hours || "21:00",
          }
        })
        .filter(Boolean) // Remove any null entries

      setRejectedRestaurants(formattedData)
    } catch (error) {
      console.error("Failed to fetch rejected restaurants:", error)
      setError("Failed to load rejected restaurants. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  // Helper function to format photo paths
  const formatPhotoPaths = (photos, baseUrl) => {
    if (!photos || !Array.isArray(photos)) return []

    return photos
      .map((photo) => {
        if (!photo) return null

        // Check if the photo already has a full URL
        if (photo.startsWith("http")) {
          return photo
        }

        // Handle different path formats
        if (photo.includes("uploads/restaurants")) {
          // If the path already includes the uploads directory
          return `${baseUrl}/${photo}`
        } else {
          // Otherwise, construct the full path
          return `${baseUrl}/uploads/restaurants/${photo}`
        }
      })
      .filter(Boolean) // Remove any null entries
  }

  const handleViewDetails = (id) => {
    navigate(`/admin/restaurant/${id}`)
  }

  const openReconsiderModal = (id) => {
    setSelectedRestaurantId(id)
    setReconsiderNote("")
    setShowReconsiderModal(true)
  }

  const handleReconsider = async () => {
    if (!selectedRestaurantId) return

    try {
      const API_BASE =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
      await axios.post(
        `${API_BASE}/api/admin/reconsider-restaurant`,
        {
          restaurant_id: selectedRestaurantId,
          note: reconsiderNote,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
            "Content-Type": "application/json",
          },
        }
      )

      // Close modal and refresh the list
      setShowReconsiderModal(false)
      setReconsiderNote("")
      fetchRejectedRestaurants()
    } catch (error) {
      console.error("Failed to reconsider restaurant:", error)
      alert("Failed to reconsider restaurant. Please try again.")
    }
  }

  // Filter restaurants based on search query
  const filteredRestaurants = rejectedRestaurants.filter(
    (restaurant) =>
      restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.rejectionReason
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
  )

  // Sort restaurants based on selected option
  const sortedRestaurants = [...filteredRestaurants].sort((a, b) => {
    switch (sortOption) {
      case "name":
        return a.name.localeCompare(b.name)
      case "date":
        return new Date(b.rejectedDate) - new Date(a.rejectedDate)
      case "cuisine":
        return a.cuisine.localeCompare(b.cuisine)
      default:
        return 0
    }
  })

  // Helper function to truncate text
  const truncateText = (text, maxLength) => {
    if (!text) return ""
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text
  }

  return (
    <div className="admin-approved-page">
      <AdminNavBar />
      <div className="admin-content">
        <div className="admin-header">
          <h1>Rejected Restaurants</h1>
          <p>Review and manage restaurants that have been rejected</p>
        </div>

        {error && (
          <div className="error-message">
            <FiAlertCircle />
            <span>{error}</span>
          </div>
        )}

        {/* Search and filter controls */}
        <div className="admin-controls">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search by name, cuisine, location, or rejection reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="sort-container">
            <label htmlFor="sort">Sort by:</label>
            <select
              id="sort"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="sort-select"
            >
              <option value="date">Rejection Date</option>
              <option value="name">Name</option>
              <option value="cuisine">Cuisine</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading rejected restaurants...</p>
          </div>
        ) : (
          <>
            {sortedRestaurants.length === 0 ? (
              <div className="no-restaurants">
                <FiAlertCircle size={48} />
                <h2>No Rejected Restaurants</h2>
                <p>There are no rejected restaurants at this time.</p>
              </div>
            ) : (
              <div className="restaurants-grid">
                {sortedRestaurants.map((restaurant) => (
                  <div key={restaurant.id} className="restaurant-card">
                    <div className="restaurant-badge rejected">
                      <FiXCircle className="status-icon" />
                      <span>Rejected</span>
                    </div>

                    <div className="restaurant-image">
                      <img
                        src={
                          restaurant.photos && restaurant.photos.length > 0
                            ? restaurant.photos[0]
                            : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1470&auto=format&fit=crop"
                        }
                        alt={restaurant.name}
                        onError={(e) => {
                          e.target.onerror = null
                          e.target.src =
                            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1470&auto=format&fit=crop"
                        }}
                      />
                    </div>

                    <div className="restaurant-content">
                      <h3 className="restaurant-name">{restaurant.name}</h3>

                      <div className="rejection-reason">
                        <span className="reason-label">
                          Reason for Rejection:
                        </span>
                        <p className="reason-text">
                          {restaurant.rejectionReason}
                        </p>
                      </div>

                      <div className="restaurant-meta">
                        <div className="meta-item">
                          <MdRestaurant className="meta-icon" />
                          <span>{restaurant.cuisine}</span>
                        </div>

                        <div className="meta-item">
                          <FiMapPin className="meta-icon" />
                          <span>{truncateText(restaurant.address, 40)}</span>
                        </div>

                        <div className="meta-item">
                          <FiPhone className="meta-icon" />
                          <span>{restaurant.phone}</span>
                        </div>

                        <div className="meta-item">
                          <FiCalendar className="meta-icon" />
                          <span>Rejected: {restaurant.rejectedDate}</span>
                        </div>
                      </div>

                      <div className="restaurant-description">
                        <MdDescription className="description-icon" />
                        <p>{truncateText(restaurant.description, 120)}</p>
                      </div>

                      <div className="restaurant-footer">
                        <div className="restaurant-actions">
                          <button
                            className="action-button view-button"
                            onClick={() => handleViewDetails(restaurant.id)}
                          >
                            <FiEye />
                            <span>View Details</span>
                          </button>

                          <button
                            className="action-button reconsider-button"
                            onClick={() => openReconsiderModal(restaurant.id)}
                          >
                            <FiRefreshCw />
                            <span>Reconsider</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Reconsider modal */}
        {showReconsiderModal && (
          <div className="modal-overlay">
            <div className="reconsider-modal">
              <h3>Reconsider Restaurant</h3>
              <p>
                You're about to reconsider this restaurant and move it back to
                pending status. Please provide any notes for your decision:
              </p>
              <textarea
                value={reconsiderNote}
                onChange={(e) => setReconsiderNote(e.target.value)}
                placeholder="Enter your notes about reconsideration (optional)..."
              />
              <div className="modal-actions">
                <button
                  className="cancel"
                  onClick={() => setShowReconsiderModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="confirm-reconsider"
                  onClick={handleReconsider}
                >
                  Confirm Reconsideration
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminRejectedRestaurants
