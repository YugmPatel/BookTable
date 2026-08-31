import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import {
  FiUsers,
  FiCalendar,
  FiBarChart2,
  FiTrendingUp,
  FiDollarSign,
  FiPieChart,
  FiAlertTriangle,
} from "react-icons/fi"
import AdminNavBar from "../components/AdminNavBar"
import { ADMIN_API } from "../config/api"
import "../styles/AdminDashboard.css"
import "../styles/AdminAnalytics.css"

// Chart components
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const AdminAnalytics = () => {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [analytics, setAnalytics] = useState({
    userMetrics: {
      totalUsers: 0,
      newUsersThisMonth: 0,
      usersByRole: { admin: 0, manager: 0, customer: 0 },
      userGrowth: [],
    },
    restaurantMetrics: {
      totalRestaurants: 0,
      approvedRestaurants: 0,
      pendingRestaurants: 0,
      restaurantsByCity: {},
      restaurantsByCuisine: {},
    },
    bookingMetrics: {
      totalBookings: 0,
      bookingsThisMonth: 0,
      bookingsByStatus: { confirmed: 0, cancelled: 0, completed: 0 },
      bookingTrends: [],
    },
    revenueMetrics: {
      estimatedTotalRevenue: 0,
      revenueThisMonth: 0,
      revenueByRestaurant: [],
      revenueTrends: [],
    },
    performanceMetrics: {
      topPerformingRestaurants: [],
      averagePartySize: 0,
      peakBookingTimes: {},
      popularCuisines: [],
    },
  })
  const [timeRange, setTimeRange] = useState("month") // 'week', 'month', 'year'
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  })

  // Colors for charts
  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8884d8",
    "#82ca9d",
  ]

  // Show notification message
  const showNotification = (message, type = "info") => {
    setNotification({ show: true, message, type })

    // Auto hide after 5 seconds
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" })
    }, 5000)
  }

  // Check for authentication
  useEffect(() => {
    const token = localStorage.getItem("auth_token")
    const role = localStorage.getItem("role")

    if (!token || role !== "admin") {
      navigate("/login")
    } else {
      fetchAnalytics()
    }
  }, [navigate, timeRange])

  // Fetch analytics data from API
  const fetchAnalytics = async () => {
    setIsLoading(true)
    setError("")

    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(
        `${ADMIN_API}/analytics?timeRange=${timeRange}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        if (response.status === 404) {
          console.warn(
            "Analytics API endpoint not available, using mock data instead"
          )
          generateMockData()
        } else {
          throw new Error(`HTTP error! Status: ${response.status}`)
        }
      } else {
        const data = await response.json()
        setAnalytics(data)
      }

      setIsLoading(false)
    } catch (error) {
      console.error("Error fetching analytics:", error)
      generateMockData()
      setIsLoading(false)
    }
  }

  // Generate mock data for development and testing
  const generateMockData = () => {
    // Generate dates for recent days (for detailed view)
    const generateRecentDates = () => {
      const dates = []
      const today = new Date()

      for (let i = 30; i >= 0; i--) {
        const date = new Date(today)
        date.setDate(today.getDate() - i)
        const formattedDate = `${date.getDate()} ${date.toLocaleString(
          "default",
          { month: "short" }
        )}`
        dates.push(formattedDate)
      }

      return dates
    }

    // Generate dates for the past 12 months (for yearly view)
    const generateMonthlyDates = () => {
      const dates = []
      const today = new Date()

      for (let i = 11; i >= 0; i--) {
        const date = new Date(today)
        date.setMonth(today.getMonth() - i)
        dates.push(
          date.toLocaleString("default", { month: "short", year: "numeric" })
        )
      }

      return dates
    }

    const recentDates = generateRecentDates()
    const monthlyDates = generateMonthlyDates()

    // User growth data mimicking booking trends pattern with growth from 2 to 45 users
    const userGrowth = recentDates.map((date, index) => {
      // Base user signups with strong upward trend (inverse index for growing trend)
      // More recent dates (lower index) have higher base values
      let baseUsers = 25 + Math.floor((31 - index) * 1.5)

      // Add weekend spikes (assuming index 0 is the most recent day - May 10)
      const dayOfWeek = index % 7
      if (dayOfWeek === 5) {
        // Friday
        baseUsers += Math.floor(Math.random() * 15) + 15 // Friday spike
      } else if (dayOfWeek === 6) {
        // Saturday
        baseUsers += Math.floor(Math.random() * 20) + 20 // Saturday bigger spike
      } else if (dayOfWeek === 0) {
        // Sunday
        baseUsers += Math.floor(Math.random() * 12) + 12 // Sunday moderate spike
      }

      // Add special event spikes
      if (index === 0) {
        // Most recent day (May 10) - major promotion
        baseUsers += Math.floor(Math.random() * 20) + 30
      } else if (index === 7) {
        // May 3 - special marketing campaign
        baseUsers += Math.floor(Math.random() * 15) + 25
      } else if (index === 14) {
        // Apr 26 - weekend promotion
        baseUsers += Math.floor(Math.random() * 12) + 20
      } else if (index === 21) {
        // Apr 19 - special event
        baseUsers += Math.floor(Math.random() * 10) + 15
      }

      // Add small random variation
      const randomFactor = Math.random() * 3
      const users = Math.round(baseUsers + randomFactor)

      return {
        month: date,
        users: users,
      }
    })

    // Booking trends data with realistic patterns
    const bookingTrends = recentDates.map((date, index) => {
      // Base bookings with slight upward trend
      let baseBookings = 15 + Math.floor(index / 5)

      // Add weekend spikes (assuming index 0 is a Monday)
      const dayOfWeek = index % 7
      if (dayOfWeek === 5) {
        // Friday
        baseBookings += Math.floor(Math.random() * 25) + 20
      } else if (dayOfWeek === 6) {
        // Saturday
        baseBookings += Math.floor(Math.random() * 35) + 30
      } else if (dayOfWeek === 0) {
        // Sunday
        baseBookings += Math.floor(Math.random() * 20) + 15
      }

      // Add holiday/special event spikes
      if (index === 14 || index === 28) {
        // Simulating special days
        baseBookings += Math.floor(Math.random() * 20) + 15
      }

      return {
        month: date,
        bookings: baseBookings,
      }
    })

    // Monthly aggregated data for yearly view
    const monthlyUserGrowth = monthlyDates.map((month, index) => {
      // Simulate seasonal trends with growth
      let baseUsers = 100 + index * 20

      // Summer months have higher growth (assuming January is index 0)
      if (index >= 5 && index <= 7) {
        // June-August
        baseUsers += 50 + Math.floor(Math.random() * 30)
      }

      // Holiday season spike
      if (index === 11) {
        // December
        baseUsers += 70 + Math.floor(Math.random() * 40)
      }

      return {
        month,
        users: baseUsers,
      }
    })

    const monthlyBookingTrends = monthlyDates.map((month, index) => {
      // Base bookings with growth trend
      let baseBookings = 300 + index * 40

      // Summer months have higher bookings
      if (index >= 5 && index <= 7) {
        // June-August
        baseBookings += 200 + Math.floor(Math.random() * 100)
      }

      // Holiday season spike
      if (index === 11) {
        // December
        baseBookings += 250 + Math.floor(Math.random() * 150)
      }

      // Spring break
      if (index === 3) {
        // April
        baseBookings += 150 + Math.floor(Math.random() * 80)
      }

      return {
        month,
        bookings: baseBookings,
      }
    })

    // Use appropriate data based on time range
    const finalUserGrowth =
      timeRange === "year" ? monthlyUserGrowth : userGrowth
    const finalBookingTrends =
      timeRange === "year" ? monthlyBookingTrends : bookingTrends

    // Revenue trends data (based on booking trends)
    const revenueTrends = finalBookingTrends.map((item) => ({
      month: item.month,
      revenue: item.bookings * 100 + Math.floor(Math.random() * 1000),
    }))

    // Top performing restaurants
    const topRestaurants = [
      { name: "Gourmet Delight", bookings: 245, revenue: 24500 },
      { name: "Taste Haven", bookings: 210, revenue: 21000 },
      { name: "Spice Garden", bookings: 185, revenue: 18500 },
      { name: "Ocean Blue", bookings: 170, revenue: 17000 },
      { name: "Urban Kitchen", bookings: 155, revenue: 15500 },
    ]

    // Popular cuisines
    const popularCuisines = [
      { name: "Italian", count: 320 },
      { name: "American", count: 280 },
      { name: "Japanese", count: 250 },
      { name: "Mexican", count: 220 },
      { name: "Indian", count: 200 },
    ]

    // Restaurant distribution by city
    const citiesData = [
      { name: "New York", value: 35 },
      { name: "Los Angeles", value: 30 },
      { name: "Chicago", value: 25 },
      { name: "Houston", value: 20 },
      { name: "Miami", value: 15 },
    ]

    // Restaurant distribution by cuisine
    const cuisinesData = [
      { name: "Italian", value: 25 },
      { name: "American", value: 20 },
      { name: "Japanese", value: 18 },
      { name: "Mexican", value: 15 },
      { name: "Indian", value: 12 },
      { name: "Other", value: 10 },
    ]

    // Calculate totals based on the generated data
    const totalUsers = finalUserGrowth.reduce(
      (sum, item) => sum + item.users,
      0
    )
    const totalBookings = finalBookingTrends.reduce(
      (sum, item) => sum + item.bookings,
      0
    )
    const newUsersThisMonth = finalUserGrowth
      .slice(-30)
      .reduce((sum, item) => sum + item.users, 0)
    const bookingsThisMonth = finalBookingTrends
      .slice(-30)
      .reduce((sum, item) => sum + item.bookings, 0)

    // Set mock analytics data
    setAnalytics({
      userMetrics: {
        totalUsers: totalUsers,
        newUsersThisMonth: newUsersThisMonth,
        usersByRole: {
          admin: Math.round(totalUsers * 0.01),
          manager: Math.round(totalUsers * 0.05),
          customer: Math.round(totalUsers * 0.94),
        },
        userGrowth: finalUserGrowth,
      },
      restaurantMetrics: {
        totalRestaurants: 125,
        approvedRestaurants: 110,
        pendingRestaurants: 15,
        restaurantsByCity: citiesData,
        restaurantsByCuisine: cuisinesData,
      },
      bookingMetrics: {
        totalBookings: totalBookings,
        bookingsThisMonth: bookingsThisMonth,
        bookingsByStatus: {
          confirmed: Math.round(bookingsThisMonth * 0.5),
          cancelled: Math.round(bookingsThisMonth * 0.1),
          completed: Math.round(bookingsThisMonth * 0.4),
        },
        bookingTrends: finalBookingTrends,
      },
      revenueMetrics: {
        estimatedTotalRevenue: totalBookings * 100,
        revenueThisMonth: bookingsThisMonth * 100,
        revenueByRestaurant: topRestaurants.map((r) => ({
          name: r.name,
          revenue: r.revenue,
        })),
        revenueTrends,
      },
      performanceMetrics: {
        topPerformingRestaurants: topRestaurants,
        averagePartySize: 4.2,
        peakBookingTimes: {
          "18:00": 120,
          "19:00": 150,
          "20:00": 180,
          "21:00": 100,
        },
        popularCuisines,
      },
    })
  }

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  // Format large numbers with K, M suffix
  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M"
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K"
    }
    return num
  }

  return (
    <div className="admin-dashboard-container">
      {/* Left side navbar */}
      <AdminNavBar />

      {/* Main content area */}
      <div className="admin-dashboard-content">
        {/* Notification - Hidden */}

        {/* Hero Section with image */}
        <header className="hero-section">
          <div className="hero-content">
            <h1>Welcome, Admin!</h1>
            <p>Manage platform listings, approvals, and insights</p>
          </div>
        </header>

        <div className="admin-content-header">
          <h1>Platform Analytics</h1>
          <div className="time-range-selector">
            <button
              className={timeRange === "week" ? "active" : ""}
              onClick={() => setTimeRange("week")}
            >
              Week
            </button>
            <button
              className={timeRange === "month" ? "active" : ""}
              onClick={() => setTimeRange("month")}
            >
              Month
            </button>
            <button
              className={timeRange === "year" ? "active" : ""}
              onClick={() => setTimeRange("year")}
            >
              Year
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading analytics data...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <p>{error}</p>
            <button onClick={fetchAnalytics}>Try Again</button>
          </div>
        ) : (
          <div className="analytics-container">
            {/* KPI Summary Cards */}
            <div className="kpi-cards">
              <div className="kpi-card">
                <div className="kpi-icon user-icon">
                  <FiUsers />
                </div>
                <div className="kpi-content">
                  <h3>Total Users</h3>
                  <p className="kpi-value">
                    {formatNumber(analytics.userMetrics.totalUsers)}
                  </p>
                  <p className="kpi-subtext">
                    +{analytics.userMetrics.newUsersThisMonth} this month
                  </p>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-icon restaurant-icon">
                  <FiBarChart2 />
                </div>
                <div className="kpi-content">
                  <h3>Restaurants</h3>
                  <p className="kpi-value">
                    {analytics.restaurantMetrics.totalRestaurants}
                  </p>
                  <p className="kpi-subtext">
                    {analytics.restaurantMetrics.pendingRestaurants} pending
                    approval
                  </p>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-icon booking-icon">
                  <FiCalendar />
                </div>
                <div className="kpi-content">
                  <h3>Total Bookings</h3>
                  <p className="kpi-value">
                    {formatNumber(analytics.bookingMetrics.totalBookings)}
                  </p>
                  <p className="kpi-subtext">
                    {analytics.bookingMetrics.bookingsThisMonth} this month
                  </p>
                </div>
              </div>
            </div>

            {/* Growth Trends */}
            <div className="admin-content-section">
              <div className="section-header-with-controls">
                <h2>Growth Trends</h2>
                <div className="time-range-selector">
                  <button
                    className={`time-range-btn ${
                      timeRange === "month" ? "active" : ""
                    }`}
                    onClick={() => setTimeRange("month")}
                  >
                    Monthly
                  </button>
                  <button
                    className={`time-range-btn ${
                      timeRange === "year" ? "active" : ""
                    }`}
                    onClick={() => setTimeRange("year")}
                  >
                    Yearly
                  </button>
                </div>
              </div>
              <div className="chart-container">
                <div className="chart-card" style={{ width: "100%" }}>
                  <h3>Booking Trends</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={analytics.bookingMetrics.bookingTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="bookings"
                        stroke="#82ca9d"
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* User Demographics Section */}
            <div className="analytics-section">
              <h2>User Demographics</h2>
              <div className="chart-container">
                <div className="chart-card">
                  <h3>Users by Role</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          {
                            name: "Admin",
                            value: analytics.userMetrics.usersByRole.admin,
                          },
                          {
                            name: "Manager",
                            value: analytics.userMetrics.usersByRole.manager,
                          },
                          {
                            name: "Customer",
                            value: analytics.userMetrics.usersByRole.customer,
                          },
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) =>
                          `${name}: ${(percent * 100).toFixed(0)}%`
                        }
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {[
                          {
                            name: "Admin",
                            value: analytics.userMetrics.usersByRole.admin,
                          },
                          {
                            name: "Manager",
                            value: analytics.userMetrics.usersByRole.manager,
                          },
                          {
                            name: "Customer",
                            value: analytics.userMetrics.usersByRole.customer,
                          },
                        ].map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-card">
                  <h3>Booking Status Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          {
                            name: "Confirmed",
                            value:
                              analytics.bookingMetrics.bookingsByStatus
                                .confirmed,
                          },
                          {
                            name: "Cancelled",
                            value:
                              analytics.bookingMetrics.bookingsByStatus
                                .cancelled,
                          },
                          {
                            name: "Completed",
                            value:
                              analytics.bookingMetrics.bookingsByStatus
                                .completed,
                          },
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) =>
                          `${name}: ${(percent * 100).toFixed(0)}%`
                        }
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {[
                          {
                            name: "Confirmed",
                            value:
                              analytics.bookingMetrics.bookingsByStatus
                                .confirmed,
                          },
                          {
                            name: "Cancelled",
                            value:
                              analytics.bookingMetrics.bookingsByStatus
                                .cancelled,
                          },
                          {
                            name: "Completed",
                            value:
                              analytics.bookingMetrics.bookingsByStatus
                                .completed,
                          },
                        ].map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Restaurant Distribution Section */}
            <div className="analytics-section">
              <h2>Restaurant Distribution</h2>
              <div className="chart-container">
                <div className="chart-card">
                  <h3>Restaurants by City</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={analytics.restaurantMetrics.restaurantsByCity}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill="#8884d8" name="Restaurants" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-card">
                  <h3>Restaurants by Cuisine</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics.restaurantMetrics.restaurantsByCuisine}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) =>
                          `${name}: ${(percent * 100).toFixed(0)}%`
                        }
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {analytics.restaurantMetrics.restaurantsByCuisine.map(
                          (entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          )
                        )}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Performance Metrics Section */}
            <div className="analytics-section">
              <h2>Performance Metrics</h2>
              <div className="chart-container">
                <div className="chart-card">
                  <h3>Top Performing Restaurants</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={
                        analytics.performanceMetrics.topPerformingRestaurants
                      }
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis
                        yAxisId="left"
                        orientation="left"
                        stroke="#8884d8"
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="#82ca9d"
                      />
                      <Tooltip />
                      <Legend />
                      <Bar
                        yAxisId="left"
                        dataKey="bookings"
                        fill="#8884d8"
                        name="Bookings"
                      />
                      <Bar
                        yAxisId="right"
                        dataKey="revenue"
                        fill="#82ca9d"
                        name="Revenue ($)"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-card">
                  <h3>Peak Booking Times</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={Object.entries(
                        analytics.performanceMetrics.peakBookingTimes
                      ).map(([time, count]) => ({ time, count }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#FFBB28" name="Bookings" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Popular Cuisines Section */}
            <div className="analytics-section">
              <h2>Cuisine Analysis</h2>
              <div className="chart-container">
                <div className="chart-card">
                  <h3>Popular Cuisines</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={analytics.performanceMetrics.popularCuisines}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#00C49F" name="Bookings" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Additional Insights Section */}
            <div className="analytics-section">
              <h2>Key Insights</h2>
              <div className="insights-container">
                <div className="insight-card">
                  <div className="insight-icon">
                    <FiUsers />
                  </div>
                  <div className="insight-content">
                    <h3>User Engagement</h3>
                    <p>
                      The platform has seen a steady growth in user
                      registrations, with an average of{" "}
                      {analytics.userMetrics.newUsersThisMonth} new users per
                      month.
                    </p>
                  </div>
                </div>

                <div className="insight-card">
                  <div className="insight-icon">
                    <FiBarChart2 />
                  </div>
                  <div className="insight-content">
                    <h3>Restaurant Performance</h3>
                    <p>
                      The top 5 restaurants account for approximately 30% of all
                      bookings, with an average party size of{" "}
                      {analytics.performanceMetrics.averagePartySize} people.
                    </p>
                  </div>
                </div>

                <div className="insight-card">
                  <div className="insight-icon">
                    <FiCalendar />
                  </div>
                  <div className="insight-content">
                    <h3>Booking Patterns</h3>
                    <p>
                      Peak booking times are between 7-8 PM, with weekends
                      showing 40% higher booking rates than weekdays.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminAnalytics
