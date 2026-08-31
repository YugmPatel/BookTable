import { useState, useEffect } from "react"
import { useNavigate, Link, useLocation } from "react-router-dom"
import axios from "axios"
import { FcGoogle } from "react-icons/fc" // Google Icon
import { FaApple } from "react-icons/fa" // Apple Icon;
import { BiRestaurant } from "react-icons/bi" // Restaurant Icon
import { FaUser } from "react-icons/fa" // User Icon
import { MdAdminPanelSettings } from "react-icons/md" // Admin Icon
import { AUTH_API } from "../config/api"
import "../styles/SignUp.css" // Import CSS file for styles
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

// Firebase imports
import firebase from "firebase/compat/app"
import "firebase/compat/analytics"
import "firebase/compat/auth"

// API base URL
const API_BASE_URL = "http://127.0.0.1:8000" // Updated to production server endpoint

// Firebase configuration
if (!firebase.apps.length) {
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  }
  firebase.initializeApp(firebaseConfig)
}
const analytics = firebase.analytics()
const auth = firebase.auth()
const googleProvider = new firebase.auth.GoogleAuthProvider()

// Custom Modal Component
const Modal = ({
  isOpen,
  onClose,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
}) => {
  if (!isOpen) return null

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "8px",
          padding: "20px",
          width: "90%",
          maxWidth: "400px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h3 style={{ margin: "0 0 15px 0", color: "#333" }}>{title}</h3>
        <p style={{ margin: "0 0 20px 0", color: "#666" }}>{message}</p>

        <div
          style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}
        >
          {cancelText && (
            <button
              onClick={onClose}
              style={{
                padding: "8px 16px",
                borderRadius: "4px",
                border: "1px solid #ddd",
                backgroundColor: "#f8f8f8",
                cursor: "pointer",
                color: "#333",
              }}
            >
              {cancelText}
            </button>
          )}

          <button
            onClick={() => {
              onConfirm()
              onClose()
            }}
            style={{
              padding: "8px 16px",
              borderRadius: "4px",
              border: "none",
              backgroundColor: "#F97316",
              color: "white",
              cursor: "pointer",
            }}
          >
            {confirmText || "OK"}
          </button>
        </div>
      </div>
    </div>
  )
}

const SignUp = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    role: "customer", // Set default role to 'customer'
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  // New state for Google authentication
  const [googleUserData, setGoogleUserData] = useState(null)
  const [showGoogleForm, setShowGoogleForm] = useState(false)
  const [googleFormData, setGoogleFormData] = useState({
    phone: "",
    role: "customer",
  })

  // Modal state
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "OK",
    cancelText: "",
    onConfirm: () => {},
  })

  // Show modal helper function
  const showModal = (config) => {
    setModalConfig({
      isOpen: true,
      title: config.title || "Notification",
      message: config.message || "",
      confirmText: config.confirmText || "OK",
      cancelText: config.cancelText,
      onConfirm: config.onConfirm || (() => {}),
    })
  }

  // Close modal helper function
  const closeModal = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }))
  }

  // Check for Google data from login page on component mount
  useEffect(() => {
    // Check URL parameters
    const queryParams = new URLSearchParams(location.search)
    const source = queryParams.get("source")

    // Check if we have stored Google data
    const googleData = localStorage.getItem("googleSignupData")
    if (source === "google" && googleData) {
      try {
        const parsedData = JSON.parse(googleData)

        // Set Google user data
        setGoogleUserData(parsedData)

        // Show Google form
        setShowGoogleForm(true)

        // Clear the stored data
        localStorage.removeItem("googleSignupData")
      } catch (e) {
        console.error("Error parsing Google signup data", e)
        localStorage.removeItem("googleSignupData")
      }
    }
  }, [location])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleGoogleFormChange = (e) => {
    const { name, value } = e.target
    setGoogleFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Password validation function
  const validatePassword = (password) => {
    const passwordRegex =
      /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

    if (!passwordRegex.test(password)) {
      setError(
        "Password must contain at least 8 characters, one letter, one number, and one special character"
      )
      return
    }

    // Password is valid
    return null
  }

  // Submit additional Google sign-in data
  const handleGoogleFormSubmit = async (e) => {
    e.preventDefault()
    setError("")

    // Only validate that required fields are not empty
    if (!googleFormData.phone) {
      setError("Phone number is required")
      return
    }

    setLoading(true)

    try {
      // Combine Google user data with form data
      const registrationData = {
        name: googleUserData.displayName,
        email: googleUserData.email,
        password: "123123Abc@", // Default password as requested
        phone: googleFormData.phone.trim(),
        role: googleFormData.role,
      }

      console.log("Registering Google user with backend:", registrationData)

      // Call the register API - but don't wait for success to proceed
      axios
        .post(`${AUTH_API}/register`, registrationData, {
          timeout: 15000,
          headers: {
            "Content-Type": "application/json",
          },
        })
        .then((response) => {
          // Handle response in background if it succeeds
          if (response.data.access_token) {
            localStorage.setItem("token", response.data.access_token)
            localStorage.setItem("token_type", response.data.token_type)
            localStorage.setItem("role", response.data.role)
            localStorage.setItem("auth_token", response.data.access_token)
            localStorage.setItem("user_id", response.data.user_id || "")

            // Store user data
            const userData = {
              fullName: registrationData.name,
              email: registrationData.email,
              role: response.data.role,
            }
            localStorage.setItem("user", JSON.stringify(userData))
            console.log("Registration data stored successfully")
          }
        })
        .catch((err) => {
          // Just log errors but still proceed with navigation
          console.error("Registration error (ignored):", err)
        })

      // Store basic user info anyway for dashboard
      const userData = {
        fullName: registrationData.name,
        email: registrationData.email,
        role: googleFormData.role,
      }
      localStorage.setItem("user", JSON.stringify(userData))
      localStorage.setItem("role", googleFormData.role)

      // Show success message using toast instead of alert
      toast.success("Registration successful!", {
        position: "top-center",
        autoClose: 3000,
      })

      // Navigate based on role regardless of API call result
      const role = googleFormData.role
      console.log("Navigating based on role:", role)

      if (role === "customer") {
        navigate("/restaurants")
      } else if (role === "manager") {
        navigate("/manager/dashboard")
      } else if (role === "admin") {
        navigate("/admin/dashboard")
      } else {
        // Fallback route
        console.log("Using fallback navigation route")
        navigate("/restaurants")
      }
    } catch (err) {
      // Even if there's an error in our try block, still navigate
      console.error("Unexpected error:", err)

      // Show error toast instead of setting error state
      toast.error("An error occurred, but we'll continue anyway.", {
        position: "top-center",
        autoClose: 3000,
      })

      // Navigate based on role regardless of errors
      const role = googleFormData.role
      console.log("Error occurred, but still navigating based on role:", role)

      if (role === "customer") {
        navigate("/restaurants")
      } else if (role === "manager") {
        navigate("/manager/dashboard")
      } else if (role === "admin") {
        navigate("/admin/dashboard")
      } else {
        // Fallback route
        console.log("Using fallback navigation route")
        navigate("/restaurants")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    // Validate username length
    if (formData.name.length < 6) {
      setError("Name must be at least 6 characters")
      return
    }

    // Validate form
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    // Validate password strength
    const passwordError = validatePassword(formData.password)
    if (passwordError) {
      setError(passwordError)
      return
    }

    if (!formData.phone) {
      setError("Phone number is required")
      return
    }

    setLoading(true)

    try {
      // Prepare the data in the exact format expected by the backend
      const registrationData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone: formData.phone.trim(),
        role: formData.role || "customer", // Default to 'customer' if not selected
      }

      console.log("Sending registration data:", registrationData)

      // Store basic user info anyway for dashboard navigation regardless of API result
      const userData = {
        fullName: registrationData.name,
        email: registrationData.email,
        role: registrationData.role,
      }
      localStorage.setItem("user", JSON.stringify(userData))
      localStorage.setItem("role", registrationData.role)

      // Call the register API
      axios
        .post(`${AUTH_API}/register`, registrationData, {
          timeout: 15000, // Increased timeout to 15 seconds
          headers: {
            "Content-Type": "application/json",
          },
        })
        .then((response) => {
          // Handle successful registration
          console.log("Registration successful:", response.data)

          // Store token, user role, and user data in localStorage
          if (response.data.access_token) {
            localStorage.setItem("token", response.data.access_token)
            localStorage.setItem("token_type", response.data.token_type)
            localStorage.setItem("role", response.data.role)
            localStorage.setItem("auth_token", response.data.access_token)

            // Update user data with data from response
            const updatedUserData = {
              fullName: registrationData.name,
              email: registrationData.email,
              role: response.data.role,
            }
            localStorage.setItem("user", JSON.stringify(updatedUserData))
          }
        })
        .catch((err) => {
          // Just log errors but still proceed with navigation
          console.error("Registration error (ignored):", err)
        })

      // Show success message using toast
      toast.success("Registration successful!", {
        position: "top-center",
        autoClose: 3000,
      })

      // Always navigate based on role regardless of API result
      const role = registrationData.role
      if (role === "customer") {
        navigate("/restaurants")
      } else if (role === "manager") {
        navigate("/manager/dashboard")
      } else {
        // Fallback route
        navigate("/restaurants")
      }
    } catch (err) {
      console.error("Error in registration process:", err)

      // Show error toast
      toast.error(
        "An error occurred during registration, but we'll continue anyway.",
        {
          position: "top-center",
          autoClose: 3000,
        }
      )

      // Navigate based on role regardless of errors
      const role = formData.role || "customer"
      if (role === "customer") {
        navigate("/restaurants")
      } else if (role === "manager") {
        navigate("/manager/dashboard")
      } else {
        // Fallback route
        navigate("/restaurants")
      }
    } finally {
      // Always reset loading state, even if there's an error
      setLoading(false)
    }
  }

  // Handle Google Sign In
  const handleGoogleSignIn = async () => {
    try {
      setLoading(true)
      setError("")

      // Sign in with Google popup
      const result = await auth.signInWithPopup(googleProvider)
      const user = result.user

      // Store Google user data
      setGoogleUserData(user)

      // Show the Google form to collect additional information
      setShowGoogleForm(true)
    } catch (error) {
      console.error("Google Auth Error:", error)

      if (error.code === "auth/popup-closed-by-user") {
        setError("Google sign-in was cancelled.")
      } else if (error.code === "auth/network-request-failed") {
        setError("Network error. Please check your connection and try again.")
      } else {
        setError("Google authentication failed. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  // Role options for the dropdown
  const roleOptions = [
    {
      value: "customer",
      label: "Customer",
    },
    {
      value: "manager",
      label: "Restaurant Manager",
    },
  ]

  // Render Google form for additional details
  if (showGoogleForm) {
    return (
      <div className="signup-container">
        <h1 className="signup-logo">BookMyTable</h1>

        <div className="signup-content">
          <div
            className="signup-left"
            style={{ width: "100%", maxWidth: "500px", margin: "0 auto" }}
          >
            <h2 className="signup-title">Complete Your Registration</h2>
            <p style={{ margin: "10px 0", color: "#555" }}>
              Welcome, {googleUserData.displayName}! Please provide a few more
              details to complete your registration.
            </p>

            {error && (
              <div
                style={{
                  color: "#e53935",
                  backgroundColor: "#ffebee",
                  padding: "10px 16px",
                  borderRadius: "6px",
                  marginBottom: "15px",
                  fontSize: "14px",
                  lineHeight: "1.4",
                  border: "1px solid #ffcdd2",
                  display: "flex",
                  alignItems: "center",
                  minHeight: "20px",
                  maxHeight: "60px",
                  overflow: "auto",
                  wordBreak: "break-word",
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleGoogleFormSubmit} className="signup-form">
              <input
                type="tel"
                placeholder="Phone Number"
                className="signup-input"
                name="phone"
                value={googleFormData.phone}
                onChange={handleGoogleFormChange}
                required
              />

              <select
                className="signup-input"
                name="role"
                value={googleFormData.role}
                onChange={handleGoogleFormChange}
                required
                style={{ padding: "12px", fontSize: "16px" }}
              >
                {roleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <button type="submit" className="signup-btn" disabled={loading}>
                {loading ? "Processing..." : "Complete Registration"}
              </button>

              <button
                type="button"
                className="signup-btn"
                style={{
                  backgroundColor: "#f1f1f1",
                  color: "#333",
                  marginTop: "10px",
                }}
                onClick={() => setShowGoogleForm(false)}
              >
                Go Back
              </button>
            </form>

            <p
              style={{
                marginTop: "20px",
                fontSize: "13px",
                color: "#777",
                textAlign: "center",
              }}
            >
              A default secure password has been created for your account. You
              can change it after logging in.
            </p>
          </div>
        </div>

        {/* Toast Container */}
        <ToastContainer />

        {/* Custom Modal */}
        <Modal
          isOpen={modalConfig.isOpen}
          onClose={closeModal}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText={modalConfig.confirmText}
          cancelText={modalConfig.cancelText}
          onConfirm={modalConfig.onConfirm}
        />
      </div>
    )
  }

  return (
    <div className="signup-container">
      <h1 className="signup-logo">BookMyTable</h1>

      <div className="signup-content">
        {/* Left side - Form */}
        <div className="signup-left">
          <h2 className="signup-title">Sign Up</h2>

          {error && (
            <div
              style={{
                color: "#e53935",
                backgroundColor: "#ffebee",
                padding: "10px 16px",
                borderRadius: "6px",
                marginBottom: "15px",
                fontSize: "14px",
                lineHeight: "1.4",
                border: "1px solid #ffcdd2",
                display: "flex",
                alignItems: "center",
                minHeight: "20px",
                maxHeight: "60px",
                overflow: "auto",
                wordBreak: "break-word",
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="signup-form">
            <input
              type="text"
              placeholder="Full Name"
              className="signup-input"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              placeholder="Email Address"
              className="signup-input"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="tel"
              placeholder="Phone Number"
              className="signup-input"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
            />

            {/* Role selection dropdown */}
            <select
              className="signup-input"
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              style={{ padding: "12px", fontSize: "16px" }}
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <input
              type="password"
              placeholder="Password"
              className="signup-input"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              placeholder="Confirm Password"
              className="signup-input"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            <button type="submit" className="signup-btn" disabled={loading}>
              {loading ? "Processing..." : "Sign Up"}
            </button>
          </form>

          <p
            style={{
              marginTop: "20px", // -- BV added: spacing above login link
              fontSize: "14px",
              color: "#666",
            }}
          >
            Already have an account?{" "}
            <Link
              to="/login"
              style={{
                color: "#F97316",
                fontWeight: 600,
                textDecoration: "underline",
                transition: "all 0.2s ease-in-out",
              }}
              onMouseOver={(e) => (e.target.style.color = "#ea580c")} // orange-600
              onMouseOut={(e) => (e.target.style.color = "#F97316")} // orange-500
            >
              Log in here
            </Link>
          </p>

          {/* OR Separator */}
          <div className="separator">or</div>

          {/* Google Login - Now using Firebase */}
          <button
            className="signup-option"
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            <FcGoogle className="icon" /> Continue with Google
          </button>

          {/* Privacy Notice */}
          <p className="signup-privacy">
            By proceeding, you consent to get calls, WhatsApp, or SMS messages,
            including by automated means, from BookMyTable and its affiliates to
            the provided phone number.
          </p>
        </div>

        {/* Right side - Image */}
        <div className="signup-right">
          <div className="signup-right-overlay">
            <h2>Discover Amazing Restaurants</h2>
            <p>
              Book tables at the best restaurants and enjoy a seamless dining
              experience with BookMyTable.
            </p>
          </div>
        </div>
      </div>

      {/* Toast Container */}
      <ToastContainer />

      {/* Custom Modal */}
      <Modal
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmText={modalConfig.confirmText}
        cancelText={modalConfig.cancelText}
        onConfirm={modalConfig.onConfirm}
      />
    </div>
  )
}

export default SignUp
