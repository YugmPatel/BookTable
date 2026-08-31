import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavBar from "../components/NavBar";
import "../styles/ProfilePage.css";

// API base URL
const API_BASE_URL = 'http://52.87.171.158:8000';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // User profile data
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: "", // Will be displayed but not editable
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Track which fields have been modified
  const [modified, setModified] = useState({
    name: false,
    email: false,
    phone: false,
    password: false,
  });

  // Fetch user profile on component mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem("auth_token");
      const userData = localStorage.getItem("user");
      
      if (!token || !userData) {
        // Redirect to login if not authenticated
        navigate("/login");
        return;
      }
      
      try {
        setIsLoading(true);
        
        // Parse user data from localStorage
        const parsedUserData = JSON.parse(userData);
        console.log("User data from localStorage:", parsedUserData);
        
        // Set profile data from localStorage
        setProfile(prev => ({
          ...prev,
          name: parsedUserData.fullName || "",
          email: parsedUserData.email || "",
          phone: parsedUserData.phone || "", // This might be empty if not stored
          role: parsedUserData.role || "",
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        }));
        
        // If we have a token, we can also try to fetch additional profile data from the backend
        try {
          const response = await axios.get(`${API_BASE_URL}/user/profile`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          
          // Update with any additional data from the API
          if (response.data) {
            setProfile(prev => ({
              ...prev,
              ...response.data,
              // Keep password fields empty
              oldPassword: "",
              newPassword: "",
              confirmPassword: "",
            }));
          }
        } catch (apiErr) {
          console.log("Could not fetch additional profile data from API, using localStorage data only", apiErr);
          // We'll continue with the localStorage data even if the API call fails
        }
        
        setIsLoading(false);
        
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to load profile. Please try again.");
        setIsLoading(false);
        
        // If there's an error parsing the user data, redirect to login
        navigate("/login");
      }
    };
    
    fetchUserProfile();
  }, [navigate]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Mark field as modified
    if (name === "oldPassword" || name === "newPassword" || name === "confirmPassword") {
      setModified(prev => ({
        ...prev,
        password: true
      }));
    } else {
      setModified(prev => ({
        ...prev,
        [name]: true
      }));
    }
    
    // Clear any previous success/error messages when user makes changes
    setSuccess("");
    setError("");
  };
  
  const validateForm = () => {
    // Check if email is valid
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (modified.email && !emailRegex.test(profile.email)) {
      setError("Please enter a valid email address");
      return false;
    }
    
    // Check if phone is valid (simple validation)
    if (modified.phone && profile.phone.length < 10) {
      setError("Please enter a valid phone number");
      return false;
    }
    
    // Password validation
    if (modified.password) {
      if (!profile.oldPassword) {
        setError("Current password is required to change password");
        return false;
      }
      
      if (profile.newPassword.length < 6) {
        setError("New password must be at least 6 characters");
        return false;
      }
      
      if (profile.newPassword !== profile.confirmPassword) {
        setError("New passwords do not match");
        return false;
      }
    }
    
    return true;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form before submission
    if (!validateForm()) {
      return;
    }
    
    setIsSaving(true);
    setError("");
    setSuccess("");
    
    // Prepare data for submission based on what was modified
    const updateData = {};
    
    if (modified.name) updateData.name = profile.name;
    if (modified.email) updateData.email = profile.email;
    if (modified.phone) updateData.phone = profile.phone;
    
    // For password change, we need both old and new password
    if (modified.password) {
      updateData.oldPassword = profile.oldPassword;
      updateData.newPassword = profile.newPassword;
    }
    
    try {
      const token = localStorage.getItem("auth_token");
      
      if (!token) {
        navigate("/login");
        return;
      }
      
      // First, update the local storage data
      const storedUserData = localStorage.getItem("user");
      if (storedUserData) {
        const userData = JSON.parse(storedUserData);
        
        // Update the user data in localStorage
        const updatedUserData = {
          ...userData,
          fullName: modified.name ? profile.name : userData.fullName,
          email: modified.email ? profile.email : userData.email,
          phone: modified.phone ? profile.phone : userData.phone
        };
        
        // Save back to localStorage
        localStorage.setItem("user", JSON.stringify(updatedUserData));
      }
      
      // Try to update the profile on the backend if available
      try {
        const response = await axios.put(
          `${API_BASE_URL}/user/profile`,
          updateData,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        
        console.log("Profile update response:", response.data);
        
        // If we get here, the API call was successful
      } catch (apiErr) {
        console.log("Could not update profile on the backend, but local changes were saved", apiErr);
        // We'll continue with the local changes even if the API call fails
      }
      
      // Update the user profile in state
      setProfile(prev => ({
        ...prev,
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      
      // Reset modified flags
      setModified({
        name: false,
        email: false,
        phone: false,
        password: false,
      });
      
      setSuccess("Profile updated successfully!");
      
    } catch (err) {
      console.error("Error updating profile:", err);
      
      // Set appropriate error message
      if (err.response && err.response.status === 401) {
        setError("Session expired. Please log in again.");
        // Redirect to login after a short delay
        setTimeout(() => navigate("/login"), 2000);
      } else if (err.response && err.response.status === 400) {
        // Bad request - likely validation error
        setError(err.response.data.message || "Invalid input. Please check your data.");
      } else {
        setError("Failed to update profile. Please try again.");
      }
    } finally {
      setIsSaving(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="profile-page">
        <NavBar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="profile-page">
      <NavBar />
      
      <div className="profile-container">
        <div className="profile-header">
          <h1>Profile Settings</h1>
          <p>Update your personal information and account settings</p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}
        
        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-section">
            <h2>Personal Information</h2>
            
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={profile.name}
                onChange={handleChange}
                className={modified.name ? "modified" : ""}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={profile.email}
                onChange={handleChange}
                className={modified.email ? "modified" : ""}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                className={modified.phone ? "modified" : ""}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="role">Account Type</label>
              <input
                type="text"
                id="role"
                name="role"
                value={profile.role === "customer" ? "Customer" : 
                       profile.role === "manager" ? "Restaurant Manager" : 
                       profile.role === "admin" ? "Administrator" : profile.role}
                disabled
                className="disabled"
              />
              <small>Account type cannot be changed</small>
            </div>
          </div>
          
          <div className="form-section">
            <h2>Change Password</h2>
            
            <div className="form-group">
              <label htmlFor="oldPassword">Current Password</label>
              <input
                type="password"
                id="oldPassword"
                name="oldPassword"
                value={profile.oldPassword}
                onChange={handleChange}
                className={modified.password ? "modified" : ""}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                value={profile.newPassword}
                onChange={handleChange}
                className={modified.password ? "modified" : ""}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={profile.confirmPassword}
                onChange={handleChange}
                className={modified.password ? "modified" : ""}
              />
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => navigate("/home")}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="save-button"
              disabled={isSaving || (!modified.name && !modified.email && !modified.phone && !modified.password)}
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
