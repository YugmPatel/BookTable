import React, { useState, useEffect } from 'react';
import { FiStar, FiX } from 'react-icons/fi';
import axios from 'axios';
import { getApiUrl } from '../config/api';
import '../styles/FeedbackModal.css';

const FeedbackModal = ({ reservation, onClose, onSubmitSuccess }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [existingReview, setExistingReview] = useState(null);

  useEffect(() => {
    // Check if user has already submitted a review for this reservation
    const checkExistingReview = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        console.log('Checking for existing review for reservation:', reservation.id);
        const response = await axios.get(
          getApiUrl(`/reviews/reservation/${reservation.id}/`),
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (response.data) {
          setExistingReview(response.data);
          setRating(response.data.rating);
          setComment(response.data.comment || '');
        }
      } catch (error) {
        console.error('Error checking existing review:', error);
      }
    };

    if (reservation) {
      checkExistingReview();
    }
  }, [reservation]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError('You must be logged in to submit a review');
        setLoading(false);
        return;
      }

      const reviewData = {
        reservation_id: reservation.id,
        restaurant_id: reservation.restaurantId,
        rating,
        comment: comment.trim() || null
      };

      console.log('Submitting review:', reviewData);
      await axios.post(
        getApiUrl('/reviews/'),
        reviewData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      setLoading(false);
      onSubmitSuccess();
    } catch (error) {
      setLoading(false);
      setError(error.response?.data?.detail || 'Failed to submit review. Please try again.');
      console.error('Error submitting review:', error);
    }
  };

  return (
    <div className="feedback-modal-overlay">
      <div className="feedback-modal">
        <div className="feedback-modal-header">
          <h3>{existingReview ? 'Your Review' : 'Rate Your Experience'}</h3>
          <button className="close-button" onClick={onClose}>
            <FiX />
          </button>
        </div>
        
        <div className="feedback-modal-content">
          <div className="restaurant-info">
            <img 
              src={reservation.restaurantImage || 'https://via.placeholder.com/100x100?text=Restaurant'} 
              alt={reservation.restaurantName} 
            />
            <div>
              <h4>{reservation.restaurantName}</h4>
              <p>
                Visited on {new Date(reservation.date).toLocaleDateString()} at {reservation.time}
              </p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="rating-container">
              <p>How would you rate your experience?</p>
              <div className="star-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-button ${star <= (hoverRating || rating) ? 'active' : ''}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    disabled={existingReview}
                  >
                    <FiStar />
                  </button>
                ))}
              </div>
            </div>
            
            <div className="comment-container">
              <label htmlFor="comment">Share your experience (optional)</label>
              <textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about your dining experience..."
                rows="4"
                disabled={existingReview}
              ></textarea>
            </div>
            
            {error && <div className="error-message">{error}</div>}
            
            {!existingReview && (
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="secondary-button"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="primary-button"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            )}
            
            {existingReview && (
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="primary-button"
                  onClick={onClose}
                >
                  Close
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;
