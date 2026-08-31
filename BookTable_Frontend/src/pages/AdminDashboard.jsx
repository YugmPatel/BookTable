// src/pages/AdminDashboard.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavBar from "../components/AdminNavBar"; // Use the AdminNavBar component
import "../styles/AdminDashboard.css"; // Custom styling for admin

// Dashboard component for admin users


const AdminDashboard = () => {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

const handleSignOut = () => {
  localStorage.clear();
  navigate("/login");
};


  // Check for authentication
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const role = localStorage.getItem('role');
    
    if (!token || role !== 'admin') {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <div className="admin-dashboard-container">
      {/* Left side navbar */}
      <AdminNavBar />
      
      {/* Main content area */}
      <div className="admin-dashboard-content">


      {/* Hero Section with image */}
      <header className="hero-section">
        <div className="hero-content">
          <h1>Welcome, Admin!</h1>
          <p>Manage platform listings, approvals, and insights</p>
        </div>
      </header>
      
      {/* Platform Statistics Section */}
      <section className="platform-stats-section">
        <div className="section-header">
          <h2>Platform Statistics</h2>
        </div>
        
        <div className="stats-container">
          <div className="stat-card">
            <h3>Total Restaurants</h3>
            <p className="stat-value">125</p>
            <p className="stat-change positive">+12% this month</p>
          </div>
          
          <div className="stat-card">
            <h3>Total Bookings</h3>
            <p className="stat-value">1,458</p>
            <p className="stat-change positive">+8% this month</p>
          </div>
          
          <div className="stat-card">
            <h3>Active Users</h3>
            <p className="stat-value">3,275</p>
            <p className="stat-change positive">+15% this month</p>
          </div>
        </div>
      </section>

      {/* Admin Action Cards */}
      <section className="admin-cards">
        <div className="admin-card">
          <h3>Pending Approvals</h3>
          <p>Review and approve newly submitted restaurants</p>
          <button onClick={() => navigate("/admin/pending")}>View Pending</button>
        </div>

        <div className="admin-card">
          <h3>All Restaurants</h3>
          <p>Manage the full list of restaurants and owners</p>
          <button onClick={() => navigate("/admin/restaurants")}>View All</button>
        </div>

        <div className="admin-card">
          <h3>Platform Analytics</h3>
          <p>Visualize user growth, restaurant performance, booking trends, and revenue metrics</p>
          <button onClick={() => navigate("/admin/analytics")}>View Analytics</button>
        </div>
      </section>

      {/* Pending Approvals Section */}
<section className="pending-approvals-section">
  <h2>Pending Restaurant Approvals</h2>
  <div className="approval-cards">
    {/* Mock Card 1 */}
    <div className="approval-card">
      <h3>Spice Heaven</h3>
      <p>Owner: spiceowner@email.com</p>
      <p>Submitted: May 7, 2025</p>
      <div className="action-buttons">
        <button className="approve-btn">Approve</button>
        <button className="reject-btn">Reject</button>
      </div>
    </div>

    {/* Mock Card 2 */}
    <div className="approval-card">
      <h3>The Rustic Spoon</h3>
      <p>Owner: rustic@email.com</p>
      <p>Submitted: May 6, 2025</p>
      <div className="action-buttons">
        <button className="approve-btn">Approve</button>
        <button className="reject-btn">Reject</button>
      </div>
    </div>
  </div>
</section>

      </div>
    </div>
  );
};

export default AdminDashboard;