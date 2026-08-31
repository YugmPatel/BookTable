import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ManagerNavBar from '../components/ManagerNavBar';
import { FiPlus, FiEdit, FiTrash2, FiCalendar } from 'react-icons/fi';
import '../styles/RestaurantTablesPage.css';

const RestaurantTablesPage = () => {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [tables, setTables] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [formData, setFormData] = useState({
    table_number: '',
    capacity: '',
    section: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("role");
    
    if (!token || role !== "manager") {
      navigate("/login");
      return;
    }
    
    // Fetch restaurant and tables data
    fetchRestaurantData();
    fetchTables();
  }, [restaurantId, navigate]);

  const fetchRestaurantData = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for the specific restaurant
      // Fix: Use the correct endpoint path
      const apiUrl = getApiUrl(`/manager/restaurants/${restaurantId}`);
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch restaurant: ${response.status}`);
      }
      
      const data = await response.json();
      setRestaurant(data);
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      setError('Failed to load restaurant details');
    }
  };

  const fetchTables = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("auth_token");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for tables
      // Fix: Use the correct endpoint path
      const apiUrl = getApiUrl(`/table/restaurants/${restaurantId}/tables`);
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch tables: ${response.status}`);
      }
      
      const data = await response.json();
      setTables(data);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching tables:', error);
      setError('Failed to load tables');
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'capacity' || name === 'table_number' ? parseInt(value, 10) || '' : value
    });
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    try {
      // Validate form
      if (!formData.table_number || !formData.capacity) {
        setError('Table number and capacity are required');
        return;
      }
      
      const token = localStorage.getItem("auth_token");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for creating a table
      const apiUrl = getApiUrl(`/table/restaurants/${restaurantId}/tables`);
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        body: JSON.stringify(formData),
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to create table: ${response.status}`);
      }
      
      // Refresh tables list
      fetchTables();
      
      // Reset form and close modal
      setFormData({
        table_number: '',
        capacity: '',
        section: ''
      });
      setShowAddModal(false);
      setError('');
    } catch (error) {
      console.error('Error adding table:', error);
      setError('Failed to add table');
    }
  };

  const handleEditTable = async (e) => {
    e.preventDefault();
    try {
      // Validate form
      if (!formData.table_number || !formData.capacity) {
        setError('Table number and capacity are required');
        return;
      }
      
      const token = localStorage.getItem("auth_token");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for updating a table
      const apiUrl = getApiUrl(`/table/restaurants/${restaurantId}/tables/${editingTable._id}`);
      
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        body: JSON.stringify(formData),
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to update table: ${response.status}`);
      }
      
      // Refresh tables list
      fetchTables();
      
      // Reset form and close modal
      setFormData({
        table_number: '',
        capacity: '',
        section: ''
      });
      setEditingTable(null);
      setShowAddModal(false);
      setError('');
    } catch (error) {
      console.error('Error updating table:', error);
      setError('Failed to update table');
    }
  };

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Are you sure you want to delete this table?')) {
      return;
    }
    
    try {
      const token = localStorage.getItem("auth_token");
      
      // Import the API configuration
      const { getApiUrl } = await import('../config/api');
      
      // Get the API URL for deleting a table
      const apiUrl = getApiUrl(`/table/restaurants/${restaurantId}/tables/${tableId}`);
      
      const response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        mode: 'cors'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete table: ${response.status}`);
      }
      
      // Refresh tables list
      fetchTables();
    } catch (error) {
      console.error('Error deleting table:', error);
      setError('Failed to delete table');
    }
  };

  const openEditModal = (table) => {
    setEditingTable(table);
    setFormData({
      table_number: table.table_number,
      capacity: table.capacity,
      section: table.section || ''
    });
    setShowAddModal(true);
  };

  const navigateToAvailability = (tableId) => {
    navigate(`/manager/restaurants/${restaurantId}/tables/${tableId}/availability`);
  };

  const navigateToBulkAvailability = () => {
    navigate(`/manager/restaurants/${restaurantId}/bulk-availability`);
  };

  return (
    <div className="restaurant-tables-page">
      <ManagerNavBar />
      
      <div className="tables-content">
        <div className="tables-header">
          <h1>{restaurant ? restaurant.name : 'Restaurant'} - Tables</h1>
          <div className="header-actions">
            <button 
              className="primary-button"
              onClick={() => {
                setEditingTable(null);
                setFormData({
                  table_number: '',
                  capacity: '',
                  section: ''
                });
                setShowAddModal(true);
              }}
            >
              <FiPlus /> Add Table
            </button>
            <button 
              className="secondary-button"
              onClick={navigateToBulkAvailability}
            >
              <FiCalendar /> Set Bulk Availability
            </button>
          </div>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        {isLoading ? (
          <div className="loading-state">Loading tables...</div>
        ) : tables.length === 0 ? (
          <div className="empty-state">
            <p>No tables have been added yet. Add your first table to get started.</p>
          </div>
        ) : (
          <div className="tables-grid">
            {tables.map(table => (
              <div key={table._id} className="table-card">
                <div className="table-header">
                  <h3>Table #{table.table_number}</h3>
                  <div className="table-actions">
                    <button 
                      className="icon-button"
                      onClick={() => openEditModal(table)}
                      title="Edit Table"
                    >
                      <FiEdit />
                    </button>
                    <button 
                      className="icon-button"
                      onClick={() => handleDeleteTable(table._id)}
                      title="Delete Table"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
                <div className="table-details">
                  <p><strong>Capacity:</strong> {table.capacity} chairs</p>
                  {table.section && <p><strong>Section:</strong> {table.section}</p>}
                </div>
                <button 
                  className="full-width-button"
                  onClick={() => navigateToAvailability(table._id)}
                >
                  <FiCalendar /> Manage Availability
                </button>
              </div>
            ))}
          </div>
        )}
        
        {/* Add/Edit Table Modal */}
        {showAddModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>{editingTable ? 'Edit Table' : 'Add New Table'}</h2>
              <form onSubmit={editingTable ? handleEditTable : handleAddTable}>
                <div className="form-group">
                  <label htmlFor="table_number">Table Number*</label>
                  <input
                    type="number"
                    id="table_number"
                    name="table_number"
                    value={formData.table_number}
                    onChange={handleInputChange}
                    required
                    min="1"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="capacity">Capacity (Chairs)*</label>
                  <input
                    type="number"
                    id="capacity"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    required
                    min="1"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="section">Section (Optional)</label>
                  <input
                    type="text"
                    id="section"
                    name="section"
                    value={formData.section}
                    onChange={handleInputChange}
                    placeholder="e.g., Indoor, Outdoor, Bar"
                  />
                </div>
                <div className="modal-actions">
                  <button 
                    type="button" 
                    className="secondary-button"
                    onClick={() => {
                      setShowAddModal(false);
                      setError('');
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="primary-button">
                    {editingTable ? 'Update Table' : 'Add Table'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantTablesPage;
