import React from 'react';
import { FaUtensils, FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock, FaChair, FaEdit } from 'react-icons/fa';
import { FiX } from 'react-icons/fi';

export default function RestaurantDetails({ restaurant, onClose, onEdit }) {
  return (
    <div className="restaurant-details-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3>{restaurant.name}</h3>
          <div className="action-buttons">
            <button 
              className="edit-button"
              onClick={() => onEdit(restaurant.id)}
            >
              <FaEdit /> Edit
            </button>
            <button 
              className="close-button"
              onClick={onClose}
            >
              <FiX />
            </button>
          </div>
        </div>
        
        <div className="modal-body">
          <div className="photo-gallery">
            {restaurant.photos.map((photo, index) => (
              <div key={index} className="gallery-item">
                <img src={photo} alt={`Restaurant ${index + 1}`} />
              </div>
            ))}
          </div>
          
          <div className="details-section">
            <div className="detail-card">
              <h4>Basic Information</h4>
              <div className="detail-row">
                <FaUtensils className="detail-icon" />
                <span><strong>Cuisine:</strong> {restaurant.cuisine}</span>
              </div>
              <div className="detail-row">
                <FaMapMarkerAlt className="detail-icon" />
                <span><strong>Address:</strong> {restaurant.address}, {restaurant.city}</span>
              </div>
              <div className="detail-row">
                <FaClock className="detail-icon" />
                <span><strong>Hours:</strong> {restaurant.openingHours} - {restaurant.closingHours}</span>
              </div>
              <div className="detail-row">
                <FaChair className="detail-icon" />
                <span><strong>Table Config:</strong> {restaurant.tableConfig.replace('-', ' ')}</span>
              </div>
            </div>
            
            <div className="detail-card">
              <h4>Contact Information</h4>
              <div className="detail-row">
                <FaPhone className="detail-icon" />
                <span>{restaurant.phone}</span>
              </div>
              {restaurant.email && (
                <div className="detail-row">
                  <FaEnvelope className="detail-icon" />
                  <span>{restaurant.email}</span>
                </div>
              )}
            </div>
            
            <div className="detail-card full-width">
              <h4>Description</h4>
              <p>{restaurant.description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
