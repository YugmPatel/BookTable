import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ManagerNavBar from '../components/ManagerNavBar';
import { FiArrowLeft, FiCalendar, FiPlus, FiTrash2 } from 'react-icons/fi';
import '../styles/BulkAvailabilityPage.css';

const BulkAvailabilityPage = () => {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [tables, setTables] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const [formData, setFormData] = useState({
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    time_slots: ['18:00', '19:00', '20:00'],
    tables: []
  });
  
  const [newTimeSlot, setNewTimeSlot] = useState('');

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("role");
    
    if (!token || role !== "manager") {
      navigate("/login");
      return;
    }
    
    // Fetch restaurant and tables data
    fetchRestaurantData();
    fetchTables();
  }, [restaurantId, navigate]);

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
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      setError('Failed to load restaurant details');
    }
  };

  const fetchTables = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("auth_token");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for tables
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
        throw new Error(`Failed to fetch tables: ${response.status}`);
      }
      
      const data = await response.json();
      setTables(data);
      
      // Initialize with all tables selected
      setFormData(prev => ({
        ...prev,
        tables: data.map(table => table._id)
      }));
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching tables:', error);
      setError('Failed to load tables');
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleTableToggle = (tableId) => {
    setFormData(prev => {
      const isSelected = prev.tables.includes(tableId);
      
      if (isSelected) {
        // Remove table from selection
        return {
          ...prev,
          tables: prev.tables.filter(id => id !== tableId)
        };
      } else {
        // Add table to selection
        return {
          ...prev,
          tables: [...prev.tables, tableId]
        };
      }
    });
  };

  const handleSelectAllTables = () => {
    setFormData(prev => ({
      ...prev,
      tables: tables.map(table => table._id)
    }));
  };

  const handleDeselectAllTables = () => {
    setFormData(prev => ({
      ...prev,
      tables: []
    }));
  };

  const handleAddTimeSlot = () => {
    if (!newTimeSlot) return;
    
    // Validate time format (HH:MM)
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!timeRegex.test(newTimeSlot)) {
      setError('Invalid time format. Please use HH:MM format (e.g., 18:30)');
      return;
    }
    
    // Check if time slot already exists
    if (formData.time_slots.includes(newTimeSlot)) {
      setError('This time slot is already added');
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      time_slots: [...prev.time_slots, newTimeSlot].sort()
    }));
    
    setNewTimeSlot('');
    setError('');
  };

  const handleRemoveTimeSlot = (slot) => {
    setFormData(prev => ({
      ...prev,
      time_slots: prev.time_slots.filter(time => time !== slot)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    
    // Validate form
    if (formData.time_slots.length === 0) {
      setError('Please add at least one time slot');
      return;
    }
    
    if (formData.tables.length === 0) {
      setError('Please select at least one table');
      return;
    }
    
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        setError('Authentication required. Please log in again.');
        navigate('/login');
        return;
      }
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for bulk availability
      const apiUrl = getApiUrl(`/table/restaurants/${restaurantId}/bulk-availability`);
      
      // Log the payload for debugging
      const payload = {
        restaurant_id: restaurantId,
        start_date: formData.start_date,
        end_date: formData.end_date,
        time_slots: formData.time_slots,
        tables: formData.tables
      };
      console.log('Sending payload:', payload);
      
      // Use axios for better error handling
      const axios = (await import('axios')).default;
      
      const response = await axios.post(
        apiUrl,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      console.log('API response:', response.data);
      
      setSuccessMessage(`Availability set successfully for ${response.data.tables_updated} tables across ${response.data.dates_updated} dates`);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (error) {
      console.error('Error setting bulk availability:', error);
      
      // More detailed error message
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Error response:', error.response.data);
        setError(`Failed to set bulk availability: ${error.response.status} - ${error.response.data.detail || 'Unknown error'}`);
      } else if (error.request) {
        // The request was made but no response was received
        setError('Failed to set bulk availability: No response from server');
      } else {
        // Something happened in setting up the request that triggered an Error
        setError(`Failed to set bulk availability: ${error.message}`);
      }
    }
  };

  const goBack = () => {
    navigate(`/manager/restaurants/${restaurantId}/tables`);
  };

  return (
    <div className="bulk-availability-page">
      <ManagerNavBar />
      
      <div className="bulk-availability-content">
        <div className="bulk-availability-header">
          <button className="back-button" onClick={goBack}>
            <FiArrowLeft /> Back to Tables
          </button>
          <h1>{restaurant ? restaurant.name : 'Restaurant'} - Bulk Availability</h1>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        {successMessage && <div className="success-message">{successMessage}</div>}
        
        {isLoading ? (
          <div className="loading-state">Loading tables...</div>
        ) : (
          <form onSubmit={handleSubmit} className="bulk-availability-form">
            <div className="form-section">
              <h2>Date Range</h2>
              <div className="date-range-inputs">
                <div className="form-group">
                  <label htmlFor="start_date">Start Date</label>
                  <input
                    type="date"
                    id="start_date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="end_date">End Date</label>
                  <input
                    type="date"
                    id="end_date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleInputChange}
                    min={formData.start_date}
                    required
                  />
                </div>
              </div>
            </div>
            
            <div className="form-section">
              <h2>Time Slots</h2>
              <p className="section-description">
                Add time slots when tables will be available for booking
              </p>
              
              <div className="time-slot-input">
                <div className="form-group">
                  <label htmlFor="new_time_slot">Add Time Slot (HH:MM)</label>
                  <div className="input-with-button">
                    <input
                      type="text"
                      id="new_time_slot"
                      placeholder="e.g., 18:30"
                      value={newTimeSlot}
                      onChange={(e) => setNewTimeSlot(e.target.value)}
                      pattern="^([01]\d|2[0-3]):([0-5]\d)$"
                    />
                    <button 
                      type="button" 
                      className="add-button"
                      onClick={handleAddTimeSlot}
                    >
                      <FiPlus /> Add
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="time-slots-list">
                {formData.time_slots.length === 0 ? (
                  <p className="no-items">No time slots added yet</p>
                ) : (
                  formData.time_slots.map(slot => (
                    <div key={slot} className="time-slot-item">
                      <span>{slot}</span>
                      <button 
                        type="button" 
                        className="remove-button"
                        onClick={() => handleRemoveTimeSlot(slot)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            <div className="form-section">
              <h2>Select Tables</h2>
              <p className="section-description">
                Choose which tables to apply this availability to
              </p>
              
              <div className="select-all-actions">
                <button 
                  type="button" 
                  className="text-button"
                  onClick={handleSelectAllTables}
                >
                  Select All
                </button>
                <button 
                  type="button" 
                  className="text-button"
                  onClick={handleDeselectAllTables}
                >
                  Deselect All
                </button>
              </div>
              
              <div className="tables-selection">
                {tables.length === 0 ? (
                  <p className="no-items">No tables found</p>
                ) : (
                  tables.map(table => (
                    <div 
                      key={table._id} 
                      className={`table-selection-item ${formData.tables.includes(table._id) ? 'selected' : ''}`}
                      onClick={() => handleTableToggle(table._id)}
                    >
                      <div className="checkbox">
                        <input 
                          type="checkbox" 
                          checked={formData.tables.includes(table._id)} 
                          onChange={() => {}} // Handled by the div click
                          id={`table-${table._id}`}
                        />
                        <label htmlFor={`table-${table._id}`}></label>
                      </div>
                      <div className="table-info">
                        <span className="table-number">Table #{table.table_number}</span>
                        <span className="table-capacity">{table.capacity} chairs</span>
                        {table.section && <span className="table-section">{table.section}</span>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            <div className="form-actions">
              <button type="submit" className="primary-button">
                <FiCalendar /> Set Availability
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BulkAvailabilityPage;
