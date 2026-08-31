import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/BookingModal.css';
import { FaTimes, FaChair, FaUsers, FaCalendarAlt, FaClock, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { getApiUrl } from '../config/api';

const BookingModal = ({ isOpen, onClose, restaurant }) => {
  const [formData, setFormData] = useState({
    date: '',
    time: '18:00',
    people: '4 persons',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    comments: '',
    tableId: ''
  });
  
  const [showConfirmation, setShowConfirmation] = useState(false);
  
  const [availableTables, setAvailableTables] = useState([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [isLoadingTables, setIsLoadingTables] = useState(false);
  const [tableError, setTableError] = useState('');
  const [restaurantImages, setRestaurantImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Process restaurant images on component mount and set initial form data
  useEffect(() => {
    if (restaurant) {
      const updatedFormData = { ...formData };
      
      // Set default date if provided from restaurant selection
      if (restaurant.selectedDate) {
        updatedFormData.date = restaurant.selectedDate;
      }
      
      // Set default time if provided from restaurant selection
      if (restaurant.selectedTime) {
        updatedFormData.time = restaurant.selectedTime;
        console.log('Setting selected time:', restaurant.selectedTime);
      }
      
      // Set default party size if provided from restaurant selection
      if (restaurant.partySize) {
        updatedFormData.people = `${restaurant.partySize} ${restaurant.partySize === 1 ? 'person' : 'persons'}`;
      }
      
      // Update form data with all changes at once
      setFormData(updatedFormData);
      
      // Process restaurant images
      processRestaurantImages();
    }
  }, [restaurant]);
  
  // Process restaurant images using the same logic from manager dashboard
  const processRestaurantImages = () => {
    if (!restaurant) return;
    
    // Check if restaurant has images property
    if (restaurant.images && restaurant.images.length > 0) {
      const processedImages = restaurant.images.map(image => {
        // Check if the image is already a full URL
        if (image.startsWith('http')) {
          return image;
        }
        
        // Handle the case where the path might already include 'uploads/restaurants'
        if (image.includes('uploads/restaurants')) {
          return `http://localhost:8000/${image}`;
        }
        
        // Handle the case where the path might be just the filename or restaurant_id/filename
        return `http://localhost:8000/uploads/restaurants/${image}`;
      }).filter(url => url !== null);
      
      setRestaurantImages(processedImages);
    } else if (restaurant.image) {
      // If restaurant has a single image property
      let processedImage = restaurant.image;
      
      // Process the image URL if needed
      if (!processedImage.startsWith('http')) {
        if (processedImage.includes('uploads/restaurants')) {
          processedImage = `http://localhost:8000/${processedImage}`;
        } else {
          processedImage = `http://localhost:8000/uploads/restaurants/${processedImage}`;
        }
      }
      
      setRestaurantImages([processedImage]);
    } else {
      // Default image if no images are available
      setRestaurantImages(["https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=500"]);
    }
  };
  
  // Navigate through images
  const nextImage = () => {
    if (restaurantImages.length <= 1) return;
    setCurrentImageIndex((prevIndex) => 
      prevIndex === restaurantImages.length - 1 ? 0 : prevIndex + 1
    );
  };
  
  const prevImage = () => {
    if (restaurantImages.length <= 1) return;
    setCurrentImageIndex((prevIndex) => 
      prevIndex === 0 ? restaurantImages.length - 1 : prevIndex - 1
    );
  };
  
  // Fetch available tables when date or party size changes
  useEffect(() => {
    if (restaurant) {
      fetchAvailableTables();
      // Reset table selection when date or party size changes
      setFormData(prev => ({
        ...prev,
        tableId: ''
      }));
      // Clear available time slots when date or party size changes
      setAvailableTimeSlots([]);
    }
  }, [formData.date, formData.people, restaurant]);
  
  // Fetch available time slots when table selection changes
  useEffect(() => {
    if (restaurant && formData.tableId && formData.date) {
      fetchAvailableTimeSlots();
    }
  }, [formData.tableId, formData.date, restaurant]);

  const fetchAvailableTables = async () => {
    if (!formData.date || !restaurant) return;
    
    setIsLoadingTables(true);
    setTableError('');
    
    try {
      const partySize = parseInt(formData.people.split(' ')[0]);
      const restaurantId = restaurant._id || restaurant.id;
      const token = localStorage.getItem("auth_token");
      
      const response = await axios.get(
        getApiUrl(`/table/restaurants/${restaurantId}/tables/available`),
        {
          params: {
            date: formData.date,
            party_size: partySize
          },
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      setAvailableTables(response.data);
      
      // If no tables available
      if (response.data.length === 0) {
        setTableError('No tables available for this date and party size');
      } else {
        // Auto-select first table if none selected
        if (!formData.tableId) {
          setFormData(prev => ({
            ...prev,
            tableId: response.data[0]._id
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching available tables:', error);
      setTableError('Failed to load available tables');
      setAvailableTables([]);
    } finally {
      setIsLoadingTables(false);
    }
  };
  
  const fetchAvailableTimeSlots = async () => {
    if (!formData.date || !formData.tableId || !restaurant) return;
    
    try {
      const partySize = parseInt(formData.people.split(' ')[0]);
      const restaurantId = restaurant._id || restaurant.id;
      const token = localStorage.getItem("auth_token");
      
      // Store the initially selected time (from restaurant page)
      const initialSelectedTime = restaurant.selectedTime || formData.time;
      console.log('Initial selected time:', initialSelectedTime);
      
      // First, fetch the availability data for this date and restaurant
      const availabilityResponse = await axios.get(
        getApiUrl(`/availability/restaurants/${restaurantId}/availability`),
        {
          params: {
            date: formData.date,
            party_size: partySize
          },
          headers: token ? {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          } : {
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log('Availability response:', availabilityResponse.data);
      
      // Find the selected table in our available tables array
      const selectedTable = availableTables.find(table => table._id === formData.tableId);
      
      // Create a map of time slots to their availability status and available tables
      const availabilityMap = {};
      if (availabilityResponse.data && Array.isArray(availabilityResponse.data)) {
        availabilityResponse.data.forEach(slot => {
          availabilityMap[slot.time] = {
            available: slot.available,
            availableTables: slot.available_tables || []
          };
        });
      }
      
      // Now use the availability data from the API
      if (availabilityResponse.data && Array.isArray(availabilityResponse.data)) {
        // Get all time slots that are available and where the selected table is available
        let availableSlots = [];
        
        availabilityResponse.data.forEach(slot => {
          const time = slot.time;
          const isTimeAvailable = slot.available;
          const availableTablesForTime = slot.available_tables || [];
          
          // Check if this table is available at this time
          const isTableAvailableAtTime = availableTablesForTime.includes(formData.tableId) || 
                                        availableTablesForTime.includes(String(formData.tableId));
          
          console.log(`Time ${time}: overall available=${isTimeAvailable}, table ${formData.tableId} available=${isTableAvailableAtTime}`);
          
          // Only add times where both the time slot is available and this specific table is available
          if (isTimeAvailable && isTableAvailableAtTime) {
            availableSlots.push(time);
          }
        });
        
        // Filter time slots to only show those within ±30 minutes of the searched time
        const searchTime = initialSelectedTime || formData.time;
        availableSlots = filterTimeSlotsBySearchTime(availableSlots, searchTime);
        
        // Ensure the initially selected time is included if it was passed from the restaurant page
        // and if the table is actually available at that time
        if (initialSelectedTime && !availableSlots.includes(initialSelectedTime)) {
          const initialTimeData = availabilityMap[initialSelectedTime];
          const isTableAvailableAtInitialTime = initialTimeData && 
                                               initialTimeData.availableTables && 
                                               (initialTimeData.availableTables.includes(formData.tableId) || 
                                                initialTimeData.availableTables.includes(String(formData.tableId)));
          
          if (isTableAvailableAtInitialTime) {
            availableSlots = [...availableSlots, initialSelectedTime].sort();
          }
        }
        
        setAvailableTimeSlots(availableSlots);
        
        // Keep the initially selected time if it was passed from the restaurant page
        if (initialSelectedTime) {
          setFormData(prev => ({
            ...prev,
            time: initialSelectedTime
          }));
        } else if (availableSlots.length > 0 && !availableSlots.includes(formData.time)) {
          // Otherwise, if current selected time is not available, select the first available time
          setFormData(prev => ({
            ...prev,
            time: availableSlots[0]
          }));
        }
      } else {
        // If no time slots are defined for this table, try to fetch them from the API
        try {
          const response = await axios.get(
            getApiUrl(`/availability/restaurants/${restaurantId}/tables/${formData.tableId}/timeslots`),
            {
              params: {
                date: formData.date,
                party_size: partySize
              },
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            }
          );
          
          // Extract available time slots from the response
          if (response.data && Array.isArray(response.data)) {
            // Store the full availability data including available_tables
            const availabilityData = response.data.filter(slot => slot.available);
            
            // Extract just the time strings for the time slot selector
            let availableSlots = availabilityData.map(slot => slot.time);
            
            // Filter time slots to only show those within ±30 minutes of the searched time
            const searchTime = initialSelectedTime || formData.time;
            availableSlots = filterTimeSlotsBySearchTime(availableSlots, searchTime);
            
            // Ensure the initially selected time is included if it was passed from the restaurant page
            if (initialSelectedTime && !availableSlots.includes(initialSelectedTime)) {
              availableSlots = [...availableSlots, initialSelectedTime].sort();
            }
            
            // Store the mapping of time slots to available tables
            const availableTablesMap = {};
            availabilityData.forEach(slot => {
              availableTablesMap[slot.time] = slot.available_tables || [];
            });
            
            // Update the available tables for the selected time
            if (formData.time) {
              const availableTablesForTime = availableTablesMap[formData.time] || [];
              // Filter the available tables to only include those that are available at the selected time
              const filteredTables = availableTables.filter(table => 
                availableTablesForTime.includes(table._id || table.id)
              );
              setAvailableTables(filteredTables);
            }
            
            setAvailableTimeSlots(availableSlots);
            
            // Keep the initially selected time if it was passed from the restaurant page
            if (initialSelectedTime) {
              setFormData(prev => ({
                ...prev,
                time: initialSelectedTime
              }));
            } else if (availableSlots.length > 0 && !availableSlots.includes(formData.time)) {
              // Otherwise, if current selected time is not available, select the first available time
              setFormData(prev => ({
                ...prev,
                time: availableSlots[0]
              }));
            }
          } else {
            // Fallback to half-hour increments if API doesn't return proper data
            let defaultTimeSlots = [
              '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00',
              '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'
            ];
            
            // Ensure the initially selected time is included
            if (initialSelectedTime && !defaultTimeSlots.includes(initialSelectedTime)) {
              defaultTimeSlots = [...defaultTimeSlots, initialSelectedTime].sort();
            }
            
            setAvailableTimeSlots(defaultTimeSlots);
            
            // Keep the initially selected time
            if (initialSelectedTime) {
              setFormData(prev => ({
                ...prev,
                time: initialSelectedTime
              }));
            }
          }
        } catch (apiError) {
          console.error('Error fetching time slots from API:', apiError);
          
          // Get restaurant opening and closing hours
          const openingHours = restaurant.opening_hours || '09:00';
          const closingHours = restaurant.closing_hours || '21:00';
          console.log(`Restaurant hours: ${openingHours} - ${closingHours}`);
          
          // Generate time slots based on restaurant hours
          let timeSlots = generateTimeSlotsByHours(openingHours, closingHours);
          
          // Ensure the initially selected time is included if it's within restaurant hours
          if (initialSelectedTime && !timeSlots.includes(initialSelectedTime)) {
            // Only add the time if it's within restaurant hours
            if (isTimeWithinRestaurantHours(initialSelectedTime, openingHours, closingHours)) {
              timeSlots.push(initialSelectedTime);
              timeSlots.sort();
            }
          }
          
          // Filter time slots to only show those within ±30 minutes of the searched time
          const searchTime = initialSelectedTime || formData.time;
          timeSlots = filterTimeSlotsBySearchTime(timeSlots, searchTime);
          
          setAvailableTimeSlots(timeSlots);
            
          // Keep the initially selected time
          if (initialSelectedTime) {
            setFormData(prev => ({
              ...prev,
              time: initialSelectedTime
            }));
          }
        }
      }
    } catch (error) {
      console.error('Error processing available time slots:', error);
      // Use default time slots if processing fails
      let defaultTimeSlots = [
        '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00',
        '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'
      ];
      
      // Ensure the initially selected time is included
      const initialSelectedTime = restaurant.selectedTime || formData.time;
      if (initialSelectedTime && !defaultTimeSlots.includes(initialSelectedTime)) {
        defaultTimeSlots = [...defaultTimeSlots, initialSelectedTime].sort();
      }
      
      setAvailableTimeSlots(defaultTimeSlots);
      
      // Keep the initially selected time
      if (initialSelectedTime) {
        setFormData(prev => ({
          ...prev,
          time: initialSelectedTime
        }));
      }
    }
  };
  
  // Filter time slots to only show those within ±30 minutes of the searched time
  const filterTimeSlotsBySearchTime = (timeSlots, searchTime) => {
    if (!searchTime || !timeSlots || timeSlots.length === 0) {
      return timeSlots; // Return all slots if no search time or no slots
    }
    
    // Parse the search time into minutes since midnight
    const [searchHour, searchMinute] = searchTime.split(':').map(Number);
    const searchTimeMinutes = searchHour * 60 + searchMinute;
    
    // Filter time slots to only include those within ±30 minutes of the search time
    return timeSlots.filter(slot => {
      // Parse the slot time into minutes since midnight
      const [slotHour, slotMinute] = slot.split(':').map(Number);
      const slotTimeMinutes = slotHour * 60 + slotMinute;
      
      // Check if the slot is within ±30 minutes of the search time
      const timeDifference = Math.abs(slotTimeMinutes - searchTimeMinutes);
      return timeDifference <= 30;
    });
  };
  
  // Helper function to generate time slots based on restaurant hours
  const generateTimeSlotsByHours = (openingHours, closingHours) => {
    const [openingHour, openingMinute] = openingHours.split(':').map(Number);
    const [closingHour, closingMinute] = closingHours.split(':').map(Number);
    
    const timeSlots = [];
    let currentHour = openingHour;
    let currentMinute = openingMinute;
    
    // Generate time slots in 30-minute increments
    while (
      currentHour < closingHour || 
      (currentHour === closingHour && currentMinute <= closingMinute - 30) // Allow booking up to 30 minutes before closing
    ) {
      timeSlots.push(`${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`);
      
      // Increment by 30 minutes
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentHour += 1;
        currentMinute -= 60;
      }
    }
    
    return timeSlots;
  };
  
  // Check if a time is within restaurant hours (and at least 1 hour before closing)
  const isTimeWithinRestaurantHours = (time, openingHours = '09:00', closingHours = '21:00') => {
    // Parse the times into minutes since midnight
    const [timeHour, timeMinute] = time.split(':').map(Number);
    const [openingHour, openingMinute] = openingHours.split(':').map(Number);
    const [closingHour, closingMinute] = closingHours.split(':').map(Number);
    
    const timeMinutes = timeHour * 60 + timeMinute;
    const openingMinutes = openingHour * 60 + openingMinute;
    const closingMinutes = closingHour * 60 + closingMinute;
    
    // Check if time is at least 1 hour before closing
    return timeMinutes >= openingMinutes && timeMinutes <= (closingMinutes - 60);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.date || !formData.time || !formData.tableId) {
      alert('Please select a date, time, and table');
      return;
    }
    
    // Log both ID formats for debugging
    console.log("restaurant._id = ", restaurant._id);
    console.log("restaurant.id = ", restaurant.id);
    
    // Determine which ID to use (prefer _id if available, fallback to id)
    // MongoDB uses _id as the primary identifier
    const restaurantId = restaurant._id || restaurant.id;
    console.log("Using restaurant ID:", restaurantId);
    
    if (!restaurantId) {
      console.error('No valid restaurant ID found');
      alert('Booking failed: Restaurant information is incomplete.');
      return;
    }

    try {
      // Get the current token from localStorage at the time of submission
      const token = localStorage.getItem("auth_token");
      
      // Check if user is authenticated
      if (!token) {
        alert('You need to be logged in to book a table. Please log in and try again.');
        return;
      }
      
      // Prepare booking data for backend
      const bookingData = {
        // If we have a MongoDB ObjectId (_id), use it directly without converting to string
        // This helps avoid issues with ObjectId format validation on the backend
        restaurant_id: restaurant._id || String(restaurantId),
        table_id: formData.tableId,
        date: formData.date,
        time: formData.time,
        party_size: Number(formData.people.split(' ')[0]),
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        comments: formData.comments
      };
      
      // For debugging - log the complete restaurant object
      console.log("Complete restaurant object:", restaurant);
      console.log("Token being used:", token);
      console.log("Booking data:", bookingData);

      // Send booking to backend with proper CORS headers
      const response = await axios.post(
        getApiUrl('/customer/reservations/book'),
        bookingData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          withCredentials: false // Try setting this to false for CORS issues
        }
      );
      
      console.log('Booking response:', response.data);
      
      // Show custom confirmation popup instead of alert
      setShowConfirmation(true);
      
      // Don't close the modal yet - we'll close it after user clicks the button
    } catch (error) {
      console.error('Booking failed:', error);
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Error response:', error.response.data);
        console.error('Error status:', error.response.status);
        alert(`Booking failed: ${error.response.data?.detail || 'Please try again.'}`);
      } else if (error.request) {
        // The request was made but no response was received
        console.error('Error request:', error.request);
        alert('Booking failed: No response from server. Please try again later.');
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('Error message:', error.message);
        alert(`Booking failed: ${error.message}`);
      }
    }
  };

  const handleTimeSlotError = (error) => {
    console.error('Error processing available time slots:', error);
    // Use default time slots if processing fails
    const defaultTimeSlots = [
      '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00',
      '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'
    ];
    setAvailableTimeSlots(defaultTimeSlots);
  };
  
  if (!isOpen || !restaurant) return null;
  
  // Handle click outside to close the modal
  const handleOverlayClick = (e) => {
    if (e.target.className === 'booking-modal-overlay') {
      onClose();
    }
  };
  
  return (
    <div className="booking-modal-overlay" onClick={handleOverlayClick}>
      {showConfirmation ? (
        <div className="confirmation-popup">
          <div className="confirmation-content">
            <h2>Congratulations!</h2>
            <p>Your booking at {restaurant?.name || 'the restaurant'} has been confirmed!</p>
            <button 
              className="return-button" 
              onClick={() => {
                setShowConfirmation(false);
                onClose();
                window.location.href = 'http://localhost:3000/restaurants';
              }}
            >
              Return to Restaurants
            </button>
          </div>
        </div>
      ) : (
        <div className="booking-modal">
        <div className="booking-modal-header">
          <h2>Book a table at {restaurant.name}</h2>
          <button className="close-booking-modal" onClick={onClose}><FaTimes /></button>
        </div>
        
        <div className="booking-modal-body">
          {restaurant && (
            <div className="restaurant-preview">
              <div className="restaurant-image-container">
                {restaurantImages.length > 0 && (
                  <>
                    <img 
                      src={restaurantImages[currentImageIndex]} 
                      alt={restaurant.name} 
                      className="restaurant-image"
                    />
                    {restaurantImages.length > 1 && (
                      <>
                        <button className="image-nav prev" onClick={prevImage}><FaArrowLeft /></button>
                        <button className="image-nav next" onClick={nextImage}><FaArrowRight /></button>
                      </>
                    )}
                  </>
                )}
              </div>
              <div className="restaurant-info">
                <h3>{restaurant.name}</h3>
                <p>{restaurant.address}, {restaurant.city}</p>
                <span className="restaurant-rating">★ {restaurant.rating}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date"><FaCalendarAlt className="form-icon" /> Date *</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="form-group">
                <label htmlFor="people"><FaUsers className="form-icon" /> Party Size *</label>
                <select
                  id="people"
                  name="people"
                  value={formData.people}
                  onChange={handleChange}
                  required
                >
                  <option value="1 person">1 person</option>
                  <option value="2 persons">2 persons</option>
                  <option value="3 persons">3 persons</option>
                  <option value="4 persons">4 persons</option>
                  <option value="5 persons">5 persons</option>
                  <option value="6 persons">6 persons</option>
                  <option value="7 persons">7 persons</option>
                  <option value="8 persons">8 persons</option>
                  <option value="9 persons">9 persons</option>
                  <option value="10 persons">10 persons</option>
                  <option value="11 persons">11 persons</option>
                  <option value="12 persons">12 persons</option>
                </select>
              </div>
            </div>
            
            {/* Table Selection Section */}
            <div className="form-section">
              <h4>Available Tables</h4>
              {!formData.date ? (
                <div className="info-message">Please select a date to see available tables</div>
              ) : isLoadingTables ? (
                <div className="loading-message">Loading available tables...</div>
              ) : tableError ? (
                <div className="error-message">{tableError}</div>
              ) : availableTables.length === 0 ? (
                <div className="info-message">No tables available for this date and party size</div>
              ) : (
                <div className="table-selection">
                  {availableTables.map(table => (
                    <div 
                      key={table._id} 
                      className={`table-option ${formData.tableId === table._id ? 'selected' : ''}`}
                      onClick={() => setFormData({...formData, tableId: table._id})}
                    >
                      <FaChair className="table-icon" />
                      <div className="table-details">
                        <div className="table-name">Table {table.table_number}</div>
                        <div className="table-capacity">{table.capacity} seats</div>
                        {table.section && <div className="table-section">{table.section}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Time Selection Section */}
            <div className="form-section">
              <h4>Available Times</h4>
              {!formData.date || !formData.tableId ? (
                <div className="info-message">Please select a date and table to see available times</div>
              ) : availableTimeSlots.length === 0 ? (
                <div className="info-message">No time slots available for this date and table</div>
              ) : (
                <div className="time-selection">
                  <div className="form-group">
                    <label htmlFor="time"><FaClock className="form-icon" /> Time *</label>
                    <select
                      id="time"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      required
                    >
                      {availableTimeSlots.map(timeSlot => {
                        // Convert 24h format to 12h format for display
                        const [hours, minutes] = timeSlot.split(':');
                        const hour = parseInt(hours);
                        const ampm = hour >= 12 ? 'PM' : 'AM';
                        const displayHour = hour % 12 || 12;
                        const displayTime = `${displayHour}:${minutes} ${ampm}`;
                        
                        return (
                          <option key={timeSlot} value={timeSlot}>
                            {displayTime}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First name *</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  placeholder="John"
                />
              </div>
              <div className="form-group">
                <label htmlFor="lastName">Last name *</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  placeholder="Smith"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="john.smith@gmail.com"
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone *</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="973-642-6618"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="comments">Comments (optional)</label>
              <textarea
                id="comments"
                name="comments"
                value={formData.comments}
                onChange={handleChange}
                rows="3"
                placeholder="Any special requests or information the restaurant should know"
              ></textarea>
            </div>



            <button type="submit" className="book-table-submit">Book a table</button>
          </form>
        </div>
      </div>
      )}
    </div>
  );
};

export default BookingModal;