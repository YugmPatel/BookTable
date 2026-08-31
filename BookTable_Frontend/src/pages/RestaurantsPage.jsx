import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import {
  FiSearch,
  FiFilter,
  FiStar,
  FiMapPin,
  FiClock,  
  FiDollarSign,
  FiHeart,
  FiCalendar,
  FiUsers,
} from "react-icons/fi"
import {
  MdRestaurant,
  MdOutlineDeliveryDining,
  MdLocationOn,
} from "react-icons/md"
import { BiSolidOffer } from "react-icons/bi"
import BookingModal from "../components/BookingModal"
import RestaurantDetailsModal from "../components/RestaurantDetailsModal"
import RestaurantMapSection from "../components/RestaurantMapSection"
import HowItWorks from "../components/HowItWorks"
import NavBar from "../components/NavBar"
import "../styles/RestaurantsPage.css"
import axios from "axios"
import { getApiUrl } from "../config/api"
import {
  generateDefaultTimeSlots,
  fetchTimeSlots,
  filterTimeSlots,
} from "../utils/timeSlotUtils"

// Sample restaurant data (replace with API call)
const sampleRestaurants = [
  {
    id: "681fab5f3428d1767608530b", // Using MongoDB ObjectId format
    _id: "681fab5f3428d1767608530b", // Also include _id field
    name: "The Rustic Table",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1470&auto=format&fit=crop",
    cuisine: "Italian, Mediterranean",
    rating: 4.7,
    reviewCount: 243,
    priceRange: "$$",
    address: "123 Main St, San Francisco",
    distance: "1.2 miles",
    openingHours: "11:00 AM - 10:00 PM",
    isOpen: true,
    tags: ["Outdoor Seating", "Live Music", "Family-Friendly"],
    featured: true,
    bookedToday: 32,
  },
  {
    id: "681fab5f3428d1767608530c", // Using MongoDB ObjectId format
    _id: "681fab5f3428d1767608530c", // Also include _id field
    name: "Sakura Sushi & Grill",
    image:
      "https://images.unsplash.com/photo-1514537099923-4c9be7f8d22b?q=80&w=1374&auto=format&fit=crop",
    cuisine: "Japanese, Sushi",
    rating: 4.5,
    reviewCount: 187,
    priceRange: "$$$",
    address: "456 Oak Ave, San Francisco",
    distance: "0.8 miles",
    openingHours: "12:00 PM - 11:00 PM",
    isOpen: true,
    tags: ["Sushi Bar", "Private Dining", "Takeout"],
    featured: false,
    bookedToday: 24,
  },
  {
    id: "681fab5f3428d1767608530d", // Using MongoDB ObjectId format
    _id: "681fab5f3428d1767608530d", // Also include _id field
    name: "Urban Spice",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1374&auto=format&fit=crop",
    cuisine: "Indian, Contemporary",
    rating: 4.8,
    reviewCount: 312,
    priceRange: "$$",
    address: "789 Market St, San Francisco",
    distance: "2.0 miles",
    openingHours: "5:00 PM - 10:30 PM",
    isOpen: true,
    tags: ["Vegan Options", "Spicy", "Cocktail Bar"],
    featured: true,
    bookedToday: 41,
  },
  {
    id: "681fab5f3428d1767608530e", // Using MongoDB ObjectId format
    _id: "681fab5f3428d1767608530e", // Also include _id field
    name: "Le Petit Bistro",
    image:
      "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=1470&auto=format&fit=crop",
    cuisine: "French, European",
    rating: 4.6,
    reviewCount: 156,
    priceRange: "$$$",
    address: "321 Pine St, San Francisco",
    distance: "1.5 miles",
    openingHours: "6:00 PM - 11:00 PM",
    isOpen: false,
    tags: ["Romantic", "Wine Selection", "Fine Dining"],
    featured: false,
    bookedToday: 18,
  },
  {
    id: "681fab5f3428d1767608530f", // Using MongoDB ObjectId format
    _id: "681fab5f3428d1767608530f", // Also include _id field
    name: "Taqueria El Sol",
    image:
      "https://images.unsplash.com/photo-1653245620594-02e1d9a188f1?q=80&w=1470&auto=format&fit=crop",
    cuisine: "Mexican, Latin American",
    rating: 4.4,
    reviewCount: 210,
    priceRange: "$",
    address: "567 Mission St, San Francisco",
    distance: "0.5 miles",
    openingHours: "10:00 AM - 9:00 PM",
    isOpen: true,
    tags: ["Quick Service", "Authentic", "Margaritas"],
    featured: false,
    bookedToday: 29,
  },
  {
    id: "681fab5f3428d1767608531a", // Using MongoDB ObjectId format
    _id: "681fab5f3428d1767608531a", // Also include _id field
    name: "The Grill House",
    image:
      "https://images.unsplash.com/photo-1544148103-0773bf10d330?q=80&w=1470&auto=format&fit=crop",
    cuisine: "American, Steakhouse",
    rating: 4.9,
    reviewCount: 275,
    priceRange: "$$$",
    address: "890 Howard St, San Francisco",
    distance: "1.8 miles",
    openingHours: "4:00 PM - 11:00 PM",
    isOpen: true,
    tags: ["Steaks", "Craft Beer", "Business Casual"],
    featured: true,
    bookedToday: 37,
  },
]

// Cuisine options for filter
const cuisineOptions = [
  "Italian",
  "Japanese",
  "Indian",
  "French",
  "Mexican",
  "American",
  "Chinese",
  "Thai",
  "Mediterranean",
  "Korean",
  "Vietnamese",
  "Spanish",
]

function RestaurantsPage() {
  const navigate = useNavigate()
  const [restaurants, setRestaurants] = useState([])
  const [filteredRestaurants, setFilteredRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCuisines, setSelectedCuisines] = useState([])
  const [priceRangeFilter, setPriceRangeFilter] = useState([])
  const [ratingFilter, setRatingFilter] = useState(0)
  const [openNowFilter, setOpenNowFilter] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [sortOption, setSortOption] = useState("recommended")
  const [activeView, setActiveView] = useState("grid")
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [selectedDetailsRestaurant, setSelectedDetailsRestaurant] =
    useState(null)
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false)
  const [searchDate, setSearchDate] = useState("")
  const [searchTime, setSearchTime] = useState("19:00")
  const [partySize, setPartySize] = useState(2)
  const [locationFilter, setLocationFilter] = useState("")
  const [hasSearched, setHasSearched] = useState(false)
  const [restaurantTimeSlots, setRestaurantTimeSlots] = useState({})
  const [showTimeSlots, setShowTimeSlots] = useState({})

  // Set default date to today
  useEffect(() => {
    const today = new Date()
    const formattedDate = today.toISOString().split("T")[0]
    setSearchDate(formattedDate)
  }, [])

  const handleBookNow = (restaurant, selectedTime = null) => {
    const restaurantWithTime = {
      ...restaurant,
      selectedTime: selectedTime || searchTime,
      selectedDate: searchDate,
      partySize: partySize,
    }
    setSelectedRestaurant(restaurantWithTime)
  }

  const toggleTimeSlots = async (restaurantId) => {
    setShowTimeSlots((prev) => ({
      ...prev,
      [restaurantId]: !prev[restaurantId],
    }))

    // If we don't have time slots for this restaurant yet, fetch them
    if (!restaurantTimeSlots[restaurantId]) {
      const restaurant = filteredRestaurants.find(
        (r) => r.id === restaurantId || r._id === restaurantId
      )
      if (restaurant) {
        try {
          // Get restaurant opening and closing hours
          const openingHours = restaurant.opening_hours || "09:00"
          const closingHours = restaurant.closing_hours || "21:00"

          console.log(`Restaurant hours: ${openingHours} - ${closingHours}`)

          // Fetch real availability data from the backend
          const token = localStorage.getItem("auth_token")
          const parsedPartySize = parseInt(partySize) || 2 // Default to 2 if not specified

          // Use the existing availability endpoint
          const { getApiUrl } = await import("../config/api")
          const response = await axios.get(
            getApiUrl(`/availability/restaurants/${restaurantId}/availability`),
            {
              params: {
                date: searchDate,
                party_size: parsedPartySize,
              },
              headers: token
                ? {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                  }
                : {
                    "Content-Type": "application/json",
                  },
            }
          )

          console.log("Availability response:", response.data)

          // If we have availability data from the API
          if (response.data && Array.isArray(response.data)) {
            // Store the full availability data including available_tables
            const availabilityData = response.data

            // Log the available tables for each time slot for debugging
            availabilityData.forEach((slot) => {
              console.log(
                `Time ${slot.time}: available=${slot.available}, tables=${
                  slot.available_tables ? slot.available_tables.length : 0
                }`
              )
            })

            // Filter time slots to only show those within ±30 minutes of the searched time
            const filteredTimeSlots = filterTimeSlotsBySearchTime(
              availabilityData,
              searchTime
            )

            // Store the availability data in state
            setRestaurantTimeSlots((prev) => ({
              ...prev,
              [restaurantId]: filteredTimeSlots,
            }))
          } else {
            // Fallback to generating time slots with all being available
            const openingHours = restaurant.opening_hours || "09:00"
            const closingHours = restaurant.closing_hours || "21:00"
            const possibleTimeSlots = generateTimeSlotsByHours(
              openingHours,
              closingHours
            )

            const allSlots = possibleTimeSlots.map((time) => ({
              time: time,
              available: true,
              available_tables: [],
            }))

            // Filter time slots to only show those within ±30 minutes of the searched time
            const filteredTimeSlots = filterTimeSlotsBySearchTime(
              allSlots,
              searchTime
            )

            setRestaurantTimeSlots((prev) => ({
              ...prev,
              [restaurantId]: filteredTimeSlots,
            }))
          }
        } catch (error) {
          console.error("Error fetching availability:", error)

          // Fallback to generating time slots with all being available
          const openingHours = restaurant.opening_hours || "09:00"
          const closingHours = restaurant.closing_hours || "21:00"
          const possibleTimeSlots = generateTimeSlotsByHours(
            openingHours,
            closingHours
          )

          const allSlots = possibleTimeSlots.map((time) => ({
            time: time,
            available: true,
          }))

          setRestaurantTimeSlots((prev) => ({
            ...prev,
            [restaurantId]: allSlots,
          }))
        }
      }
    }
  }

  const handleCloseBookingModal = () => {
    setSelectedRestaurant(null)
  }

  const handleViewDetails = (restaurant) => {
    // Navigate to the restaurant detail page instead of showing a modal
    navigate(`/restaurants/${restaurant.id || restaurant._id}`)
  }

  const handleCloseDetailsModal = () => {
    setSelectedDetailsRestaurant(null)
  }

  // Fetch restaurants on component mount
  useEffect(() => {
    fetchRestaurants()
  }, [])

  // Function to fetch restaurants from the API
  const fetchRestaurants = async () => {
    try {
      setLoading(true)
      setError(null) // Clear any previous errors

      // Make API call without authentication
      console.log("Fetching restaurants without authentication")
      const response = await axios.get(getApiUrl("/customer/restaurants"), {
        headers: {
          "Content-Type": "application/json",
        },
      })

      console.log("Fetched restaurants:", response.data)

      if (!Array.isArray(response.data)) {
        throw new Error(
          "Invalid response format: expected an array of restaurants"
        )
      }

      // Transform the data to match the expected format
      const formattedRestaurants = response.data.map((restaurant) => {
        // Process restaurant images
        let images = []

        // Check if restaurant has photos array
        if (
          restaurant.photos &&
          Array.isArray(restaurant.photos) &&
          restaurant.photos.length > 0
        ) {
          // Map each photo path to a full URL
          images = restaurant.photos.map((photo) => {
            // If already a full URL, use as is
            if (photo.startsWith("http")) {
              return photo
            }

            // Otherwise, construct the URL to the backend's uploads folder
            return `http://localhost:8000/uploads/restaurants/${photo}`
          })
        }
        // If no photos, check if there's a single image property
        else if (restaurant.image) {
          if (restaurant.image.startsWith("http")) {
            images = [restaurant.image]
          } else {
            images = [
              `http://localhost:8000/uploads/restaurants/${restaurant.image}`,
            ]
          }
        }

        // If still no images, use a default
        if (images.length === 0) {
          images = [
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1470&auto=format&fit=crop",
          ]
        }

        return {
          id: restaurant._id, // Use MongoDB _id as id
          _id: restaurant._id, // Also keep the original _id
          name: restaurant.name || "Restaurant Name",
          images: images, // Array of image URLs
          image: images[0], // For backward compatibility
          cuisine: restaurant.cuisine || "Various",
          rating: restaurant.rating || 4.5,
          reviewCount: restaurant.review_count || 100,
          priceRange: restaurant.price_range || "$$",
          address: restaurant.address || "Address unavailable",
          city: restaurant.city || "",
          distance: "1.2 miles", // This would need to be calculated based on user location
          openingHours: `${restaurant.opening_hours || "9:00"} - ${
            restaurant.closing_hours || "21:00"
          }`,
          isOpen: true, // This would need to be calculated based on current time
          tags: restaurant.tags || ["Restaurant"],
          featured: restaurant.featured || false,
          bookedToday:
            restaurant.booked_today || Math.floor(Math.random() * 50),
          status: restaurant.status, // Keep track of the status (should always be 'approved')
          latitude: restaurant.latitude,
          longitude: restaurant.longitude,
          description: restaurant.description,
          phone: restaurant.phone,
          email: restaurant.email,
          opening_hours: restaurant.opening_hours,
          closing_hours: restaurant.closing_hours,
          table_config: restaurant.table_config,
        }
      })

      if (formattedRestaurants.length === 0) {
        setError(
          "No approved restaurants found. Check back later for new listings."
        )
      }

      // Store restaurants data in sessionStorage for use in detail page
      try {
        sessionStorage.setItem(
          "restaurantsData",
          JSON.stringify(formattedRestaurants)
        )
        console.log("Stored restaurants data in sessionStorage")
      } catch (storageError) {
        console.error(
          "Error storing restaurants in sessionStorage:",
          storageError
        )
      }

      // Fetch time slots for each restaurant
      const today = new Date()
      const dateString = today.toISOString().split("T")[0]
      const defaultPartySize = partySize || 2

      const restaurantsWithTimeSlots = await Promise.all(
        formattedRestaurants.map(async (restaurant) => {
          try {
            // Get the restaurant ID
            const restaurantId = restaurant._id || restaurant.id

            if (!restaurantId) {
              console.error("Restaurant ID is missing")
              return {
                ...restaurant,
                availableTimeSlots: generateDefaultTimeSlots(
                  searchTime || "19:00"
                ),
              }
            }

            // Fetch availability from the backend
            const timeSlots = await fetchTimeSlots(
              restaurantId,
              dateString,
              defaultPartySize
            )

            console.log(`Fetched time slots for ${restaurant.name}:`, timeSlots)

            if (Array.isArray(timeSlots) && timeSlots.length > 0) {
              // Add time slots to the restaurant object
              return {
                ...restaurant,
                availableTimeSlots: timeSlots,
              }
            }

            // If no time slots were returned, generate default ones
            return {
              ...restaurant,
              availableTimeSlots: generateDefaultTimeSlots(
                searchTime || "19:00"
              ),
            }
          } catch (error) {
            console.error(
              `Error fetching time slots for ${restaurant.name}:`,
              error
            )

            // Generate default time slots if the API fails
            return {
              ...restaurant,
              availableTimeSlots: generateDefaultTimeSlots(
                searchTime || "19:00"
              ),
            }
          }
        })
      )

      setRestaurants(restaurantsWithTimeSlots)
      setFilteredRestaurants(restaurantsWithTimeSlots)
    } catch (err) {
      console.error("Error fetching restaurants:", err)
      setError("Failed to load restaurants. Please try again later.")
      // Fallback to sample data if API fails - only in development
      if (process.env.NODE_ENV === "development") {
        console.log("Using sample data as fallback in development mode")

        // Add time slots to sample restaurants
        const sampleWithTimeSlots = sampleRestaurants.map((restaurant) => ({
          ...restaurant,
          availableTimeSlots: generateDefaultTimeSlots(searchTime || "19:00"),
        }))

        setRestaurants(sampleWithTimeSlots)
        setFilteredRestaurants(sampleWithTimeSlots)
      } else {
        // In production, show empty state instead of fake data
        setRestaurants([])
        setFilteredRestaurants([])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Apply filters and search
    let results = [...restaurants]

    // Apply search query
    if (searchQuery) {
      results = results.filter(
        (restaurant) =>
          restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          restaurant.cuisine
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          restaurant.address.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Apply location filter
    if (locationFilter) {
      results = results.filter((restaurant) => {
        const locationLower = locationFilter.toLowerCase()
        return (
          (restaurant.address &&
            restaurant.address.toLowerCase().includes(locationLower)) ||
          (restaurant.city &&
            restaurant.city.toLowerCase().includes(locationLower)) ||
          (restaurant.zipCode && restaurant.zipCode.includes(locationFilter))
        )
      })
    }

    // Apply cuisine filter
    if (selectedCuisines.length > 0) {
      results = results.filter((restaurant) =>
        selectedCuisines.some((cuisine) =>
          restaurant.cuisine.toLowerCase().includes(cuisine.toLowerCase())
        )
      )
    }

    // Apply price range filter
    if (priceRangeFilter.length > 0) {
      results = results.filter((restaurant) =>
        priceRangeFilter.includes(restaurant.priceRange)
      )
    }

    // Apply rating filter
    if (ratingFilter > 0) {
      results = results.filter(
        (restaurant) => restaurant.rating >= ratingFilter
      )
    }

    // Apply open now filter
    if (openNowFilter) {
      results = results.filter((restaurant) => restaurant.isOpen)
    }

    // Apply sorting
    switch (sortOption) {
      case "rating":
        results.sort((a, b) => b.rating - a.rating)
        break
      case "reviews":
        results.sort((a, b) => b.reviewCount - a.reviewCount)
        break
      case "distance":
        results.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))
        break
      case "booked":
        results.sort((a, b) => b.bookedToday - a.bookedToday)
        break
      case "recommended":
      default:
        // For recommended, prioritize featured restaurants and then by rating
        results.sort((a, b) => {
          if (a.featured && !b.featured) return -1
          if (!a.featured && b.featured) return 1
          return b.rating - a.rating
        })
        break
    }

    // Generate available time slots for each restaurant (30 min +- from search time)
    if (searchTime) {
      results.forEach((restaurant) => {
        restaurant.availableTimeSlots = generateTimeSlots(
          searchTime,
          restaurant
        )
      })
    }

    setFilteredRestaurants(results)
  }, [
    restaurants,
    searchQuery,
    selectedCuisines,
    priceRangeFilter,
    ratingFilter,
    openNowFilter,
    sortOption,
    locationFilter,
    searchDate,
    searchTime,
    partySize,
  ])

  const toggleCuisine = (cuisine) => {
    setSelectedCuisines((prev) =>
      prev.includes(cuisine)
        ? prev.filter((c) => c !== cuisine)
        : [...prev, cuisine]
    )
  }

  const togglePriceRange = (range) => {
    setPriceRangeFilter((prev) =>
      prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range]
    )
  }

  // Generate time slots based on restaurant opening and closing hours
  const generateTimeSlotsByHours = (
    openingHours = "09:00",
    closingHours = "21:00"
  ) => {
    const slots = []

    // Parse opening and closing hours
    const [openingHour, openingMinute] = openingHours.split(":").map(Number)
    const [closingHour, closingMinute] = closingHours.split(":").map(Number)
    const openingMinutes = openingHour * 60 + openingMinute
    const closingMinutes = closingHour * 60 + closingMinute

    // Last seating is typically 1 hour before closing
    const lastSeatingMinutes = closingMinutes - 60

    console.log(
      `Opening minutes: ${openingMinutes}, Closing minutes: ${closingMinutes}, Last seating: ${lastSeatingMinutes}`
    )

    // Generate time slots throughout the day in 30-minute increments
    // Start from opening hour and go until the last seating time (1 hour before closing)
    for (
      let timeMinutes = openingMinutes;
      timeMinutes <= lastSeatingMinutes;
      timeMinutes += 30
    ) {
      const slotHours = Math.floor(timeMinutes / 60)
      const slotMins = timeMinutes % 60

      // Skip if outside of valid hours (0-23)
      if (slotHours < 0 || slotHours >= 24) continue

      const formattedHours = slotHours.toString().padStart(2, "0")
      const formattedMins = slotMins.toString().padStart(2, "0")
      const timeSlot = `${formattedHours}:${formattedMins}`

      slots.push(timeSlot)
    }

    return slots
  }

  // Legacy function kept for compatibility
  const generateDefaultTimeSlots = (
    baseTime = "19:00",
    openingHours = "09:00",
    closingHours = "21:00"
  ) => {
    const timeSlots = generateTimeSlotsByHours(openingHours, closingHours)
    return timeSlots.map((time) => ({
      time: time,
      available: true, // Default all to available, will be updated with real data
    }))
  }

  // Filter time slots to only show those within ±30 minutes of the searched time
  const filterTimeSlotsBySearchTime = (timeSlots, searchTime = "19:00") => {
    if (!searchTime || !timeSlots || timeSlots.length === 0) {
      return timeSlots // Return all slots if no search time or no slots
    }

    // Parse the search time into minutes since midnight
    const [searchHour, searchMinute] = searchTime.split(":").map(Number)
    const searchTimeMinutes = searchHour * 60 + searchMinute

    // Filter time slots to only include those within ±30 minutes of the search time
    return timeSlots.filter((slot) => {
      // Parse the slot time into minutes since midnight
      const [slotHour, slotMinute] = slot.time.split(":").map(Number)
      const slotTimeMinutes = slotHour * 60 + slotMinute

      // Check if the slot is within ±30 minutes of the search time
      const timeDifference = Math.abs(slotTimeMinutes - searchTimeMinutes)
      return timeDifference <= 30
    })
  }

  // Generate time slots based on search time
  const generateTimeSlots = (baseTime, restaurant) => {
    if (!baseTime || !restaurant.isOpen) return []

    // If restaurant already has fetched time slots, filter them around the base time
    if (
      restaurant.availableTimeSlots &&
      Array.isArray(restaurant.availableTimeSlots)
    ) {
      return filterTimeSlots(restaurant.availableTimeSlots, baseTime, 30)
    }

    // Fallback to default time slots if no fetched slots available
    return generateDefaultTimeSlots(baseTime)
  }

  const clearFilters = () => {
    setSelectedCuisines([])
    setPriceRangeFilter([])
    setRatingFilter(0)
    setOpenNowFilter(false)
    setSearchQuery("")
    setLocationFilter("")

    // Don't reset date, time and party size as these are primary search parameters
  }

  const handleSearch = (e) => {
    e.preventDefault()
    // Mark that a search has been performed
    setHasSearched(true)

    // If we have date, time, and party size, use the advanced search API
    if (searchDate && searchTime && partySize) {
      fetchRestaurantsWithAvailability()
    } else {
      // Otherwise use the regular search which is handled by the useEffect
      fetchRestaurants()
    }

    setShowAdvancedSearch(false) // Hide advanced search after submission
  }

  // Function to fetch restaurants with available tables using advanced search
  const fetchRestaurantsWithAvailability = async () => {
    try {
      setLoading(true)
      setError(null) // Clear any previous errors

      // Build query parameters
      const params = new URLSearchParams()
      if (searchDate) params.append("date", searchDate)
      if (searchTime) params.append("time", searchTime)
      if (partySize) params.append("party_size", partySize)
      if (locationFilter) params.append("location", locationFilter)
      if (selectedCuisines.length > 0)
        params.append("cuisine", selectedCuisines.join(","))

      console.log("Advanced search with params:", Object.fromEntries(params))

      // Call the advanced search API without requiring authentication
      console.log(
        "Calling advanced search API with URL:",
        getApiUrl("/advanced-search/restaurants")
      )
      const response = await axios.get(
        getApiUrl("/advanced-search/restaurants"),
        {
          params,
          headers: {
            "Content-Type": "application/json",
          },
        }
      )

      console.log("Advanced search results:", response.data)

      if (!Array.isArray(response.data)) {
        throw new Error(
          "Invalid response format: expected an array of restaurants"
        )
      }

      // The API already returns formatted restaurants with availability info
      const restaurantsWithAvailability = response.data

      setRestaurants(restaurantsWithAvailability)
      setFilteredRestaurants(restaurantsWithAvailability)

      if (restaurantsWithAvailability.length === 0) {
        setError(
          "No restaurants found with available tables for your search criteria."
        )
      }
    } catch (err) {
      console.error("Error fetching restaurants with availability:", err)
      setError(
        "Failed to find restaurants with available tables. Please try again later."
      )
      // Fallback to regular restaurant search
      fetchRestaurants()
    } finally {
      setLoading(false)
    }
  }

  const toggleAdvancedSearch = () => {
    setShowAdvancedSearch(!showAdvancedSearch)
  }

  // Function to render stars based on rating
  const renderStars = (rating) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<FiStar key={i} className="star filled" />)
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<FiStar key={i} className="star half-filled" />)
      } else {
        stars.push(<FiStar key={i} className="star" />)
      }
    }

    return stars
  }

  if (loading) {
    return (
      <div className="restaurants-page">
        <NavBar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Discovering amazing restaurants...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="restaurants-page">
      <NavBar />

      <div className="restaurants-hero">
        <div className="hero-content">
          <h1>Discover Amazing Restaurants</h1>
          <p>Find and book tables at the best restaurants in your area</p>

          <form onSubmit={handleSearch} className="search-form">
            <div className="search-main-container">
              <div className="search-input-container">
                <FiSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search by restaurant, cuisine, or location"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>

              <div className="search-actions">
                <button
                  type="button"
                  className="advanced-search-button"
                  onClick={toggleAdvancedSearch}
                >
                  {showAdvancedSearch ? "Hide Advanced" : "Advanced Search"}
                </button>
                <button
                  type="button"
                  className="filter-button"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <FiFilter />
                  Filters
                </button>
              </div>
            </div>

            {showAdvancedSearch && (
              <div className="advanced-search-container">
                <div className="advanced-search-row">
                  <div className="advanced-search-field">
                    <label htmlFor="searchDate">
                      <FiCalendar className="field-icon" />
                      Date
                    </label>
                    <input
                      type="date"
                      id="searchDate"
                      value={searchDate}
                      onChange={(e) => setSearchDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="date-input"
                    />
                  </div>

                  <div className="advanced-search-field">
                    <label htmlFor="searchTime">
                      <FiClock className="field-icon" />
                      Time
                    </label>
                    <input
                      type="time"
                      id="searchTime"
                      value={searchTime}
                      onChange={(e) => setSearchTime(e.target.value)}
                      className="time-input"
                    />
                  </div>

                  <div className="advanced-search-field">
                    <label htmlFor="partySize">
                      <FiUsers className="field-icon" />
                      Party Size
                    </label>
                    <select
                      id="partySize"
                      value={partySize}
                      onChange={(e) => setPartySize(parseInt(e.target.value))}
                      className="party-size-input"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? "person" : "people"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="advanced-search-row">
                  <div className="advanced-search-field location-field">
                    <label htmlFor="locationFilter">
                      <MdLocationOn className="field-icon" />
                      City/State or ZIP Code (Optional)
                    </label>
                    <input
                      type="text"
                      id="locationFilter"
                      placeholder="Enter city, state or ZIP code"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                      className="location-input"
                    />
                  </div>

                  <button type="submit" className="search-button">
                    <FiSearch />
                    Find Tables
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      <div className="restaurants-container">
        {/* Filters section */}
        {showFilters && (
          <div className="filters-section">
            <div className="filters-header">
              <h3>Filters</h3>
              <button className="clear-filters-button" onClick={clearFilters}>
                Clear All
              </button>
            </div>

            <div className="filter-group">
              <h4>Cuisine</h4>
              <div className="cuisine-options">
                {cuisineOptions.map((cuisine) => (
                  <button
                    key={cuisine}
                    className={`cuisine-button ${
                      selectedCuisines.includes(cuisine) ? "active" : ""
                    }`}
                    onClick={() => toggleCuisine(cuisine)}
                  >
                    {cuisine}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h4>Price Range</h4>
              <div className="price-options">
                {["$", "$$", "$$$", "$$$$"].map((price) => (
                  <button
                    key={price}
                    className={`price-button ${
                      priceRangeFilter.includes(price) ? "active" : ""
                    }`}
                    onClick={() => togglePriceRange(price)}
                  >
                    {price}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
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
                <span>
                  {ratingFilter > 0 ? `${ratingFilter}+ stars` : "Any rating"}
                </span>
              </div>
            </div>

            <div className="filter-group">
              <div className="checkbox-option">
                <input
                  type="checkbox"
                  id="openNow"
                  checked={openNowFilter}
                  onChange={() => setOpenNowFilter(!openNowFilter)}
                />
                <label htmlFor="openNow">Open Now</label>
              </div>
            </div>
          </div>
        )}

        {/* Results section */}
        <div className="results-section">
          {/* Search summary section - only show when a search has been performed */}
          {hasSearched && searchDate && searchTime && partySize && (
            <div className="search-summary">
              <h3>Search Details</h3>
              <div className="search-details">
                <div className="search-detail-item">
                  <FiCalendar className="search-detail-icon" />
                  <span className="search-detail-label">Date:</span>
                  <span className="search-detail-value">{searchDate}</span>
                </div>
                <div className="search-detail-item">
                  <FiClock className="search-detail-icon" />
                  <span className="search-detail-label">Time:</span>
                  <span className="search-detail-value">{searchTime}</span>
                </div>
                <div className="search-detail-item">
                  <FiUsers className="search-detail-icon" />
                  <span className="search-detail-label">Party Size:</span>
                  <span className="search-detail-value">
                    {partySize}{" "}
                    {parseInt(partySize) === 1 ? "person" : "people"}
                  </span>
                </div>
                {locationFilter && (
                  <div className="search-detail-item">
                    <FiMapPin className="search-detail-icon" />
                    <span className="search-detail-label">Location:</span>
                    <span className="search-detail-value">
                      {locationFilter}
                    </span>
                  </div>
                )}
                {selectedCuisines.length > 0 && (
                  <div className="search-detail-item">
                    <MdRestaurant className="search-detail-icon" />
                    <span className="search-detail-label">Cuisine:</span>
                    <span className="search-detail-value">
                      {selectedCuisines.join(", ")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="results-header">
            <div className="results-count">
              {filteredRestaurants.length}{" "}
              {filteredRestaurants.length === 1 ? "restaurant" : "restaurants"}{" "}
              found
            </div>

            <div className="results-controls">
              <div className="sort-control">
                <label htmlFor="sort">Sort by:</label>
                <select
                  id="sort"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                >
                  <option value="recommended">Recommended</option>
                  <option value="rating">Highest Rated</option>
                  <option value="reviews">Most Reviewed</option>
                  <option value="distance">Nearest</option>
                  <option value="booked">Most Booked Today</option>
                </select>
              </div>

              <div className="view-controls">
                <button
                  className={`view-button ${
                    activeView === "grid" ? "active" : ""
                  }`}
                  onClick={() => setActiveView("grid")}
                >
                  <i className="grid-icon"></i>
                </button>
                <button
                  className={`view-button ${
                    activeView === "list" ? "active" : ""
                  }`}
                  onClick={() => setActiveView("list")}
                >
                  <i className="list-icon"></i>
                </button>
              </div>
            </div>
          </div>

          {filteredRestaurants.length === 0 ? (
            <div className="no-results">
              <h3>No restaurants found</h3>
              <p>Try adjusting your filters or search query</p>
              <button className="reset-search-button" onClick={clearFilters}>
                Reset Search
              </button>
            </div>
          ) : (
            <div
              className={`restaurants-grid ${
                activeView === "list" ? "list-view" : ""
              }`}
            >
              {filteredRestaurants.map((restaurant, index) => (
                <div key={restaurant.id || index} className="restaurant-card">
                  {restaurant.featured && (
                    <div className="featured-badge">Featured</div>
                  )}
                  <div className="restaurant-image">
                    {/* Display the first image from the images array */}
                    <img
                      src={
                        restaurant.images && restaurant.images.length > 0
                          ? restaurant.images[0]
                          : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1470&auto=format&fit=crop"
                      }
                      alt={restaurant.name || "Restaurant"}
                    />
                    {/* If there are multiple images, show image count indicator */}
                    {restaurant.images && restaurant.images.length > 1 && (
                      <div className="image-count">
                        <span>{restaurant.images.length} photos</span>
                      </div>
                    )}
                    <button className="favorite-button">
                      <FiHeart />
                    </button>
                    {restaurant.bookedToday && restaurant.bookedToday > 0 && (
                      <div className="booked-today">
                        <MdOutlineDeliveryDining />
                        Booked {restaurant.bookedToday} times today
                      </div>
                    )}
                  </div>

                  <div className="restaurant-content">
                    <div className="restaurant-header">
                      <h3>{restaurant.name}</h3>
                      <div className="restaurant-rating">
                        <div className="stars">
                          {renderStars(restaurant.rating || 0)}
                        </div>
                        <span className="rating-number">
                          {restaurant.rating || "N/A"}
                        </span>
                        <span className="review-count">
                          ({restaurant.reviewCount || 0})
                        </span>
                      </div>
                    </div>

                    <div className="restaurant-details">
                      <div className="detail-item">
                        <MdRestaurant className="detail-icon" />
                        <span>{restaurant.cuisine || "Various Cuisine"}</span>
                      </div>
                      <div className="detail-item">
                        <FiMapPin className="detail-icon" />
                        <span>
                          {restaurant.distance || ""}{" "}
                          {restaurant.address
                            ? `• ${restaurant.address}`
                            : "Address unavailable"}
                        </span>
                      </div>
                      <div className="detail-item">
                        <FiClock className="detail-icon" />
                        <span className={restaurant.isOpen ? "open" : "closed"}>
                          {restaurant.isOpen ? "Open Now • " : "Closed • "}
                          {restaurant.openingHours || "Hours unavailable"}
                        </span>
                      </div>
                      <div className="detail-item">
                        <FiDollarSign className="detail-icon" />
                        <span>{restaurant.priceRange || "$"}</span>
                      </div>
                    </div>

                    <div className="restaurant-tags">
                      {restaurant.tags && Array.isArray(restaurant.tags) ? (
                        restaurant.tags.map((tag, index) => (
                          <span key={index} className="tag">
                            {tag}
                          </span>
                        ))
                      ) : (
                        <span className="tag">Restaurant</span>
                      )}
                    </div>

                    <div className="restaurant-actions">
                      <button
                        className="view-details-button"
                        onClick={() => handleViewDetails(restaurant)}
                      >
                        View Details
                      </button>
                      <button
                        className="book-table-button"
                        onClick={() =>
                          toggleTimeSlots(restaurant.id || restaurant._id)
                        }
                      >
                        {showTimeSlots[restaurant.id || restaurant._id]
                          ? "Hide Times"
                          : "Available Times"}
                      </button>
                    </div>

                    {showTimeSlots[restaurant.id || restaurant._id] && (
                      <div className="time-slots-container">
                        <h4>Available Times</h4>
                        <div className="time-slots-grid">
                          {restaurantTimeSlots[
                            restaurant.id || restaurant._id
                          ] &&
                          restaurantTimeSlots[restaurant.id || restaurant._id]
                            .length > 0 ? (
                            restaurantTimeSlots[
                              restaurant.id || restaurant._id
                            ].map((slot, index) => {
                              // Convert 24h format to 12h format for display
                              const [hours, minutes] = slot.time.split(":")
                              const hour = parseInt(hours)
                              const ampm = hour >= 12 ? "PM" : "AM"
                              const displayHour = hour % 12 || 12
                              const displayTime = `${displayHour}:${minutes} ${ampm}`

                              return (
                                <button
                                  key={index}
                                  className={`time-slot-button ${
                                    !slot.available ? "unavailable" : ""
                                  }`}
                                  onClick={() =>
                                    handleBookNow(restaurant, slot.time)
                                  }
                                  disabled={!slot.available}
                                >
                                  {displayTime}
                                </button>
                              )
                            })
                          ) : (
                            <p className="no-slots-message">
                              No available time slots
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Restaurant Map Section */}
      <RestaurantMapSection
        restaurants={filteredRestaurants}
        onViewDetails={handleViewDetails}
        onBookNow={handleBookNow}
      />

      {/* How It Works Section */}
      <HowItWorks />

      {/* Testimonials Section */}
      <div className="testimonials-section">
        <h2 className="testimonials-title">WHAT OUR CUSTOMERS SAY</h2>
        <div className="testimonials-subtitle">
          <p>
            Discover why thousands of diners choose BookMyTable for their
            restaurant reservations
          </p>
        </div>

        <div className="testimonials-container">
          <div className="testimonial-card">
            <div className="testimonial-avatar">
              <img
                src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=774&q=80"
                alt="Michael S."
              />
            </div>
            <div className="testimonial-content">
              <div className="quote-marks">""</div>
              <p>
                BookMyTable made our anniversary dinner perfect! I was able to
                find the perfect restaurant, compare menus, and book a
                reservation in minutes. The confirmation was instant and we even
                got a special table by the window as requested.
              </p>
              <div className="quote-marks end">""</div>
            </div>
            <div className="testimonial-author">
              <h3>Michael S.</h3>
              <p>Regular Diner</p>
            </div>
          </div>

          <div className="testimonial-card">
            <div className="testimonial-avatar">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=774&q=80"
                alt="David L."
              />
            </div>
            <div className="testimonial-content">
              <div className="quote-marks">""</div>
              <p>
                As a business traveler, I need to find great restaurants quickly
                in new cities. BookMyTable's filters for cuisine, price range,
                and availability have saved me so much time. I've discovered
                amazing local spots I would have never found otherwise!
              </p>
              <div className="quote-marks end">""</div>
            </div>
            <div className="testimonial-author">
              <h3>David L.</h3>
              <p>Business Traveler</p>
            </div>
          </div>

          <div className="testimonial-card">
            <div className="testimonial-avatar">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=774&q=80"
                alt="Sarah J."
              />
            </div>
            <div className="testimonial-content">
              <div className="quote-marks">""</div>
              <p>
                I love how easy BookMyTable makes it to plan group dinners. The
                detailed restaurant information, reviews, and photos helped me
                choose the perfect venue for my birthday celebration. Everyone
                was impressed with my restaurant choice!
              </p>
              <div className="quote-marks end">""</div>
            </div>
            <div className="testimonial-author">
              <h3>Sarah J.</h3>
              <p>Food Enthusiast</p>
            </div>
          </div>
        </div>
      </div>
      <BookingModal
        isOpen={selectedRestaurant !== null}
        onClose={handleCloseBookingModal}
        restaurant={
          selectedRestaurant
            ? {
                _id: selectedRestaurant._id, // Pass the MongoDB _id
                id: selectedRestaurant.id, // Also pass the id for backward compatibility
                name: selectedRestaurant.name,
                price: selectedRestaurant.priceRange,
                rating: selectedRestaurant.rating,
                selectedDate: selectedRestaurant.selectedDate,
                selectedTime: selectedRestaurant.selectedTime,
                partySize: selectedRestaurant.partySize,
              }
            : null
        }
      />

      <RestaurantDetailsModal
        isOpen={selectedDetailsRestaurant !== null}
        onClose={handleCloseDetailsModal}
        restaurant={selectedDetailsRestaurant}
      />
    </div>
  )
}

export default RestaurantsPage
