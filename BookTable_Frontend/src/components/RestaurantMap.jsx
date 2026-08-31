import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import '../styles/RestaurantMap.css';
import { FiX } from 'react-icons/fi';

const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || '';
mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;

const RestaurantMap = ({ restaurants, onSelectRestaurant, onViewDetails, onBookNow }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  // Initialize map when component mounts
  useEffect(() => {
    if (!MAPBOX_ACCESS_TOKEN) {
      console.warn('Mapbox access token is not configured');
      return;
    }

    if (!restaurants || restaurants.length === 0) return;
    
    // Initialize map only if it doesn't exist yet
    if (!mapRef.current) {
      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/streets-v11',
        center: [-121.8853, 37.3382], // Default to San Jose coordinates
        zoom: 12
      });
      
      // Add navigation controls
      mapRef.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    }
    
    // Add markers for restaurants
    addRestaurantMarkers();
    
    // Cleanup function to remove map when component unmounts
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [restaurants]);

  // Update markers when restaurants change
  useEffect(() => {
    if (mapRef.current && restaurants && restaurants.length > 0) {
      addRestaurantMarkers();
    }
  }, [restaurants]);

  // Function to add restaurant markers to the map
  const addRestaurantMarkers = () => {
    if (!mapRef.current) return;
    
    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];
    
    // Calculate bounds to fit all markers
    const bounds = new mapboxgl.LngLatBounds();
    
    restaurants.forEach(restaurant => {
      // Use random coordinates for demonstration
      // In a real app, you would use actual restaurant coordinates from your database
      const lat = 37.3382 + (Math.random() - 0.5) * 0.05;
      const lng = -121.8853 + (Math.random() - 0.5) * 0.05;
      
      // Create marker element
      const markerEl = document.createElement('div');
      markerEl.className = 'restaurant-marker';
      markerEl.innerHTML = `
        <div class="marker-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
            <path d="M11 2c-3.9 0-7 3.1-7 7 0 5.3 7 13 7 13s7-7.7 7-13c0-3.9-3.1-7-7-7zm0 9.5c-1.4 0-2.5-1.1-2.5-2.5s1.1-2.5 2.5-2.5 2.5 1.1 2.5 2.5-1.1 2.5-2.5 2.5z"/>
          </svg>
        </div>
        <div class="marker-pulse"></div>
      `;
      
      // Create and add the marker
      const marker = new mapboxgl.Marker({
        element: markerEl
      })
        .setLngLat([lng, lat])
        .addTo(mapRef.current);
      
      // Add popup with restaurant info
      const popup = new mapboxgl.Popup({ offset: 25 })
        .setHTML(`
          <div class="map-popup">
            <h3>${restaurant.name}</h3>
            <p>${restaurant.cuisine}</p>
            <div class="popup-rating">
              ${renderStars(restaurant.rating)}
              <span>${restaurant.rating} (${restaurant.reviewCount} reviews)</span>
            </div>
          </div>
        `);
      
      marker.setPopup(popup);
      
      // Add click event to marker
      markerEl.addEventListener('click', () => {
        setSelectedRestaurant(restaurant);
        if (onSelectRestaurant) {
          onSelectRestaurant(restaurant);
        }
      });
      
      // Store marker reference for later removal
      markersRef.current.push(marker);
      
      // Extend bounds to include this marker
      bounds.extend([lng, lat]);
    });
    
    // Fit map to bounds if we have markers
    if (restaurants.length > 0) {
      mapRef.current.fitBounds(bounds, {
        padding: 50,
        maxZoom: 15
      });
    }
  };

  // Function to render star ratings
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={`full-${i}`} className="star full">★</span>);
    }
    
    if (hasHalfStar) {
      stars.push(<span key="half" className="star half">★</span>);
    }
    
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="star empty">☆</span>);
    }
    
    return stars;
  };

  // Handle closing the info panel
  const handleClosePanel = () => {
    setSelectedRestaurant(null);
  };

  // Handle booking a table
  const handleBookNow = () => {
    if (selectedRestaurant && onBookNow) {
      onBookNow(selectedRestaurant);
    }
  };

  // Handle viewing restaurant details
  const handleViewDetails = () => {
    if (selectedRestaurant && onViewDetails) {
      onViewDetails(selectedRestaurant);
    }
  };

  return (
    <div className="restaurant-map-container">
      <div ref={mapContainerRef} className="map-view"></div>
      
      {selectedRestaurant && (
        <div className="restaurant-map-info-panel">
          <button className="close-panel" onClick={handleClosePanel}>
            <FiX />
          </button>
          
          <div className="restaurant-preview">
            <img 
              src={selectedRestaurant.image} 
              alt={selectedRestaurant.name} 
              className="restaurant-preview-image"
            />
            
            <h3 className="restaurant-name">{selectedRestaurant.name}</h3>
            
            <div className="restaurant-rating">
              {renderStars(selectedRestaurant.rating)}
              <span className="rating-text">{selectedRestaurant.rating} ({selectedRestaurant.reviewCount} reviews)</span>
            </div>
            
            <div className="restaurant-cuisine">
              {selectedRestaurant.cuisine}
            </div>
            
            <div className="restaurant-map-actions">
              <button 
                className="book-table-btn"
                onClick={handleBookNow}
              >
                Book a Table
              </button>
              <button 
                className="view-details-btn"
                onClick={handleViewDetails}
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantMap;
