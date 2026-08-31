import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ManagerNavBar from '../components/ManagerNavBar';
import RestaurantBookingCalendar from '../components/RestaurantBookingCalendar';
import '../styles/RestaurantBookingsPage.css';

const RestaurantBookingsPage = () => {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("role");
    
    if (!token || role !== "manager") {
      navigate("/login");
      return;
    }
    
    // Simulate loading data
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="restaurant-bookings-page">
      <ManagerNavBar />
      
      <div className="bookings-content">
        {isLoading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading restaurant bookings...</p>
          </div>
        ) : (
          <RestaurantBookingCalendar />
        )}
      </div>
    </div>
  );
};

export default RestaurantBookingsPage;
