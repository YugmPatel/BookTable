import React, { useState, useEffect } from "react"
import NavBar from "../components/NavBar"
import MapComponent from "../components/MapComponent"
import BookingModal from "../components/BookingModal"
import { FaSearch, FaCalendarAlt, FaUtensils, FaStar, FaMapMarkerAlt, FaClock, FaMoneyBillWave } from "react-icons/fa"
import "../styles/HomePage.css"
import "../styles/MapComponent.css"

const HomePage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  
  // Popular restaurants data
  const [popularRestaurants, setPopularRestaurants] = useState([
    {
      id: 1,
      name: "The Gourmet Kitchen",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop",
      rating: 4.8,
      reviews: 243,
      cuisine: "Contemporary American",
      price: "$$$",
      waitTime: "15-20 min",
      distance: "0.5 miles"
    },
    {
      id: 2,
      name: "Bella Italia",
      image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop",
      rating: 4.6,
      reviews: 187,
      cuisine: "Italian",
      price: "$$",
      waitTime: "20-30 min",
      distance: "0.8 miles"
    },
    {
      id: 3,
      name: "Sakura Sushi",
      image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&auto=format&fit=crop",
      rating: 4.7,
      reviews: 156,
      cuisine: "Japanese",
      price: "$$$",
      waitTime: "10-15 min",
      distance: "1.2 miles"
    },
    {
      id: 4,
      name: "Spice Route",
      image: "https://images.unsplash.com/photo-1517244683847-7456b63c5969?w=500&auto=format&fit=crop",
      rating: 4.5,
      reviews: 132,
      cuisine: "Indian",
      price: "$$",
      waitTime: "25-35 min",
      distance: "1.5 miles"
    }
  ]);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      
      // Get user data from localStorage
      try {
        const userDataString = localStorage.getItem('user');
        if (userDataString) {
          const userData = JSON.parse(userDataString);
          // Use fullName if available, otherwise use first name, or default to 'User'
          setUserName(userData.fullName || userData.firstName || userData.name || 'User');
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        setUserName('User');
      }
    }
  }, []);

  return (
    <div className="dashboard-container">
      <NavBar />
      
      {/* Booking Modal */}
      <BookingModal 
        isOpen={showBookingModal} 
        onClose={() => setShowBookingModal(false)} 
        restaurant={selectedRestaurant} 
      />
      
      <div className="home-container">
        <header className="hero-section">
          <div className="hero-content">
            <h1>{isLoggedIn ? `Welcome back, ${userName}!` : 'Welcome to BookMyTable'}</h1>
            <p>Find and reserve tables at your favorite restaurants</p>
            <button 
              className="cta-button"
              onClick={() => setShowBookingModal(true)}
            >
              Book Now
            </button>
          </div>
        </header>

        {/* Map and Restaurant List Section */}
        <section className="map-section">
          <div className="map-section-header">
            <h2>Find Restaurants Near You</h2>
            <p className="section-description">Use the map to discover restaurants in your area or search for specific locations</p>
          </div>
          <div className="map-component-container">
            <MapComponent />
          </div>
        </section>

        <section className="features-section">
          <h2>How It Works</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="step-number">1</div>
              <div className="feature-icon">
                <FaSearch className="icon" />
              </div>
              <h3>Find</h3>
              <p>Discover restaurants near you based on cuisine, location, or ratings</p>
              <div className="feature-details">
                <div className="detail-item">
                  <FaMapMarkerAlt className="detail-icon" />
                  <span>Search by location</span>
                </div>
                <div className="detail-item">
                  <FaStar className="detail-icon" />
                  <span>Filter by ratings</span>
                </div>
              </div>
            </div>
            <div className="feature-card">
              <div className="step-number">2</div>
              <div className="feature-icon">
                <FaCalendarAlt className="icon" />
              </div>
              <h3>Reserve</h3>
              <p>Book a table in seconds with our simple reservation system</p>
              <div className="feature-details">
                <div className="detail-item">
                  <FaClock className="detail-icon" />
                  <span>Choose your preferred time</span>
                </div>
                <div className="detail-item">
                  <FaMoneyBillWave className="detail-icon" />
                  <span>No booking fees</span>
                </div>
              </div>
            </div>
            <div className="feature-card">
              <div className="step-number">3</div>
              <div className="feature-icon">
                <FaUtensils className="icon" />
              </div>
              <h3>Dine</h3>
              <p>Enjoy your meal without waiting with priority seating</p>
              <div className="feature-details">
                <div className="detail-item">
                  <FaStar className="detail-icon" />
                  <span>Rate your experience</span>
                </div>
                <div className="detail-item">
                  <FaCalendarAlt className="detail-icon" />
                  <span>Earn loyalty points</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="popular-restaurants">
          <h2>Popular Restaurants</h2>
          <p className="section-description">Discover top-rated restaurants loved by our community</p>
          <div className="restaurant-grid">
            {popularRestaurants.map(restaurant => (
              <div key={restaurant.id} className="popular-restaurant-card">
                <div className="restaurant-image-container">
                  <img src={restaurant.image} alt={restaurant.name} className="restaurant-image" />
                  <div className="restaurant-price-tag">{restaurant.price}</div>
                </div>
                <div className="restaurant-content">
                  <h3 className="restaurant-name">{restaurant.name}</h3>
                  <div className="restaurant-rating">
                    <div className="stars">
                      <FaStar className="star-icon" />
                      <span>{restaurant.rating}</span>
                    </div>
                    <span className="reviews">({restaurant.reviews} reviews)</span>
                  </div>
                  <div className="restaurant-info">
                    <span className="cuisine">{restaurant.cuisine}</span>
                    <div className="restaurant-details">
                      <div className="detail">
                        <FaClock className="detail-icon" />
                        <span>{restaurant.waitTime}</span>
                      </div>
                      <div className="detail">
                        <FaMapMarkerAlt className="detail-icon" />
                        <span>{restaurant.distance}</span>
                      </div>
                    </div>
                  </div>
                  <div className="restaurant-actions">
                    <button 
                      className="book-table-btn"
                      onClick={() => {
                        setSelectedRestaurant(restaurant);
                        setShowBookingModal(true);
                      }}
                    >
                      Book a Table
                    </button>
                    <button className="view-menu-btn">View Menu</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default HomePage
