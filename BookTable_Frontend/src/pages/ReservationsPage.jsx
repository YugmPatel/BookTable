import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  FiCalendar, 
  FiClock, 
  FiUsers, 
  FiMapPin, 
  FiPhone, 
  FiMail,
  FiChevronDown,
  FiChevronUp,
  FiEdit2,
  FiTrash2,
  FiAlertCircle,
  FiCheck,
  FiStar
} from "react-icons/fi";
import NavBar from "../components/NavBar";
import FeedbackModal from "../components/FeedbackModal";
import "../styles/ReservationsPage.css";
import axios from 'axios';
import { getApiUrl } from '../config/api';

// Sample reservation data (replace with API call)
const sampleReservations = [
  {
    id: "res-001",
    restaurantId: 1,
    restaurantName: "The Rustic Table",
    restaurantImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1470&auto=format&fit=crop",
    date: "2025-05-10",
    time: "19:00",
    partySize: 4,
    status: "confirmed",
    specialRequests: "Window table if possible",
    contactPhone: "123-456-7890",
    contactEmail: "john.doe@example.com",
    address: "123 Main St, San Francisco",
    createdAt: "2025-04-28T10:30:00Z"
  },
  {
    id: "res-002",
    restaurantId: 3,
    restaurantName: "Urban Spice",
    restaurantImage: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1374&auto=format&fit=crop",
    date: "2025-05-15",
    time: "20:30",
    partySize: 2,
    status: "confirmed",
    specialRequests: "Anniversary celebration",
    contactPhone: "123-456-7890",
    contactEmail: "john.doe@example.com",
    address: "789 Market St, San Francisco",
    createdAt: "2025-04-29T14:15:00Z"
  },
  {
    id: "res-003",
    restaurantId: 6,
    restaurantName: "The Grill House",
    restaurantImage: "https://images.unsplash.com/photo-1544148103-0773bf10d330?q=80&w=1470&auto=format&fit=crop",
    date: "2025-05-20",
    time: "18:00",
    partySize: 6,
    status: "pending",
    specialRequests: "Birthday celebration, need space for gifts",
    contactPhone: "123-456-7890",
    contactEmail: "john.doe@example.com",
    address: "890 Howard St, San Francisco",
    createdAt: "2025-04-30T09:45:00Z"
  },
  {
    id: "res-004",
    restaurantId: 2,
    restaurantName: "Sakura Sushi & Grill",
    restaurantImage: "https://images.unsplash.com/photo-1514537099923-4c9be7f8d22b?q=80&w=1374&auto=format&fit=crop",
    date: "2025-04-25",
    time: "19:30",
    partySize: 3,
    status: "completed",
    specialRequests: "",
    contactPhone: "123-456-7890",
    contactEmail: "john.doe@example.com",
    address: "456 Oak Ave, San Francisco",
    createdAt: "2025-04-20T16:30:00Z"
  },
  {
    id: "res-005",
    restaurantId: 5,
    restaurantName: "Taqueria El Sol",
    restaurantImage: "https://images.unsplash.com/photo-1653245620594-02e1d9a188f1?q=80&w=1470&auto=format&fit=crop",
    date: "2025-04-22",
    time: "12:30",
    partySize: 2,
    status: "cancelled",
    specialRequests: "",
    contactPhone: "123-456-7890",
    contactEmail: "john.doe@example.com",
    address: "567 Mission St, San Francisco",
    createdAt: "2025-04-15T11:20:00Z",
    cancelledAt: "2025-04-21T09:15:00Z",
    cancellationReason: "Schedule conflict"
  }
];

const ReservationsPage = () => {
  const [reservations, setReservations] = useState([]);
  const [filteredReservations, setFilteredReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("upcoming");
  const [expandedReservation, setExpandedReservation] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [reservationToCancel, setReservationToCancel] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [reservationToReview, setReservationToReview] = useState(null);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  
  useEffect(() => {
    // Fetch real reservations from the API
    const fetchReservations = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("auth_token");
        
        if (!token) {
          console.error("No authentication token found");
          setErrorMessage("Please log in to view your reservations");
          setLoading(false);
          return;
        }
        
        const response = await axios.get(getApiUrl('/customer/reservations'), {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log('Fetched reservations:', response.data);
        
        // Transform the data to match the expected format
        const formattedReservations = response.data.map(booking => ({
          id: booking._id,
          restaurantId: booking.restaurant_id,
          restaurantName: booking.restaurant_name || 'Unknown Restaurant',
          restaurantImage: booking.restaurant_image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1470&auto=format&fit=crop',
          date: booking.date,
          time: booking.time,
          partySize: booking.party_size,
          status: booking.status || 'confirmed',
          specialRequests: booking.comments || '',
          contactPhone: booking.phone,
          contactEmail: booking.email,
          address: `${booking.restaurant_address || ''} ${booking.restaurant_city ? ', ' + booking.restaurant_city : ''}`,
          createdAt: booking.created_at || new Date().toISOString(),
          // Add other fields as needed
          firstName: booking.first_name,
          lastName: booking.last_name
        }));
        
        setReservations(formattedReservations);
      } catch (error) {
        console.error("Error fetching reservations:", error);
        setErrorMessage("Failed to load reservations. Please try again later.");
        // Fallback to sample data if API fails in development
        if (process.env.NODE_ENV === 'development') {
          setReservations(sampleReservations);
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchReservations();
  }, []);
  
  useEffect(() => {
    // Apply filters and search
    let results = [...reservations];
    
    // Apply search query
    if (searchQuery) {
      results = results.filter(reservation => 
        reservation.restaurantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reservation.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Auto-expand completed reservations when in past tab
    if (activeFilter === "past") {
      // Find the first completed reservation to auto-expand
      const firstCompletedReservation = results.find(res => res.status === "completed");
      if (firstCompletedReservation && !expandedReservation) {
        setExpandedReservation(firstCompletedReservation.id);
      }
    }
    
    // Apply status filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // First, mark any past confirmed reservations as completed
    reservations.forEach(reservation => {
      const reservationDate = new Date(reservation.date);
      if (reservation.status === "confirmed" && reservationDate < today) {
        reservation.status = "completed";
      }
    });
    
    switch (activeFilter) {
      case "upcoming":
        results = results.filter(reservation => {
          const reservationDate = new Date(reservation.date);
          return (
            (reservation.status === "confirmed" || reservation.status === "pending") && 
            reservationDate >= today
          );
        });
        // Sort by date (ascending)
        results.sort((a, b) => new Date(a.date) - new Date(b.date));
        break;
        
      case "past":
        results = results.filter(reservation => {
          const reservationDate = new Date(reservation.date);
          // Mark past confirmed reservations as completed for UI purposes
          if (reservation.status === "confirmed" && reservationDate < today) {
            reservation.status = "completed";
          }
          return (
            reservation.status === "completed" || 
            (reservation.status === "confirmed" && reservationDate < today)
          );
        });
        // Sort by date (descending)
        results.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
        
      case "cancelled":
        results = results.filter(reservation => reservation.status === "cancelled");
        // Sort by cancellation date (descending)
        results.sort((a, b) => new Date(b.cancelledAt || b.createdAt) - new Date(a.cancelledAt || a.createdAt));
        break;
        
      case "all":
      default:
        // Sort by date (descending)
        results.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
    }
    
    setFilteredReservations(results);
  }, [reservations, activeFilter, searchQuery]);
  
  const toggleReservationDetails = (id) => {
    setExpandedReservation(expandedReservation === id ? null : id);
  };
  
  const formatDate = (dateString) => {
    // Ensure the date is treated as a UTC date to prevent timezone issues
    // This will preserve the exact date that was selected during booking
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  
    // Parse the date string and ensure it's treated as UTC
    // First check if the date is in ISO format or just a date string
    let date;
    if (dateString.includes('T')) {
      // It's an ISO date string with time
      date = new Date(dateString);
    } else {
      // It's just a date string (YYYY-MM-DD)
      // Add a time component and specify UTC to avoid timezone shifts
      date = new Date(dateString + 'T12:00:00Z');
    }
  
    return date.toLocaleDateString(undefined, options);
  };
  
  const getStatusClass = (status) => {
    switch (status) {
      case "confirmed": return "status-confirmed";
      case "pending": return "status-pending";
      case "completed": return "status-completed";
      case "cancelled": return "status-cancelled";
      default: return "";
    }
  };
  
  const getStatusText = (status) => {
    switch (status) {
      case "confirmed": return "Confirmed";
      case "pending": return "Pending";
      case "completed": return "Completed";
      case "cancelled": return "Cancelled";
      default: return status;
    }
  };
  
  const handleCancelReservation = (reservation) => {
    setReservationToCancel(reservation);
    setShowCancelModal(true);
  };
  
  const confirmCancellation = async () => {
    setCancelLoading(true);
    
    try {
      const token = localStorage.getItem("auth_token");
      
      if (!token) {
        setErrorMessage("Please log in to cancel your reservation");
        closeModal();
        setCancelLoading(false);
        return;
      }
      
      // Call the API to cancel the reservation
      console.log('Cancelling reservation with ID:', reservationToCancel.id, reservationToCancel);
      await axios.post(
        getApiUrl('/customer/reservations/cancel'), 
        {
          booking_id: reservationToCancel.booking_id || reservationToCancel.id, // Use booking_id from API if available
          reason: cancellationReason
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Update local state after successful cancellation
      const updatedReservations = reservations.map(res => {
        if (res.id === reservationToCancel.id) {
          return {
            ...res,
            status: 'cancelled',
            cancellationReason: cancellationReason,
            cancelledAt: new Date().toISOString()
          };
        }
        return res;
      });
      
      setReservations(updatedReservations);
      setSuccessMessage(`Your reservation at ${reservationToCancel.restaurantName} has been cancelled.`);
    } catch (error) {
      console.error("Error cancelling reservation:", error);
      setErrorMessage("Failed to cancel reservation. Please try again.");
      
      // For development, simulate success if API fails
      if (process.env.NODE_ENV === 'development') {
        const updatedReservations = reservations.map(res => {
          if (res.id === reservationToCancel.id) {
            return {
              ...res,
              status: 'cancelled',
              cancellationReason: cancellationReason,
              cancelledAt: new Date().toISOString()
            };
          }
          return res;
        });
        
        setReservations(updatedReservations);
        setSuccessMessage(`Your reservation at ${reservationToCancel.restaurantName} has been cancelled.`);
      }
    } finally {
      closeModal();
      setCancelLoading(false);
    }
  };
  
  const closeModal = () => {
    setShowCancelModal(false);
    setReservationToCancel(null);
    setCancellationReason("");
  };
  
  const handleOpenFeedbackModal = (reservation) => {
    setReservationToReview(reservation);
    setShowFeedbackModal(true);
  };
  
  const handleCloseFeedbackModal = () => {
    setShowFeedbackModal(false);
    setReservationToReview(null);
  };
  
  const handleFeedbackSubmitSuccess = () => {
    setReviewSubmitted(true);
    setSuccessMessage("Thank you for your feedback!");
    setTimeout(() => {
      setShowFeedbackModal(false);
      setReservationToReview(null);
      // Refresh reservations to update the UI
      fetchReservations();
    }, 2000);
  };
  
  const clearMessages = () => {
    setSuccessMessage("");
    setErrorMessage("");
  };
  
  if (loading) {
    return (
      <div className="reservations-page">
        <NavBar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your reservations...</p>
        </div>

      </div>
    );
  }
  
  return (
    <div className="reservations-page">
      <NavBar />
      
      <div className="reservations-container">
        <div className="reservations-header">
          <h1>My Reservations</h1>
          <p>View and manage your restaurant bookings</p>
        </div>
        
        {/* Success/Error Messages */}
        {successMessage && (
          <div className="success-message">
            <FiCheck className="message-icon" />
            <span>{successMessage}</span>
            <button className="close-message" onClick={clearMessages}>×</button>
          </div>
        )}
        
        {errorMessage && (
          <div className="error-message">
            <FiAlertCircle className="message-icon" />
            <span>{errorMessage}</span>
            <button className="close-message" onClick={clearMessages}>×</button>
          </div>
        )}
        
        {/* Filters and Search */}
        <div className="reservations-controls">
          <div className="filter-tabs">
            <button 
              className={`filter-tab ${activeFilter === 'upcoming' ? 'active' : ''}`}
              onClick={() => setActiveFilter('upcoming')}
            >
              Upcoming
            </button>
            <button 
              className={`filter-tab ${activeFilter === 'past' ? 'active' : ''}`}
              onClick={() => setActiveFilter('past')}
            >
              Past
            </button>
            <button 
              className={`filter-tab ${activeFilter === 'cancelled' ? 'active' : ''}`}
              onClick={() => setActiveFilter('cancelled')}
            >
              Cancelled
            </button>
            <button 
              className={`filter-tab ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All
            </button>
          </div>
          
          <div className="search-container">
            <input
              type="text"
              placeholder="Search reservations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
        
        {/* Reservations List */}
        {filteredReservations.length === 0 ? (
          <div className="no-reservations">
            <div className="empty-state-icon">🍽️</div>
            <h3>No reservations found</h3>
            <p>
              {activeFilter === 'upcoming' 
                ? "You don't have any upcoming reservations." 
                : activeFilter === 'past'
                ? "You don't have any past reservations."
                : activeFilter === 'cancelled'
                ? "You don't have any cancelled reservations."
                : "No reservations match your search."}
            </p>
            {(activeFilter !== 'upcoming' || searchQuery) && (
              <button 
                className="reset-filters-button"
                onClick={() => {
                  setActiveFilter('upcoming');
                  setSearchQuery('');
                }}
              >
                View Upcoming Reservations
              </button>
            )}
            {activeFilter === 'upcoming' && !searchQuery && (
              <Link to="/restaurants" className="book-now-button">
                Book a Table Now
              </Link>
            )}
          </div>
        ) : (
          <div className="reservations-list">
            {filteredReservations.map(reservation => (
              <div 
                key={reservation.id} 
                className={`reservation-card ${expandedReservation === reservation.id ? 'expanded' : ''}`}
              >
                <div className="reservation-main" onClick={() => toggleReservationDetails(reservation.id)}>
                  <div className="reservation-image">
                    <img src={reservation.restaurantImage} alt={reservation.restaurantName} />
                  </div>
                  
                  <div className="reservation-info">
                    <div className="reservation-header">
                      <h3>{reservation.restaurantName}</h3>
                      <div className={`reservation-status ${getStatusClass(reservation.status)}`}>
                        {getStatusText(reservation.status)}
                      </div>
                    </div>
                    
                    <div className="reservation-details">
                      <div className="detail-item">
                        <FiCalendar className="detail-icon" />
                        <span>{formatDate(reservation.date)}</span>
                      </div>
                      <div className="detail-item">
                        <FiClock className="detail-icon" />
                        <span>{reservation.time}</span>
                      </div>
                      <div className="detail-item">
                        <FiUsers className="detail-icon" />
                        <span>{reservation.partySize} {reservation.partySize === 1 ? 'person' : 'people'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="reservation-toggle">
                    {expandedReservation === reservation.id ? <FiChevronUp /> : <FiChevronDown />}
                  </div>
                </div>
                
                {expandedReservation === reservation.id && (
                  <div className="reservation-expanded">
                    <div className="expanded-section">
                      <h4>Reservation Details</h4>
                      <div className="expanded-details">
                        <div className="detail-item">
                          <FiMapPin className="detail-icon" />
                          <span>{reservation.address}</span>
                        </div>
                        <div className="detail-item">
                          <FiPhone className="detail-icon" />
                          <span>{reservation.contactPhone}</span>
                        </div>
                        <div className="detail-item">
                          <FiMail className="detail-icon" />
                          <span>{reservation.contactEmail}</span>
                        </div>
                      </div>
                      
                      {reservation.specialRequests && (
                        <div className="special-requests">
                          <h5>Special Requests:</h5>
                          <p>{reservation.specialRequests}</p>
                        </div>
                      )}
                      
                      {reservation.status === 'cancelled' && reservation.cancellationReason && (
                        <div className="cancellation-reason">
                          <h5>Cancellation Reason:</h5>
                          <p>{reservation.cancellationReason}</p>
                        </div>
                      )}
                    </div>
                    
                    {(reservation.status === 'confirmed' || reservation.status === 'pending') && (
                      <div className="reservation-actions">
                        <button className="edit-button">
                          <FiEdit2 className="button-icon" />
                          Modify
                        </button>
                        <button 
                          className="cancel-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancelReservation(reservation);
                          }}
                        >
                          <FiTrash2 className="button-icon" />
                          Cancel
                        </button>
                      </div>
                    )}
                    
                    {reservation.status === 'completed' && (
                      <div className="reservation-actions">
                        <button 
                          className="review-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenFeedbackModal(reservation);
                          }}
                        >
                          <FiStar className="button-icon" />
                          Leave Feedback
                        </button>
                        <button className="rebook-button">
                          Book Again
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Cancellation Modal */}
      {showCancelModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Cancel Reservation</h3>
            <p>Are you sure you want to cancel your reservation at <strong>{reservationToCancel?.restaurantName}</strong> on <strong>{formatDate(reservationToCancel?.date)}</strong> at <strong>{reservationToCancel?.time}</strong>?</p>
            
            <div className="form-group">
              <label htmlFor="cancellationReason">Reason for cancellation (optional):</label>
              <textarea
                id="cancellationReason"
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder="Please let us know why you're cancelling..."
                rows="3"
              ></textarea>
            </div>
            
            <div className="modal-actions">
              <button 
                className="secondary-button"
                onClick={closeModal}
                disabled={cancelLoading}
              >
                Keep Reservation
              </button>
              <button 
                className="primary-button danger"
                onClick={confirmCancellation}
                disabled={cancelLoading}
              >
                {cancelLoading ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Feedback Modal */}
      {showFeedbackModal && reservationToReview && (
        <FeedbackModal 
          reservation={reservationToReview}
          onClose={handleCloseFeedbackModal}
          onSubmitSuccess={handleFeedbackSubmitSuccess}
        />
      )}
    </div>
  );
};

export default ReservationsPage;
