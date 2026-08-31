import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCalendar, FiFilter, FiRefreshCw } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ManagerNavBar from '../components/ManagerNavBar';
import '../styles/ManagerInsights.css';
import { format, addDays, subDays, parseISO, isAfter, isBefore, isToday } from 'date-fns';

const ManagerInsights = () => {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState('7days');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'MMM dd'));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [reservations, setReservations] = useState([]);
  
  // Analytics data states
  const [salesData, setSalesData] = useState({
    percentChange: 0,
    dailySales: []
  });
  
  // Family size preference data
  const [familySizeData, setFamilySizeData] = useState({
    smallGroups: { lunch: 0, dinner: 0, other: 0 },
    mediumGroups: { lunch: 0, dinner: 0, other: 0 },
    largeGroups: { lunch: 0, dinner: 0, other: 0 }
  });

  // Sample data for service quality
  const [serviceData, setServiceData] = useState({
    rating: 4.8,
    totalReviews: 124,
    metrics: [
      { name: 'Food Quality', score: 4.9 },
      { name: 'Service Speed', score: 4.6 },
      { name: 'Cleanliness', score: 4.8 },
      { name: 'Value for Money', score: 4.7 },
      { name: 'Staff Friendliness', score: 4.9 }
    ]
  });

  // Fetch user's restaurants
  const fetchRestaurants = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        navigate('/login');
        return;
      }
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      const apiUrl = getApiUrl('/manager/restaurants');
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch restaurants: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Fetched restaurants:', data);
      
      if (data && data.length > 0) {
        setRestaurants(data);
        setSelectedRestaurant(data[0]);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      setError('Failed to load restaurants. Please try again later.');
      setIsLoading(false);
    }
  };

  // Fetch reservations for the selected restaurant
  const fetchReservations = async () => {
    if (!selectedRestaurant) return;
    
    try {
      setIsLoading(true);
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        navigate('/login');
        return;
      }
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      const apiUrl = getApiUrl('/manager/bookings');
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch reservations: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Fetched all reservations:', data);
      
      // Filter reservations for the selected restaurant
      // Handle both string and ObjectId formats for restaurant_id
      const restaurantReservations = data.filter(reservation => {
        // Check if restaurant_id matches in any format
        return (
          reservation.restaurant_id === selectedRestaurant._id ||
          reservation.restaurant_id === String(selectedRestaurant._id)
        );
      });
      
      console.log(`Found ${restaurantReservations.length} reservations for ${selectedRestaurant.name}`);
      console.log('Restaurant ID:', selectedRestaurant._id);
      console.log('Sample reservation IDs:', restaurantReservations.slice(0, 3).map(r => r.restaurant_id));
      
      if (restaurantReservations.length > 0) {
        setReservations(restaurantReservations);
        processReservationData(restaurantReservations);
      } else {
        // If no reservations found, use the empty data processor
        console.log('No reservations found, showing empty data');
        setReservations([]);
        processEmptyData();
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching reservations:', error);
      setError('Failed to load reservation data. Please try again later.');
      setIsLoading(false);
    }
  };

  // Process reservation data for analytics
  const processReservationData = (reservationData) => {
    try {
      const today = new Date();
      const daysToShow = timeRange === '7days' ? 7 : 30;
      
      // Initialize daily sales data
      const dailySalesData = [];
      
      // Create a map to store top menu items
      const menuItemsMap = new Map();
      
      // Track reservation counts by period
      let currentPeriodCount = 0;
      let previousPeriodCount = 0;
      
      // Track family size preferences
      const familySizes = {
        smallGroups: { lunch: 0, dinner: 0, other: 0 }, // 1-2 people
        mediumGroups: { lunch: 0, dinner: 0, other: 0 }, // 3-4 people
        largeGroups: { lunch: 0, dinner: 0, other: 0 }   // 5+ people
      };
      
      // Process each day
      for (let i = 0; i < daysToShow; i++) {
        const currentDate = subDays(today, daysToShow - 1 - i);
        const formattedDate = format(currentDate, 'MM/dd');
        const dayName = format(currentDate, 'EEEE');
        
        // Initialize counters for this day
        let lunchCount = 0;
        let dinnerCount = 0;
        let otherCount = 0;
        let dayRevenue = 0;
        
        // Process actual data for all dates
        const dateString = format(currentDate, 'yyyy-MM-dd');
        
        // Filter reservations for this day
        const dayReservations = reservationData.filter(reservation => {
          // Check if the reservation date matches current date
          return reservation.date === dateString;
        });
        
        console.log(`Processing ${dayReservations.length} reservations for ${dateString}`);
        
        // Count reservations by time period
        dayReservations.forEach(reservation => {
          const hour = parseInt(reservation.time.split(':')[0]);
          
          // Categorize by time of day
          if (hour >= 10 && hour < 14) {
            lunchCount++;
          } else if (hour >= 17 && hour < 21) {
            dinnerCount++;
          } else {
            otherCount++;
          }
          
          // Track family size preferences based on party size
          const partySize = reservation.party_size || 2; // Default to 2 if not specified
          
          // Categorize by time period and party size
          let timeCategory;
          if (hour >= 10 && hour < 14) {
            timeCategory = 'lunch';
          } else if (hour >= 17 && hour < 21) {
            timeCategory = 'dinner';
          } else {
            timeCategory = 'other';
          }
          
          // Categorize by group size
          if (partySize <= 2) {
            familySizes.smallGroups[timeCategory]++;
          } else if (partySize <= 4) {
            familySizes.mediumGroups[timeCategory]++;
          } else {
            familySizes.largeGroups[timeCategory]++;
          }
        });
        
        // For dates in the first half of the range, count as "previous period"
        if (i < daysToShow / 2) {
          previousPeriodCount += lunchCount + dinnerCount + otherCount;
        } else {
          // For dates in the second half of the range, count as "current period"
          currentPeriodCount += lunchCount + dinnerCount + otherCount;
        }
        
        // Add data for this day
        dailySalesData.push({
          day: dayName,
          date: formattedDate,
          lunch: lunchCount,
          dinner: dinnerCount,
          other: otherCount,
          total: lunchCount + dinnerCount + otherCount,
          revenue: dayRevenue
        });
      }
      
      // Calculate percent change in reservation count
      const percentChange = previousPeriodCount > 0 
        ? Math.round(((currentPeriodCount - previousPeriodCount) / previousPeriodCount) * 100) 
        : 0;
      
      // Update family size preference data
      setFamilySizeData(familySizes);
      
      // Update sales data
      setSalesData({
        percentChange: percentChange,
        dailySales: dailySalesData
      });
      
    } catch (error) {
      console.error('Error processing reservation data:', error);
    }
  };

  // Process empty data when no reservations are found
  const processEmptyData = () => {
    const today = new Date();
    const daysToShow = timeRange === '7days' ? 7 : 30;
    
    // Initialize daily sales data with zeros
    const dailySalesData = [];
    
    // Initialize family size data with zeros
    const familySizes = {
      smallGroups: { lunch: 0, dinner: 0, other: 0 },
      mediumGroups: { lunch: 0, dinner: 0, other: 0 },
      largeGroups: { lunch: 0, dinner: 0, other: 0 }
    };
    
    // Generate empty data structure for each day
    for (let i = 0; i < daysToShow; i++) {
      const currentDate = subDays(today, daysToShow - 1 - i);
      const formattedDate = format(currentDate, 'MM/dd');
      const dayName = format(currentDate, 'EEEE');
      
      // Add empty data for this day
      dailySalesData.push({
        day: dayName,
        date: formattedDate,
        lunch: 0,
        dinner: 0,
        other: 0,
        total: 0
      });
    }
    
    // Update family size preference data
    setFamilySizeData(familySizes);
    
    // Update sales data with zero percent change
    setSalesData({
      percentChange: 0,
      dailySales: dailySalesData
    });
  };

  // Initial data loading
  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("role");
    
    if (!token || role !== "manager") {
      navigate("/login");
      return;
    }
    
    fetchRestaurants();
  }, [navigate]);
  
  // Fetch reservations when restaurant changes
  useEffect(() => {
    if (selectedRestaurant) {
      fetchReservations();
    }
  }, [selectedRestaurant, timeRange]);

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    // This will trigger the useEffect to fetch new data
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    // In a real app, this would update the detailed view for the selected date
  };

  const renderDateTooltip = () => {
    return (
      <div className="date-tooltip">
        <div className="tooltip-header">{selectedDate}</div>
        <div className="tooltip-row">
          <span className="tooltip-label">Lunch</span>
          <span className="tooltip-value">15</span>
        </div>
        <div className="tooltip-row">
          <span className="tooltip-label">Dinner</span>
          <span className="tooltip-value">32</span>
        </div>
        <div className="tooltip-row">
          <span className="tooltip-label">Other</span>
          <span className="tooltip-value">14</span>
        </div>
        <div className="tooltip-row total">
          <span className="tooltip-label">Total</span>
          <span className="tooltip-value">61</span>
        </div>
      </div>
    );
  };

  const handleRestaurantChange = (e) => {
    const restaurantId = e.target.value;
    const restaurant = restaurants.find(r => r._id === restaurantId);
    setSelectedRestaurant(restaurant);
  };

  const refreshData = () => {
    if (selectedRestaurant) {
      fetchReservations();
    }
  };

  return (
    <div className="manager-insights">
      <ManagerNavBar />
      
      <div className="dashboard-wrapper">
        <div className="insights-content">
          {/* Restaurant Selector */}
          {restaurants.length > 0 && (
            <div className="restaurant-selector">
              <label htmlFor="restaurant-select">Select Restaurant:</label>
              <select 
                id="restaurant-select" 
                value={selectedRestaurant?._id || ''}
                onChange={handleRestaurantChange}
              >
                {restaurants.map(restaurant => (
                  <option key={restaurant._id} value={restaurant._id}>
                    {restaurant.name}
                  </option>
                ))}
              </select>
              <button className="refresh-button" onClick={refreshData}>
                <FiRefreshCw /> Refresh Data
              </button>
            </div>
          )}
          
          {isLoading ? (
            <div className="loading-indicator">Loading analytics data...</div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : (
            <>
              {/* Sales Section */}
              <section className="insights-section sales-section">
                <div className="section-header">
                  <h2>Sales & Reservations</h2>
                  <div className="time-range-selector">
                    <button 
                      className={timeRange === '7days' ? 'active' : ''} 
                      onClick={() => handleTimeRangeChange('7days')}
                    >
                      7 Days
                    </button>
                    <button 
                      className={timeRange === '30days' ? 'active' : ''} 
                      onClick={() => handleTimeRangeChange('30days')}
                    >
                      30 Days
                    </button>
                  </div>
                </div>
            
                <div className="sales-overview">
                  <div className="sales-metrics">
                    <div className="metric-card">
                      <h3>Change from previous period</h3>
                      <div className={`metric-value ${salesData.percentChange >= 0 ? 'trend-up' : 'trend-down'}`}>
                        {salesData.percentChange >= 0 ? '▲' : '▼'} {Math.abs(salesData.percentChange)}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="family-size-insights">
                    <h3>Family Size Preferences by Time</h3>
                    <div className="professional-chart">
                      <ResponsiveContainer width="100%" height={400}>
                        <BarChart
                          layout="vertical"
                          data={[
                            {
                              name: 'Small Groups (1-2 people)',
                              lunch: familySizeData.smallGroups.lunch,
                              dinner: familySizeData.smallGroups.dinner,
                              other: familySizeData.smallGroups.other,
                            },
                            {
                              name: 'Medium Groups (3-4 people)',
                              lunch: familySizeData.mediumGroups.lunch,
                              dinner: familySizeData.mediumGroups.dinner,
                              other: familySizeData.mediumGroups.other,
                            },
                            {
                              name: 'Large Groups (5+ people)',
                              lunch: familySizeData.largeGroups.lunch,
                              dinner: familySizeData.largeGroups.dinner,
                              other: familySizeData.largeGroups.other,
                            }
                          ]}
                          margin={{ top: 20, right: 40, left: 10, bottom: 20 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eee" />
                          <XAxis 
                            type="number"
                            tick={{ fontSize: 12, fill: '#555' }}
                            axisLine={{ stroke: '#e0e0e0' }}
                            tickLine={false}
                          />
                          <YAxis 
                            dataKey="name"
                            type="category"
                            width={150}
                            tick={{ fontSize: 12, fill: '#555' }}
                            axisLine={{ stroke: '#e0e0e0' }}
                            tickLine={false}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'white', 
                              border: 'none', 
                              boxShadow: '0 2px 8px rgba(0,0,0,0.15)', 
                              borderRadius: '4px',
                              padding: '10px 14px',
                              fontSize: '13px'
                            }}
                            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                          />
                          <Bar 
                            dataKey="lunch" 
                            name="Lunch" 
                            fill="#3498db" 
                            radius={[0, 4, 4, 0]}
                            barSize={25}
                          />
                          <Bar 
                            dataKey="dinner" 
                            name="Dinner" 
                            fill="#e74c3c" 
                            radius={[0, 4, 4, 0]}
                            barSize={25}
                          />
                          <Bar 
                            dataKey="other" 
                            name="Other Times" 
                            fill="#9b59b6" 
                            radius={[0, 4, 4, 0]}
                            barSize={25}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                      <div className="chart-legend">
                        <div className="legend-item">
                          <span className="color-box" style={{ backgroundColor: '#3498db' }}></span>
                          <span>Lunch (10AM - 2PM)</span>
                        </div>
                        <div className="legend-item">
                          <span className="color-box" style={{ backgroundColor: '#e74c3c' }}></span>
                          <span>Dinner (5PM - 9PM)</span>
                        </div>
                        <div className="legend-item">
                          <span className="color-box" style={{ backgroundColor: '#9b59b6' }}></span>
                          <span>Other Times</span>
                        </div>
                      </div>
                      

                      
                      <div className="data-note">
                        <small>* Past data is simulated. Today and future dates use actual reservations.</small>
                      </div>
                    </div>
                  </div>
                </div>
            
            <div className="sales-chart-container">
              <div className="chart-header">
                <h3>Items sold</h3>
                <div className="chart-legend">
                  <div className="legend-item">
                    <span className="legend-color lunch"></span>
                    <span>Lunch (10AM - 2PM)</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color dinner"></span>
                    <span>Dinner (5PM - 9PM)</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color other"></span>
                    <span>Other times</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color average"></span>
                    <span>Historical average</span>
                  </div>
                </div>
              </div>
              
              <div className="sales-chart">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={salesData.dailySales} barGap={0} barCategoryGap="15%">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12 }}
                      domain={[0, 'dataMax + 10']}
                    />
                    <Tooltip 
                      cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
                      content={renderDateTooltip}
                    />
                    <Bar 
                      dataKey="lunch" 
                      stackId="a" 
                      fill="#4CAF50" 
                      onClick={(data) => handleDateSelect(data.day)}
                    />
                    <Bar 
                      dataKey="dinner" 
                      stackId="a" 
                      fill="#8BC34A" 
                      onClick={(data) => handleDateSelect(data.day)}
                    />
                    <Bar 
                      dataKey="other" 
                      stackId="a" 
                      fill="#CDDC39" 
                      onClick={(data) => handleDateSelect(data.day)}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
              </section>
              
              {/* Service Quality Section */}
              <section className="insights-section service-section">
                <div className="section-header">
                  <h2>Service quality</h2>
                  <div className="time-info">
                    Based on the past 30 days
                  </div>
                </div>
                
                <div className="service-metrics">
                  <div className="service-rating">
                    <div className="rating-value">{serviceData.rating}</div>
                    <div className="rating-stars">
                      {'★'.repeat(Math.floor(serviceData.rating))}
                      {serviceData.rating % 1 >= 0.5 ? '½' : ''}
                      {'☆'.repeat(5 - Math.ceil(serviceData.rating))}
                    </div>
                    <div className="rating-count">Based on {serviceData.totalReviews} reviews</div>
                  </div>
                  
                  <div className="service-details">
                    {serviceData.metrics.map((metric, index) => (
                      <div key={index} className="service-metric">
                        <div className="metric-name">{metric.name}</div>
                        <div className="metric-bar-container">
                          <div 
                            className="metric-bar" 
                            style={{ width: `${(metric.score / 5) * 100}%` }}
                          ></div>
                        </div>
                        <div className="metric-score">{metric.score}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManagerInsights;
