import React from 'react';
import { FiSearch, FiCheckCircle } from 'react-icons/fi';
import { BsCalendarCheck } from 'react-icons/bs';
import { MdRestaurantMenu } from 'react-icons/md';
import '../styles/HowItWorks.css';

const HowItWorks = () => {
  return (
    <section className="how-it-works-section">
      <div className="container">
        <h2 className="section-title">How It Works</h2>
        <p className="section-subtitle">Your perfect dining experience in three simple steps</p>
        
        <div className="steps-container">
          <div className="step-card">
            <div className="step-number">1</div>
            <div className="step-icon">
              <FiSearch />
            </div>
            <h3 className="step-title">Find</h3>
            <p className="step-description">Discover top-rated restaurants near you with our interactive map and filters</p>
            <div className="step-features">
              <span className="feature"><FiCheckCircle /> Location-based search</span>
              <span className="feature"><FiCheckCircle /> Filter by cuisine</span>
            </div>
          </div>
          
          <div className="step-connector"></div>
          
          <div className="step-card">
            <div className="step-number">2</div>
            <div className="step-icon">
              <BsCalendarCheck />
            </div>
            <h3 className="step-title">Reserve</h3>
            <p className="step-description">Book your table with just a few clicks and receive instant confirmation</p>
            <div className="step-features">
              <span className="feature"><FiCheckCircle /> Real-time availability</span>
              <span className="feature"><FiCheckCircle /> Special requests</span>
            </div>
          </div>
          
          <div className="step-connector"></div>
          
          <div className="step-card">
            <div className="step-number">3</div>
            <div className="step-icon">
              <MdRestaurantMenu />
            </div>
            <h3 className="step-title">Dine</h3>
            <p className="step-description">Skip the wait and enjoy priority seating at your favorite restaurants</p>
            <div className="step-features">
              <span className="feature"><FiCheckCircle /> No waiting in line</span>
              <span className="feature"><FiCheckCircle /> Earn loyalty points</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
