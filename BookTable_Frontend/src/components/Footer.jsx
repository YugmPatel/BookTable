import React from 'react';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaYoutube, FaPinterest } from 'react-icons/fa';
import '../styles/Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>DISCOVER</h3>
          <ul>
            <li><a href="#">Dining Rewards</a></li>
            <li><a href="#">Private Dining</a></li>
            <li><a href="#">Top 100 Restaurants</a></li>
            <li><a href="#">Reserve for Others</a></li>
            <li><a href="#">Restaurants Near Me</a></li>
            <li><a href="#">Restaurants Open Now</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>BOOKMYTABLE</h3>
          <ul>
            <li><a href="#">About Us</a></li>
            <li><a href="#">Blog</a></li>
            <li><a href="#">Careers</a></li>
            <li><a href="#">Press</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>MORE</h3>
          <ul>
            <li><a href="#">BookMyTable for iOS</a></li>
            <li><a href="#">BookMyTable for Android</a></li>
            <li><a href="#">Affiliate Program</a></li>
            <li><a href="#">Contact Us</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>OUR SITES</h3>
          <ul>
            <li><a href="#">BookMyTable.jp</a></li>
            <li><a href="#">BookMyTable.de</a></li>
            <li><a href="#">BookMyTable.es</a></li>
            <li><a href="#">BookMyTable.ca</a></li>
            <li><a href="#">BookMyTable.hk</a></li>
            <li><a href="#">BookMyTable.ie</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>BUSINESSES</h3>
          <ul>
            <li><a href="#">Restaurant reservation software</a></li>
            <li><a href="#">Industry insights</a></li>
            <li><a href="#">Hospitality resources</a></li>
            <li><a href="#">Marketing resources</a></li>
            <li><a href="#">How to open a restaurant</a></li>
            <li><a href="#">For restaurants</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-social">
        <h3>JOIN US ON</h3>
        <div className="social-icons">
          <a href="#" aria-label="Twitter"><FaTwitter /></a>
          <a href="#" aria-label="Facebook"><FaFacebook /></a>
          <a href="#" aria-label="LinkedIn"><FaLinkedin /></a>
          <a href="#" aria-label="Instagram"><FaInstagram /></a>
          <a href="#" aria-label="YouTube"><FaYoutube /></a>
          <a href="#" aria-label="Pinterest"><FaPinterest /></a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Use</a>
          <a href="#">Cookies and Interest-Based Ads</a>
          <a href="#">Do Not Sell or Share My Personal Information</a>
          <a href="#">Cookie Preferences</a>
        </div>
        <div className="footer-copyright">
          <p>© 2025 BookMyTable, Inc. All rights reserved.</p>
          <p>BookMyTable is part of Booking Holdings, the world leader in online travel and related services.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
