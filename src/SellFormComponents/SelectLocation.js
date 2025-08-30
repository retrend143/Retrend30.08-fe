import React, { useState, useEffect, useRef } from "react";
import {
  MDBIcon,
  MDBTabs,
  MDBTabsItem,
  MDBTabsLink,
  MDBTabsContent,
  MDBTabsPane,
  MDBDropdown,
  MDBDropdownToggle,
  MDBDropdownMenu,
  MDBDropdownItem,
  MDBInput,
} from "mdb-react-ui-kit";
import { MDBCard, MDBListGroup, MDBListGroupItem } from "mdb-react-ui-kit";
import axios from "axios";

import { State, City } from "country-state-city";
import ReactLoading from "react-loading";

const CurrentLocation = ({
  onaddressSelect,
  onlocationSelect,
  setAddOrLoc,
}) => {
  const apiKey = "7d8e5d3ab1a54d0e9d5b9e3f2c8d7b6a"; // Updated API key
  const [iconsActive, setIconsActive] = useState("tab1");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stateDropdownValue, setStateDropdownValue] = useState(null);
  const [stateCode, setStateCode] = useState(null);
  const [cityDropdownValue, setCityDropdownValue] = useState(null);
  const [address, setAddress] = useState([]);
  const [location, setLocation] = useState([]);
  
  // Add refs to prevent race conditions
  const geocodingInProgress = useRef(false);
  const currentRequestId = useRef(0);

  useEffect(() => {
    setAddOrLoc("location");
  }, []);

  const handleIconsClick = (value) => {
    if (value === iconsActive) {
      return;
    }
    setIconsActive(value);

    if (value === "tab2") {
      setLoading(true);
      setAddOrLoc("address");
      
      // Check if geolocation is supported
      if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser");
        setLoading(false);
        setIconsActive("tab1");
        setAddOrLoc("location");
        return;
      }
      
      // Request with timeout to prevent hanging
      const locationTimeout = setTimeout(() => {
        setLoading(false);
        setIconsActive("tab1");
        setAddOrLoc("location");
        alert("Location request timed out. Please enter your location manually.");
      }, 10000); // 10 second timeout
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          clearTimeout(locationTimeout);
          console.log("Got coordinates:", position.coords);
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
        },
        (error) => {
          clearTimeout(locationTimeout);
          console.error("Geolocation error:", error);
          setLoading(false);
          setIconsActive("tab1");
          setAddOrLoc("location");
          
          let errorMessage = "Could not get your location. ";
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage += "You denied the request for geolocation.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage += "Location information is unavailable.";
              break;
            case error.TIMEOUT:
              errorMessage += "The request to get your location timed out.";
              break;
            default:
              errorMessage += "An unknown error occurred.";
          }
          
          alert(errorMessage + " Please enter your location manually.");
        },
        { 
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 0
        }
      );
    } else {
      setLoading(false);
      setAddOrLoc("location");
    }
  };
  
  const states = State.getStatesOfCountry("IN");
  const cities =
    stateDropdownValue != null ? City.getCitiesOfState("IN", stateCode) : [];
    
  useEffect(() => {
    if (latitude && longitude && !geocodingInProgress.current) {
      console.log("Got coordinates:", latitude, longitude);
      
      // Prevent multiple simultaneous geocoding requests
      geocodingInProgress.current = true;
      const requestId = ++currentRequestId.current;
      
      // Try geocoding with proper error handling and single request
      const tryGeocoding = async () => {
        try {
          // Use only one reliable geocoding service to prevent race conditions
          const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`, {
            method: 'GET',
            headers: {
              'Accept': 'application/json'
            }
          });
          
          // Check if this is still the current request
          if (requestId !== currentRequestId.current) {
            console.log("Request superseded, aborting");
            return;
          }
          
          if (response.ok) {
            const data = await response.json();
            console.log("BigDataCloud response:", data);
            
            const address = {
              state: data.principalSubdivision || data.region || 'Unknown',
              city: data.city || data.locality || 'Unknown',
              area: data.subLocality || data.locality || data.neighbourhood || `Location (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`,
              postcode: data.postcode || '',
            };
            
            console.log("Formatted address from BigDataCloud:", address);
            setAddress(address);
            onaddressSelect(address);
            setLoading(false);
            return;
          }
        } catch (error) {
          console.log("BigDataCloud failed:", error);
        }
        
        // Check if this is still the current request
        if (requestId !== currentRequestId.current) {
          console.log("Request superseded, aborting");
          return;
        }
        
        // Fallback: Use coordinates with browser timezone info
        let cityName = "Unknown City";
        let stateName = "Unknown State";
        
        try {
          const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (timeZone && timeZone.includes('/')) {
            const parts = timeZone.split('/');
            if (parts.length > 1) {
              cityName = parts[parts.length - 1].replace('_', ' ');
            }
          }
        } catch (e) {
          console.log("Could not get timezone info:", e);
        }
        
        const address = {
          state: stateName,
          city: cityName,
          area: `Current Location`,
          postcode: "",
        };
        
        console.log("Using fallback address:", address);
        setAddress(address);
        onaddressSelect(address);
        setLoading(false);
      };
      
      tryGeocoding().finally(() => {
        // Only reset if this was the current request
        if (requestId === currentRequestId.current) {
          geocodingInProgress.current = false;
        }
      });
    }
  }, [latitude, longitude, onaddressSelect]);

  const handleAddressChange = (event) => {
    const location = {
      state: stateDropdownValue,
      city: cityDropdownValue,
      area: event.target.value,
    };
    setLocation(location);
    if (stateDropdownValue && cityDropdownValue) {
      onlocationSelect(location);
    }
  };

  return (
    <>
      <MDBTabs className="mb-3 mt-3">
        <MDBTabsItem>
          <MDBTabsLink
            onClick={() => handleIconsClick("tab1")}
            active={iconsActive === "tab1"}
          >
            <MDBIcon fas icon="search-location" className="me-2" />
            Select Location
          </MDBTabsLink>
        </MDBTabsItem>
        <MDBTabsItem>
          <MDBTabsLink
            onClick={() => handleIconsClick("tab2")}
            active={iconsActive === "tab2"}
          >
            <MDBIcon fas icon="map-marked-alt" className="me-2" /> Current
            Location
          </MDBTabsLink>
        </MDBTabsItem>
      </MDBTabs>

      <MDBTabsContent>
        <MDBTabsPane className="mt-2 mb-2" show={iconsActive === "tab1"}>
          {" "}
          <MDBDropdown>
            <MDBDropdownToggle
              caret
              color="secondary"
              className="dropdown-toggle"
            >
              {stateDropdownValue || "Select State"}
            </MDBDropdownToggle>
            <MDBDropdownMenu className="dropdown-menu">
              {states.map((state) => (
                <MDBDropdownItem
                  key={state.id}
                  onClick={() => {
                    setStateDropdownValue(state.name);
                    setStateCode(state.isoCode);
                  }}
                >
                  {state.name}
                </MDBDropdownItem>
              ))}
            </MDBDropdownMenu>
          </MDBDropdown>
          <MDBDropdown className="mt-2">
            <MDBDropdownToggle
              caret
              color="secondary"
              className="dropdown-toggle"
            >
              {cityDropdownValue || "Select City"}
            </MDBDropdownToggle>
            <MDBDropdownMenu className="dropdown-menu">
              {cities.map((city) => (
                <MDBDropdownItem
                  key={city.id}
                  onClick={() => setCityDropdownValue(city.name)}
                >
                  {city.name}
                </MDBDropdownItem>
              ))}
            </MDBDropdownMenu>
          </MDBDropdown>
          <div
            className="mt-3 custom-file-input"
            style={{ alignItems: "center" }}
          >
            <MDBInput
              onChange={handleAddressChange}
              label="Enter Area Details (e.g., Colony, Street, Landmark)"
              placeholder="Enter your area, colony, or nearby landmark"
            />
          </div>
        </MDBTabsPane>
        <MDBTabsPane show={iconsActive === "tab2"}>
          {loading ? (
            <div className="container">
              <ReactLoading
                type="spin"
                color="blue"
                height={"5%"}
                width={"5%"}
              />
            </div>
          ) : (
            <div className="row">
              <div className="col-md-8 mb-3">
                <MDBCard>
                  <MDBListGroup flush>
                    <MDBListGroupItem>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">State</small>
                        <small>{address.state}</small>
                      </div>
                    </MDBListGroupItem>
                    <MDBListGroupItem>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">City</small>
                        <small>{address.city}</small>
                      </div>
                    </MDBListGroupItem>
                    <MDBListGroupItem>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">Area</small>
                        <small>
                          {address.area && address.area !== 'Unknown' ? 
                            address.area.replace(/\b\w/g, l => l.toUpperCase()) : 
                            'Enter area details'
                          }
                        </small>
                      </div>
                    </MDBListGroupItem>
                    <MDBListGroupItem>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">Pincode</small>
                        <small>{address.postcode}</small>
                      </div>
                    </MDBListGroupItem>
                  </MDBListGroup>
                </MDBCard>
              </div>
              <div className="col-md-4">
                <div className="embed-responsive embed-responsive-4by3">
                  <iframe
                    title="Your Location"
                    className="embed-responsive-item"
                    src={`https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d3507.743908551197!2d${longitude}!3d${latitude}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1684765091573!5m2!1sen!2sin`}
                    allowFullScreen=""
                    loading="lazy"
                    style={{ width: '100%', height: '200px', border: '1px solid #ccc', borderRadius: '4px' }}
                  ></iframe>
                </div>
              </div>
            </div>
          )}
        </MDBTabsPane>
      </MDBTabsContent>
    </>
  );
};

export default CurrentLocation;
