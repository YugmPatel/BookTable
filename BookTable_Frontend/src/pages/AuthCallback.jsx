import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BiLoaderAlt } from 'react-icons/bi';

const AuthCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Parse query parameters
        const params = new URLSearchParams(location.search);
        const token = params.get('token');
        const role = params.get('role');
        const name = params.get('name');
        const email = params.get('email');

        if (!token) {
          setError('Authentication failed. No token received.');
          setLoading(false);
          return;
        }

        // Store token and user data in localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('token_type', 'bearer');
        localStorage.setItem('role', role || 'customer');
        
        // Store user data
        const userData = {
          fullName: name || 'User',
          email: email || '',
          role: role || 'customer'
        };
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Show success message
        console.log('Google authentication successful!');
        
        // Navigate based on role
        setTimeout(() => {
          if (role === 'manager') {
            navigate('/manager/dashboard');
          } else if (role === 'admin') {
            navigate('/admin/dashboard');
          } else {
            // Default to restaurants page for customers
            navigate('/restaurants');
          }
        }, 1000); // Small delay for better UX
      } catch (error) {
        console.error('Auth callback error:', error);
        setError('Authentication failed. Please try again.');
        setLoading(false);
      }
    };

    handleAuthCallback();
  }, [location, navigate]);

  if (error) {
    return (
      <div className="auth-callback-container" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '20px',
        textAlign: 'center'
      }}>
        <div style={{
          maxWidth: '400px',
          padding: '30px',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          backgroundColor: 'white'
        }}>
          <h2 style={{ color: '#e53e3e', marginBottom: '16px' }}>Authentication Error</h2>
          <p style={{ color: '#4a5568', marginBottom: '20px' }}>{error}</p>
          <button 
            onClick={() => navigate('/signup')}
            style={{
              backgroundColor: '#F97316',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'background-color 0.2s'
            }}
          >
            Back to Sign Up
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-callback-container" style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      textAlign: 'center'
    }}>
      <div style={{
        maxWidth: '400px',
        padding: '30px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        backgroundColor: 'white'
      }}>
        <h2 style={{ color: '#F97316', marginBottom: '16px' }}>Authentication Successful</h2>
        <p style={{ color: '#4a5568', marginBottom: '20px' }}>You are being redirected to the application...</p>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <BiLoaderAlt className="spinner" style={{
            fontSize: '2rem',
            color: '#F97316',
            animation: 'spin 1s linear infinite'
          }} />
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
};

export default AuthCallback;
