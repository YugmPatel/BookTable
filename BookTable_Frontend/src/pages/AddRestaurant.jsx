import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiMapPin, FiPhone, FiMail, FiClock, FiInfo, FiSave, FiUpload, FiX } from "react-icons/fi";
import { FaUtensils, FaCity, FaStore, FaChair } from "react-icons/fa";
import ManagerMapComponent from "../components/ManagerMapComponent";
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import "../styles/AddRestaurant.css";

const MAX_IMAGES = 4;

const AddRestaurant = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;
  
  // Get manager ID and token from localStorage
  const [managerId, setManagerId] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  
  useEffect(() => {
    // Check if user is authenticated as a manager
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("role");
    const userId = localStorage.getItem("user_id");
    const userData = localStorage.getItem("user");
    
    console.log("Auth check in AddRestaurant:", { 
      token: token ? "Token exists" : "No token", 
      role, 
      userId,
      userData: userData ? JSON.parse(userData) : null
    });
    
    // Try to decode the token to check the role directly
    if (token) {
      try {
        // Split the token to get the payload part
        const tokenParts = token.split('.');
        if (tokenParts.length === 3) {
          // Base64 decode the payload
          const payload = JSON.parse(atob(tokenParts[1]));
          console.log("Decoded token payload:", payload);
        }
      } catch (e) {
        console.error("Error decoding token:", e);
      }
    }
    
    if (!token || role !== "manager") {
      console.log("Not authenticated as manager, redirecting to login");
      navigate("/login");
      return;
    }
    
    // Set the auth token in state
    setAuthToken(token);
    
    if (userId) {
      console.log("Setting manager ID from localStorage:", userId);
      setManagerId(userId);
    } else {
      console.warn("No user ID found in localStorage - using test ID");
      // For testing only - in production, this should redirect to login
      // This ID must be a valid MongoDB ObjectId format (24 hex characters)
      setManagerId("507f1f77bcf86cd799439011");
    }
  }, [navigate]);

  // State for celebration dialog
  const [showCelebration, setShowCelebration] = useState(false);
  
  // Basic state setup
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    phone: "",
    email: "",
    cuisine: "",
    openingHours: "09:00",
    closingHours: "21:00",
    tableConfig: "",
    description: "",
    photos: [],
    latitude: "",
    longitude: ""
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  // Set a default location (San Jose, CA) to ensure map loads properly
  const [selectedLocation, setSelectedLocation] = useState({
    latitude: 37.3382,
    longitude: -121.8863
  });
  const [selectedImages, setSelectedImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = (acceptedFiles) => {
    const newPreviews = acceptedFiles.map(file => URL.createObjectURL(file));
    setSelectedImages(prev => [...prev, ...newPreviews]);
    
    // Store files for later upload
    setFormData(prev => ({
      ...prev,
      photos: [...prev.photos, ...acceptedFiles]
    }));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {'image/*': []},
    maxFiles: 4,
    onDrop: handleImageUpload
  });

  // Handle location selection from map
  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    setFormData(prev => ({
      ...prev,
      latitude: location.latitude.toString(),
      longitude: location.longitude.toString()
    }));
  };

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Validate required fields
      if (!formData.name || !formData.address || !formData.city || !formData.phone || 
          !formData.cuisine || !formData.openingHours || !formData.closingHours || 
          !formData.tableConfig || !formData.latitude || !formData.longitude) {
        throw new Error("Please fill in all required fields and select a location on the map");
      }
      
      // Use the auth token from state
      if (!authToken || !managerId) {
        console.error('Authentication error: Missing token or manager ID', { authToken, managerId });
        setError('Session expired. Please log in again.');
        navigate('/login');
        return;
      }

      // Get user data from localStorage to ensure we have the correct ID
      const userData = localStorage.getItem('user');
      const parsedUserData = userData ? JSON.parse(userData) : null;
      const userId = parsedUserData?.id || localStorage.getItem('user_id');
      
      console.log('User data for manager_id:', { parsedUserData, userId });
      
      if (!userId) {
        throw new Error('User ID not found. Please log in again.');
      }
      
      // Prepare the data for the API - without photos initially
      const restaurantData = {
        name: formData.name.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        phone: formData.phone.trim(),
        email: formData.email ? formData.email.trim() : null,
        cuisine: formData.cuisine.trim(),
        description: formData.description ? formData.description.trim() : null,
        opening_hours: formData.openingHours,
        closing_hours: formData.closingHours,
        table_config: formData.tableConfig,
        photos: [], // Start with empty photos array, we'll upload them separately
        manager_id: userId // Add back the manager_id with the correct user ID
      };

      console.log('Submitting restaurant data:', JSON.stringify(restaurantData, null, 2));

      const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
      const API_URL = `${API_BASE}/api/manager/restaurant`;
      
      console.log('Submitting to:', API_URL);
      
      try {
        console.log('Sending request to:', API_URL);
        
        // Get the token directly from localStorage to ensure it's the most current value
        const token = localStorage.getItem('auth_token');
        console.log('Using auth token:', token ? 'Token exists' : 'No token');
        
        // Get the user role from localStorage again to ensure it's current
        const currentRole = localStorage.getItem('role');
        console.log('Current role before API call:', currentRole);
        
        // Log the complete request details
        console.log('API request details:', {
          url: API_URL,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          data: restaurantData
        });
        
        // Send restaurant data as JSON
        const response = await axios.post(
          API_URL,
          restaurantData,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            withCredentials: true
          }
        );
        
        // If we have photos to upload, upload them now
        if (formData.photos && formData.photos.length > 0) {
          const restaurantId = response.data.restaurant_id;
          const uploadUrl = `${API_BASE}/api/manager/restaurant/${restaurantId}/upload-photos`;
          
          console.log(`Uploading ${formData.photos.length} photos for restaurant ID: ${restaurantId}`);
          
          // Create FormData for photo uploads
          const photoFormData = new FormData();
          formData.photos.forEach((photo, index) => {
            photoFormData.append('photos', photo);
          });
          
          // Upload photos
          const photoResponse = await axios.post(
            uploadUrl,
            photoFormData,
            {
              headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`
              },
              withCredentials: true
            }
          );
          
          console.log('Photo upload response:', photoResponse.data);
        }
        
        console.log('API response:', response.data);
        
        // Show success message
        setSuccess('Restaurant submitted successfully!');
        
        // Reset form
        setFormData({
          name: "",
          address: "",
          city: "",
          phone: "",
          email: "",
          cuisine: "",
          description: "",
          openingHours: "09:00",
          closingHours: "22:00",
          tableConfig: "4-seaters",
          photos: [],
          latitude: "",
          longitude: ""
        });
        
        // Show celebration popup instead of redirecting
        setShowCelebration(true);
      } catch (error) {
        // Handle API errors
        console.error('API error:', error);
        if (error.response) {
          // The request was made and the server responded with a status code
          // that falls out of the range of 2xx
          console.log('Error response data:', error.response.data);
          
          // Extract error details for better debugging
          const errorDetail = error.response.data?.detail;
          const errorMessage = typeof errorDetail === 'object' 
            ? JSON.stringify(errorDetail) 
            : (errorDetail || error.response.data?.message || 'Failed to submit restaurant');
            
          throw new Error(errorMessage);
        } else if (error.request) {
          // The request was made but no response was received
          throw new Error('No response from server. Please try again later.');
        } else {
          // Something happened in setting up the request
          throw new Error('Error setting up request: ' + error.message);
        }
      } finally {
        setSelectedLocation(null);
        setSelectedImages([]);
      }
      // No longer automatically redirecting
      // The user will click the button to navigate to dashboard
    } catch (error) {
      console.error("Error submitting form:", error);
      setError(error.message || "Failed to add restaurant. Please try again.");
      
      // For development purposes, show more detailed error in console
      if (error.response && error.response.data) {
        console.log('Detailed error data:', error.response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel button
  const handleCancel = () => {
    navigate("/manager/dashboard");
  };

  // Remove image
  const handleRemoveImage = (index) => {
    const newPhotos = [...formData.photos];
    newPhotos.splice(index, 1);
    
    URL.revokeObjectURL(selectedImages[index]);
    
    setFormData(prev => ({
      ...prev,
      photos: newPhotos
    }));
    
    const newPreviews = [...selectedImages];
    newPreviews.splice(index, 1);
    setSelectedImages(newPreviews);
  };

  // Cleanup previews
  useEffect(() => {
    return () => selectedImages.forEach(URL.revokeObjectURL);
  }, [selectedImages]);

  return (
    <div className="add-restaurant-page">
      {/* Celebration Dialog */}
      {showCelebration && (
        <div className="celebration-overlay">
          <div className="celebration-dialog">
            <div className="celebration-content">
              <h2>🎉 Congratulations! 🎉</h2>
              <p>{isEditing 
                ? "Your restaurant has been updated successfully!" 
                : "Your restaurant has been added successfully!"}</p>
              <p>It will be reviewed by an admin shortly.</p>
              <button 
                className="dashboard-button"
                onClick={() => navigate('/manager/dashboard')}
              >
                Move to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className="add-restaurant-container">
        {/* Left Column - Form Fields */}
        <div className="form-column">
          <div className="back-button">
            <button onClick={handleCancel} className="btn-back">
              <FiArrowLeft /> Back to Dashboard
            </button>
          </div>
          
          <div className="form-header">
            <h1>{isEditing ? "Edit Restaurant" : "Add New Restaurant"}</h1>
            <p>Fill in the details below to create your restaurant profile</p>
          </div>
          
          <form onSubmit={handleSubmit} className="restaurant-form">
            {/* Basic Information Section */}
            <div className="form-section">
              <h2>Basic Information</h2>
              
              <div className="form-group">
                <label htmlFor="name">Restaurant Name*</label>
                <div className="form-control-container">
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter restaurant name"
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="cuisine">Cuisine Type*</label>
                <div className="form-control-container">
                  <input
                    type="text"
                    id="cuisine"
                    name="cuisine"
                    value={formData.cuisine}
                    onChange={handleChange}
                    placeholder="e.g. Italian, Mexican, etc."
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="description">Description</label>
                <div className="form-control-container">
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Tell us about your restaurant"
                    rows="3"
                  />
                </div>
              </div>
            </div>
            
            {/* Location Information Section */}
            <div className="form-section">
              <h2>Location Information</h2>
              
              <div className="form-group">
                <label htmlFor="address">Street Address*</label>
                <div className="form-control-container">
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="123 Main St"
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="city">City*</label>
                <div className="form-control-container">
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    required
                  />
                </div>
              </div>
              
              {formData.latitude && formData.longitude && (
                <div className="coordinates-display">
                  <p>Latitude: {formData.latitude}</p>
                  <p>Longitude: {formData.longitude}</p>
                </div>
              )}
            </div>
            
            {/* Contact Information Section */}
            <div className="form-section">
              <h2>Contact Information</h2>
              
              <div className="form-group">
                <label htmlFor="phone">Phone Number*</label>
                <div className="form-control-container">
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="(123) 456-7890"
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="form-control-container">
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="contact@restaurant.com"
                  />
                </div>
              </div>
            </div>
            
            {/* Hours & Capacity Section */}
            <div className="form-section">
              <h2>Hours & Capacity</h2>
              
              <div className="form-row">
                <div className="form-group half">
                  <label htmlFor="openingHours">Opening Hours*</label>
                  <div className="form-control-container">
                    <input
                      type="time"
                      id="openingHours"
                      name="openingHours"
                      value={formData.openingHours}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-group half">
                  <label htmlFor="closingHours">Closing Hours*</label>
                  <div className="form-control-container">
                    <input
                      type="time"
                      id="closingHours"
                      name="closingHours"
                      value={formData.closingHours}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="tableConfig">Table Configurations*</label>
                <div className="form-control-container">
                  <select
                    id="tableConfig"
                    name="tableConfig"
                    value={formData.tableConfig}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select table configuration</option>
                    <option value="2-seaters">2-seaters only</option>
                    <option value="4-seaters">4-seaters only</option>
                    <option value="mixed">Mixed (2, 4, and 6-seaters)</option>
                    <option value="large-groups">Large groups (8+ seats)</option>
                    <option value="booths">Booth seating</option>
                    <option value="outdoor">Outdoor seating</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* Image Upload Section */}
            <div className="form-section">
              <h2>Image Upload</h2>
              <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
                <input {...getInputProps()} />
                <div className="upload-prompt">
                  <FiUpload size={24} />
                  {isDragActive ? (
                    <p>Drop images here...</p>
                  ) : (
                    <p>Drag & drop images, or click to select</p>
                  )}
                </div>
              </div>
              {isUploading && <p>Uploading...</p>}
              <div className="image-preview-grid">
                {selectedImages.map((image, index) => (
                  <div key={index} className="preview-item">
                    <img src={image} alt="Preview" />
                    <button onClick={() => handleRemoveImage(index)}>
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="form-actions">
              <button type="button" onClick={handleCancel} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? "Processing..." : (
                  <>
                    <FiSave /> {isEditing ? "Update Restaurant" : "Save Restaurant"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
        
        {/* Right Column - Map */}
        <div className="map-column">
          <ManagerMapComponent 
            onLocationSelect={handleLocationSelect}
            initialLocation={selectedLocation}
          />
        </div>
      </div>
    </div>
  );
};

export default AddRestaurant;