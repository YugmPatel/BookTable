import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ManagerNavBar from '../components/ManagerNavBar';
import { FiClock, FiAlertCircle, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import axios from 'axios';
import '../styles/PendingRestaurantsPage.css';

const PendingRestaurantsPage = () => {
  const navigate = useNavigate();
  const [pendingRestaurants, setPendingRestaurants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("role");
    
    if (!token || role !== "manager") {
      navigate("/login");
      return;
    }
    
    // Fetch pending restaurants
    const fetchPendingRestaurants = async () => {
      try {
        setIsLoading(true);
        
        // Get the manager ID from localStorage
        let managerId = localStorage.getItem("user_id");
        
        // For development, use a fallback ID if not found
        if (!managerId) {
          console.warn("Manager ID not found in localStorage, using fallback ID");
          // Use a valid MongoDB ObjectId format (24 hex characters)
          managerId = "507f1f77bcf86cd799439011"; 
          localStorage.setItem("user_id", managerId); // Save it for consistency
        }
        
        console.log("Using manager ID for pending restaurants:", managerId);
        
        // Fetch pending restaurants from the backend API
        console.log(`Fetching pending restaurants for manager: ${managerId}`);
        
        // Import the API configuration
        const { getApiUrl } = await import('../config/api');
        
        try {
          // Get the API URL for pending restaurants
          const apiUrl = getApiUrl(`/manager/restaurants/pending/${managerId}`);
          console.log('Using API URL:', apiUrl);
          
          const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token || ''}`
            },
            mode: 'cors' // Explicitly set CORS mode
          });
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error(`API Error (${response.status}):`, errorText);
            throw new Error(`Failed to fetch pending restaurants: ${response.status}`);
          }
          
          const data = await response.json();
          console.log('Pending restaurants data:', data);
          
          if (Array.isArray(data) && data.length > 0) {
            // Transform the data to match our component's expected format
            const pendingRestaurantsData = data.map(restaurant => {
              // Format photo URLs correctly
              const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
              const photoUrls = Array.isArray(restaurant.photos) ? restaurant.photos.map(photo => {
                // Skip invalid photo entries
                if (!photo || typeof photo !== 'string') {
                  return null;
                }
                
                // If the photo path already contains the full URL, use it as is
                if (photo.startsWith('http')) {
                  return photo;
                }
                
                // Handle the case where the path might already include 'uploads/restaurants'
                if (photo.includes('uploads/restaurants')) {
                  return `${API_BASE}/${photo}`;
                }
                
                // Handle the case where the path might be just the filename or restaurant_id/filename
                return `${API_BASE}/uploads/restaurants/${photo}`;
              }).filter(url => url !== null) : []; // Filter out null values
              
              return {
                ...restaurant,
                photos: photoUrls,
                id: restaurant._id,
                name: restaurant.name,
                cuisine: restaurant.cuisine || 'Not specified',
                address: `${restaurant.address || ''}, ${restaurant.city || ''}`,
                submittedDate: restaurant.created_at || new Date().toISOString().split('T')[0],
                status: restaurant.status || 'pending',
                notes: "Waiting for admin approval"
              };
            });
            
            console.log('Transformed pending restaurants data:', pendingRestaurantsData);
            setPendingRestaurants(pendingRestaurantsData);
          } else {
            console.log('No pending restaurants found');
            setPendingRestaurants([]);
          }
        } catch (error) {
          console.error('Error fetching pending restaurants:', error);
          // For now, use sample data as fallback
          setPendingRestaurants([
            {
              id: 'sample-1',
              name: "Sample Restaurant",
              cuisine: "Sample Cuisine",
              address: "123 Sample St, Sample City",
              submittedDate: new Date().toISOString().split('T')[0],
              status: "pending",
              notes: "This is sample data - API connection failed"
            }
          ]);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching pending restaurants:', error);
        setIsLoading(false);
      }
    };
    
    fetchPendingRestaurants();
  }, [navigate]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <FiClock className="status-icon pending" />;
      case 'approved':
        return <FiCheckCircle className="status-icon approved" />;
      case 'rejected':
        return <FiXCircle className="status-icon rejected" />;
      default:
        return <FiAlertCircle className="status-icon" />;
    }
  };
  
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="pending-restaurants-page">
      <ManagerNavBar />
      
      <div className="pending-content">
        <div className="pending-header">
          <h1>Restaurant Pending Status</h1>
          <p>Track the approval status of your restaurant submissions</p>
        </div>
        
        {isLoading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading pending restaurants...</p>
          </div>
        ) : (
          <>
            {pendingRestaurants.length === 0 ? (
              <div className="no-pending-restaurants">
                <FiAlertCircle size={48} />
                <h2>No Pending Restaurants</h2>
                <p>You don't have any restaurants pending approval at this time.</p>
                <button 
                  className="add-restaurant-btn"
                  onClick={() => navigate('/manager/add-restaurant')}
                >
                  Add New Restaurant
                </button>
              </div>
            ) : (
              <div className="pending-restaurants-list">
                {pendingRestaurants.map(restaurant => (
                  <div key={restaurant.id} className="pending-restaurant-card">
                    <div className="restaurant-status">
                      {getStatusIcon(restaurant.status)}
                      <span className={`status-text ${restaurant.status}`}>
                        {restaurant.status.charAt(0).toUpperCase() + restaurant.status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="restaurant-info">
                      <h3>{restaurant.name}</h3>
                      <p className="cuisine">{restaurant.cuisine}</p>
                      <p className="address">{restaurant.address}</p>
                      <p className="submitted-date">
                        Submitted on: {formatDate(restaurant.submittedDate)}
                      </p>
                      {restaurant.notes && (
                        <p className="notes">
                          <strong>Notes:</strong> {restaurant.notes}
                        </p>
                      )}
                      
                      {/* Restaurant Photos Gallery */}
                      {restaurant.photos && restaurant.photos.length > 0 && (
                        <div className="restaurant-photos">
                          <h4>Restaurant Photos:</h4>
                          <div className="photos-gallery">
                            {restaurant.photos.map((photo, index) => (
                              <div key={index} className="photo-thumbnail">
                                <img 
                                  src={photo} 
                                  alt={`${restaurant.name} - Photo ${index + 1}`} 
                                  onError={(e) => {
                                    console.log(`Failed to load image: ${photo}`);
                                    e.target.onerror = null;
                                    // Use a data URI for the placeholder to avoid additional network requests
                                    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2VlZWVlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5OTk5Ij5JbWFnZSBOb3QgRm91bmQ8L3RleHQ+PC9zdmc+';
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="restaurant-actions">
                      <button 
                        className="view-details-btn"
                        onClick={() => navigate(`/manager/restaurants/${restaurant.id}/details`)}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PendingRestaurantsPage;
