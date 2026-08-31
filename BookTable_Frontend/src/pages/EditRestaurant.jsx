import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiSave } from "react-icons/fi";
import ManagerMapComponent from "../components/ManagerMapComponent";
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import "../styles/AddRestaurant.css";

const MAX_IMAGES = 4;

const EditRestaurant = () => {
  const navigate = useNavigate();
  const { restaurantId } = useParams();
  
  // Get manager ID and token from localStorage
  const [managerId, setManagerId] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showCelebration, setShowCelebration] = useState(false);
  
  // Restaurant form data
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
    latitude: 37.3382,
    longitude: -121.8863
  });
  
  // Separate state for map location to prevent map refreshes when form fields change
  const [mapLocation, setMapLocation] = useState({
    latitude: 37.3382,
    longitude: -121.8863
  });
  
  // Photo upload state
  const [selectedImages, setSelectedImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  
  useEffect(() => {
    // Check if user is authenticated as a manager
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("role");
    const userId = localStorage.getItem("user_id");
    
    if (!token || role !== "manager") {
      navigate("/login");
      return;
    }
    
    // Set the auth token in state
    setAuthToken(token);
    
    if (userId) {
      setManagerId(userId);
    } else {
      // For testing only - in production, this should redirect to login
      setManagerId("507f1f77bcf86cd799439011");
    }
    
    // Fetch restaurant data
    if (restaurantId && token) {
      fetchRestaurantData(token);
    }
  }, [navigate, restaurantId]);
  
  const fetchRestaurantData = async (token) => {
    try {
      setIsLoading(true);
      setError("");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for the specific restaurant
      const apiUrl = getApiUrl(`/manager/restaurants/${restaurantId}`);
      
      const response = await axios.get(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const restaurantData = response.data;
      
      // Transform the data to match our form structure
      const latitude = restaurantData.latitude || 37.3382;
      const longitude = restaurantData.longitude || -121.8863;
      
      setFormData({
        name: restaurantData.name || "",
        cuisine: restaurantData.cuisine || "",
        address: restaurantData.address || "",
        city: restaurantData.city || "",
        latitude: latitude,
        longitude: longitude,
        phone: restaurantData.phone || "",
        email: restaurantData.email || "",
        openingHours: restaurantData.opening_hours || "09:00",
        closingHours: restaurantData.closing_hours || "21:00",
        description: restaurantData.description || "",
        tableConfig: restaurantData.table_config || "mixed"
      });
      
      // Set the map location separately to prevent unnecessary map refreshes
      setMapLocation({
        latitude: latitude,
        longitude: longitude
      });
      
      // Handle photos
      if (restaurantData.photos && restaurantData.photos.length > 0) {
        // Create structured objects for existing photos
        const photoObjects = restaurantData.photos.map(photo => {
          // Determine the URL for the photo
          let photoUrl;
          
          // Check if the photo is already a full URL
          if (photo.startsWith('http')) {
            photoUrl = photo;
          }
          // Handle the case where the path might already include 'uploads/restaurants'
          else if (photo.includes('uploads/restaurants')) {
            photoUrl = `http://localhost:8000/${photo}`;
          }
          // Handle the case where the path might be just the filename
          else {
            photoUrl = `http://localhost:8000/uploads/restaurants/${photo}`;
          }
          
          // Return a structured object for each photo
          return {
            originalPath: photo,  // Keep the original path for API reference
            preview: photoUrl,    // URL for display
            isNew: false          // Flag to indicate this is an existing photo
          };
        });
        
        setSelectedImages(photoObjects);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching restaurant data:", error);
      
      // Check if it's an authentication error
      if (error.response && error.response.status === 401) {
        setError("Authentication error. Please log in again.");
        // Clear token and redirect to login after a delay
        setTimeout(() => {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("role");
          navigate("/login");
        }, 2000);
      } else {
        setError("Failed to load restaurant data. Please try again.");
      }
      
      setIsLoading(false);
    }
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const handleLocationChange = (location) => {
    // Update both the form data and the map location
    setFormData({
      ...formData,
      latitude: location.latitude,
      longitude: location.longitude
    });
    
    // Update map location separately to prevent unnecessary map refreshes
    setMapLocation(location);
  };
  
  const handleImageUpload = (acceptedFiles) => {
    if (selectedImages.length + acceptedFiles.length > MAX_IMAGES) {
      setError(`You can only upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }
    
    // Create object URLs for preview
    const newPreviews = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      isNew: true
    }));
    
    setSelectedImages(prev => [...prev, ...newPreviews]);
  };
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {'image/*': []},
    maxFiles: MAX_IMAGES - selectedImages.length,
    onDrop: handleImageUpload
  });
  
  const removeImage = (index) => {
    // If the image has a preview URL that was created with URL.createObjectURL, revoke it to prevent memory leaks
    const imageToRemove = selectedImages[index];
    if (imageToRemove && imageToRemove.preview && imageToRemove.isNew) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
    
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };
  
  // Clean up object URLs when component unmounts
  useEffect(() => {
    return () => {
      // Clean up the preview URLs when component unmounts
      selectedImages.forEach(image => {
        if (image && image.preview && image.isNew) {
          URL.revokeObjectURL(image.preview);
        }
      });
    };
  }, [selectedImages]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);
      setError("");
      setSuccessMessage("");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for updating the restaurant
      const apiUrl = getApiUrl(`/manager/restaurants/${restaurantId}`);
      
      // Prepare the data for the API
      const restaurantData = {
        name: formData.name,
        cuisine: formData.cuisine,
        address: formData.address,
        city: formData.city,
        latitude: formData.latitude,
        longitude: formData.longitude,
        phone: formData.phone,
        email: formData.email,
        opening_hours: formData.openingHours,
        closing_hours: formData.closingHours,
        description: formData.description,
        table_config: formData.tableConfig,
        manager_id: managerId
      };
      
      // Update the restaurant data
      const response = await axios.put(apiUrl, restaurantData, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      setSuccessMessage("Restaurant updated successfully!");
      
      // Show celebration dialog instead of immediate redirect
      setShowCelebration(true);
      
    } catch (error) {
      console.error("Error updating restaurant:", error);
      
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        const errorDetail = error.response.data?.detail;
        const errorMessage = typeof errorDetail === 'object' 
          ? JSON.stringify(errorDetail) 
          : errorDetail || error.response.data?.message || 'Unknown error occurred';
        
        setError(`Error: ${errorMessage}`);
      } else if (error.request) {
        // The request was made but no response was received
        setError("No response from server. Please check your connection and try again.");
      } else {
        // Something happened in setting up the request that triggered an Error
        setError(`Error: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const goBack = () => {
    navigate("/manager/dashboard");
  };
  
  if (isLoading && !formData.name) {
    return (
      <div className="add-restaurant-page">
        <div className="add-restaurant-container">
          <div className="form-column">
            <button className="btn-back" onClick={goBack}>
              <FiArrowLeft /> Back to Dashboard
            </button>
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading restaurant data...</p>
            </div>
          </div>
          <div className="map-column">
            {/* Map will be shown when data is loaded */}
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="add-restaurant-page">
      <div className="add-restaurant-container">
        <div className="form-column">
          <button className="btn-back" onClick={goBack}>
            <FiArrowLeft /> Back to Dashboard
          </button>
          
          <div className="form-header">
            <h1>Edit Restaurant</h1>
            <p>Update your restaurant information below</p>
          </div>
          
          {error && <div className="error-message">{error}</div>}
          {successMessage && <div className="success-message">{successMessage}</div>}
          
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
                    placeholder="San Jose"
                    required
                  />
                </div>
              </div>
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
                    placeholder="restaurant@example.com"
                  />
                </div>
              </div>
            </div>
            
            {/* Hours & Capacity Section */}
            <div className="form-section">
              <h2>Hours & Capacity</h2>
              
              <div className="form-group">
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
              
              <div className="form-group">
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
              
              <div className="form-group">
                <label htmlFor="tableConfig">Table Configuration*</label>
                <div className="form-control-container">
                  <select
                    id="tableConfig"
                    name="tableConfig"
                    value={formData.tableConfig}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select table configuration</option>
                    <option value="2-seaters">Mostly 2-seater tables</option>
                    <option value="4-seaters">Mostly 4-seater tables</option>
                    <option value="mixed">Mixed table sizes</option>
                    <option value="custom">Custom configuration</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* Photos Section */}
            <div className="form-section">
              <h2>Restaurant Photos</h2>
              <p>Upload up to {MAX_IMAGES} photos of your restaurant (interior, exterior, food, etc.)</p>
              
              <div className="photo-preview-container">
                {selectedImages.map((image, index) => (
                  <div key={index} className="photo-preview">
                    <img 
                      src={image.preview} 
                      alt={`Restaurant preview ${index + 1}`} 
                      onError={(e) => {
                        console.error(`Failed to load image at index ${index}:`, image);
                        e.target.src = 'https://via.placeholder.com/150?text=Image+Error';
                      }}
                    />
                    <button 
                      type="button" 
                      className="remove-photo-btn"
                      onClick={() => removeImage(index)}
                      aria-label="Remove image"
                    >
                      ×
                    </button>
                  </div>
                ))}
                
                {selectedImages.length < MAX_IMAGES && (
                  <div {...getRootProps({ className: 'dropzone' })}>
                    <input {...getInputProps()} />
                    <div className="upload-placeholder">
                      <p>{isDragActive ? 'Drop the files here...' : 'Drag & drop or click to upload'}</p>
                      <span>({MAX_IMAGES - selectedImages.length} remaining)</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-actions">
              <button type="button" className="cancel-button" onClick={goBack}>
                Cancel
              </button>
              <button type="submit" className="submit-button" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <div className="button-spinner"></div> Updating...
                  </>
                ) : (
                  <>Update Restaurant</>
                )}
              </button>
            </div>
            
            {/* Celebration Dialog */}
            {showCelebration && (
              <div className="celebration-overlay">
                <div className="celebration-dialog">
                  <div className="celebration-content">
                    <h2>Restaurant Updated Successfully! 🎉</h2>
                    <p>Your restaurant information has been updated and is now pending admin approval.</p>
                    <div className="celebration-buttons">
                      <button 
                        className="dashboard-button"
                        onClick={() => navigate("/manager/dashboard")}
                      >
                        Back to Dashboard
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
        
        <div className="map-column">
          <div className="map-container">
            <h2>Restaurant Location</h2>
            <p>Drag the marker to set your restaurant's exact location</p>
            <ManagerMapComponent 
              initialLocation={mapLocation}
              onLocationSelect={handleLocationChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditRestaurant;
