import React, { useState, useEffect, useRef } from "react";
import { MDBCard, MDBCardBody, MDBCardImage, MDBInput, MDBIcon, MDBCheckbox } from "mdb-react-ui-kit";

const authname = localStorage.getItem("authname");
const authpicture = localStorage.getItem("authpicture");

export default function Addetails({ onNameSelect, onImageSelect, onMobileVisibilityChange, onPhoneChange, userProfile }) {
  const [name, setName] = useState(authname || "");
  const [img, setImg] = useState(authpicture || "");
  const [imageSrc, setImageSrc] = useState(null);
  const [showMobileNumber, setShowMobileNumber] = useState(false);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const picture = localStorage.getItem("authpicture");
  const fileInputRef = useRef(null);

  // Validate phone (simple 10-digit validation for demo)
  const validatePhone = (value) => {
    const trimmed = (value || "").replace(/\s+/g, "");
    const regex = /^[0-9]{10}$/; // Adjust if you need country codes
    return regex.test(trimmed);
  };

  useEffect(() => {
    onNameSelect(name);
    onImageSelect(img);
    if (onMobileVisibilityChange) onMobileVisibilityChange(showMobileNumber);
  }, [name, img, showMobileNumber, onNameSelect, onImageSelect, onMobileVisibilityChange]);

  useEffect(() => {
    // Initialize phone from user profile when available
    if (userProfile?.phonenumber && !phone) {
      setPhone(userProfile.phonenumber);
      if (onPhoneChange) onPhoneChange(userProfile.phonenumber);
    }
  }, [userProfile?.phonenumber]);

  function handleInputChange(event) {
    setName(event.target.value);
  }

  function handleFileSelect(event) {
    const file = event.target.files[0];
    setImg(event.target.files[0]);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageSrc(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  function handleUploadClick() {
    fileInputRef.current.click();
  }

  function handleMobileVisibilityChange(event) {
    const checked = event.target.checked;
    setShowMobileNumber(checked);
    // If turning off, clear errors
    if (!checked) {
      setPhoneError("");
    }
  }

  function handlePhoneChangeInternal(event) {
    const value = event.target.value;
    setPhone(value);
    if (onPhoneChange) onPhoneChange(value);

    if (!value) {
      setPhoneError("Phone number is required");
    } else if (!validatePhone(value)) {
      setPhoneError("Enter a valid 10-digit phone number");
    } else {
      setPhoneError("");
    }
  }

  return (
    <div className="mt-3 mb-2">
      <MDBCard className="custom-card">
        <MDBCardBody className="p-4">
          <div className="d-flex text-black">
            <div className="position-relative">
              <label htmlFor="imageInput">
                <MDBCardImage
                  className="img-fluid rounded-circle border border-dark border-3"
                  style={{ width: "100px", height: "100px", borderRadius: "10px" }}
                  src={imageSrc || picture}
                  alt="Profile"
                  fluid
                />
              </label>
              <MDBIcon
                style={{ color: "deepskyblue" }}
                className="mx-auto position-absolute bottom-0 start-50 translate-middle-x mb-2"
                fas
                icon="cloud-upload-alt"
                onClick={handleUploadClick}
              />
              <input
                id="imageInput"
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileSelect}
                style={{ display: "none" }}
              />
            </div>
            <div className="flex-grow-1 ms-3">
              <div className="custom-file-input">
                <MDBInput
                  label="Name"
                  id="name"
                  value={name}
                  onChange={handleInputChange}
                />
              </div>

              <div className="custom-file-input mt-3">
                <MDBCheckbox
                  id="showMobileNumber"
                  label="Show my number"
                  checked={showMobileNumber}
                  onChange={handleMobileVisibilityChange}
                />
                <small style={{ color: "gray", display: "block", marginTop: "5px" }}>
                  If enabled, buyers can see your phone number.
                </small>
              </div>

              {showMobileNumber && (
                <div className="custom-file-input mt-3">
                  <MDBInput
                    label="Phone number"
                    id="phone"
                    value={phone}
                    onChange={handlePhoneChangeInternal}
                    maxLength={15}
                  />
                  {phoneError && (
                    <small style={{ color: "red" }}>{phoneError}</small>
                  )}
                </div>
              )}
            </div>
          </div>
        </MDBCardBody>
      </MDBCard>
    </div>
  );
}
