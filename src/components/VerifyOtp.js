import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useToast } from "@chakra-ui/react";
import './VerifyOtp.css';

function VerifyOtp() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  useEffect(() => {
    // Get email from navigation state
    if (location.state?.email) {
      setEmail(location.state.email);
    } else {
      // If no email in state, redirect back to forgot password
      navigate('/forgot-password');
      return;
    }

    // Start countdown timer
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [location.state, navigate]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!otp) {
      toast({
        title: "Error",
        description: "Please enter the OTP",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (otp.length !== 4) {
      toast({
        title: "Error",
        description: "Please enter a 4-digit OTP",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('https://retrend143-retrend30-08-be.onrender.com/auth/verify-otp', {
        email: email,
        otp: otp
      });

      if (response.status === 200) {
        toast({
          title: "Success",
          description: "OTP verified successfully",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
        
        // Navigate to reset password page
        navigate('/reset-password', { state: { email: email, otp: otp } });
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to verify OTP. Please try again.';
      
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

  const handleResendOtp = async () => {
    setResendLoading(true);

    try {
      const response = await axios.post('https://retrend143-retrend30-08-be.onrender.com/auth/forgot-password', {
        email: email
      });

      if (response.status === 200) {
        setTimeLeft(300); // Reset timer to 5 minutes
        setOtp(''); // Clear OTP input
        
        toast({
          title: "Success",
          description: "New OTP sent successfully to your email",
          status: "success",
          duration: 5000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to resend OTP. Please try again.';
      
      toast({
        title: "Error",
        description: errorMessage,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setResendLoading(false);
    }
  };

  const handleBackToForgotPassword = () => {
    navigate('/forgot-password');
  };

  return (
    <div className="verify-otp-container">
      <div className="verify-otp-card">
        <div className="verify-otp-header">
          <h2>Verify OTP</h2>
          <p>Enter the 4-digit OTP sent to your email</p>
          <div className="email-display">
            <strong>{email}</strong>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="verify-otp-form">
          <div className="form-group">
            <label htmlFor="otp">OTP Code</label>
            <input
              type="text"
              id="otp"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="Enter 4-digit OTP"
              maxLength="4"
              required
              disabled={loading}
              className="otp-input"
            />
          </div>

          <div className="timer-section">
            <p className="timer-text">
              Time remaining: <span className={timeLeft <= 60 ? 'timer-warning' : 'timer-normal'}>
                {formatTime(timeLeft)}
              </span>
            </p>
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading || timeLeft === 0}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <div className="verify-otp-footer">
          <button 
            onClick={handleResendOtp}
            className="resend-btn"
            disabled={resendLoading || timeLeft > 0}
          >
            {resendLoading ? 'Sending...' : 'Resend OTP'}
          </button>
          
          <button 
            onClick={handleBackToForgotPassword}
            className="back-btn"
          >
            Back to Forgot Password
          </button>
        </div>
      </div>
    </div>
  );
}

export default VerifyOtp;
