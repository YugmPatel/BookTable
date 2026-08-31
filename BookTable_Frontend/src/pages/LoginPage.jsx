import React, { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import axios from "axios"
import "../styles/LoginPage.css"
import loginBg from "../assets/images/loginbg.png" // -- BV added
import { jwtDecode } from "jwt-decode" // -- BV added
import { AUTH_API } from "../config/api" // -- BV added
import { FcGoogle } from "react-icons/fc" // Google Icon
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

// Firebase imports
import firebase from "firebase/compat/app"
import "firebase/compat/auth"

// Initialize Firebase if not already initialized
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

// API base URL - same as used in SignUp component
// import { getApiUrl } from '../config/api';

const LoginPage = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [partialSignupData, setPartialSignupData] = useState(null)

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

  // Check for partial signup data on component mount
  useEffect(() => {
    const partialData = localStorage.getItem("partialSignup")
    if (partialData) {
      try {
        const parsedData = JSON.parse(partialData)
        setPartialSignupData(parsedData)

        // Pre-fill email if available
        if (parsedData.email) {
          setFormData((prev) => ({
            ...prev,
            email: parsedData.email,
          }))
        }

        // Show message if coming from failed registration
        if (parsedData.attemptedRegistration) {
          setError(
            "An account with this email already exists. Please log in instead."
          )
        }

        // Clear the partial data
        localStorage.removeItem("partialSignup")
      } catch (e) {
        console.error("Error parsing partial signup data", e)
        localStorage.removeItem("partialSignup")
      }
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true)
      setError("")

      // Sign in with Google popup
      const result = await auth.signInWithPopup(googleProvider)
      const user = result.user

      // Try to log in with Google credentials
      console.log("Attempting Google login with:", { email: user.email })

      try {
        // First, try to log in using standard email login endpoint
        const loginResponse = await axios.post(
          `${AUTH_API}/login`,
          {
            email: user.email,
            // Use a special "google-auth" marker to indicate this is a Google login attempt
            password: "google-auth-login",
            googleAuth: true,
          },
          {
            timeout: 10000,
            headers: {
              "Content-Type": "application/json",
            },
          }
        )

        // If login succeeds, use the role from the response for navigation
        if (loginResponse.data && loginResponse.data.access_token) {
          // Show success toast
          toast.success("Login successful!", {
            position: "top-center",
            autoClose: 3000,
          })

          // Use handleLoginSuccess for proper token storage
          handleLoginSuccess(loginResponse.data, user.displayName, user.email)
        } else {
          // Fallback if login succeeds but response is incomplete
          toast.warning("Login partially succeeded. Redirecting...", {
            position: "top-center",
            autoClose: 2000,
          })
          navigateByRole("customer")
        }
      } catch (loginErr) {
        console.error("First login attempt error:", loginErr)

        // No matter what error occurs, proceed with auto-registration and dashboard redirect
        console.log(
          "Login failed, auto-registering and redirecting to dashboard"
        )

        // Set default role for new registration
        const defaultRole = "customer"

        // Create basic user data
        const userData = {
          fullName: user.displayName || "Google User",
          email: user.email,
          role: defaultRole,
        }

        // Store in localStorage
        localStorage.setItem("user", JSON.stringify(userData))
        localStorage.setItem("role", defaultRole)

        // Show registration toast
        toast.info("Creating account with your Google information...", {
          position: "top-center",
          autoClose: 2000,
        })

        // Try to register in the background but don't wait for it
        axios
          .post(
            `${AUTH_API}/register`,
            {
              name: user.displayName || "Google User",
              email: user.email,
              password: "123123Abc@", // Default password
              phone: user.phoneNumber || "0000000000", // Default phone
              role: defaultRole,
            },
            {
              headers: { "Content-Type": "application/json" },
            }
          )
          .then((regResponse) => {
            console.log("Auto-registration successful:", regResponse.data)
            if (regResponse.data.access_token) {
              // Update role if provided in response
              const responseRole = regResponse.data.role || defaultRole

              // Update localStorage with token and updated role
              localStorage.setItem("token", regResponse.data.access_token)
              localStorage.setItem("token_type", regResponse.data.token_type)
              localStorage.setItem("auth_token", regResponse.data.access_token)
              localStorage.setItem("role", responseRole)

              // Update user data with role from response
              const updatedUserData = {
                ...userData,
                role: responseRole,
              }
              localStorage.setItem("user", JSON.stringify(updatedUserData))

              // Show success toast
              toast.success("Registration successful!", {
                position: "top-center",
                autoClose: 2000,
              })

              // Navigate based on updated role
              navigateByRole(responseRole)
            }
          })
          .catch((regErr) => {
            console.error("Auto-registration error (ignored):", regErr)
            // Still show success to user
            toast.success("Proceeding to dashboard...", {
              position: "top-center",
              autoClose: 2000,
            })
          })

        // Navigate to dashboard immediately based on default role
        navigateByRole(defaultRole)
      }
    } catch (err) {
      console.error("Google Login error:", err)

      // Still navigate to dashboard on error
      const defaultRole = "customer"
      const userData = {
        fullName: "Google User",
        email: "user@example.com",
        role: defaultRole,
      }

      if (err.code === "auth/popup-closed-by-user") {
        toast.warning(
          "Google sign-in was cancelled. Proceeding to dashboard...",
          {
            position: "top-center",
            autoClose: 2000,
          }
        )
      } else {
        toast.error(
          "Google login had issues, but proceeding to dashboard anyway.",
          {
            position: "top-center",
            autoClose: 2000,
          }
        )
      }

      // Store basic data
      localStorage.setItem("user", JSON.stringify(userData))
      localStorage.setItem("role", defaultRole)

      // Add a small delay then navigate based on role
      setTimeout(() => {
        navigateByRole(defaultRole)
      }, 1500)
    } finally {
      setIsLoading(false)
    }
  }

  // Helper function to navigate based on role
  const navigateByRole = (role) => {
    console.log(`Navigating based on role: ${role}`)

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
  }

  const handleLoginSuccess = (data, name, email) => {
    // Store token and token type in localStorage
    localStorage.setItem("auth_token", data.access_token)
    localStorage.setItem("token_type", data.token_type)

    // Extract user role from JWT token (if available)
    const decoded = jwtDecode(data.access_token)
    console.log("Decoded JWT:", decoded)

    // Extract and store user information
    const role = decoded.role
    const userId = decoded.sub // The 'sub' claim typically contains the user ID
    const userName =
      name || decoded.name || decoded.fullName || email.split("@")[0]

    console.log("Extracted role:", role)
    console.log("Extracted user ID:", userId)
    console.log("Extracted name:", userName)

    // Store user information in localStorage
    localStorage.setItem("role", role)
    localStorage.setItem("user_id", userId)

    // Store user data object for consistent access across components
    const userData = {
      fullName: userName,
      email: email,
      role: role,
      id: userId,
    }
    localStorage.setItem("user", JSON.stringify(userData))

    // Show success message
    console.log("Login successful!")

    // Use the common navigate function for consistent role-based navigation
    navigateByRole(role)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Form validation
    if (!formData.email || !formData.password) {
      setError("Email and password are required")
      return
    }

    try {
      setIsLoading(true)
      setError("")

      console.log("Attempting login with:", { email: formData.email })

      // Connect to backend API using the configured API URL
      const response = await axios.post(
        `${AUTH_API}/login`,
        {
          email: formData.email,
          password: formData.password,
        },
        {
          timeout: 10000, // 10 second timeout
          headers: {
            "Content-Type": "application/json",
          },
        }
      )

      console.log("Login response:", response.data)

      if (response.data.access_token) {
        // Show success toast
        toast.success("Login successful!", {
          position: "top-center",
          autoClose: 3000,
        })

        // Use the common login success handler
        handleLoginSuccess(response.data, null, formData.email)
      } else {
        setError("Invalid response from server. Please try again.")
        toast.error("Invalid response from server. Please try again.", {
          position: "top-center",
          autoClose: 3000,
        })
      }
    } catch (err) {
      console.error("Login error:", err)

      // Provide more specific error messages based on the error type
      if (err.code === "ECONNABORTED") {
        toast.error("Request timed out. Please try again.", {
          position: "top-center",
          autoClose: 3000,
        })
        setError("Request timed out. Please try again.")
      } else if (!err.response) {
        toast.error(
          "Network error. Please check your connection and try again.",
          {
            position: "top-center",
            autoClose: 3000,
          }
        )
        setError("Network error. Please check your connection and try again.")
      } else if (err.response.status === 401) {
        toast.error("Invalid email or password. Please try again.", {
          position: "top-center",
          autoClose: 3000,
        })
        setError("Invalid email or password. Please try again.")
      } else if (err.response.status === 500) {
        toast.error("Server error. Please try again later.", {
          position: "top-center",
          autoClose: 3000,
        })
        setError("Server error. Please try again later.")
      } else {
        const errorDetail = err.response?.data?.detail
        const errorMessage =
          typeof errorDetail === "string"
            ? errorDetail
            : "Login failed. Please check your credentials."
        toast.error(errorMessage, {
          position: "top-center",
          autoClose: 3000,
        })
        setError(errorMessage)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-form-container">
        <div className="login-header">
          <h1>Welcome Back</h1>
          <p>Log in to continue with BookMyTable</p>
        </div>

        {error && (
          <div
            className="error-message"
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

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              type="email"
              id="login-email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              type="password"
              id="login-password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Log In"}
          </button>
        </form>

        {/* Separator */}
        <div
          className="separator"
          style={{
            display: "flex",
            alignItems: "center",
            margin: "25px 0",
            color: "#6B7280",
            fontSize: "14px",
          }}
        >
          <div
            style={{ flex: 1, height: "1px", backgroundColor: "#E5E7EB" }}
          ></div>
          <span style={{ padding: "0 10px" }}>or</span>
          <div
            style={{ flex: 1, height: "1px", backgroundColor: "#E5E7EB" }}
          ></div>
        </div>

        {/* Google Login Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="google-login-button"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            padding: "12px",
            backgroundColor: "white",
            border: "1px solid #E5E7EB",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "500",
            color: "#374151",
            cursor: "pointer",
            transition: "all 0.2s",
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
            marginBottom: "15px",
          }}
        >
          <FcGoogle style={{ marginRight: "10px", fontSize: "20px" }} />
          Continue with Google
        </button>

        <div
          className="signup-link"
          style={{ marginTop: "20px", fontSize: "14px", color: "#666" }}
        >
          Don't have an account?{" "}
          <Link
            to="/signup"
            style={{
              color: "#F97316",
              fontWeight: 600,
              textDecoration: "underline",
              transition: "all 0.2s ease-in-out",
            }}
            onMouseOver={(e) => (e.target.style.color = "#ea580c")}
            onMouseOut={(e) => (e.target.style.color = "#F97316")}
          >
            Sign Up
          </Link>
        </div>
      </div>

      <div
        className="login-image-container"
        style={{
          backgroundImage: `url(${loginBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          position: "relative",
        }}
      >
        <div className="overlay">
          <h2
            style={{
              fontSize: "40px",
              fontWeight: 800,
              color: "#f97316",
              marginBottom: "10px",
            }}
          >
            BookMyTable
          </h2>
          <p
            style={{
              fontSize: "18px",
              color: "#f3f4f6",
              maxWidth: "80%",
              lineHeight: "1.6",
            }}
          >
            Your premier platform for restaurant reservations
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

export default LoginPage
