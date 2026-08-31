import React from 'react';
import RestaurantMap from './RestaurantMap';
import '../styles/RestaurantMapSection.css';

const RestaurantMapSection = ({ restaurants, onViewDetails, onBookNow }) => {
  // Handle selecting a restaurant on the map
  const handleSelectRestaurant = (restaurant) => {
    console.log('Selected restaurant on map:', restaurant);
    // Additional handling if needed
  };

  return (
    <div className="restaurant-map-section">
      <h2>Find Restaurants Near You</h2>
      <p className="map-description">Use the map to discover restaurants in your area</p>
      
      <div className="map-container">
        <RestaurantMap 
          restaurants={restaurants} 
          onSelectRestaurant={handleSelectRestaurant}
          onViewDetails={onViewDetails}
          onBookNow={onBookNow}
        />
      </div>
    </div>
  );
};

export default RestaurantMapSection;