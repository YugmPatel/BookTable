import React, { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
  FiArrowLeft,
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiStar,
} from "react-icons/fi"
import { FaUtensils, FaCity, FaChair } from "react-icons/fa"
import MapComponent from "../components/MapComponent"
import NavBar from "../components/NavBar"
import axios from "axios"
import { getApiUrl } from "../config/api"
import "../styles/RestaurantDetailPage.css"

const RestaurantDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedDate, setSelectedDate] = useState("")
  const [partySize, setPartySize] = useState(2)

  // Set default date to today
  useEffect(() => {
    const today = new Date()
    const formattedDate = today.toISOString().split("T")[0]
    setSelectedDate(formattedDate)
  }, [])

  // Try to get restaurant data from sessionStorage if available
  useEffect(() => {
    // Check if we have the data in session storage
    const tryToGetFromSessionStorage = () => {
      try {
        const restaurantsData = sessionStorage.getItem("restaurantsData")
        if (restaurantsData) {
          const parsed = JSON.parse(restaurantsData)
          const foundRestaurant = parsed.find(
            (r) => r._id === id || r.id === id
          )
          if (foundRestaurant) {
            console.log("Found restaurant in session storage:", foundRestaurant)
            return foundRestaurant
          }
        }
      } catch (err) {
        console.error("Error reading from session storage:", err)
      }
      return null
    }

    // Create a dummy restaurant with the ID if all else fails
    const createDummyRestaurant = () => {
      return {
        _id: id,
        id: id,
        name: "Restaurant Details",
        cuisine: "Various cuisines",
        address: "Address will be shown when available",
        city: "City",
        phone: "Phone number not available",
        rating: 4.5,
        reviewCount: 0,
        openingHours: "09:00",
        closingHours: "21:00",
        description: "Details for this restaurant are being loaded.",
        latitude: 37.7749,
        longitude: -122.4194,
        image:
          "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=500",
      }
    }

    // Fetch restaurant details
    const fetchRestaurantDetails = async () => {
      try {
        setLoading(true)

        // Try different API endpoints
        const endpoints = [
          `/restaurants/${id}`,
          `/customer/restaurants/${id}`,
          `/manager/restaurants/${id}`,
        ]

        let success = false

        // Try each endpoint until one works
        for (const endpoint of endpoints) {
          try {
            const apiUrl = getApiUrl(endpoint)
            console.log(`Trying API endpoint: ${apiUrl}`)

            const response = await axios.get(apiUrl)
            if (response.data) {
              console.log("Restaurant data found:", response.data)
              setRestaurant(response.data)
              success = true
              break
            }
          } catch (endpointError) {
            console.log(`Endpoint ${endpoint} failed:`, endpointError.message)
          }
        }

        if (!success) {
          // If API calls fail, try session storage
          const storedRestaurant = tryToGetFromSessionStorage()

          if (storedRestaurant) {
            setRestaurant(storedRestaurant)
          } else {
            // Create a dummy restaurant as last resort
            console.log("Using dummy restaurant data")
            setRestaurant(createDummyRestaurant())
          }
        }

        setLoading(false)
      } catch (err) {
        console.error("All methods to fetch restaurant details failed:", err)

        // Try session storage as fallback
        const storedRestaurant = tryToGetFromSessionStorage()

        if (storedRestaurant) {
          setRestaurant(storedRestaurant)
          setLoading(false)
        } else {
          // Create dummy restaurant as last resort
          console.log("Using dummy restaurant data after all failures")
          setRestaurant(createDummyRestaurant())
          setLoading(false)
        }
      }
    }

    if (id) {
      fetchRestaurantDetails()
    }
  }, [id])

  const handleBook = () => {
    // Navigate to booking page with restaurant details
    navigate(
      `/booking-confirmation?restaurantId=${id}&date=${selectedDate}&partySize=${partySize}`
    )
  }

  const handleGoBack = () => {
    navigate(-1)
  }

  if (loading) {
    return (
      <div className="restaurant-detail-page">
        <NavBar />
        <div className="restaurant-detail-container">
          <div className="loading-indicator">Loading restaurant details...</div>
        </div>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="restaurant-detail-page">
        <NavBar />
        <div className="restaurant-detail-container">
          <div className="error-message">
            {error || "Restaurant not found. Please try again later."}
          </div>
          <button className="back-button" onClick={handleGoBack}>
            <FiArrowLeft /> Back to Restaurants
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="restaurant-detail-page">
      <NavBar />
      <div className="detail-header">
        <button className="back-button" onClick={handleGoBack}>
          <FiArrowLeft /> Back to Restaurants
        </button>
        <h1>{restaurant.name}</h1>
      </div>

      <div className="restaurant-detail-container">
        {/* Left side - Restaurant details */}
        <div className="restaurant-info-section">
          <div className="restaurant-image-container">
            <img
              src={
                restaurant.image ||
                "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=500"
              }
              alt={restaurant.name}
              className="restaurant-main-image"
            />
          </div>

          <div className="details-card">
            <div className="restaurant-header">
              <h2>{restaurant.name}</h2>
              <div className="rating-container">
                <FiStar className="star-icon" />
                <span>{restaurant.rating || "4.5"}</span>
                <span className="review-count">
                  ({restaurant.reviewCount || "0"} reviews)
                </span>
              </div>
            </div>

            <div className="detail-row">
              <FaUtensils className="detail-icon" />
              <span>
                <strong>Cuisine:</strong>{" "}
                {restaurant.cuisine || "Various cuisines"}
              </span>
            </div>

            <div className="detail-row">
              <FiMapPin className="detail-icon" />
              <span>
                <strong>Address:</strong>{" "}
                {restaurant.address || "Address not available"}
              </span>
            </div>

            <div className="detail-row">
              <FaCity className="detail-icon" />
              <span>
                <strong>City:</strong> {restaurant.city || "City not available"}
              </span>
            </div>

            <div className="detail-row">
              <FiPhone className="detail-icon" />
              <span>
                <strong>Phone:</strong>{" "}
                {restaurant.phone || "Phone not available"}
              </span>
            </div>

            {restaurant.email && (
              <div className="detail-row">
                <FiMail className="detail-icon" />
                <span>
                  <strong>Email:</strong> {restaurant.email}
                </span>
              </div>
            )}

            <div className="detail-row">
              <FiClock className="detail-icon" />
              <span>
                <strong>Hours:</strong>{" "}
                {restaurant.openingHours || restaurant.opening_hours || "09:00"}{" "}
                -{" "}
                {restaurant.closingHours || restaurant.closing_hours || "21:00"}
              </span>
            </div>

            <div className="detail-row">
              <FaChair className="detail-icon" />
              <span>
                <strong>Table Configuration:</strong>{" "}
                {restaurant.tableConfig ||
                  restaurant.table_config ||
                  "Various sizes"}
              </span>
            </div>
          </div>

          {restaurant.description && (
            <div className="details-card">
              <h3>About {restaurant.name}</h3>
              <p className="restaurant-description">{restaurant.description}</p>
            </div>
          )}

          <div className="booking-section">
            <h3>Make a Reservation</h3>
            <div className="booking-inputs">
              <div className="booking-field">
                <label>Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>

              <div className="booking-field">
                <label>Party Size</label>
                <select
                  value={partySize}
                  onChange={(e) => setPartySize(e.target.value)}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((size) => (
                    <option key={size} value={size}>
                      {size} {size === 1 ? "person" : "people"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button className="book-now-button" onClick={handleBook}>
              Book Now
            </button>
          </div>
        </div>

        {/* Right side - Map */}
        <div className="restaurant-map-section">
          <h3>Location</h3>
          <div className="map-container">
            <MapComponent
              restaurantLocation={{
                latitude: restaurant.latitude || 37.7749,
                longitude: restaurant.longitude || -122.4194,
              }}
              isDetailPage={true}
              singleRestaurant={restaurant}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default RestaurantDetailPage
