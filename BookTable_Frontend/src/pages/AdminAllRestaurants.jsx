// src/pages/AdminAllRestaurants.jsx
import React, { useState, useEffect } from "react";
import "../styles/AdminAllRestaurants.css";

const AdminAllRestaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Replace with actual API call later
    const mockData = [
      {
        id: 1,
        name: "Spice Haven",
        address: "123 Main St, San Jose",
        cuisine: "Indian",
        owner: "manager1@example.com",
        bookingsToday: 14
      },
      {
        id: 2,
        name: "Bella Pasta",
        address: "456 Elm St, San Jose",
        cuisine: "Italian",
        owner: "manager2@example.com",
        bookingsToday: 21
      },
      {
        id: 3,
        name: "Dragon Wok",
        address: "789 Maple Ave, San Jose",
        cuisine: "Chinese",
        owner: "manager3@example.com",
        bookingsToday: 8
      }
    ];

    setTimeout(() => {
      setRestaurants(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  const handleDelete = (id) => {
    console.log("Deleted restaurant ID:", id);
    setRestaurants(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="restaurants-admin-container">
      <h2>All Restaurants</h2>
      {loading ? (
        <p>Loading restaurant data...</p>
      ) : restaurants.length === 0 ? (
        <p>No restaurants found.</p>
      ) : (
        <table className="restaurant-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Address</th>
              <th>Cuisine</th>
              <th>Owner</th>
              <th>Bookings Today</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {restaurants.map((restaurant) => (
              <tr key={restaurant.id}>
                <td>{restaurant.name}</td>
                <td>{restaurant.address}</td>
                <td>{restaurant.cuisine}</td>
                <td>{restaurant.owner}</td>
                <td>{restaurant.bookingsToday}</td>
                <td>
                  <button className="delete-btn" onClick={() => handleDelete(restaurant.id)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminAllRestaurants;
