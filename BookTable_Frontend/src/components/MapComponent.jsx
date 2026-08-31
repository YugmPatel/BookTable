import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { FiSearch, FiMapPin, FiX, FiFilter, FiHeart } from "react-icons/fi";
import { FaLocationArrow, FaHeart, FaStar, FaRegHeart } from "react-icons/fa";
import { BiSolidBuildingHouse } from "react-icons/bi";
import { MdRestaurant } from "react-icons/md";

const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || "";

const MapComponent = ({ onLocationSelect, initialLocation }) => {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const searchInputRef = useRef(null);
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [location, setLocation] = useState(initialLocation || { latitude: null, longitude: null });
  const [markers, setMarkers] = useState([]);
  const [clickedLocation, setClickedLocation] = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [hoveredRestaurant, setHoveredRestaurant] = useState(null);
  const [restaurants, setRestaurants] = useState([
    {
      id: 1,
      name: "Student-café comfortable house",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop",
      rating: 4.2,
      reviews: 128,
      price: "$$$",
      cuisine: "Café",
      favorite: false,
      location: { longitude: -74.006, latitude: 40.7135 }
    },
    {
      id: 2,
      name: "Carolyn's Loft",
      image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=500&auto=format&fit=crop",
      rating: 4.7,
      reviews: 86,
      price: "$$$$",
      cuisine: "Fine Dining",
      favorite: true,
      location: { longitude: -74.0068, latitude: 40.7145 }
    },
    {
      id: 3,
      name: "Sweet home with private entrance",
      image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=500&auto=format&fit=crop",
      rating: 4.3,
      reviews: 74,
      price: "$$$",
      cuisine: "Homestyle",
      favorite: false,
      location: { longitude: -74.0055, latitude: 40.7125 }
    },
    {
      id: 4,
      name: "Bright modern room near Center City",
      image: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=500&auto=format&fit=crop",
      rating: 4.8,
      reviews: 102,
      price: "$$",
      cuisine: "Contemporary",
      favorite: false,
      location: { longitude: -74.0075, latitude: 40.7155 }
    },
    {
      id: 5,
      name: "Bright kitchen Room at Food Park",
      image: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=500&auto=format&fit=crop",
      rating: 4.5,
      reviews: 91,
      price: "$$$",
      cuisine: "Food Court",
      favorite: false,
      location: { longitude: -74.0085, latitude: 40.7165 }
    },
    {
      id: 6,
      name: "The Spice Garden",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop",
      rating: 4.6,
      reviews: 105,
      price: "$$$",
      cuisine: "Indian",
      favorite: false,
      location: { longitude: -74.0095, latitude: 40.7175 }
    }
  ]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [priceFilter, setPriceFilter] = useState([]);
  const [ratingFilter, setRatingFilter] = useState(0);
  const [cuisineFilter, setCuisineFilter] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingRestaurant, setBookingRestaurant] = useState(null);
  const [markerPosition, setMarkerPosition] = useState(null);

  useEffect(() => {
    if (!MAPBOX_ACCESS_TOKEN) {
      console.warn("Mapbox access token is not configured");
      return;
    }

    mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;

    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/standard", // Mapbox Standard style - clean, modern look
      center: initialLocation ? [initialLocation.longitude, initialLocation.latitude] : [-74.0066, 40.7135],
      zoom: initialLocation ? 15 : 14,
      pitch: 60, // Moderate pitch for 3D view
      bearing: 0, // No rotation for cleaner perspective
      antialias: true,
    });

    mapRef.current = map;
    
    // Add navigation control
    map.addControl(new mapboxgl.NavigationControl(), 'bottom-right');
    
    // Add 3D building layer when map loads
    map.on('load', () => {
      // Add 3D building layer
      const layers = map.getStyle().layers;
      
      // Find the first symbol layer in the map style
      let firstSymbolId;
      for (const layer of layers) {
        if (layer.type === 'symbol') {
          firstSymbolId = layer.id;
          break;
        }
      }
      
      // Enable 3D buildings
      map.setConfigProperty('3d-buildings', 'enabled', true);
      
      // Add custom 3D building layer with vibrant colorful extrusion
      map.addLayer({
        'id': '3d-buildings-custom',
        'source': 'composite',
        'source-layer': 'building',
        'filter': ['==', 'extrude', 'true'],
        'type': 'fill-extrusion',
        'minzoom': 12,
        'paint': {
          'fill-extrusion-color': [
            'interpolate',
            ['linear'],
            ['get', 'height'],
            0, '#e2e6e9',    // Light gray with slight blue tint for small buildings
            50, '#c9d0d6',   // Medium gray-blue
            100, '#aeb7c0',  // Darker gray-blue
            150, '#939ca6',  // Deeper gray
            200, '#7d8790',  // Dark gray
            300, '#646e7a'    // Very dark gray for tallest buildings
          ],
          'fill-extrusion-height': [
            'interpolate', ['linear'], ['zoom'],
            13, 0,
            16, ['get', 'height']
          ],
          'fill-extrusion-base': [
            'interpolate', ['linear'], ['zoom'],
            13, 0,
            16, ['get', 'min_height']
          ],
          'fill-extrusion-opacity': 0.8
        }
      }, firstSymbolId);
    });
    
    // Add click event listener
    map.on("click", (e) => {
      const { lng, lat } = e.lngLat;
      setClickedLocation({ longitude: lng, latitude: lat });
      setMarkerPosition([lng, lat]);
      
      // Call the callback function with the selected location
      if (onLocationSelect) {
        onLocationSelect({ longitude: lng, latitude: lat });
      }
    });

    // Add restaurant markers
    const newMarkers = [];
    restaurants.forEach(restaurant => {
      // Create custom marker element
      const markerEl = document.createElement('div');
      markerEl.className = 'custom-marker';
      markerEl.innerHTML = `<div class="marker-pin"><span>${restaurant.name.charAt(0)}</span></div>`;
      
      // Highlight marker if restaurant is selected or hovered
      if (selectedRestaurant?.id === restaurant.id || hoveredRestaurant?.id === restaurant.id) {
        markerEl.className = 'custom-marker highlighted';
      }
      
      // Create the marker
      const newMarker = new mapboxgl.Marker(markerEl)
        .setLngLat([restaurant.location.longitude, restaurant.location.latitude])
        .setPopup(new mapboxgl.Popup({ offset: 25 })
          .setHTML(`<h3>${restaurant.name}</h3><p>${restaurant.price}</p>`))
        .addTo(map);
      
      newMarkers.push(newMarker);
    });
    
    setMarkers(newMarkers);

    return () => {
      map.remove();
      newMarkers.forEach(marker => marker.remove());
    };
  }, [restaurants]);
  
  // Effect to handle hovering on restaurant in the list
  
  useEffect(() => {
    if (hoveredRestaurant && mapRef.current) {
      const restaurant = restaurants.find(r => r.id === hoveredRestaurant);
      if (restaurant) {
        mapRef.current.flyTo({
          center: [restaurant.location.longitude, restaurant.location.latitude],
          zoom: 15,
          duration: 1000
        });
        
        // Highlight the corresponding marker
        const markerEl = markers[restaurants.findIndex(r => r.id === hoveredRestaurant)];
        if (markerEl) {
          markerEl.getElement().classList.add('marker-highlighted');
        }
      }
    } else if (mapRef.current) {
      // Remove highlight from all markers
      markers.forEach(marker => {
        marker.getElement().classList.remove('marker-highlighted');
      });
    }
  }, [hoveredRestaurant]);
  
  // Close restaurant detail popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      const popup = document.querySelector('.restaurant-detail-popup');
      if (popup && !popup.contains(e.target) && !e.target.closest('.custom-marker')) {
        setSelectedRestaurant(null);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });

          if (mapRef.current) {
            const map = mapRef.current;

            // Create user location marker with a different style
            const userLocationEl = document.createElement('div');
            userLocationEl.className = 'user-location-marker';
            
            // Add the marker to the map
            new mapboxgl.Marker(userLocationEl)
              .setLngLat([longitude, latitude])
              .addTo(map);

            map.flyTo({
              center: [longitude, latitude],
              zoom: 15,
              duration: 1500
            });

            if (onLocationSelect) {
              onLocationSelect({ longitude, latitude });
            }
          }
        },
        (error) => {
          switch (error.code) {
            case error.PERMISSION_DENIED:
              alert("User denied the request for Geolocation.");
              break;
            case error.POSITION_UNAVAILABLE:
              alert("Location information is unavailable.");
              break;
            case error.TIMEOUT:
              alert("The request to get user location timed out.");
              break;
            case error.UNKNOWN_ERROR:
              alert("An unknown error occurred.");
              break;
          }
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchText.trim()) return;

    setIsSearching(true);
    
    // First check if the search text matches any restaurant names or cuisines
    const allRestaurants = getAllRestaurants();
    const matchingRestaurants = allRestaurants.filter(restaurant => {
      return (
        restaurant.name.toLowerCase().includes(searchText.toLowerCase()) ||
        (restaurant.cuisine && restaurant.cuisine.toLowerCase().includes(searchText.toLowerCase()))
      );
    });
    
    if (matchingRestaurants.length > 0) {
      // If we found matching restaurants, update the filtered list
      setRestaurants(matchingRestaurants);
      updateMapMarkers(matchingRestaurants);
      setIsSearching(false);
      setSearchResults([]);
      
      // Center the map on the first matching restaurant
      if (mapRef.current && matchingRestaurants[0].location) {
        mapRef.current.flyTo({
          center: [matchingRestaurants[0].location.longitude, matchingRestaurants[0].location.latitude],
          zoom: 15,
          duration: 1000
        });
      }
    } else {
      // If no matching restaurants, try geocoding for location search
      const geocodingApiUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
        searchText
      )}.json?access_token=${MAPBOX_ACCESS_TOKEN}&limit=5`;

      try {
        const response = await fetch(geocodingApiUrl);
        const data = await response.json();

        if (data.features && data.features.length > 0) {
          setSearchResults(data.features);
        } else {
          setSearchResults([]);
          // If no results found, show a message
          alert('No restaurants or locations found matching your search.');
        }
      } catch (error) {
        console.error("Error searching for location:", error);
      } finally {
        setIsSearching(false);
      }
    }
  };

  const handleResultClick = (result) => {
    const [longitude, latitude] = result.center;

    setLocation({ latitude, longitude });

    if (mapRef.current) {
      const map = mapRef.current;

      if (marker) {
        marker.setLngLat([longitude, latitude]);
      } else {
        const newMarker = new mapboxgl.Marker({ color: "#FC8019" })
          .setLngLat([longitude, latitude])
          .addTo(map);
        setMarker(newMarker);
      }

      map.flyTo({
        center: [longitude, latitude],
        zoom: 15,
      });

      if (onLocationSelect) {
        onLocationSelect({ longitude, latitude });
      }
    }
    
    // Clear search results and update search text
    setSearchResults([]);
    setSearchText(result.place_name);
  };

  const clearSearch = () => {
    setSearchText("");
    setSearchResults([]);
    
    // Reset to original restaurant list
    const allRestaurants = getAllRestaurants();
    setRestaurants(allRestaurants);
    updateMapMarkers(allRestaurants);
    
    // Reset active filter to All
    setActiveFilter('All');
  };
  
  const toggleFavorite = (id) => {
    setRestaurants(restaurants.map(restaurant => 
      restaurant.id === id ? {...restaurant, favorite: !restaurant.favorite} : restaurant
    ));
  };
  
  // Get all restaurants with complete data
  const getAllRestaurants = () => {
    return [
      {
        id: 1,
        name: "Student-café comfortable house",
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop",
        rating: 4.2,
        reviews: 128,
        price: "$$$",
        cuisine: "Café",
        favorite: false,
        location: { longitude: -74.006, latitude: 40.7135 }
      },
      {
        id: 2,
        name: "Carolyn's Loft",
        image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=500&auto=format&fit=crop",
        rating: 4.7,
        reviews: 86,
        price: "$$$$",
        cuisine: "Fine Dining",
        favorite: true,
        location: { longitude: -74.0068, latitude: 40.7145 }
      },
      {
        id: 3,
        name: "Sweet home with private entrance",
        image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=500&auto=format&fit=crop",
        rating: 4.3,
        reviews: 74,
        price: "$$$",
        cuisine: "Homestyle",
        favorite: false,
        location: { longitude: -74.0055, latitude: 40.7125 }
      },
      {
        id: 4,
        name: "Bright modern room near Center City",
        image: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=500&auto=format&fit=crop",
        rating: 4.8,
        reviews: 102,
        price: "$$",
        cuisine: "Contemporary",
        favorite: false,
        location: { longitude: -74.0075, latitude: 40.7155 }
      },
      {
        id: 5,
        name: "Bright kitchen Room at Food Park",
        image: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=500&auto=format&fit=crop",
        rating: 4.5,
        reviews: 91,
        price: "$$$",
        cuisine: "Food Court",
        favorite: false,
        location: { longitude: -74.0085, latitude: 40.7165 }
      },
      {
        id: 6,
        name: "The Spice Garden",
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop",
        rating: 4.6,
        reviews: 105,
        price: "$$$",
        cuisine: "Indian",
        favorite: false,
        location: { longitude: -74.0095, latitude: 40.7175 }
      }
    ];
  };
  
  // Handle advanced filters from the modal
  const handleAdvancedFilters = () => {
    setActiveFilter('Custom');
    
    let allRestaurants = getAllRestaurants();
    let filtered = [...allRestaurants];
    
    // Apply price filter
    if (priceFilter.length > 0) {
      filtered = filtered.filter(restaurant => {
        return priceFilter.includes(restaurant.price);
      });
    }
    
    // Apply rating filter
    if (ratingFilter > 0) {
      filtered = filtered.filter(restaurant => restaurant.rating >= ratingFilter);
    }
    
    // Apply cuisine filter
    if (cuisineFilter.length > 0) {
      filtered = filtered.filter(restaurant => {
        if (!restaurant.cuisine) return false;
        return cuisineFilter.some(cuisine => restaurant.cuisine.toLowerCase().includes(cuisine));
      });
    }
    
    setRestaurants(filtered);
    updateMapMarkers(filtered);
  };
  
  // Update map markers with new restaurant list
  const updateMapMarkers = (filteredRestaurants) => {
    if (!mapRef.current) return;
    
    // First, remove all existing markers
    if (markers && markers.length > 0) {
      markers.forEach(marker => {
        if (marker) marker.remove();
      });
    }
    
    // Add new markers for filtered restaurants
    const newMarkers = [];
    filteredRestaurants.forEach(restaurant => {
      // Create custom marker element
      const markerEl = document.createElement('div');
      markerEl.className = 'custom-marker';
      markerEl.innerHTML = `<div class="marker-pin"><span>${restaurant.name.charAt(0)}</span></div>`;
      
      // Highlight marker if restaurant is selected or hovered
      if (selectedRestaurant?.id === restaurant.id || hoveredRestaurant?.id === restaurant.id) {
        markerEl.className = 'custom-marker highlighted';
      }
      
      // Create the marker
      const newMarker = new mapboxgl.Marker(markerEl)
        .setLngLat([restaurant.location.longitude, restaurant.location.latitude])
        .addTo(mapRef.current);
        
      // Add click event to marker to show restaurant details
      markerEl.addEventListener('click', () => {
        setSelectedRestaurant(restaurant);
        
        // Center map on the restaurant
        mapRef.current.flyTo({
          center: [restaurant.location.longitude, restaurant.location.latitude],
          zoom: 16,
          duration: 1000
        });
      });
      
      newMarkers.push(newMarker);
    });
    
    // Update the markers state with new markers
    setMarkers(newMarkers);
    
    // Fit map to show all markers if there are multiple
    if (filteredRestaurants.length > 1) {
      const bounds = new mapboxgl.LngLatBounds();
      filteredRestaurants.forEach(restaurant => {
        bounds.extend([restaurant.location.longitude, restaurant.location.latitude]);
      });
      
      mapRef.current.fitBounds(bounds, {
        padding: 100,
        duration: 1000
      });
    } else if (filteredRestaurants.length === 1) {
      // If only one restaurant, center on it
      const restaurant = filteredRestaurants[0];
      mapRef.current.flyTo({
        center: [restaurant.location.longitude, restaurant.location.latitude],
        zoom: 16,
        duration: 1000
      });
    }
  };
  
  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    
    // Get all restaurants
    const allRestaurants = getAllRestaurants();
    
    // Filter restaurants based on the selected filter
    let filteredRestaurants = [];
    
    switch(filter) {
      case 'All':
        // Show all restaurants
        filteredRestaurants = allRestaurants;
        break;
      case 'Popular':
        // Filter by highest ratings (4.5+)
        filteredRestaurants = allRestaurants.filter(restaurant => restaurant.rating >= 4.5);
        break;
      case 'Featured':
        // Featured restaurants (could be a curated list)
        filteredRestaurants = allRestaurants.filter(restaurant => 
          restaurant.id === 2 || restaurant.id === 1 || restaurant.id === 6
        );
        break;
      case 'Nearby':
        // Sort by distance
        filteredRestaurants = [...allRestaurants].sort((a, b) => a.distance - b.distance).slice(0, 3);
        break;
      default:
        filteredRestaurants = allRestaurants;
    }
    
    setRestaurants(filteredRestaurants);
    
    // Update map markers for the filtered restaurants
    if (mapRef.current) {
      // Remove existing markers
      markers.forEach(marker => marker.remove());
      
      // Add new markers for filtered restaurants
      const newMarkers = [];
      filteredRestaurants.forEach(restaurant => {
        // Create custom marker element
        const markerEl = document.createElement('div');
        markerEl.className = 'custom-marker';
        markerEl.innerHTML = `<div class="marker-pin"><span>${restaurant.name.charAt(0)}</span></div>`;
        
        // Create the marker
        const newMarker = new mapboxgl.Marker(markerEl)
          .setLngLat([restaurant.location.longitude, restaurant.location.latitude])
          .addTo(mapRef.current);
          
        // Add click event to marker to show restaurant details
        markerEl.addEventListener('click', () => {
          setSelectedRestaurant(restaurant);
          
          // Center map on the restaurant
          mapRef.current.flyTo({
            center: [restaurant.location.longitude, restaurant.location.latitude],
            zoom: 16,
            duration: 1000
          });
        });
        
        newMarkers.push(newMarker);
      });
      
      setMarkers(newMarkers);
    }
  };

  return (
    <div className="map-wrapper">
      <div className="map-sidebar">
        <div className="sidebar-search-container">
          <form onSubmit={handleSearch}>
            <div className="search-input-container">
              <FiSearch className="search-icon" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  // Clear search results when input becomes empty
                  if (e.target.value === '') {
                    clearSearch();
                  }
                }}
                placeholder="Search for restaurants or cuisines"
                className="map-search-input"
              />
              {searchText && (
                <button type="button" onClick={clearSearch} className="clear-search-btn">
                  <FiX />
                </button>
              )}
              <button type="submit" className="search-submit-btn">
                <FiSearch />
              </button>
            </div>
          </form>
        </div>
        
        <div className="filter-row">
          <button 
            className={`filter-btn ${activeFilter === 'All' ? 'active' : ''}`}
            onClick={() => handleFilterChange('All')}
          >
            All
          </button>
          <button 
            className={`filter-btn ${activeFilter === 'Popular' ? 'active' : ''}`}
            onClick={() => handleFilterChange('Popular')}
          >
            Popular
          </button>
          <button 
            className={`filter-btn ${activeFilter === 'Featured' ? 'active' : ''}`}
            onClick={() => handleFilterChange('Featured')}
          >
            Featured
          </button>
          <button onClick={() => setShowFilterModal(true)} className="filter-more-btn">
            <FiFilter /> Filters
          </button>
          
          {showFilterModal && (
            <div className="filter-modal">
              <div className="filter-modal-content">
                <div className="filter-modal-header">
                  <h3>Filter Restaurants</h3>
                  <button onClick={() => setShowFilterModal(false)} className="close-modal">
                    <FiX />
                  </button>
                </div>
                
                <div className="filter-section">
                  <h4>Price Range</h4>
                  <div className="price-filters">
                    {['$', '$$', '$$$', '$$$$'].map(price => (
                      <button 
                        key={price}
                        className={`price-filter-btn ${priceFilter.includes(price) ? 'active' : ''}`}
                        onClick={() => {
                          if (priceFilter.includes(price)) {
                            setPriceFilter(priceFilter.filter(p => p !== price));
                          } else {
                            setPriceFilter([...priceFilter, price]);
                          }
                        }}
                      >
                        {price}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="filter-section">
                  <h4>Rating</h4>
                  <div className="rating-slider">
                    <input 
                      type="range" 
                      min="0" 
                      max="5" 
                      step="0.5"
                      value={ratingFilter}
                      onChange={(e) => setRatingFilter(parseFloat(e.target.value))}
                    />
                    <div className="rating-value">{ratingFilter} <FaStar className="star-icon-small" /> & above</div>
                  </div>
                </div>
                
                <div className="filter-section">
                  <h4>Cuisine</h4>
                  <div className="cuisine-filters">
                    {['Café', 'Fine Dining', 'Homestyle', 'Contemporary', 'Food Court', 'Indian'].map(cuisine => (
                      <button 
                        key={cuisine}
                        className={`cuisine-filter-btn ${cuisineFilter.includes(cuisine.toLowerCase()) ? 'active' : ''}`}
                        onClick={() => {
                          if (cuisineFilter.includes(cuisine.toLowerCase())) {
                            setCuisineFilter(cuisineFilter.filter(c => c !== cuisine.toLowerCase()));
                          } else {
                            setCuisineFilter([...cuisineFilter, cuisine.toLowerCase()]);
                          }
                        }}
                      >
                        {cuisine}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="filter-actions">
                  <button 
                    className="reset-filters-btn"
                    onClick={() => {
                      setPriceFilter([]);
                      setRatingFilter(0);
                      setCuisineFilter([]);
                    }}
                  >
                    Reset
                  </button>
                  <button 
                    className="apply-filters-btn"
                    onClick={() => {
                      handleAdvancedFilters();
                      setShowFilterModal(false);
                    }}
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="restaurant-list">
          {restaurants.map((restaurant) => (
            <div 
              key={restaurant.id} 
              className={`restaurant-card ${selectedRestaurant?.id === restaurant.id ? 'selected' : ''}`}
              onClick={() => setSelectedRestaurant(restaurant)}
              onMouseEnter={() => setHoveredRestaurant(restaurant)}
              onMouseLeave={() => setHoveredRestaurant(null)}
            >
              <div className="restaurant-image-container">
                <img src={restaurant.image} alt={restaurant.name} className="restaurant-image" />
                <button 
                  className="favorite-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(restaurant.id);
                  }}
                >
                  {restaurant.favorite ? <FaHeart className="favorite-icon active" /> : <FaRegHeart className="favorite-icon" />}
                </button>
                <div className="restaurant-price-tag">{restaurant.price}</div>
              </div>
              <div className="restaurant-content">
                <h3 className="restaurant-name">{restaurant.name}</h3>
                <div className="restaurant-rating">
                  <div className="stars">
                    <FaStar className="star-icon" />
                    <span>{restaurant.rating}</span>
                  </div>
                  <span className="reviews">({restaurant.reviews} reviews)</span>
                </div>
                <div className="restaurant-details">
                  <span className="cuisine">{restaurant.cuisine || 'Restaurant'}</span>
                  <div className="detail">
                    <span>{restaurant.distance || '0.5 miles'}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="map-view">
        <div className="map-container" ref={mapContainer} />
        
        {searchResults.length > 0 && (
          <div className="search-results-panel">
            {searchResults.map((result) => (
              <div 
                key={result.id} 
                className="search-result-item"
                onClick={() => handleResultClick(result)}
              >
                <FiMapPin className="result-icon" />
                <div className="result-details">
                  <div className="result-name">{result.text}</div>
                  <div className="result-address">{result.place_name}</div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {selectedRestaurant && (
          <div className="restaurant-popup">
            <div className="popup-header">
              <h3>{selectedRestaurant.name}</h3>
              <button className="close-popup" onClick={() => setSelectedRestaurant(null)}>
                <FiX />
              </button>
            </div>
            <div className="popup-image">
              <img src={selectedRestaurant.image} alt={selectedRestaurant.name} />
            </div>
            <div className="popup-details">
              <div className="popup-rating">
                <div className="stars">
                  <FaStar />
                  <span>{selectedRestaurant.rating}</span>
                </div>
                <span className="reviews">({selectedRestaurant.reviews} reviews)</span>
              </div>
              <div className="popup-price">{selectedRestaurant.price}</div>
              <div className="popup-cuisine">{selectedRestaurant.cuisine || 'Restaurant'}</div>
              <div className="popup-actions">
                <button className="book-table-btn">Book a Table</button>
                <button className="view-menu-btn">View Menu</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapComponent;
