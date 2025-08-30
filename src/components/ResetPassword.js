import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useToast } from "@chakra-ui/react";
import './ResetPassword.css';

function ResetPassword() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  useEffect(() => {
    // Get email and OTP from navigation state
    if (location.state?.email && location.state?.otp) {
      setEmail(location.state.email);
      setOtp(location.state.otp);
    } else {
      // If no email or OTP in state, redirect back to forgot password
      navigate('/forgot-password');
      return;
    }
  }, [location.state, navigate]);

  // Password strength checker
  useEffect(() => {
    if (newPassword.length === 0) {
      setPasswordStrength('');
      return;
    }

    let strength = 0;
    let feedback = [];

    if (newPassword.length >= 6) strength++;
    else feedback.push('At least 6 characters');

    if (/[A-Z]/.test(newPassword)) strength++;
    else feedback.push('One uppercase letter');

    if (/[a-z]/.test(newPassword)) strength++;
    else feedback.push('One lowercase letter');

    if (/[0-9]/.test(newPassword)) strength++;
    else feedback.push('One number');

    if (/[^A-Za-z0-9]/.test(newPassword)) strength++;
    else feedback.push('One special character');

    switch (strength) {
      case 0:
      case 1:
        setPasswordStrength('weak');
        break;
      case 2:
      case 3:
        setPasswordStrength('medium');
        break;
      case 4:
      case 5:
        setPasswordStrength('strong');
        break;
      default:
        setPasswordStrength('');
    }
  }, [newPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newPassword || !confirmPassword) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters long",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('https://retrend143-retrend30-08-be.onrender.com/auth/reset-password', {
        email: email,
        otp: otp,
        newPassword: newPassword
      });

      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Password reset successfully! You can now login with your new password.",
          status: "success",
          duration: 5000,
          isClosable: true,
        });
        
        // Navigate to login page after successful password reset
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error) {
      console.error('Reset password error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to reset password. Please try again.';
      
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

  const handleBackToVerifyOtp = () => {
    navigate('/verify-otp', { state: { email: email } });
  };

  return (
    <div className="reset-password-container">
      <div className="reset-password-card">
        <div className="reset-password-header">
          <h2>Reset Password</h2>
          <p>Enter your new password</p>
          <div className="email-display">
            <strong>{email}</strong>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="reset-password-form">
          <div className="form-group">
            <label htmlFor="newPassword">New Password</label>
            <div className="password-input-container">
              <input
                type={showPassword ? "text" : "password"}
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
            {passwordStrength && (
              <div className={`password-strength ${passwordStrength}`}>
                Password strength: {passwordStrength}
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="password-input-container">
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <div className="password-match-error">
                Passwords do not match
              </div>
            )}
            {confirmPassword && newPassword === confirmPassword && newPassword.length >= 6 && (
              <div className="password-match-success">
                Passwords match ✓
              </div>
            )}
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading || newPassword !== confirmPassword || newPassword.length < 6}
          >
            {loading ? 'Resetting Password...' : 'Reset Password'}
          </button>
        </form>

        <div className="reset-password-footer">
          <button 
            onClick={handleBackToVerifyOtp}
            className="back-btn"
          >
            Back to Verify OTP
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
