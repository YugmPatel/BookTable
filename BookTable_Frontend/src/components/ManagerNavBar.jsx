import React, { useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  FiHome,
  FiPlusCircle,
  FiSettings,
  FiList,
  FiPieChart,
  FiEdit,
  FiFileText,
  FiChevronDown,
  FiUsers,
  FiCalendar,
  FiLogOut,
  FiClock,
} from "react-icons/fi"
import { FaUtensils } from "react-icons/fa"
import "../styles/ManagerNavBar.css"
import axios from "axios"

const ManagerNavBar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [expandedMenus, setExpandedMenus] = useState({
    restaurants: false,
  })

  // State for approved restaurants
  const [restaurants, setRestaurants] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Fetch approved restaurants from backend
    const fetchApprovedRestaurants = async () => {
      try {
        setIsLoading(true)

        // Get user ID from localStorage
        const userId = localStorage.getItem("user_id")

        if (!userId) {
          console.warn("Missing user ID")
          setIsLoading(false)
          return
        }

        console.log(
          "CORS issues detected - Using mock data for restaurants instead of API"
        )

        // Mock restaurant data instead of API call
        const mockRestaurants = [
          {
            _id: "mock123",
            name: "Italiano Deluxe",
            status: "approved",
          },
          {
            _id: "mock456",
            name: "Burger Paradise",
            status: "approved",
          },
          {
            _id: "mock789",
            name: "Sushi Heaven",
            status: "approved",
          },
        ]

        // Filter only approved restaurants
        const approvedRestaurants = mockRestaurants
          .filter((restaurant) => restaurant.status === "approved")
          .map((restaurant) => ({
            id: restaurant._id,
            name: restaurant.name,
          }))

        console.log("Mock approved restaurants:", approvedRestaurants)
        setRestaurants(approvedRestaurants)
        setIsLoading(false)
      } catch (error) {
        console.error("Error fetching approved restaurants:", error)
        // Set empty restaurants array on error to avoid blocking the UI
        setRestaurants([])
        setIsLoading(false)
      }
    }

    fetchApprovedRestaurants()
  }, [])

  const toggleMenu = (menu) => {
    setExpandedMenus({
      ...expandedMenus,
      [menu]: !expandedMenus[menu],
    })
  }

  const isActive = (path) => {
    return location.pathname === path
  }

  return (
    <div className="manager-navbar">
      <div className="navbar-header">
        <h2>BookMyTable Manager</h2>
      </div>

      <div className="navbar-sections">
        <div className="navbar-section">
          <h3>Restaurant Management</h3>
        </div>

        <div className="navbar-links">
          <Link
            to="/manager/dashboard"
            className={isActive("/manager/dashboard") ? "active" : ""}
          >
            <FiHome className="nav-icon" />
            <span>Home</span>
          </Link>

          <div className="nav-item-with-submenu">
            <div
              className={`nav-item ${
                expandedMenus.restaurants ? "expanded" : ""
              } ${
                location.pathname.includes("/manager/restaurants")
                  ? "active"
                  : ""
              }`}
              onClick={() => toggleMenu("restaurants")}
            >
              <FaUtensils className="nav-icon" />
              <span>My Restaurants</span>
              <FiChevronDown
                className={`dropdown-icon ${
                  expandedMenus.restaurants ? "rotated" : ""
                }`}
              />
            </div>

            {expandedMenus.restaurants && (
              <div className="submenu">
                {isLoading ? (
                  <div className="submenu-item loading">
                    <span>Loading restaurants...</span>
                  </div>
                ) : restaurants.length === 0 ? (
                  <div className="submenu-item empty">
                    <span>No approved restaurants</span>
                  </div>
                ) : (
                  <>
                    {restaurants.map((restaurant) => (
                      <Link
                        key={restaurant.id}
                        to={`/manager/restaurants/${restaurant.id}/bookings`}
                        className={
                          location.pathname ===
                          `/manager/restaurants/${restaurant.id}/bookings`
                            ? "active"
                            : ""
                        }
                      >
                        <FiCalendar className="nav-icon" />
                        <span>{restaurant.name}: Reservation Calendar</span>
                      </Link>
                    ))}
                    <div className="submenu-divider"></div>
                    {restaurants.map((restaurant) => (
                      <Link
                        key={`tables-${restaurant.id}`}
                        to={`/manager/restaurants/${restaurant.id}/tables`}
                        className={
                          location.pathname ===
                          `/manager/restaurants/${restaurant.id}/tables`
                            ? "active"
                            : ""
                        }
                      >
                        <FaUtensils className="nav-icon" />
                        <span>{restaurant.name}: Set Table Availability</span>
                      </Link>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          <Link
            to="/manager/insights"
            className={isActive("/manager/insights") ? "active" : ""}
          >
            <FiPieChart className="nav-icon" />
            <span>Restaurant Analytics</span>
          </Link>

          <Link
            to="/manager/add-restaurant"
            className={isActive("/manager/add-restaurant") ? "active" : ""}
          >
            <FiPlusCircle className="nav-icon" />
            <span>Add Restaurant</span>
          </Link>

          <Link
            to="/manager/pending-restaurants"
            className={isActive("/manager/pending-restaurants") ? "active" : ""}
          >
            <FiClock className="nav-icon" />
            <span>Restaurant Pending Status</span>
          </Link>

          <Link
            to="/manager/settings"
            className={isActive("/manager/settings") ? "active" : ""}
          >
            <FiSettings className="nav-icon" />
            <span>Settings</span>
          </Link>

          <div
            className="nav-item"
            onClick={() => {
              localStorage.removeItem("auth_token")
              localStorage.removeItem("role")
              navigate("/login")
            }}
          >
            <FiLogOut className="nav-icon" />
            <span>Logout</span>
          </div>
        </div>
      </div>
    </div>
  )
}
export default ManagerNavBar
