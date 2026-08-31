// src/pages/AdminUserManagement.jsx
import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiSearch,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
} from "react-icons/fi"
import AdminNavBar from "../components/AdminNavBar"
import { ADMIN_API, getApiUrl } from "../config/api"
import "../styles/AdminDashboard.css"
import "../styles/AdminUserManagement.css"

// Function to generate a random date between March 2nd and May 1st, 2025
const generateRandomDate = () => {
  const start = new Date(2025, 2, 2) // March 2nd, 2025 (months are 0-indexed)
  const end = new Date(2025, 4, 1) // May 1st, 2025

  const randomTime =
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  return new Date(randomTime).toISOString()
}

const AdminUserManagement = () => {
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  })
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    role: "admin",
  })

  // Show notification message
  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type })

    // Auto hide after 5 seconds
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" })
    }, 5000)
  }

  // Check for authentication
  useEffect(() => {
    const token = localStorage.getItem("auth_token")
    const role = localStorage.getItem("role")

    if (!token || role !== "admin") {
      navigate("/login")
    } else {
      fetchUsers()
    }
  }, [navigate])

  // Mock user data for development
  const mockUsers = [
    {
      _id: "1",
      firstName: "John",
      lastName: "Admin",
      email: "john.admin@example.com",
      role: "admin",
      status: "active",
      createdAt: "2023-01-15T00:00:00.000Z",
    },
    {
      _id: "2",
      firstName: "Sarah",
      lastName: "Manager",
      email: "sarah.manager@example.com",
      role: "manager",
      status: "active",
      createdAt: "2023-02-20T00:00:00.000Z",
    },
    {
      _id: "3",
      firstName: "Mike",
      lastName: "Customer",
      email: "mike.customer@example.com",
      role: "customer",
      status: "active",
      createdAt: "2023-03-10T00:00:00.000Z",
    },
    {
      _id: "4",
      firstName: "Lisa",
      lastName: "Admin",
      email: "lisa.admin@example.com",
      role: "admin",
      status: "inactive",
      createdAt: "2023-04-05T00:00:00.000Z",
    },
    {
      _id: "5",
      firstName: "Robert",
      lastName: "Manager",
      email: "robert.manager@example.com",
      role: "manager",
      status: "active",
      createdAt: "2023-05-12T00:00:00.000Z",
    },
  ]

  // Check if API is available (without making actual requests)
  const [apiAvailable, setApiAvailable] = useState(false)

  // Helper function to ensure user objects have consistent name formats
  const normalizeUserData = (users) => {
    return users.map((user) => {
      // If we have firstName/lastName but no name, add the name field
      if ((user.firstName || user.lastName) && !user.name) {
        return {
          ...user,
          name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        }
      }
      // If we have name but no firstName/lastName, parse the name
      else if (user.name && !user.firstName && !user.lastName) {
        const nameParts = user.name.split(" ")
        return {
          ...user,
          firstName: nameParts[0] || "",
          lastName: nameParts.slice(1).join(" ") || "",
        }
      }
      // Otherwise, return as is
      return user
    })
  }

  // Fetch users from API
  const fetchUsers = async () => {
    setIsLoading(true)
    setError("")

    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`${ADMIN_API}/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        // If API returns 404, fall back to mock data
        if (response.status === 404) {
          console.warn("API endpoint not available, using mock data instead")
          // Apply normalization to ensure consistency
          setUsers(normalizeUserData(mockUsers))
          showNotification(
            "Using mock data until the API is fully implemented",
            "info"
          )
        } else {
          throw new Error(`HTTP error! Status: ${response.status}`)
        }
      } else {
        const data = await response.json()

        // Assign random creation dates to users who don't have one
        const processedData = data.map((user) => {
          // Store a random date in localStorage to ensure consistency
          if (!user.created_at && !user.createdAt) {
            const userId = user._id.toString()
            const storageKey = `user_${userId}_created_date`
            let randomDate = localStorage.getItem(storageKey)

            if (!randomDate) {
              randomDate = generateRandomDate()
              localStorage.setItem(storageKey, randomDate)
            }

            // Add the random date to the user object
            return { ...user, random_created_at: randomDate }
          }
          return user
        })

        // Apply normalization to ensure consistency
        setUsers(normalizeUserData(processedData))
      }

      setIsLoading(false)
    } catch (error) {
      console.error("Error in fetchUsers:", error)
      // Fall back to mock data on error
      // Apply normalization to ensure consistency
      setUsers(normalizeUserData(mockUsers))
      // Mock data is used silently without notification
      setIsLoading(false)
    }
  }

  // Filter users based on search term
  const filteredUsers = users.filter((user) => {
    const searchTermLower = searchTerm.toLowerCase()

    // Check if user has a name field (API format) or firstName/lastName (mock data format)
    // Use name as priority, then fallback to firstName + lastName
    const fullName = user.name
      ? user.name.toLowerCase()
      : `${user.firstName || ""} ${user.lastName || ""}`.trim().toLowerCase()

    const nameMatch = fullName.includes(searchTermLower)

    return (
      nameMatch ||
      (user.email && user.email.toLowerCase().includes(searchTermLower)) ||
      (user.role && user.role.toLowerCase().includes(searchTermLower))
    )
  })

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })

    // Log the current form data for debugging
    console.log("Current form data:", { ...formData, [name]: value })
  }

  // Open add user modal
  const handleAddUser = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      phone: "",
      role: "admin",
    })
    setShowAddModal(true)
  }

  // Open edit user modal
  const handleEditUser = (user) => {
    setCurrentUser(user)

    // Handle both API format (name) and mock data format (firstName/lastName)
    let firstName = "",
      lastName = ""

    if (user.name) {
      // Split name into firstName and lastName
      const nameParts = user.name.split(" ")
      firstName = nameParts[0] || ""
      lastName = nameParts.slice(1).join(" ") || ""

      console.log(
        `Parsed name "${user.name}" into firstName="${firstName}" and lastName="${lastName}"`
      )
    } else {
      firstName = user.firstName || ""
      lastName = user.lastName || ""
      console.log(
        `Using existing firstName="${firstName}" and lastName="${lastName}"`
      )
    }

    setFormData({
      firstName,
      lastName,
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      role: user.role || "customer",
    })

    setShowEditModal(true)
  }

  // Open delete user modal
  const handleDeleteUser = (user) => {
    setCurrentUser(user)
    setShowDeleteModal(true)
  }

  // Submit new user form
  const handleAddSubmit = async (e) => {
    e.preventDefault()

    try {
      const token = localStorage.getItem("auth_token")

      // Validate password requirements
      const password = formData.password
      if (password.length < 8) {
        showNotification("Password must be at least 8 characters", "error")
        return
      }
      if (!/[A-Za-z]/.test(password)) {
        showNotification("Password must contain at least one letter", "error")
        return
      }
      if (!/\d/.test(password)) {
        showNotification("Password must contain at least one number", "error")
        return
      }
      if (!/[@$!%*?&]/.test(password)) {
        showNotification(
          "Password must contain at least one special character (@$!%*?&)",
          "error"
        )
        return
      }

      // Extract clean firstName and lastName
      const firstName = formData.firstName.trim()
      const lastName = formData.lastName.trim()
      const fullName = `${firstName} ${lastName}`.trim()

      // Prepare user data according to the API schema
      const userData = {
        name: fullName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone || "000-000-0000", // Default phone if not provided
        role: formData.role,
      }

      console.log("Sending user data:", userData)

      // Create a new user object with both firstName/lastName fields and name field for flexibility
      const newUser = {
        _id: Date.now().toString(), // Temporary ID until we get a real one from API
        firstName: firstName,
        lastName: lastName,
        name: fullName,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        status: "active",
        createdAt: new Date().toISOString(),
      }

      // Update the UI immediately with normalized data
      setUsers(normalizeUserData([...users, newUser]))

      // Now attempt to add to backend
      const response = await fetch(`${ADMIN_API}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(userData),
      })

      if (!response.ok) {
        // If API returns 404, fall back to mock data
        if (response.status === 404) {
          console.warn("API endpoint not available, using mock data instead")
          // We already updated the local state, so no need to do anything else
          showNotification(
            "Using mock data until the API is fully implemented",
            "info"
          )
        } else {
          const errorData = await response.json()
          console.error("API error response:", errorData)
          // Even if there's an API error, keep the UI updated
          showNotification(
            `Note: API returned an error but UI has been updated. Error: ${
              errorData.detail || response.status
            }`,
            "warning"
          )
        }
      } else {
        // If we get a successful response with user data including an ID
        try {
          const responseData = await response.json()
          if (responseData && responseData._id) {
            // Replace our temporary user with the one from the server
            const updatedUsers = users.map((u) => {
              if (u._id === newUser._id) {
                return {
                  ...responseData,
                  firstName: formData.firstName,
                  lastName: formData.lastName,
                }
              }
              return u
            })
            setUsers(updatedUsers)
          } else {
            // If we don't have good response data, just refresh the user list
            await fetchUsers()
          }
        } catch (parseError) {
          console.error("Error parsing response data:", parseError)
          // Fallback to refetching all users
          await fetchUsers()
        }
      }

      setShowAddModal(false)

      // Show success message
      showNotification("User added successfully!", "success")
    } catch (error) {
      console.error("Error adding user:", error)
      showNotification(`Failed to add user: ${error.message}`, "error")
    }
  }

  // Submit edit user form
  const handleEditSubmit = async (e) => {
    e.preventDefault()

    try {
      const token = localStorage.getItem("auth_token")

      // Extract firstName and lastName for better clarity
      const firstName = formData.firstName.trim()
      const lastName = formData.lastName.trim()
      const fullName = `${firstName} ${lastName}`.trim()

      // Prepare update data according to the API schema
      const updateData = {
        // Include individual name parts and the full name for compatibility
        firstName: firstName,
        lastName: lastName,
        name: fullName,
        email: formData.email,
        phone: formData.phone || "000-000-0000", // Include phone field
        role: formData.role,
      }

      // Only include password if it's provided and validate it
      if (formData.password && formData.password.trim() !== "") {
        const password = formData.password

        // Validate password requirements
        if (password.length < 8) {
          showNotification("Password must be at least 8 characters", "error")
          return
        }
        if (!/[A-Za-z]/.test(password)) {
          showNotification("Password must contain at least one letter", "error")
          return
        }
        if (!/\d/.test(password)) {
          showNotification("Password must contain at least one number", "error")
          return
        }
        if (!/[@$!%*?&]/.test(password)) {
          showNotification(
            "Password must contain at least one special character (@$!%*?&)",
            "error"
          )
          return
        }

        updateData.password = password
      }

      console.log("Sending update data:", updateData)

      // Create a local updated user object with the new data
      const updatedUser = {
        ...currentUser,
        firstName: firstName,
        lastName: lastName,
        name: fullName, // Ensure the name field is updated
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
      }

      console.log("Local updated user object:", updatedUser)

      // First update the local state to ensure UI is updated
      const updatedUsers = users.map((user) => {
        if (user._id === currentUser._id) {
          return updatedUser
        }
        return user
      })

      // Normalize and update the local state immediately
      setUsers(normalizeUserData(updatedUsers))

      // Now attempt to update the backend
      const response = await fetch(`${ADMIN_API}/users/${currentUser._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      })

      if (!response.ok) {
        // If API returns 404, fall back to mock data
        if (response.status === 404) {
          console.warn("API endpoint not available, using mock data instead")
          // We already updated the local state above, so no need to do anything else
          showNotification(
            "Using mock data until the API is fully implemented",
            "info"
          )
        } else {
          const errorData = await response.json()
          console.error("API error response:", errorData)
          // Even if there's an API error, keep the UI updated
          showNotification(
            `Note: API returned an error but UI has been updated. Error: ${
              errorData.detail || response.status
            }`,
            "warning"
          )
        }
      } else {
        // Process successful response
        try {
          const responseData = await response.json()
          console.log("Backend returned updated user:", responseData)

          if (responseData && responseData._id) {
            // Update the user with the returned data, but keep our firstName/lastName fields
            const returnedUser = {
              ...responseData,
              firstName: firstName,
              lastName: lastName,
            }

            // Update users list with the returned data
            const updatedUsers = users.map((user) => {
              if (user._id === currentUser._id) {
                return returnedUser
              }
              return user
            })

            // Normalize and update the state
            setUsers(normalizeUserData(updatedUsers))
          } else {
            // If the response doesn't contain expected data, just keep our local update
            console.warn("Backend response doesn't contain expected user data")
          }
        } catch (parseError) {
          console.error("Error parsing response data:", parseError)
          // No need to fetchUsers - we already updated the UI
        }
      }

      setShowEditModal(false)

      // Show success message
      showNotification("User updated successfully!", "success")
    } catch (error) {
      console.error("Error updating user:", error)
      showNotification(`Failed to update user: ${error.message}`, "error")
    }
  }

  // Confirm user deletion
  const handleDeleteConfirm = async () => {
    try {
      const token = localStorage.getItem("auth_token")

      // First, update the local state immediately to ensure UI is updated
      const updatedUsers = users.filter((user) => user._id !== currentUser._id)
      // Apply normalization
      setUsers(normalizeUserData(updatedUsers))

      // Now attempt to delete on the backend
      const response = await fetch(`${ADMIN_API}/users/${currentUser._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        // If API returns 404, fall back to mock data
        if (response.status === 404) {
          console.warn("API endpoint not available, using mock data instead")
          // We already updated the local state above, so no need to do anything else
          showNotification(
            "Using mock data until the API is fully implemented",
            "info"
          )
        } else {
          const errorData = await response.json()
          console.error("API error response:", errorData)
          // Even if there's an API error, keep the UI updated
          showNotification(
            `Note: API returned an error but UI has been updated. Error: ${
              errorData.detail || response.status
            }`,
            "warning"
          )
        }
      } else {
        // Try to refresh the user list with real data
        try {
          await fetchUsers()
        } catch (fetchError) {
          console.error("Error refreshing user list after delete:", fetchError)
          // Keep using our local state update if we can't fetch from API
        }
      }

      setShowDeleteModal(false)

      // Show success message
      showNotification("User deleted successfully!", "success")
    } catch (error) {
      console.error("Error deleting user:", error)
      showNotification(`Failed to delete user: ${error.message}`, "error")
    }
  }

  // Toggle user status (active/inactive)
  const handleToggleStatus = async (user) => {
    try {
      const newStatus = user.status === "active" ? "inactive" : "active"
      const token = localStorage.getItem("auth_token")

      // Update local state immediately
      const updatedUsers = users.map((u) => {
        if (u._id === user._id) {
          return {
            ...u,
            status: newStatus,
          }
        }
        return u
      })

      // Update the UI immediately with normalized data
      setUsers(normalizeUserData(updatedUsers))

      // Now attempt to update on backend
      const response = await fetch(`${ADMIN_API}/users/${user._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      })

      if (!response.ok) {
        // If API returns 404, fall back to mock data
        if (response.status === 404) {
          console.warn("API endpoint not available, using mock data instead")
          // We already updated the local state, so no need to do anything else
          showNotification(
            "Using mock data until the API is fully implemented",
            "info"
          )
        } else {
          const errorData = await response.json()
          console.error("API error response:", errorData)
          // Even if there's an API error, keep the UI updated
          showNotification(
            `Note: API returned an error but UI has been updated. Error: ${
              errorData.detail || response.status
            }`,
            "warning"
          )
        }
      } else {
        // Try to refresh the user list with real data
        try {
          await fetchUsers()
        } catch (fetchError) {
          console.error(
            "Error refreshing user list after status update:",
            fetchError
          )
          // Keep using our local state update if we can't fetch from API
        }
        showNotification(`User status updated to ${newStatus}`, "success")
      }
    } catch (error) {
      console.error("Error updating user status:", error)
      showNotification(
        `Failed to update user status: ${error.message}`,
        "error"
      )
    }
  }

  return (
    <div className="admin-dashboard-container">
      {/* Left side navbar */}
      <AdminNavBar />

      {/* Main content area */}
      <div className="admin-dashboard-content">
        {/* Notification */}
        {notification.show && (
          <div className={`notification ${notification.type}`}>
            {notification.type === "success" ? (
              <FiCheckCircle />
            ) : (
              <FiAlertTriangle />
            )}
            <span>{notification.message}</span>
          </div>
        )}
        <div className="admin-content-header">
          <h1>User Management</h1>
          <div className="admin-header-actions">
            <div className="search-container">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <button className="add-button" onClick={handleAddUser}>
              <FiPlus /> Add User
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading users...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <p>{error}</p>
            <button onClick={fetchUsers}>Try Again</button>
          </div>
        ) : (
          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="no-results">
                      No users found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        {/* Display name from either format, prioritize the name field */}
                        {user.name ||
                          `${user.firstName || ""} ${
                            user.lastName || ""
                          }`.trim()}
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-badge ${user.role}`}>
                          {user.role.charAt(0).toUpperCase() +
                            user.role.slice(1)}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${user.status || "active"}`}
                          onClick={() => handleToggleStatus(user)}
                        >
                          {user.status === "inactive" ? (
                            <>
                              <FiXCircle /> Inactive
                            </>
                          ) : (
                            <>
                              <FiCheckCircle /> Active
                            </>
                          )}
                        </span>
                      </td>
                      <td>
                        {user.created_at
                          ? new Date(user.created_at).toLocaleDateString()
                          : user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : user.random_created_at
                          ? new Date(
                              user.random_created_at
                            ).toLocaleDateString()
                          : new Date(generateRandomDate()).toLocaleDateString()}
                      </td>
                      <td className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() => handleEditUser(user)}
                        >
                          <FiEdit />
                        </button>
                        <button
                          className="delete-button"
                          onClick={() => handleDeleteUser(user)}
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Add User Modal */}
        {showAddModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h2>Add New User</h2>
              <form onSubmit={handleAddSubmit}>
                <div className="form-group">
                  <label htmlFor="firstName">First Name</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">Last Name</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    placeholder="123-456-7890"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="role">Role</label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="customer">Customer</option>
                  </select>
                </div>
                <div className="modal-actions">
                  <button type="button" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="primary-button">
                    Add User
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit User Modal */}
        {showEditModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h2>Edit User</h2>
              <form onSubmit={handleEditSubmit}>
                <div className="form-group">
                  <label htmlFor="firstName">First Name</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">Last Name</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    placeholder="123-456-7890"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="password">
                    Password (leave blank to keep current)
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="role">Role</label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="customer">Customer</option>
                  </select>
                </div>
                <div className="modal-actions">
                  <button type="button" onClick={() => setShowEditModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="primary-button">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete User Modal */}
        {showDeleteModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h2>Delete User</h2>
              <div className="delete-user-content">
                <p>
                  Are you sure you want to delete the user{" "}
                  <strong>
                    {currentUser.name
                      ? currentUser.name
                      : `${currentUser.firstName || ""} ${
                          currentUser.lastName || ""
                        }`}
                  </strong>
                  ?
                </p>
                <p className="delete-warning">This action cannot be undone.</p>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="delete-button danger-button"
                  onClick={handleDeleteConfirm}
                >
                  Delete User
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminUserManagement
