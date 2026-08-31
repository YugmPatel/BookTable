import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ManagerNavBar from '../components/ManagerNavBar';
import { FiArrowLeft, FiCalendar, FiCheck, FiX } from 'react-icons/fi';
import '../styles/TableAvailabilityPage.css';

const TableAvailabilityPage = () => {
  const { restaurantId, tableId } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [table, setTable] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [availabilityData, setAvailabilityData] = useState({});
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [slotDuration, setSlotDuration] = useState(60); // Fixed to 1 hour
  const [savedAvailability, setSavedAvailability] = useState({})

  // Generate time slots from opening to closing hours
  const generateTimeSlots = (openingHour, closingHour) => {
    const slots = [];
    const [openHour, openMinute] = openingHour.split(':').map(Number);
    const [closeHour, closeMinute] = closingHour.split(':').map(Number);
    
    let currentHour = openHour;
    let currentMinute = openMinute;
    
    while (
      currentHour < closeHour || 
      (currentHour === closeHour && currentMinute < closeMinute)
    ) {
      const formattedHour = currentHour.toString().padStart(2, '0');
      const formattedMinute = currentMinute.toString().padStart(2, '0');
      slots.push(`${formattedHour}:${formattedMinute}`);
      
      // Advance by the selected slot duration
      currentMinute += slotDuration;
      if (currentMinute >= 60) {
        currentHour += Math.floor(currentMinute / 60);
        currentMinute = currentMinute % 60;
      }

      // Adjust for specific slot durations
      if (slotDuration === 90) {
        currentHour += 0.5;
      } else if (slotDuration === 120) {
        currentHour += 1;
      } else if (slotDuration === 150) {
        currentHour += 1.5;
      }
    }
    
    return slots;
  };

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("role");
    
    if (!token || role !== "manager") {
      navigate("/login");
      return;
    }
    
    // Load saved availability from localStorage if available
    const savedAvailabilityFromStorage = localStorage.getItem(`table_availability_${tableId}`);
    if (savedAvailabilityFromStorage) {
      try {
        const parsedData = JSON.parse(savedAvailabilityFromStorage);
        setSavedAvailability(parsedData);
        console.log('Loaded saved availability from localStorage:', parsedData);
      } catch (error) {
        console.error('Error parsing saved availability from localStorage:', error);
      }
    }
    
    // Fetch restaurant, table, and availability data
    fetchRestaurantData();
    fetchTableData();
  }, [restaurantId, tableId, navigate]);

  useEffect(() => {
    if (restaurant && table) {
      fetchAvailabilityData();
    }
  }, [restaurant, table, selectedDate, slotDuration]);
  
  // Save to localStorage whenever savedAvailability changes
  useEffect(() => {
    if (Object.keys(savedAvailability).length > 0) {
      localStorage.setItem(`table_availability_${tableId}`, JSON.stringify(savedAvailability));
      console.log('Saved availability to localStorage:', savedAvailability);
    }
  }, [savedAvailability, tableId]);

  const fetchRestaurantData = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for the specific restaurant
      // Fix: Use the correct endpoint path
      const apiUrl = getApiUrl(`/manager/restaurants/${restaurantId}`);
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch restaurant: ${response.status}`);
      }
      
      const data = await response.json();
      setRestaurant(data);
      
      // Generate time slots based on restaurant hours
      if (data.opening_hours && data.closing_hours) {
        const slots = generateTimeSlots(data.opening_hours, data.closing_hours);
        setTimeSlots(slots);
      }
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      setError('Failed to load restaurant details');
    }
  };

  const fetchTableData = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for all tables first, then filter for the specific table
      // Fix: The API doesn't have a single table endpoint, so we need to get all tables and filter
      const apiUrl = getApiUrl(`/table/restaurants/${restaurantId}/tables`);
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch table: ${response.status}`);
      }
      
      const tables = await response.json();
      // Find the specific table by ID
      const tableData = tables.find(t => t._id === tableId);
      
      if (!tableData) {
        throw new Error('Table not found');
      }
      
      setTable(tableData);
    } catch (error) {
      console.error('Error fetching table:', error);
      setError('Failed to load table details');
    }
  };

  const fetchAvailabilityData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("auth_token");
      const { getApiUrl } = await import('../config/api');

      // Initialize availability data with all slots set to false (unavailable)
      let initialAvailability = {};
      timeSlots.forEach(time => {
        initialAvailability[time] = false;
      });

      console.log(`Fetching availability for table ${tableId} on date ${selectedDate}`);
      
      // First check if we have saved data in our state
      if (savedAvailability && savedAvailability[selectedDate]) {
        console.log('Using saved availability from state for date:', selectedDate, savedAvailability[selectedDate]);
        setAvailabilityData(savedAvailability[selectedDate]);
        setIsLoading(false);
        return; // Exit early since we have the data
      }

      // If no saved data, try to fetch from API
      const apiUrl = getApiUrl(`/table/restaurants/${restaurantId}/tables/${tableId}/availability?start_date=${selectedDate}&end_date=${selectedDate}`);
      console.log(`API URL: ${apiUrl}`);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        mode: 'cors'
      });

      console.log(`API Response status: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log('Availability data received:', data);

        if (data && data.length > 0) {
          const dateData = data.find(d => d.date === selectedDate);
          console.log('Date specific data:', dateData);
          
          if (dateData && dateData.time_slots && Array.isArray(dateData.time_slots)) {
            console.log('Time slots found:', dateData.time_slots.length);
            
            // Reset initialAvailability to ensure we start fresh
            initialAvailability = {};
            timeSlots.forEach(time => {
              initialAvailability[time] = false;
            });
            
            // Map the time slots from the API to our state
            dateData.time_slots.forEach(slot => {
              if (slot.time && slot.available !== undefined) {
                initialAvailability[slot.time] = Boolean(slot.available);
                console.log(`Setting ${slot.time} to ${slot.available}`);
              }
            });
            
            // Store this in our savedAvailability state for this date
            const newSavedAvailability = { ...savedAvailability };
            newSavedAvailability[selectedDate] = { ...initialAvailability };
            setSavedAvailability(newSavedAvailability);
            
            // Set the current availability data
            setAvailabilityData(initialAvailability);
          } else {
            console.warn('No time slots found in date data');
            setAvailabilityData(initialAvailability); // Use default (all unavailable)
          }
        } else {
          console.warn('No availability data found for the selected date');
          setAvailabilityData(initialAvailability); // Use default (all unavailable)
        }
      } else {
        console.warn(`API error: ${response.status}`);
        setAvailabilityData(initialAvailability); // Use default (all unavailable)
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error in availability process:', error);
      setError('Failed to load availability data');
      setIsLoading(false);
    }
  };

  const handleAvailabilityToggle = (time) => {
    // Update the current availability data
    const newAvailabilityData = {
      ...availabilityData,
      [time]: !availabilityData[time]
    };
    setAvailabilityData(newAvailabilityData);
    
    // Also update the savedAvailability for the current date
    const newSavedAvailability = { ...savedAvailability };
    if (!newSavedAvailability[selectedDate]) {
      newSavedAvailability[selectedDate] = {};
    }
    newSavedAvailability[selectedDate] = { ...newAvailabilityData };
    setSavedAvailability(newSavedAvailability);
    
    console.log(`Toggled time slot ${time} to ${!availabilityData[time]}`);
  };

  const handleSaveAvailability = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("auth_token");
      const { getApiUrl } = await import('../config/api');

      // Generate dates between start and end date
      const dates = getDatesInRange(selectedDate, endDate);
      console.log('Saving availability for dates:', dates);
      console.log('Current availability state:', availabilityData);

      // Ensure all slots are included in the payload
      const timeSlotArray = timeSlots.map(time => {
        const isAvailable = availabilityData[time] === true;
        console.log(`Time slot ${time}: available = ${isAvailable}`);
        return {
          time,
          available: isAvailable
        };
      });

      // Create payload for each date in the range
      const payload = dates.map(date => ({
        date,
        time_slots: timeSlotArray
      }));

      console.log('Sending payload to API:', JSON.stringify(payload, null, 2));

      const apiUrl = getApiUrl(`/table/restaurants/${restaurantId}/tables/${tableId}/availability`);
      console.log('API URL for saving:', apiUrl);

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        body: JSON.stringify(payload),
        mode: 'cors'
      });

      console.log('API response status:', response.status);

      if (!response.ok) {
        throw new Error(`Failed to save availability: ${response.status}`);
      }

      const responseData = await response.json();
      console.log('API response data:', responseData);

      // Update our savedAvailability state for all dates in the range
      const newSavedAvailability = { ...savedAvailability };
      dates.forEach(date => {
        newSavedAvailability[date] = { ...availabilityData };
      });
      setSavedAvailability(newSavedAvailability);

      // Verify the data was saved by immediately fetching it back
      console.log('Verifying data was saved to backend...');
      setTimeout(async () => {
        try {
          const verifyUrl = getApiUrl(`/table/restaurants/${restaurantId}/tables/${tableId}/availability?start_date=${selectedDate}&end_date=${endDate}`);
          const verifyResponse = await fetch(verifyUrl, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token || ''}`
            },
            mode: 'cors'
          });
          
          if (verifyResponse.ok) {
            const verifyData = await verifyResponse.json();
            console.log('Verification data from backend:', verifyData);
            console.log('Backend data verification complete!');
          } else {
            console.warn('Could not verify data was saved, status:', verifyResponse.status);
          }
        } catch (verifyError) {
          console.error('Error verifying saved data:', verifyError);
        }
      }, 1000);

      setSuccessMessage('Availability saved successfully for all selected dates');
      setIsLoading(false);

      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (error) {
      console.error('Error saving availability:', error);
      setError('Failed to save availability');
      setIsLoading(false);

      setTimeout(() => {
        setError('');
      }, 3000);
    }
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    
    // If end date is before start date, update end date
    if (e.target.value > endDate) {
      setEndDate(e.target.value);
    }
  };
  
  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
  };
  
  // Helper function to generate all dates between start and end date
  const getDatesInRange = (startDate, endDate) => {
    const dates = [];
    let currentDate = new Date(startDate);
    const lastDate = new Date(endDate);
    
    // Add one day to include the end date
    lastDate.setDate(lastDate.getDate() + 1);
    
    while (currentDate < lastDate) {
      dates.push(currentDate.toISOString().split('T')[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return dates;
  };

  const goBack = () => {
    navigate(`/manager/restaurants/${restaurantId}/tables`);
  };

  // Calculate the date range for the next month
  const getDateRange = () => {
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);
    
    return {
      min: today.toISOString().split('T')[0],
      max: nextMonth.toISOString().split('T')[0]
    };
  };

  const dateRange = getDateRange();

  return (
    <div className="table-availability-page">
      <ManagerNavBar />
      
      <div className="availability-content">
        <div className="availability-header">
          <button className="back-button" onClick={goBack}>
            <FiArrowLeft /> Back to Tables
          </button>
          <h1>
            {restaurant ? restaurant.name : 'Restaurant'} - 
            Table #{table ? table.table_number : ''} Availability
          </h1>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        {successMessage && <div className="success-message">{successMessage}</div>}
        
        <div className="date-selector">
          <div className="form-group">
            <label htmlFor="date">Start Date:</label>
            <input
              type="date"
              id="date"
              value={selectedDate}
              onChange={handleDateChange}
              min={dateRange.min}
              max={dateRange.max}
            />
          </div>
          <div className="form-group">
            <label htmlFor="end-date">End Date:</label>
            <input
              type="date"
              id="end-date"
              value={endDate}
              onChange={handleEndDateChange}
              min={selectedDate}
              max={dateRange.max}
            />
          </div>
          <button className="primary-button" onClick={handleSaveAvailability}>
            Save Availability
          </button>
        </div>
        
        {isLoading ? (
          <div className="loading-state">Loading availability...</div>
        ) : (
          <div className="time-slots-container">
            <h2>Time Slots for {selectedDate}</h2>
            <div className="time-slots-grid">
              {timeSlots.map(time => (
                <div 
                  key={time} 
                  className={`time-slot ${availabilityData[time] ? 'available' : 'unavailable'}`}
                  onClick={() => handleAvailabilityToggle(time)}
                >
                  <span className="time">{time}</span>
                  <span className="status">
                    {availabilityData[time] ? (
                      <FiCheck className="available-icon" />
                    ) : (
                      <FiX className="unavailable-icon" />
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TableAvailabilityPage;
