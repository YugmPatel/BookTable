import React, { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  FiHome,
  FiUsers,
  FiSettings,
  FiList,
  FiPieChart,
  FiEdit,
  FiClock,
  FiLogOut,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
} from "react-icons/fi"
import { FaUtensils } from "react-icons/fa"
import "../styles/ManagerNavBar.css" // Reuse the same styles

const AdminNavBar = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path) => {
    return location.pathname === path
  }

  return (
    <div className="manager-navbar">
      <div className="navbar-header">
        <h2>BookMyTable Admin</h2>
      </div>

      <div className="navbar-sections">
        <div className="navbar-section">
          <h3>Admin Dashboard</h3>
        </div>

        <div className="navbar-links">
          <Link
            to="/admin/dashboard"
            className={isActive("/admin/dashboard") ? "active" : ""}
          >
            <FiPieChart className="nav-icon" />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/admin/pending"
            className={isActive("/admin/pending") ? "active" : ""}
          >
            <FiClock className="nav-icon" />
            <span>Pending Approvals</span>
          </Link>

          <Link
            to="/admin/approved"
            className={isActive("/admin/approved") ? "active" : ""}
          >
            <FiCheckCircle className="nav-icon" />
            <span>Approved Restaurants</span>
          </Link>

          <Link
            to="/admin/rejected"
            className={isActive("/admin/rejected") ? "active" : ""}
          >
            <FiXCircle className="nav-icon" />
            <span>Rejected Restaurants</span>
          </Link>

          <Link
            to="/admin/users"
            className={isActive("/admin/users") ? "active" : ""}
          >
            <FiUsers className="nav-icon" />
            <span>User Management</span>
          </Link>

          <Link
            to="/admin/settings"
            className={isActive("/admin/settings") ? "active" : ""}
          >
            <FiSettings className="nav-icon" />
            <span>Settings</span>
          </Link>

          <div
            className="nav-item"
            onClick={() => {
              localStorage.removeItem("auth_token")
              localStorage.removeItem("role")
              navigate("/login")
            }}
          >
            <FiLogOut className="nav-icon" />
            <span>Logout</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminNavBar
