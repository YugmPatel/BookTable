// src/pages/AdminAnalyticsDashboard.jsx
import React, { useEffect, useState } from "react";
import "../styles/AdminAnalyticsDashboard.css"; // -- BV added

const AdminAnalyticsDashboard = () => {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    // TODO: Replace with real backend data
    const mockAnalytics = {
      totalReservations: 1200,
      totalRestaurants: 35,
      topRestaurant: "Spice Haven",
      reservationsThisWeek: [200, 180, 210, 150, 190, 240, 230], // Mon-Sun
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    };
    setMetrics(mockAnalytics);
  }, []);

  return (
    <div className="analytics-container">
      <h2>Reservation Analytics</h2>
      {!metrics ? (
        <p>Loading analytics...</p>
      ) : (
        <div className="analytics-grid">
          <div className="metric-card">
            <h3>Total Reservations</h3>
            <p>{metrics.totalReservations}</p>
          </div>

          <div className="metric-card">
            <h3>Total Restaurants</h3>
            <p>{metrics.totalRestaurants}</p>
          </div>

          <div className="metric-card">
            <h3>Top Performing Restaurant</h3>
            <p>{metrics.topRestaurant}</p>
          </div>
        </div>
      )}

      {metrics && (
        <div className="chart-area">
          <h3>Weekly Reservations</h3>
          <div className="bar-chart">
            {metrics.reservationsThisWeek.map((count, idx) => (
              <div key={idx} className="bar">
                <div
                  className="fill"
                  style={{ height: `${count / 3}px` }}
                  title={`${metrics.labels[idx]}: ${count}`}
                ></div>
                <span>{metrics.labels[idx]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnalyticsDashboard;
