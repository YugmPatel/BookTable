import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaSignOutAlt, FaUserCircle } from 'react-icons/fa';
import '../styles/NavBar.css';

const NavBar = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [userName, setUserName] = useState('');
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  const handleLogout = () => {
    // Clear user data from localStorage or sessionStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Redirect to login page
    navigate('/login');
    setShowDropdown(false);
  };

  // Get user data from localStorage
  useEffect(() => {
    try {
      const userDataString = localStorage.getItem('user');
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        // Use fullName if available, otherwise use first name, or default to 'User'
        setUserName(userData.fullName || userData.firstName || userData.name || 'User');
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      setUserName('User');
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-left">
          <Link to="/restaurants" className="navbar-logo">
            BookMyTable
          </Link>
          {/* Restaurants link commented out as requested */}
          {/* <Link to="/restaurants" className="navbar-link">Restaurants</Link> */}
        </div>

        <div className="navbar-center">
          <Link to="/reservations" className="navbar-link">My Reservations</Link>
        </div>

        <div className="navbar-right">
          <div className="user-menu" ref={dropdownRef}>
            <button className="user-menu-button" onClick={toggleDropdown}>
              <FaUserCircle size={20} />
              <span>{userName || 'My Account'}</span>
            </button>
            
            {showDropdown && (
              <div className="dropdown-menu">
                <Link to="/profile" className="dropdown-item">
                  <FaUser /> My Profile
                </Link>
                <Link to="/reservations" className="dropdown-item">
                  <FaUser /> My Reservations
                </Link>
                <div className="dropdown-divider"></div>
                <button onClick={handleLogout} className="dropdown-item logout-button">
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
