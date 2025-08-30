import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useToast } from "@chakra-ui/react";
import './ForgotPassword.css';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      toast({
        title: "Error",
        description: "Please enter your email address",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        title: "Error",
        description: "Please enter a valid email address",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      // First, check if backend is running
      try {
        await axios.get('https://retrend143-retrend30-08-be.onrender.com/api/check-status');
      } catch (backendError) {
        toast({
          title: "Backend Error",
          description: "Backend server is not running. Please start the backend server first.",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
        return;
      }

      const response = await axios.post('https://retrend143-retrend30-08-be.onrender.com/auth/forgot-password', {
        email: email
      });

      if (response.status === 200) {
        setOtpSent(true);
        
        // Check if OTP is returned in response (for development mode)
        if (response.data.otp) {
          toast({
            title: "Success",
            description: `OTP: ${response.data.otp} (Development mode - check console for details)`,
            status: "success",
            duration: 10000,
            isClosable: true,
          });
          console.log('Development OTP:', response.data.otp);
        } else {
          toast({
            title: "Success",
            description: "OTP sent successfully to your email! Please check your inbox.",
            status: "success",
            duration: 5000,
            isClosable: true,
          });
        }
        
        // Navigate to verify OTP page
        navigate('/verify-otp', { state: { email: email } });
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to send OTP. Please try again.';
      
      toast({
        title: "Error",
        description: errorMessage,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-card">
        <div className="forgot-password-header">
          <h2>Forgot Password</h2>
          <p>Enter your email address to receive a password reset OTP</p>
        </div>

        <form onSubmit={handleSubmit} className="forgot-password-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </button>
        </form>

        <div className="forgot-password-footer">
          <button 
            onClick={handleBackToLogin}
            className="back-to-login-btn"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
