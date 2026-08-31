/**
 * Utility functions for handling restaurant time slots
 */

import axios from 'axios';
import { getApiUrl } from '../config/api';

/**
 * Generate default time slots with random availability
 * @param {string} baseTime - Base time in format "HH:MM"
 * @returns {Array} Array of time slot objects with time and availability
 */
export const generateDefaultTimeSlots = (baseTime = '19:00') => {
  const slots = [];
  const [hours, minutes] = baseTime.split(':').map(Number);
  
  // Generate slots from 11:00 AM to 10:00 PM in strict 30-minute increments
  // This covers typical restaurant operating hours
  for (let hour = 11; hour <= 22; hour++) {
    // Only use 0 (on the hour) and 30 (half past) for minutes
    for (let minute of [0, 30]) {
      // Format the time
      const formattedHours = hour.toString().padStart(2, '0');
      const formattedMins = minute.toString().padStart(2, '0');
      const timeSlot = `${formattedHours}:${formattedMins}`;
      
      // Random availability (70% chance of being available)
      const isAvailable = Math.random() > 0.3;
      
      slots.push({
        time: timeSlot,
        available: isAvailable
      });
    }
  }
  
  return slots;
};

/**
 * Fetch time slots from the backend API
 * @param {string} restaurantId - Restaurant ID
 * @param {string} date - Date in format "YYYY-MM-DD"
 * @param {number} partySize - Party size
 * @returns {Promise<Array>} Promise resolving to array of time slot objects
 */
export const fetchTimeSlots = async (restaurantId, date, partySize = 2) => {
  try {
    const token = localStorage.getItem("auth_token");
    console.log(`Fetching time slots for restaurant ${restaurantId} on date ${date} for party size ${partySize}`);
    const response = await axios.get(
      getApiUrl(`/availability/restaurants/${restaurantId}/availability`),
      {
        params: {
          date,
          party_size: partySize
        },
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (Array.isArray(response.data)) {
      return response.data;
    }
    
    return [];
  } catch (error) {
    console.error(`Error fetching time slots for restaurant ${restaurantId}:`, error);
    return [];
  }
};

/**
 * Filter time slots around a base time
 * @param {Array} timeSlots - Array of time slot objects
 * @param {string} baseTime - Base time in format "HH:MM"
 * @param {number} windowMinutes - Window in minutes around base time
 * @returns {Array} Filtered array of time slot objects
 */
export const filterTimeSlots = (timeSlots, baseTime, windowMinutes = 60) => {
  if (!Array.isArray(timeSlots) || !baseTime) return [];
  
  const [baseHours, baseMinutes] = baseTime.split(':').map(Number);
  const baseMinutesTotal = baseHours * 60 + baseMinutes;
  
  return timeSlots.filter(slot => {
    const [slotHours, slotMinutes] = slot.time.split(':').map(Number);
    const slotMinutesTotal = slotHours * 60 + slotMinutes;
    
    // Include slots within window minutes of the base time
    // Increased window to show more options
    return Math.abs(slotMinutesTotal - baseMinutesTotal) <= windowMinutes;
  });
};
