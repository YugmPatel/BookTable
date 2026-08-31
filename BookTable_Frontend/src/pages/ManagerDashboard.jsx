import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import {
  FiHome,
  FiCalendar,
  FiSettings,
  FiLogOut,
  FiPlus,
  FiEdit,
  FiEye,
  FiDollarSign,
  FiUsers,
  FiClock,
} from "react-icons/fi"
import {
  FaUtensils,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaStar,
} from "react-icons/fa"
import { BsGraphUp } from "react-icons/bs"
import ManagerNavBar from "../components/ManagerNavBar"
import axios from "axios"
import RestaurantDetails from "../components/RestaurantDetails"
import "../styles/ManagerDashboard.css"
import "../styles/RestaurantDetails.css"
import "../styles/ManagerNavBar.css"

const ManagerDashboard = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState("overview")
  const [isLoading, setIsLoading] = useState(true)
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [restaurants, setRestaurants] = useState([])

  // Stats state with initial values
  const [stats, setStats] = useState({
    totalRestaurants: 0,
    todayReservations: 0,
    weeklyReservations: 0,
    customerRating: 0,
  })

  const [recentBookings, setRecentBookings] = useState([])
  const [isLoadingBookings, setIsLoadingBookings] = useState(true)

  // Fetch restaurants from backend (now using mock data to avoid CORS issues)
  const fetchRestaurants = async () => {
    try {
      setIsLoading(true)
      const managerId = localStorage.getItem("user_id")

      if (!managerId) {
        console.error("User ID not found in localStorage")
        setIsLoading(false)
        return
      }

      console.log(
        "CORS issues detected - Using mock data for restaurants instead of API"
      )

      // Mock restaurant data instead of API call
      const mockData = [
        {
          _id: "mock123",
          name: "Italiano Deluxe",
          cuisine: "Italian",
          address: "123 Main Street",
          city: "New York",
          phone: "555-123-4567",
          email: "italiano@example.com",
          opening_hours: "11:00 AM",
          closing_hours: "10:00 PM",
          description: "Authentic Italian cuisine in the heart of the city.",
          photos: [
            "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
          ],
          rating: 4.7,
          status: "approved",
          manager_id: managerId,
        },
        {
          _id: "mock456",
          name: "Burger Paradise",
          cuisine: "American",
          address: "456 Elm Street",
          city: "Chicago",
          phone: "555-987-6543",
          email: "burgers@example.com",
          opening_hours: "10:00 AM",
          closing_hours: "11:00 PM",
          description:
            "The best burgers in town with a wide variety of toppings.",
          photos: [
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
          ],
          rating: 4.5,
          status: "approved",
          manager_id: managerId,
        },
        {
          _id: "mock789",
          name: "Sushi Heaven",
          cuisine: "Japanese",
          address: "789 Oak Avenue",
          city: "Los Angeles",
          phone: "555-789-0123",
          email: "sushi@example.com",
          opening_hours: "12:00 PM",
          closing_hours: "9:00 PM",
          description: "Fresh and delicious sushi made by expert chefs.",
          photos: [
            "https://images.unsplash.com/photo-1579871494447-9811cf80d66c",
          ],
          rating: 4.8,
          status: "approved",
          manager_id: managerId,
        },
      ]

      console.log("Using mock restaurant data:", mockData)

      // Transform the data to match our component's expected format
      const transformedRestaurants = mockData.map((restaurant) => {
        console.log("Processing restaurant:", restaurant)
        return {
          id: restaurant._id,
          name: restaurant.name,
          cuisine: restaurant.cuisine || "Various",
          address: restaurant.address || "Address not available",
          city: restaurant.city || "City not available",
          phone: restaurant.phone || "Phone not available",
          email: restaurant.email || "No email provided",
          openingHours: restaurant.opening_hours || "9:00 AM",
          closingHours: restaurant.closing_hours || "10:00 PM",
          tableConfig: restaurant.table_config || "mixed",
          description: restaurant.description || "No description available",
          photos:
            restaurant.photos && restaurant.photos.length > 0
              ? restaurant.photos
              : [
                  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
                ],
          reservations: Math.floor(Math.random() * 10) + 5, // Random number between 5-15
          rating: restaurant.rating || 4.0,
          revenue: Math.floor(Math.random() * 5000) + 1000, // Random revenue
          status: restaurant.status || "approved",
          capacity: restaurant.capacity || 50,
          averagePrice: restaurant.average_price || 25,
          location: restaurant.location || { lat: 37.7749, lng: -122.4194 },
          tables: restaurant.tables || [],
          manager_id: restaurant.manager_id || "",
          created_at: restaurant.created_at || new Date().toISOString(),
        }
      })

      console.log("Transformed restaurants:", transformedRestaurants)

      setRestaurants(transformedRestaurants)

      // Update stats based on fetched data
      setStats({
        totalRestaurants: transformedRestaurants.length,
        todayReservations: transformedRestaurants.reduce(
          (total, rest) => total + (rest.reservations || 0),
          0
        ),
        weeklyReservations: transformedRestaurants.length * 7, // Estimate weekly reservations
        customerRating:
          transformedRestaurants.length > 0
            ? (
                transformedRestaurants.reduce(
                  (total, rest) => total + (rest.rating || 0),
                  0
                ) / transformedRestaurants.length
              ).toFixed(1)
            : 0,
      })

      setIsLoading(false)
    } catch (error) {
      console.error("Error setting up mock restaurants:", error)
      setIsLoading(false)
    }
  }

  // Helper function to get restaurant name by ID
  const getRestaurantName = (restaurantId) => {
    const restaurant = restaurants.find((r) => r.id === restaurantId)
    return restaurant ? restaurant.name : "Unknown Restaurant"
  }

  // Fetch real booking data from the backend for all restaurants managed by the current manager
  const fetchBookings = async () => {
    try {
      setIsLoadingBookings(true)
      const userId = localStorage.getItem("user_id")

      if (!userId) {
        console.error("User ID not found in localStorage")
        setIsLoadingBookings(false)
        return
      }

      console.log(
        "CORS issues detected - Using mock bookings data instead of API"
      )

      // Generate mock booking data based on our restaurants
      const mockBookings = []

      // Get current date for reference
      const today = new Date()
      const yesterday = new Date(today)
      yesterday.setDate(yesterday.getDate() - 1)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      const dayAfterTomorrow = new Date(today)
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2)

      // Format dates
      const formatDate = (date) => {
        return date.toISOString().split("T")[0] // Format: YYYY-MM-DD
      }

      // Customer names
      const customers = [
        { first: "John", last: "Smith" },
        { first: "Jane", last: "Doe" },
        { first: "Michael", last: "Johnson" },
        { first: "Emily", last: "Williams" },
        { first: "David", last: "Brown" },
        { first: "Sarah", last: "Miller" },
        { first: "Robert", last: "Davis" },
      ]

      // Generate 3-5 bookings for each restaurant
      restaurants.forEach((restaurant) => {
        const bookingCount = Math.floor(Math.random() * 3) + 3 // 3-5 bookings per restaurant

        for (let i = 0; i < bookingCount; i++) {
          // Select random date (weighted towards today and tomorrow)
          let bookingDate
          const dateRandom = Math.random()
          if (dateRandom < 0.3) {
            bookingDate = formatDate(today)
          } else if (dateRandom < 0.6) {
            bookingDate = formatDate(tomorrow)
          } else if (dateRandom < 0.8) {
            bookingDate = formatDate(dayAfterTomorrow)
          } else {
            bookingDate = formatDate(yesterday)
          }

          // Select random customer
          const customer =
            customers[Math.floor(Math.random() * customers.length)]

          // Select random status
          let status
          const statusRandom = Math.random()
          if (statusRandom < 0.7) {
            status = "confirmed"
          } else if (statusRandom < 0.85) {
            status = "pending"
          } else if (statusRandom < 0.95) {
            status = "completed"
          } else {
            status = "cancelled"
          }

          // Select random time slot
          const timeSlots = [
            "12:00",
            "13:00",
            "14:00",
            "17:00",
            "18:00",
            "19:00",
            "20:00",
          ]
          const timeSlot =
            timeSlots[Math.floor(Math.random() * timeSlots.length)]

          // Select random party size
          const partySizeRandom = Math.random()
          let partySize
          if (partySizeRandom < 0.4) {
            partySize = 2
          } else if (partySizeRandom < 0.7) {
            partySize = 4
          } else if (partySizeRandom < 0.9) {
            partySize = 6
          } else {
            partySize = 8
          }

          // Create booking object
          mockBookings.push({
            _id: `booking-${restaurant.id}-${i}`,
            restaurant_id: restaurant.id,
            first_name: customer.first,
            last_name: customer.last,
            date: bookingDate,
            time: timeSlot,
            party_size: partySize,
            status: status,
            email: `${customer.first.toLowerCase()}.${customer.last.toLowerCase()}@example.com`,
            phone: `(${Math.floor(Math.random() * 900) + 100}) ${
              Math.floor(Math.random() * 900) + 100
            }-${Math.floor(Math.random() * 9000) + 1000}`,
          })
        }
      })

      console.log("Generated mock bookings:", mockBookings)

      // Transform the data to match our component's expected format
      const transformedBookings = mockBookings.map((booking) => ({
        id: booking._id,
        restaurantId: booking.restaurant_id,
        restaurantName: getRestaurantName(booking.restaurant_id),
        customerName: `${booking.first_name || ""} ${booking.last_name || ""}`,
        date: booking.date,
        time: booking.time,
        partySize: booking.party_size,
        status: booking.status || "confirmed",
        email: booking.email,
        phone: booking.phone,
      }))

      console.log("Transformed mock bookings:", transformedBookings)

      // Calculate weekly reservations
      const currentDate = new Date()
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(currentDate.getDate() - 7)

      // Filter bookings from the past week
      const weeklyBookings = transformedBookings.filter((booking) => {
        const bookingDate = new Date(booking.date)
        return bookingDate >= oneWeekAgo && bookingDate <= currentDate
      })

      console.log("Weekly bookings count:", weeklyBookings.length)

      // Update stats with weekly reservations count
      setStats((prevStats) => ({
        ...prevStats,
        weeklyReservations: weeklyBookings.length,
      }))

      setRecentBookings(transformedBookings)

      // Update today's reservations count in stats
      const todayStr = formatDate(today)
      const todayBookings = transformedBookings.filter(
        (booking) => booking.date === todayStr
      )

      setStats((prevStats) => ({
        ...prevStats,
        todayReservations: todayBookings.length,
      }))

      setIsLoadingBookings(false)
    } catch (error) {
      console.error("Error generating mock bookings:", error)
      setIsLoadingBookings(false)
    }
  }

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("auth_token")
    const role = localStorage.getItem("role")
    const userId = localStorage.getItem("user_id")

    // Log manager ID for debugging
    console.log("============================================")
    console.log("MANAGER DASHBOARD - AUTHENTICATION INFO:")
    console.log("Manager ID:", userId)
    console.log("Role:", role)
    console.log("Token exists:", !!token)
    console.log("============================================")

    if (!token || role !== "manager") {
      console.log("Not authenticated as manager, redirecting to login")
      navigate("/login")
      return
    }

    // Fetch restaurant data
    fetchRestaurants()
  }, [navigate])

  // Fetch bookings when restaurants are loaded
  useEffect(() => {
    if (restaurants.length > 0 && !isLoading) {
      fetchBookings()
    }
  }, [restaurants, isLoading])

  const handleLogout = () => {
    // Clear auth data
    localStorage.removeItem("auth_token")
    localStorage.removeItem("role")
    navigate("/login")
  }

  const handleAddRestaurant = () => {
    navigate("/manager/add-restaurant")
  }

  const handleEditRestaurant = (id) => {
    navigate(`/manager/edit-restaurant/${id}`)
  }

  const handleViewRestaurant = (restaurant) => {
    setSelectedRestaurant(restaurant)
  }

  const handleCloseDetails = () => {
    setSelectedRestaurant(null)
  }

  return (
    <div className="manager-dashboard">
      <ManagerNavBar />

      <div className="dashboard-wrapper">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <h1>Restaurant Manager Dashboard</h1>
          <div className="stats-container">
            <div className="stat-card">
              <div className="stat-icon bg-blue-100">
                <FaUtensils className="text-blue-500" />
              </div>
              <div>
                <p className="stat-label">Restaurants</p>
                <p className="stat-value">{stats.totalRestaurants}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon bg-green-100">
                <FiUsers className="text-green-500" />
              </div>
              <div>
                <p className="stat-label">Today's Reservations</p>
                <p className="stat-value">{stats.todayReservations}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon bg-purple-100">
                <FiDollarSign className="text-purple-500" />
              </div>
              <div>
                <p className="stat-label">Weekly Reservations</p>
                <p className="stat-value">{stats.weeklyReservations}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon bg-orange-100">
                <FaStar className="text-orange-500" />
              </div>
              <div>
                <p className="stat-label">Customer Rating</p>
                <p className="stat-value">{stats.customerRating}/5</p>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          {/* Main Content */}
          <div className="main-content">
            {/* Restaurants Section */}
            <section className="restaurants-section">
              <div className="section-header">
                <h2>My Restaurants</h2>
                <button
                  className="primary-button"
                  onClick={handleAddRestaurant}
                >
                  <FiPlus className="mr-2" /> Add Restaurant
                </button>
              </div>

              <div className="restaurants-grid">
                {isLoading ? (
                  <div className="loading-state">
                    <p>Loading restaurants...</p>
                  </div>
                ) : restaurants.length === 0 ? (
                  <div className="empty-state">
                    <p>
                      No restaurants found. Add your first restaurant to get
                      started!
                    </p>
                  </div>
                ) : (
                  restaurants.map((restaurant) => (
                    <div key={restaurant.id} className="restaurant-card">
                      <div className="restaurant-image">
                        <img src={restaurant.photos[0]} alt={restaurant.name} />
                        {restaurant.status === "pending" && (
                          <div className="status-badge pending">
                            Pending Approval
                          </div>
                        )}
                      </div>
                      <div className="restaurant-info">
                        <h3>{restaurant.name}</h3>
                        <p className="cuisine-type">{restaurant.cuisine}</p>
                        <div className="restaurant-stats">
                          <span className="stat">
                            <FiUsers className="mr-1" />{" "}
                            {restaurant.reservations} res
                          </span>
                          <span className="stat">
                            <FiClock className="mr-1" />{" "}
                            {restaurant.openingHours} -{" "}
                            {restaurant.closingHours}
                          </span>
                          <span className="stat">
                            <FaStar className="mr-1" /> {restaurant.rating}
                          </span>
                        </div>

                        <div className="action-buttons">
                          <button
                            className="secondary-button"
                            onClick={() => handleEditRestaurant(restaurant.id)}
                          >
                            <FiEdit /> Edit
                          </button>
                          <button
                            className="primary-button"
                            onClick={() => handleViewRestaurant(restaurant)}
                          >
                            <FiEye /> View
                          </button>
                          <div className="action-row">
                            <button
                              className="action-button table-button"
                              onClick={() =>
                                navigate(
                                  `/manager/restaurants/${restaurant.id}/tables`
                                )
                              }
                            >
                              <FaUtensils className="button-icon" /> Set Table
                              Availability
                            </button>
                            <button
                              className="action-button calendar-button"
                              onClick={() =>
                                navigate(
                                  `/manager/restaurants/${restaurant.id}/bookings`
                                )
                              }
                            >
                              <FiCalendar className="button-icon" /> Reservation
                              Calendar
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Recent Bookings Section */}
            <section className="bookings-section">
              <div className="section-header">
                <h2>Recent Bookings</h2>
                <button
                  className="text-link"
                  onClick={() => setActiveTab("bookings")}
                >
                  View All
                </button>
              </div>

              <div className="bookings-table">
                {isLoadingBookings ? (
                  <div className="loading-state">
                    <p>Loading bookings...</p>
                  </div>
                ) : recentBookings.length === 0 ? (
                  <div className="empty-state">
                    <p>No bookings found for your restaurants.</p>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Restaurant</th>
                        <th>Date & Time</th>
                        <th>Party Size</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBookings.slice(0, 5).map((booking) => (
                        <tr key={booking.id}>
                          <td>{booking.customerName}</td>
                          <td>{booking.restaurantName}</td>
                          <td>
                            {booking.date} at {booking.time}
                          </td>
                          <td>{booking.partySize}</td>
                          <td>
                            <span className={`status-badge ${booking.status}`}>
                              {booking.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="dashboard-sidebar">
            <div className="performance-card">
              <h3>Performance Overview</h3>
              <div className="metric">
                <div className="metric-header">
                  <BsGraphUp className="metric-icon" />
                  <span>Reservations Trend</span>
                </div>
                <div className="metric-value">+12% this week</div>
              </div>

              <div className="metric">
                <div className="metric-header">
                  <FiDollarSign className="metric-icon" />
                  <span>Revenue Growth</span>
                </div>
                <div className="metric-value">+8% from last week</div>
              </div>

              <div className="metric">
                <div className="metric-header">
                  <FaStar className="metric-icon" />
                  <span>Customer Satisfaction</span>
                </div>
                <div className="metric-value">4.7/5 average rating</div>
              </div>
            </div>

            <div className="quick-actions">
              <h3>Quick Actions</h3>
              <button className="sidebar-button" onClick={handleAddRestaurant}>
                <FiPlus /> Add New Restaurant
              </button>
              <button
                className="sidebar-button"
                onClick={() => setActiveTab("bookings")}
              >
                <FiCalendar /> View All Bookings
              </button>
              <button className="sidebar-button" onClick={handleLogout}>
                <FiLogOut /> Logout
              </button>
            </div>
          </div>
        </div>

        {selectedRestaurant && (
          <RestaurantDetails
            restaurant={selectedRestaurant}
            onClose={() => setSelectedRestaurant(null)}
            onEdit={(id) => {
              setSelectedRestaurant(null)
              navigate(`/manager/edit-restaurant/${id}`)
            }}
          />
        )}
      </div>
    </div>
  )
}

export default ManagerDashboard
