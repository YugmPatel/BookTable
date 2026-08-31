import React from "react"
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom"
// Footer import removed
import { Toaster } from "react-hot-toast"

import SignUp from "./pages/SignUp"
import LoginPage from "./pages/LoginPage"
import AuthCallback from "./pages/AuthCallback"
import HomePage from "./pages/HomePage"
import ProfilePage from "./pages/ProfilePage"
import RestaurantsPage from "./pages/RestaurantsPage"
import RestaurantDetailPage from "./pages/RestaurantDetailPage"
import ReservationsPage from "./pages/ReservationsPage"
import BookingConfirmation from "./pages/BookingConfirmation" // --BVadded
import ManagerDashboard from "./pages/ManagerDashboard"
import ManagerInsights from "./pages/ManagerInsights"
import AddRestaurant from "./pages/AddRestaurant"
import EditRestaurant from "./pages/EditRestaurant"
import DebugManager from "./pages/DebugManager"
import RestaurantBookingsPage from "./pages/RestaurantBookingsPage"
import PendingRestaurantsPage from "./pages/PendingRestaurantsPage"
import RestaurantTablesPage from "./pages/RestaurantTablesPage"
import TableAvailabilityPage from "./pages/TableAvailabilityPage"
import BulkAvailabilityPage from "./pages/BulkAvailabilityPage"
import AdminDashboard from "./pages/AdminDashboard" // -- BV added
import AdminPendingApprovals from "./pages/AdminPendingApprovals" // -- Admin pending approvals
import AdminApprovedRestaurants from "./pages/AdminApprovedRestaurants" // -- Admin approved restaurants
import AdminRejectedRestaurants from "./pages/AdminRejectedRestaurants" // -- Admin rejected restaurants
import AdminUserManagement from "./pages/AdminUserManagement" // -- Admin user management
import AdminAnalytics from "./pages/AdminAnalytics" // -- Admin analytics page
import AdminRestaurantDetail from "./pages/AdminRestaurantDetail" // -- Admin restaurant detail page
import SettingsPage from "./pages/SettingsPage" // -- Settings page with edit profile functionality

function App() {
  return (
    <Router>
      {/* Add Toast notifications container */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#333",
            color: "#fff",
          },
          success: {
            style: {
              background: "#2e7d32",
            },
          },
          error: {
            style: {
              background: "#d32f2f",
            },
          },
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={
            <div className="app-container">
              <Navigate to="/signup" />
            </div>
          }
        />
        <Route
          path="/signup"
          element={
            <div className="app-container">
              <SignUp />
            </div>
          }
        />
        <Route
          path="/login"
          element={
            <div className="app-container">
              <LoginPage />
            </div>
          }
        />
        <Route path="/auth-callback" element={<AuthCallback />} />

        {/* Customer Routes - with Footer */}
        <Route
          path="/home"
          element={
            <div className="app-container">
              <HomePage />
            </div>
          }
        />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/account" element={<ProfilePage />} />
        <Route
          path="/restaurants"
          element={
            <div className="app-container">
              <RestaurantsPage />
            </div>
          }
        />
        <Route
          path="/restaurants/:id"
          element={
            <div className="app-container">
              <RestaurantDetailPage />
            </div>
          }
        />
        <Route
          path="/reservations"
          element={
            <div className="app-container">
              <ReservationsPage />
            </div>
          }
        />
        <Route
          path="/booking-confirmation"
          element={
            <div className="app-container">
              <BookingConfirmation />
            </div>
          }
        />

        {/* Manager Routes - NO Footer */}
        <Route path="/manager/dashboard" element={<ManagerDashboard />} />
        <Route path="/manager/insights" element={<ManagerInsights />} />
        <Route path="/manager/add-restaurant" element={<AddRestaurant />} />
        <Route
          path="/manager/edit-restaurant/:restaurantId"
          element={<EditRestaurant />}
        />
        <Route path="/manager/debug" element={<DebugManager />} />
        <Route
          path="/manager/restaurants/:restaurantId/bookings"
          element={<RestaurantBookingsPage />}
        />
        <Route
          path="/manager/restaurants/:restaurantId/tables"
          element={<RestaurantTablesPage />}
        />
        <Route
          path="/manager/restaurants/:restaurantId/tables/:tableId/availability"
          element={<TableAvailabilityPage />}
        />
        <Route
          path="/manager/restaurants/:restaurantId/bulk-availability"
          element={<BulkAvailabilityPage />}
        />
        <Route
          path="/manager/pending-restaurants"
          element={<PendingRestaurantsPage />}
        />
        <Route path="/manager/settings" element={<SettingsPage />} />

        {/* Admin Routes - NO Footer */}
        <Route path="/admin/dashboard" element={<AdminAnalytics />} />
        <Route path="/admin/pending" element={<AdminPendingApprovals />} />
        <Route path="/admin/approved" element={<AdminApprovedRestaurants />} />
        <Route path="/admin/rejected" element={<AdminRejectedRestaurants />} />
        <Route
          path="/admin/restaurant/:id"
          element={<AdminRestaurantDetail />}
        />
        <Route path="/admin/restaurant/:id/edit" element={<EditRestaurant />} />
        <Route path="/admin/users" element={<AdminUserManagement />} />
        <Route path="/admin/settings" element={<SettingsPage />} />
      </Routes>
    </Router>
  )
}

export default App
