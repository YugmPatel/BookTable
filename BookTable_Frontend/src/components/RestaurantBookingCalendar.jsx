import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiCalendar, FiClock, FiUser, FiInfo } from 'react-icons/fi';
import '../styles/RestaurantBookingCalendar.css';

const RestaurantBookingCalendar = () => {
  const { restaurantId } = useParams();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weekDates, setWeekDates] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Time slots for the calendar in half-hour intervals
  const timeSlots = [
    '9:00', '9:30', '10:00', '10:30', '11:00', '11:30', 
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', 
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', 
    '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'
  ];
  
  // Sample data for staff members
  const staffMembers = [
    { id: 1, name: 'David Smith', role: 'SERVER' },
    { id: 2, name: 'Maria Johnson', role: 'HOST' },
    { id: 3, name: 'John Davis', role: 'MANAGER' },
    { id: 4, name: 'Sarah Wilson', role: 'SERVER' },
    { id: 5, name: 'Mike Brown', role: 'CHEF' },
    { id: 6, name: 'Emily Taylor', role: 'SERVER' },
    { id: 7, name: 'Daniel Miller', role: 'HOST' },
    { id: 8, name: 'Sophia Anderson', role: 'SERVER' }
  ];
  
  // Sample data for bookings
  const sampleBookings = [
    { id: 1, date: '2025-05-10', startTime: '12:00', endTime: '14:00', table: 'Table 1', customerName: 'John Smith', partySize: 4, status: 'CONFIRMED' },
    { id: 2, date: '2025-05-10', startTime: '18:00', endTime: '20:00', table: 'Table 3', customerName: 'Emily Johnson', partySize: 2, status: 'CONFIRMED' },
    { id: 3, date: '2025-05-11', startTime: '13:00', endTime: '15:00', table: 'Table 2', customerName: 'Michael Brown', partySize: 6, status: 'CONFIRMED' },
    { id: 4, date: '2025-05-12', startTime: '19:00', endTime: '21:00', table: 'Table 4', customerName: 'Sarah Davis', partySize: 3, status: 'PENDING' },
    { id: 5, date: '2025-05-13', startTime: '17:00', endTime: '19:00', table: 'Table 1', customerName: 'Robert Wilson', partySize: 2, status: 'CONFIRMED' },
    { id: 6, date: '2025-05-13', startTime: '20:00', endTime: '22:00', table: 'Table 5', customerName: 'Jennifer Taylor', partySize: 4, status: 'CONFIRMED' },
    { id: 7, date: '2025-05-14', startTime: '12:30', endTime: '14:30', table: 'Table 3', customerName: 'David Miller', partySize: 2, status: 'CONFIRMED' },
    { id: 8, date: '2025-05-15', startTime: '18:30', endTime: '20:30', table: 'Table 2', customerName: 'Lisa Anderson', partySize: 5, status: 'PENDING' },
    { id: 9, date: '2025-05-15', startTime: '13:00', endTime: '15:00', table: 'Table 4', customerName: 'James Thomas', partySize: 3, status: 'CONFIRMED' },
    { id: 10, date: '2025-05-16', startTime: '19:00', endTime: '21:00', table: 'Table 1', customerName: 'Linda Jackson', partySize: 2, status: 'CONFIRMED' }
  ];
  
  // Sample restaurant data
  const sampleRestaurants = [
    { id: 1, name: "Italian Bistro", tables: ["Table 1", "Table 2", "Table 3", "Table 4", "Table 5"] },
    { id: 2, name: "Sushi Paradise", tables: ["Table 1", "Table 2", "Table 3", "Table 4", "Table 5"] },
    { id: 3, name: "Taco Heaven", tables: ["Table 1", "Table 2", "Table 3", "Table 4", "Table 5"] }
  ];
  
  useEffect(() => {
    // Calculate week dates based on current date
    calculateWeekDates(currentDate);
    
    // Fetch data from the backend
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("auth_token");
        if (!token) {
          console.error('No authentication token found');
          setLoading(false);
          return;
        }
        
        // Import the API configuration
        const { getApiUrl } = await import('../config/api');
        
        // Fetch restaurant details
        const restaurantApiUrl = getApiUrl(`/manager/restaurant/${restaurantId}`);
        console.log('Fetching restaurant from:', restaurantApiUrl);
        
        const restaurantResponse = await fetch(restaurantApiUrl, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          mode: 'cors'
        });
        
        if (!restaurantResponse.ok) {
          throw new Error(`Failed to fetch restaurant: ${restaurantResponse.status}`);
        }
        
        const restaurantData = await restaurantResponse.json();
        console.log('Restaurant data:', restaurantData);
        setRestaurant(restaurantData);
        
        // Fetch bookings for all restaurants managed by the current manager
        const bookingsApiUrl = getApiUrl('/manager/bookings');
        console.log('Fetching bookings from:', bookingsApiUrl);
        
        const bookingsResponse = await fetch(bookingsApiUrl, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          mode: 'cors'
        });
        
        if (!bookingsResponse.ok) {
          throw new Error(`Failed to fetch bookings: ${bookingsResponse.status}`);
        }
        
        const allBookingsData = await bookingsResponse.json();
        console.log('All bookings data:', allBookingsData);
        
        // Filter bookings for the current restaurant
        const restaurantBookings = allBookingsData.filter(booking => 
          booking.restaurant_id === restaurantId
        );
        
        console.log('Filtered bookings for this restaurant:', restaurantBookings);
        
        // Transform the data to match our component's expected format
        const transformedBookings = restaurantBookings.map(booking => ({
          id: booking._id,
          date: booking.date,
          startTime: booking.time,
          endTime: calculateEndTime(booking.time),
          table: booking.table_number ? `Table ${booking.table_number}` : `Table ${Math.floor(Math.random() * 10) + 1}`,
          customerName: `${booking.first_name || ''} ${booking.last_name || ''}`,
          partySize: booking.party_size,
          status: booking.status ? booking.status.toUpperCase() : 'CONFIRMED',
          email: booking.email,
          phone: booking.phone,
          comments: booking.comments
        }));
        
        console.log('Transformed bookings:', transformedBookings);
        setBookings(transformedBookings);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
        
        // Fallback to sample data if API fails
        console.log('Falling back to sample data');
        const fetchedRestaurant = sampleRestaurants.find(r => r.id === parseInt(restaurantId)) || {
          id: parseInt(restaurantId),
          name: "Restaurant " + restaurantId,
          tables: ["Table 1", "Table 2", "Table 3", "Table 4", "Table 5"]
        };
        setRestaurant(fetchedRestaurant);
        setBookings(sampleBookings);
      }
    };
    
    fetchData();
  }, [restaurantId, currentDate]);
  
  // Helper function to calculate end time (2 hours after start time)
  const calculateEndTime = (startTime) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    let endHours = hours + 2;
    if (endHours > 23) endHours = 23;
    return `${endHours}:${minutes.toString().padStart(2, '0')}`;
  };
  
  const calculateWeekDates = (date) => {
    const day = date.getDay(); // 0 = Sunday, 6 = Saturday
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    
    const monday = new Date(date);
    monday.setDate(diff);
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(monday);
      nextDay.setDate(monday.getDate() + i);
      weekDays.push(nextDay);
    }
    
    setWeekDates(weekDays);
  };
  
  const navigateToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
    calculateWeekDates(newDate);
  };
  
  const navigateToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
    calculateWeekDates(newDate);
  };
  
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  
  const formatDayName = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };
  
  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  };
  
  // Helper function to get the table-specific class
  const getTableClass = (tableString) => {
    // Extract the table number from the string (e.g., "Table 3" -> 3)
    const tableNumber = parseInt(tableString.replace(/\D/g, ''));
    return `table-${tableNumber}`;
  };
  
  // Helper function to get the booking status class
  const getBookingStatusClass = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return 'booking-confirmed';
      case 'PENDING':
        return 'booking-pending';
      case 'CANCELED':
        return 'booking-canceled';
      default:
        return 'booking-confirmed';
    }
  };
  
  const getBookingsForDateAndTime = (date, time) => {
    const dateString = date.toISOString().split('T')[0];
    return bookings.filter(booking => 
      booking.date === dateString && 
      booking.startTime === time
    );
  };
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading table reservation calendar...</p>
      </div>
    );
  }
  
  return (
    <div className="booking-calendar-container">
      <div className="calendar-header">
        <div className="restaurant-info">
          <h1>{restaurant?.name ? `${restaurant.name}: Table Reservation Calendar` : 'Table Reservation Calendar'}</h1>
        </div>
        
        <div className="calendar-navigation">
          <button onClick={navigateToPreviousWeek} className="nav-button">
            <FiChevronLeft /> Previous Week
          </button>
          
          <div className="current-week">
            {weekDates.length > 0 && (
              <span>
                {formatDate(weekDates[0])} - {formatDate(weekDates[6])}
              </span>
            )}
          </div>
          
          <button onClick={navigateToNextWeek} className="nav-button">
            Next Week <FiChevronRight />
          </button>
          
          <button className="today-button">Today</button>
        </div>
      </div>
      
      <div className="calendar-view">
        <div className="calendar-grid">
          {/* Header row with days */}
          <div className="time-column column-header">
            <div className="time-header">Time / Day</div>
          </div>
          
          {weekDates.map((date, index) => (
            <div 
              key={index} 
              className={`day-column column-header ${isToday(date) ? 'today' : ''}`}
            >
              <div className="day-name">{formatDayName(date)}</div>
              <div className="day-date">{formatDate(date)}</div>
            </div>
          ))}
          
          {/* Time slots rows */}
          {timeSlots.map((time, timeIndex) => (
            <React.Fragment key={timeIndex}>
              <div className="time-column">
                <div className="time-slot">{time}</div>
              </div>
              
              {weekDates.map((date, dateIndex) => (
                <div 
                  key={`${timeIndex}-${dateIndex}`} 
                  className={`booking-cell ${isToday(date) ? 'today' : ''}`}
                >
                  {getBookingsForDateAndTime(date, time).map((booking, bookingIndex) => (
                    <div 
                      key={bookingIndex} 
                      className={`booking-item ${getTableClass(booking.table)} ${getBookingStatusClass(booking.status)}`}
                    >
                      <div className="booking-title">
                        {booking.table} - {booking.customerName}
                      </div>
                      <div className="booking-details">
                        <span><FiUser /> {booking.partySize} guests</span>
                        <span><FiClock /> {booking.startTime} - {booking.endTime}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
      

    </div>
  );
};

export default RestaurantBookingCalendar;
