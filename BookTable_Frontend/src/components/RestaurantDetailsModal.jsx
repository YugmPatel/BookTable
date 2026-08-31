import React, { useState, useEffect } from 'react';
import { FaTimes, FaMapMarkerAlt, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { FiClock, FiDollarSign, FiMapPin, FiStar, FiMessageSquare } from 'react-icons/fi';
import '../styles/RestaurantDetailsModal.css';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

const RestaurantDetailsModal = ({ isOpen, onClose, restaurant }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [restaurantImages, setRestaurantImages] = useState([]);
  const [activeTab, setActiveTab] = useState('info');

  // Process restaurant images on component mount
  useEffect(() => {
    if (restaurant) {
      processRestaurantImages();
    }
  }, [restaurant]);

  // Process restaurant images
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

  // Handle click outside to close the modal
  const handleOverlayClick = (e) => {
    if (e.target.className === 'restaurant-details-modal-overlay') {
      onClose();
    }
  };

  if (!isOpen || !restaurant) return null;

  return (
    <div className="restaurant-details-modal-overlay" onClick={handleOverlayClick}>
      <div className="restaurant-details-modal">
        <div className="restaurant-details-modal-header">
          <button className="close-details-modal" onClick={onClose}><FaTimes /></button>
        </div>
        
        <div className="restaurant-name-banner">
          <h3>{restaurant.name}</h3>
        </div>
        
        {/* Tabs for information */}
        <div className="restaurant-details-tabs">
          <button 
            className={`tab-button ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => setActiveTab('info')}
          >
            Details
          </button>
          <button 
            className={`tab-button ${activeTab === 'location' ? 'active' : ''}`}
            onClick={() => setActiveTab('location')}
          >
            Location
          </button>
          <button 
            className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews
          </button>
        </div>
        
        <div className="restaurant-details-content">
          {activeTab === 'info' && (
            <div className="info-tab">
              {/* Photos section in details tab */}
              <div className="restaurant-gallery">
                <div className="gallery-container">
                  {restaurantImages.length > 0 && (
                    <img 
                      src={restaurantImages[currentImageIndex]} 
                      alt={`${restaurant.name}`} 
                      className="gallery-image"
                    />
                  )}
                  
                  {restaurantImages.length > 1 && (
                    <>
                      <button className="gallery-nav prev" onClick={prevImage}>
                        <FaArrowLeft />
                      </button>
                      <button className="gallery-nav next" onClick={nextImage}>
                        <FaArrowRight />
                      </button>
                      <div className="image-counter">
                        {currentImageIndex + 1} / {restaurantImages.length}
                      </div>
                    </>
                  )}
                  
                  <div className="thumbnail-container">
                    {restaurantImages.map((image, index) => (
                      <div 
                        key={index} 
                        className={`thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                        onClick={() => setCurrentImageIndex(index)}
                      >
                        <img src={image} alt={`${restaurant.name} thumbnail ${index + 1}`} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="restaurant-summary">
                <div className="summary-header">
                  <h3>About {restaurant.name}</h3>
                  <div className="rating-container">
                    <FiStar className="star-icon" />
                    <span>{restaurant.rating || 'N/A'}</span>
                    <span className="review-count">({restaurant.reviewCount || 0} reviews)</span>
                  </div>
                </div>
                
                <p className="restaurant-description">
                  {restaurant.description || `${restaurant.name} offers a delightful dining experience with ${restaurant.cuisine || 'various cuisines'}. Located in ${restaurant.address || 'a convenient location'}, this restaurant is known for its exceptional service and ambiance.`}
                </p>
                
                <div className="restaurant-metadata">
                  <div className="metadata-item">
                    <strong>Cuisine:</strong> {restaurant.cuisine || 'Various cuisines'}
                  </div>
                  <div className="metadata-item">
                    <strong>Price Range:</strong> <FiDollarSign /> {restaurant.priceRange || '$'}
                  </div>
                  <div className="metadata-item">
                    <strong>Hours:</strong> <FiClock /> {restaurant.openingHours || 'Hours not available'}
                  </div>
                  <div className="metadata-item">
                    <strong>Status:</strong> <span className={restaurant.isOpen ? 'open-status' : 'closed-status'}>
                      {restaurant.isOpen ? 'Open Now' : 'Closed'}
                    </span>
                  </div>
                </div>
                
                {restaurant.tags && restaurant.tags.length > 0 && (
                  <div className="restaurant-features">
                    <h4>Features</h4>
                    <div className="features-container">
                      {restaurant.tags.map((tag, index) => (
                        <span key={index} className="feature-tag">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {activeTab === 'location' && (
            <div className="map-tab">
              <div className="map-info-container">
                <div className="map-location-header">
                  <h3>Location of {restaurant.name}</h3>
                </div>
                <div className="map-container">
                  {GOOGLE_MAPS_API_KEY ? (
                    <iframe
                      title={`${restaurant.name} location`}
                      width="100%"
                      height="350"
                      frameBorder="0"
                      style={{ border: 0 }}
                      src={`https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(restaurant.address || restaurant.name)}`}
                      allowFullScreen
                    ></iframe>
                  ) : (
                    <div className="map-unavailable">Map unavailable</div>
                  )}
                </div>
                <div className="location-details">
                  <div className="location-item">
                    <FaMapMarkerAlt className="location-icon" />
                    <span>{restaurant.address || 'Address not available'}</span>
                  </div>
                  <div className="location-item">
                    <FiMapPin className="location-icon" />
                    <span>{restaurant.distance || 'Distance not available'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'reviews' && (
            <div className="reviews-tab">
              <div className="reviews-header">
                <div className="rating-summary">
                  <div className="overall-rating">
                    <FiStar className="star-icon large" />
                    <span className="rating-number">{restaurant.rating || '4.5'}</span>
                    <span className="total-reviews">({restaurant.reviewCount || '0'} reviews)</span>
                  </div>
                </div>
              </div>
              
              <div className="reviews-list">
                {restaurant.reviews && restaurant.reviews.length > 0 ? (
                  restaurant.reviews.map((review, index) => (
                    <div key={index} className="review-item">
                      <div className="review-header">
                        <div className="reviewer-info">
                          <div className="reviewer-name">{review.user_name || 'Anonymous'}</div>
                          <div className="review-date">{review.date || 'Recent'}</div>
                        </div>
                        <div className="review-rating">
                          <FiStar className="star-icon" />
                          <span>{review.rating || '5.0'}</span>
                        </div>
                      </div>
                      <div className="review-content">
                        {review.comment || 'Great restaurant! Loved the food and service.'}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-reviews">
                    <FiMessageSquare className="no-reviews-icon" />
                    <p>No reviews yet. Be the first to review!</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetailsModal;
