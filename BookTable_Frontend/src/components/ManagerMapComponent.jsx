import React, { useEffect, useRef, useState, useCallback, memo } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { FiSearch, FiMapPin, FiX, FiNavigation } from "react-icons/fi";
import "../styles/ManagerMapComponent.css";

const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || "";
mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;

const ManagerMapComponent = ({ onLocationSelect, initialLocation }) => {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const searchInputRef = useRef(null);
  const [selectedLocation, setSelectedLocation] = useState(initialLocation || null);
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Memoize the location selection handler to prevent unnecessary re-renders
  const handleLocationChange = useCallback((newLocation) => {
    setSelectedLocation(newLocation);
    if (onLocationSelect) {
      onLocationSelect(newLocation);
    }
  }, [onLocationSelect]);

  // Initialize map on component mount
  useEffect(() => {
    if (!MAPBOX_ACCESS_TOKEN) {
      console.warn("Mapbox access token is not configured");
      return;
    }

    // Create map
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: initialLocation ? [initialLocation.longitude, initialLocation.latitude] : [-74.0066, 40.7135],
      zoom: initialLocation ? 15 : 12,
      pitch: 0,
      bearing: 0,
      antialias: true,
    });
    
    // Store map reference
    mapRef.current = map;
    
    // Wait for map to load before adding controls and markers
    map.on('load', () => {
      console.log('Map loaded successfully');
    });

    // Add navigation controls
    map.addControl(new mapboxgl.NavigationControl(), 'bottom-right');

    // Create a single marker
    const marker = new mapboxgl.Marker({
      color: "#FC8019",
      draggable: true
    });

    markerRef.current = marker;

    // If there's an initial location, place the marker there
    if (initialLocation) {
      marker
        .setLngLat([initialLocation.longitude, initialLocation.latitude])
        .addTo(map);
    }

    // Handle map click - place/move marker
    map.on("click", (e) => {
      const { lng, lat } = e.lngLat;

      // If marker isn't on the map yet, add it
      if (!marker.getElement()) {
        marker.addTo(map);
      }

      // Move marker to clicked location
      marker.setLngLat([lng, lat]);

      // Update selected location and notify parent component
      const newLocation = { longitude: lng, latitude: lat };
      handleLocationChange(newLocation);
    });

    // Handle marker drag end
    marker.on('dragend', () => {
      const lngLat = marker.getLngLat();

      // Update selected location and notify parent component
      const newLocation = { longitude: lngLat.lng, latitude: lngLat.lat };
      handleLocationChange(newLocation);
    });

    // Cleanup function
    return () => {
      map.remove();
    };
  }, [initialLocation]); // Include initialLocation to ensure map loads with correct coordinates

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
    if (e.target.value === "") {
      setSearchResults([]);
    }
  };

  // Handle search submission
  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchText.trim()) return;
    
    setIsSearching(true);
    
    try {
      // Geocoding API request
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          searchText
        )}.json?access_token=${MAPBOX_ACCESS_TOKEN}&limit=5`
      );
      
      const data = await response.json();
      
      if (data.features) {
        setSearchResults(data.features);
      }
    } catch (error) {
      console.error("Error searching for location:", error);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle location selection from search results
  const handleLocationClick = (feature) => {
    const [longitude, latitude] = feature.center;
    
    // Update map view
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [longitude, latitude],
        zoom: 15,
        essential: true
      });
    }
    
    // Update marker
    if (markerRef.current) {
      // If marker isn't on the map yet, add it
      if (!markerRef.current.getElement()) {
        markerRef.current.addTo(mapRef.current);
      }
      
      // Move marker to clicked location
      markerRef.current.setLngLat([longitude, latitude]);
      
      // Update selected location and notify parent component
      const newLocation = { longitude, latitude };
      setSelectedLocation(newLocation);
      
      if (onLocationSelect) {
        onLocationSelect(newLocation);
      }
    }
    
    // Clear search results
    setSearchResults([]);
    setSearchText("");
  };

  // Clear search results
  const clearSearch = () => {
    setSearchText("");
    setSearchResults([]);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  // Navigate to user's location
  const navigateToMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { longitude, latitude } = position.coords;
        
        // Update map view
        if (mapRef.current) {
          mapRef.current.flyTo({
            center: [longitude, latitude],
            zoom: 15,
            essential: true
          });
        }
        
        // Update marker
        if (markerRef.current) {
          // If marker isn't on the map yet, add it
          if (!markerRef.current.getElement()) {
            markerRef.current.addTo(mapRef.current);
          }
          
          // Move marker to user's location
          markerRef.current.setLngLat([longitude, latitude]);
          
          // Update selected location and notify parent component
          const newLocation = { longitude, latitude };
          setSelectedLocation(newLocation);
          
          if (onLocationSelect) {
            onLocationSelect(newLocation);
          }
        }
      }, (error) => {
        console.error("Error getting location:", error);
        alert("Could not get your location. Please ensure location services are enabled.");
      });
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  return (
    <div className="manager-map-container">
      <div className="manager-map-search-wrapper">
        <form onSubmit={handleSearch} className="manager-map-search-form">
          <div className="manager-map-search-input-container">
            <FiSearch className="manager-map-search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchText}
              onChange={handleSearchChange}
              placeholder="Search for a location"
              className="manager-map-search-input"
            />
            {searchText && (
              <button
                type="button"
                onClick={clearSearch}
                className="manager-map-search-clear"
              >
                <FiX />
              </button>
            )}
          </div>
          <button type="submit" className="manager-map-search-button">
            Search
          </button>
        </form>
        
        <button 
          onClick={navigateToMyLocation} 
          className="manager-map-location-button"
        >
          <FiNavigation className="manager-map-location-icon" />
          Navigate to my location
        </button>
        
        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="manager-map-search-results">
            {searchResults.map((result) => (
              <div
                key={result.id}
                className="manager-map-search-result-item"
                onClick={() => handleLocationClick(result)}
              >
                <FiMapPin className="manager-map-result-icon" />
                <div className="manager-map-result-text">
                  {result.place_name}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Loading indicator */}
        {isSearching && (
          <div className="manager-map-search-loading">
            Searching...
          </div>
        )}
      </div>
      
      <div ref={mapContainer} className="map" />
      
      <div className="map-instructions">
        <p>Click anywhere on the map to place your restaurant's location</p>
      </div>
    </div>
  );
};

export default memo(ManagerMapComponent);
