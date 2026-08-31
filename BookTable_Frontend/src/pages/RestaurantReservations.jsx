import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { format, addDays, startOfWeek, isSameDay } from "date-fns";
import ManagerNavBar from "../components/ManagerNavBar";
import "../styles/RestaurantReservations.css";

const RestaurantReservations = () => {
  const navigate = useNavigate();
  const { restaurantId } = useParams();
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [restaurant, setRestaurant] = useState(null);

  // Time slots for the calendar
  const timeSlots = [
    "9:00", "10:00", "11:00", "12:00", "13:00", "14:00", 
    "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"
  ];

  // Fetch restaurant details
  const fetchRestaurantDetails = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        navigate("/login");
        return;
      }

      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      const apiUrl = getApiUrl(`/manager/restaurant/${restaurantId}`);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        mode: 'cors'
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch restaurant details: ${response.status}`);
      }

      const data = await response.json();
      setRestaurant(data);
    } catch (error) {
      console.error("Error fetching restaurant details:", error);
      setError("Failed to load restaurant details. Please try again later.");
    }
  };

  // Fetch bookings for the restaurant using the manager/bookings endpoint
  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      setError("");
      const token = localStorage.getItem("auth_token");
      
      if (!token) {
        navigate("/login");
        return;
      }
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Use the manager bookings endpoint from the dashboard
      const apiUrl = getApiUrl(`/manager/bookings`);
      console.log('Fetching bookings from:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch bookings: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Fetched all bookings data:", data);
      
      // Filter bookings for the current restaurant
      const restaurantBookings = data.filter(booking => 
        booking.restaurant_id === restaurantId
      );
      
      console.log("Filtered bookings for this restaurant:", restaurantBookings);
      
      // Transform the data to match our component's expected format
      const transformedBookings = restaurantBookings.map(booking => ({
        id: booking._id,
        customerName: `${booking.first_name || ''} ${booking.last_name || ''}`,
        date: booking.date,
        time: booking.time,
        partySize: booking.party_size,
        status: booking.status,
        email: booking.email,
        phone: booking.phone,
        comments: booking.comments,
        tableNumber: booking.table_number || `Table ${Math.floor(Math.random() * 10) + 1}`
      }));
      
      console.log("Transformed bookings:", transformedBookings);
      setBookings(transformedBookings);
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setError("Failed to load bookings. Please try again later.");
      setIsLoading(false);
      
      // Fallback to mock data if the API call fails
      generateMockBookings();
    }
  };
  
  // Generate mock booking data as a fallback
  const generateMockBookings = () => {
    try {
      console.log("Generating mock bookings as fallback");
      
      // Get current date for reference
      const today = new Date();
      
      // Generate dates for the current week
      const weekDates = [];
      for (let i = 0; i < 7; i++) {
        weekDates.push(addDays(currentWeek, i));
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
        { first: "Jennifer", last: "Garcia" }
      ];
      
      // Generate 10-15 bookings for the week
      const mockBookings = [];
      const bookingCount = Math.floor(Math.random() * 6) + 10; // 10-15 bookings
      
      for (let i = 0; i < bookingCount; i++) {
        // Select random date from the week
        const bookingDate = weekDates[Math.floor(Math.random() * weekDates.length)];
        const formattedDate = format(bookingDate, "yyyy-MM-dd");
        
        // Select random customer
        const customer = customers[Math.floor(Math.random() * customers.length)];
        
        // Select random time slot
        const timeSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)];
        
        // Select random party size (weighted towards 2-4)
        const partySizeRandom = Math.random();
        let partySize;
        if (partySizeRandom < 0.4) {
          partySize = 2;
        } else if (partySizeRandom < 0.7) {
          partySize = 4;
        } else if (partySizeRandom < 0.9) {
          partySize = 6;
        } else {
          partySize = 8;
        }
        
        // Select random status (weighted towards confirmed)
        let status;
        const statusRandom = Math.random();
        if (statusRandom < 0.7) {
          status = "confirmed";
        } else if (statusRandom < 0.85) {
          status = "pending";
        } else if (statusRandom < 0.95) {
          status = "completed";
        } else {
          status = "cancelled";
        }
        
        // Create booking object
        mockBookings.push({
          id: `booking-${i}`,
          customerName: `${customer.first} ${customer.last}`,
          date: formattedDate,
          time: timeSlot,
          partySize: partySize,
          status: status,
          email: `${customer.first.toLowerCase()}.${customer.last.toLowerCase()}@example.com`,
          phone: `(${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
          comments: Math.random() > 0.7 ? "Window seating preferred" : "",
          tableNumber: `Table ${Math.floor(Math.random() * 10) + 1}`
        });
      }
      
      setBookings(mockBookings);
      setIsLoading(false);
    } catch (error) {
      console.error("Error generating mock bookings:", error);
      setIsLoading(false);
    }
  };

  // Navigate to previous week
  const goToPreviousWeek = () => {
    setCurrentWeek(prevWeek => addDays(prevWeek, -7));
  };

  // Navigate to next week
  const goToNextWeek = () => {
    setCurrentWeek(prevWeek => addDays(prevWeek, 7));
  };

  // Go to current week
  const goToToday = () => {
    setCurrentWeek(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };

  // Get days of the current week
  const getDaysOfWeek = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(addDays(currentWeek, i));
    }
    return days;
  };

  // Check if a booking exists for a specific day and time
  const getBookingsForTimeSlot = (day, time) => {
    const formattedDate = format(day, "yyyy-MM-dd");
    return bookings.filter(booking => 
      booking.date === formattedDate && 
      booking.time === time
    );
  };

  // Format the week range for display
  const formatWeekRange = () => {
    const startDate = format(currentWeek, "MMM d");
    const endDate = format(addDays(currentWeek, 6), "MMM d");
    return `${startDate} - ${endDate}`;
  };

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("role");
    
    if (!token || role !== "manager") {
      navigate("/login");
      return;
    }
    
    // Fetch restaurant details
    fetchRestaurantDetails();
    
    // Fetch bookings
    fetchBookings();
  }, [navigate, restaurantId]);

  // Refetch bookings when the week changes
  useEffect(() => {
    if (restaurant) {
      fetchBookings();
    }
  }, [currentWeek]);

  return (
    <div className="restaurant-reservations-page">
      <ManagerNavBar />
      
      <div className="reservations-container">
        <div className="reservations-header">
          <h1>Restaurant Reservations</h1>
          {restaurant && <h2>{restaurant.name}</h2>}
          
          <div className="calendar-controls">
            <div className="week-navigation">
              <button onClick={goToPreviousWeek} className="nav-button">
                &lt; Previous Week
              </button>
              <span className="week-range">{formatWeekRange()}</span>
              <button onClick={goToNextWeek} className="nav-button">
                Next Week &gt;
              </button>
            </div>
            <button onClick={goToToday} className="today-button">
              Today
            </button>
          </div>
        </div>
        
        {isLoading ? (
          <div className="loading-state">
            <p>Loading bookings...</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p>{error}</p>
          </div>
        ) : (
          <div className="calendar-grid">
            <div className="time-column">
              <div className="day-header">Time / Day</div>
              {timeSlots.map(time => (
                <div key={time} className="time-slot">
                  {time}
                </div>
              ))}
            </div>
            
            {getDaysOfWeek().map(day => (
              <div key={day.toISOString()} className="day-column">
                <div className={`day-header ${isSameDay(day, new Date()) ? 'today' : ''}`}>
                  <div className="day-name">{format(day, "EEE")}</div>
                  <div className="day-date">{format(day, "MMM d")}</div>
                </div>
                
                {timeSlots.map(time => {
                  const slotBookings = getBookingsForTimeSlot(day, time);
                  return (
                    <div key={`${day.toISOString()}-${time}`} className="calendar-cell">
                      {slotBookings.map(booking => (
                        <div 
                          key={booking.id} 
                          className={`booking-card ${booking.status}`}
                          title={`${booking.customerName} - Party of ${booking.partySize} - ${booking.status}`}
                        >
                          <div className="booking-table">{booking.tableNumber}</div>
                          <div className="booking-customer">{booking.customerName}</div>
                          <div className="booking-details">
                            <span>{time}</span>
                            <span>{booking.partySize} guests</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantReservations;
