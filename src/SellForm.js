import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactLoading from "react-loading";
import {
  MDBCard,
  MDBCardHeader,
  MDBContainer,
  MDBListGroup,
  MDBListGroupItem,
  MDBBtn,
} from "mdb-react-ui-kit";
import Sell from "./Sell";
import MultipleImageUploadComponent from "./SellFormComponents/multiple-image-upload.component";
import PhotoUploadGrid from "./SellFormComponents/PhotoUploadGrid";
import Price from "./SellFormComponents/Price";
import SelectLocation from "./SellFormComponents/SelectLocation";
import Details from "./SellFormComponents/Details";
import Addetails from "./SellFormComponents/Addetails";
import VehicleSelector from "./SellFormComponents/VehicleSelector";
import PropertySelector from "./SellFormComponents/PropertySelector";
import JobSelector from "./SellFormComponents/JobSelector";
import CategoryFields from "./SellFormComponents/CategoryFields";
import axios from "axios";
import { categories } from "./resources/Catagories";
import NotFound from "./resources/NotFound";
import { useToast } from "@chakra-ui/react";
import { API_BASE_URL } from "./utils/config";
import { getCloudinaryUploadUrl, createCloudinaryUploadForm } from "./utils/cloudinaryConfig";


export default function SellForm() {
  const { category } = useParams();
  const { item } = useParams();

  // Update the validation to check against all valid categories
  const isValidCategory = categories.some(cat => 
    cat.title.toLowerCase() === category.toLowerCase() || 
    cat.items.includes(item)
  );

  const handleClick = () => {
    // Navigate back to sell page with the selected category expanded
    navigate(`/sell?category=${encodeURIComponent(category)}`);
  };

  // Photo upload is now handled by PhotoUploadGrid component

  const navigate = useNavigate();
  const [loading, setLoading] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [price, setPrice] = useState();
  const [location, setLocation] = useState([]);
  const [address, setaddress] = useState([]);
  const [addorloc, setaddorloc] = useState();
  const [title, setTitle] = useState();
  const [description, setDescription] = useState();
  const [image, setImage] = useState();
  const [name, setName] = useState();
  const [showMobileNumber, setShowMobileNumber] = useState(false);
  const [phone, setPhone] = useState("");
  const [vehicleData, setVehicleData] = useState({});
  const [categoryData, setCategoryData] = useState({});
  const [propertyData, setPropertyData] = useState({});
  const [jobData, setJobData] = useState({});
  const [userProfile, setUserProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const toast = useToast();

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Fetch user profile on component mount
  useEffect(() => {
    const forceSetPhoneAndFetchProfile = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (token) {
          // First, force set the phone number
          console.log("Force setting phone number...");
          await axios.post('https://retrend143-retrend30-08-be.onrender.com/user/force-set-phone', {}, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          
          // Then fetch the updated profile
          const response = await axios.get('https://retrend143-retrend30-08-be.onrender.com/user/profile', {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          setUserProfile(response.data);
          console.log("User profile fetched after force set:", response.data);
        }
      } catch (error) {
        console.error("Error in force set and fetch:", error);
        // Set a fallback profile
        setUserProfile({
          name: "Test User",
          email: "test@example.com",
          phonenumber: "9014798713"
        });
      } finally {
        setProfileLoading(false);
      }
    };

    forceSetPhoneAndFetchProfile();
  }, []);


  const handleFileChange = (file) => {
    // Handle the uploaded file here
    setUploadedFiles((prevUploadedFiles) => [...prevUploadedFiles, file]);
  };

  const handleFileRemove = (fileToRemove) => {
    console.log("handleFileRemove called with:", fileToRemove);
    // Remove the file from uploadedFiles state
    setUploadedFiles((prevUploadedFiles) => {
      console.log("Previous uploadedFiles count:", prevUploadedFiles.length);
      
      // Filter out the file to remove
      const filtered = prevUploadedFiles.filter(file => file !== fileToRemove);
      console.log("Filtered uploadedFiles count:", filtered.length);
      return filtered;
    });
  };

  const clearAllFiles = () => {
    // Clear all uploaded files
    setUploadedFiles([]);
  };
  const handlePriceChange = (price) => {
    // Handle the uploaded Price here
    console.log("handlePriceChange received:", price);
    console.log("handlePriceChange type:", typeof price);
    setPrice(price);
  };

  const handleAddressChange = ({ location, address, addorloc }) => {
    setLocation(location);
    setaddress(address);
    setaddorloc(addorloc);
  };

  const handleDetailsChange = ({ title, description }) => {
    // Handle the Details here
    setTitle(title);
    setDescription(description);
  };

  const handleBikeDataChange = useCallback((bikeData) => {
    // Handle the bike data here
    setVehicleData(bikeData);
  }, []);

  const handleVehicleDataChange = (data) => {
    // Handle the vehicle data here
    setVehicleData(data);
  };

  const handlePropertyDataChange = useCallback((data) => {
    // Handle the property data here
    console.log("Property data changed (type):", typeof data);
    console.log("Property data changed:", data);
    
    // Make sure property data is always an object
    if (typeof data === 'string') {
      try {
        const parsedData = JSON.parse(data);
        setPropertyData(parsedData);
        console.log("Parsed property data from string:", parsedData);
      } catch (e) {
        console.error("Failed to parse property data string:", e);
        setPropertyData({});
      }
    } else if (data && typeof data === 'object') {
      // Ensure all fields are in the right format (strings for text fields)
      const processedData = {
        ...data,
        propertyType: String(data.propertyType || ''),
        bhk: String(data.bhk || ''),
        bathrooms: String(data.bathrooms || ''),
        furnishing: String(data.furnishing || ''),
        projectStatus: String(data.projectStatus || ''),
        listedBy: String(data.listedBy || ''),
        superBuiltupArea: String(data.superBuiltupArea || ''),
        carpetArea: String(data.carpetArea || ''),
        maintenance: String(data.maintenance || ''),
        totalFloors: String(data.totalFloors || ''),
        floorNo: String(data.floorNo || ''),
        carParking: String(data.carParking || ''),
        facing: String(data.facing || ''),
        projectName: String(data.projectName || ''),
        age: String(data.age || ''),
        balconies: String(data.balconies || ''),
        amenities: {
          lift: Boolean(data.amenities?.lift),
          powerBackup: Boolean(data.amenities?.powerBackup),
          security: Boolean(data.amenities?.security),
          garden: Boolean(data.amenities?.garden),
          clubhouse: Boolean(data.amenities?.clubhouse),
          swimmingPool: Boolean(data.amenities?.swimmingPool),
          gym: Boolean(data.amenities?.gym),
          waterSupply: Boolean(data.amenities?.waterSupply)
        }
      };
      
      setPropertyData(processedData);
      console.log("Processed property data:", processedData);
    } else {
      console.error("Property data is not in expected format:", data);
      setPropertyData({});
    }
  }, []);

  const handleCategoryDataChange = useCallback((data) => {
    // Handle the category data here
    setCategoryData(data);
  }, []);

  const handleJobDataChange = useCallback((data) => {
    console.log("Job data changed (type):", typeof data);
    console.log("Job data changed:", data);
    
    // Ensure job data is properly formatted
    if (data && typeof data === 'object') {
      // Make sure all fields are strings
      const processedData = {
        jobRole: String(data.jobRole || ''),
        jobCategory: String(data.jobCategory || ''),
        companyName: String(data.companyName || ''),
        positionType: String(data.positionType || 'Full-time'),
        salaryPeriod: String(data.salaryPeriod || 'Monthly'),
        salaryFrom: String(data.salaryFrom || ''),
        salaryTo: String(data.salaryTo || ''),
        educationRequired: String(data.educationRequired || 'Any'),
        experienceRequired: String(data.experienceRequired || 'Fresher'),
        jobLocation: String(data.jobLocation || ''),
        skills: String(data.skills || ''),
        openings: String(data.openings || '1')
      };
      
      console.log("Processed job data in SellForm:", processedData);
      setJobData(processedData);
    } else {
      console.warn("Invalid job data format received:", data);
      setJobData({});
    }
  }, []);

  function handleNameSelect(name) {
    setName(name);
  }
  function handleImageSelect(img) {
   setImage(img);
  }
  function handleMobileVisibilityChange(showMobile) {
    console.log("SellForm: Mobile visibility changed to:", showMobile);
    setShowMobileNumber(showMobile);
  }
  function handlePhoneChange(newPhone) {
    setPhone(newPhone || "");
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Log all state values before submission
    console.log("=== SELLFORM SUBMISSION DEBUG ===");
    console.log("Name:", name);
    console.log("Show mobile number state:", showMobileNumber);
    console.log("Phone from localStorage:", localStorage.getItem("authphone"));
    console.log("Property data being submitted (type):", typeof propertyData);
    console.log("Property data being submitted:", propertyData);
    
    // Ensure propertyData is a valid object before submitting
    let processedPropertyData = propertyData;
    if (typeof propertyData === 'string') {
      try {
        processedPropertyData = JSON.parse(propertyData);
        console.log("Parsed property data from string to object");
      } catch (e) {
        console.error("Failed to parse property data:", e);
        processedPropertyData = {}; // Fallback to empty object
      }
    } else if (!propertyData || Array.isArray(propertyData)) {
      processedPropertyData = {}; // Ensure it's an object, not null or an array
    }
    
    // Validate required fields
    const errors = [];

    if (profileLoading) {
      errors.push("Please wait for profile to load");
    }
    if (!title) {
      errors.push("Please add title");
    }
    if (!description) {
      errors.push("Please add description");
    }
    if ((address.length === 0 && addorloc === "address") || (location.length === 0 && addorloc === "location")) {
      errors.push("Please add address or location");
    }
    if (uploadedFiles.length === 0) {
      errors.push("Please upload a file");
    }
    if (!name) {
      errors.push("Please add your name");
    }
    if (!price) {
      errors.push("Please provide a price");
    }
    
    // Only validate vehicle data for vehicle categories
    if ((category.toLowerCase().includes("cars") || category.toLowerCase() === "bikes") && 
        (!vehicleData.brand || !vehicleData.model || !vehicleData.vehicleType)) {
      errors.push("Please complete all vehicle details");
    }
    
    // Validate spare parts data
    if ((category.toLowerCase().includes("spare") || item?.toLowerCase().includes("spare") ||
         category.toLowerCase().includes("parts") || item?.toLowerCase().includes("parts")) && 
        (!vehicleData.brand || !vehicleData.model)) {
      errors.push("Please complete all spare part details");
    }

    // Validate property data
    if ((category.toLowerCase() === "properties" || 
         item?.toLowerCase().includes("house") ||
         item?.toLowerCase().includes("apartment") ||
         item?.toLowerCase().includes("flat") ||
         item?.toLowerCase().includes("villa") ||
         item?.toLowerCase().includes("property")) && 
        (!processedPropertyData.propertyType || !processedPropertyData.bhk || !processedPropertyData.bathrooms || 
         !processedPropertyData.superBuiltupArea || !processedPropertyData.carpetArea)) {
      errors.push("Please complete all property details");
    }

    // Validate mobile data
    if ((category.toLowerCase() === "mobiles" || 
         item?.toLowerCase().includes("mobile") ||
         item?.toLowerCase().includes("phone")) && 
        (!categoryData.brand)) {
      errors.push("Please select a brand for your mobile phone");
    }

    // Validate job data
    if ((category.toLowerCase() === "jobs" || 
         item?.toLowerCase().includes("job") ||
         item?.toLowerCase().includes("jobs")) && 
        (!jobData.jobRole || !jobData.jobCategory || !jobData.positionType || !jobData.jobLocation)) {
      errors.push("Please complete the required job details");
    }

    if (showMobileNumber) {
      // Require valid phone number if seller opts to show number
      const phoneDigits = (phone || "").replace(/\s+/g, "");
      if (!/^[0-9]{10}$/.test(phoneDigits)) {
        errors.push("Please enter a valid 10-digit phone number");
      }
    }

    if (errors.length > 0) {
      toast({
        title: "Error",
        description: <div dangerouslySetInnerHTML={{ __html: errors.join("<br>") }} />,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    setLoading("post");

    try {
      // Process image uploads
      console.log("Files to upload:", uploadedFiles.length);
      uploadedFiles.forEach((file, i) => {
        console.log(`File ${i+1} type:`, file instanceof File ? "File object" : typeof file);
        if (file instanceof File) {
          console.log(`File ${i+1} name:`, file.name, "Type:", file.type, "Size:", file.size);
        }
      });
      
      const picUrls = await Promise.all(
        uploadedFiles.map(async (file, index) => {
          try {
            // Check if file is already a URL string (already uploaded)
            if (typeof file === 'string' && file.startsWith('http')) {
              return file;
            }
            
            // Otherwise upload the file using cloudinary config
            const formData = createCloudinaryUploadForm(file);
            
            console.log(`Uploading image ${index+1}/${uploadedFiles.length}...`);
            const { data } = await axios.post(
              getCloudinaryUploadUrl(),
              formData,
              {
                headers: {
                  "Content-Type": "multipart/form-data",
                },
              }
            );
            console.log(`Image ${index+1} uploaded successfully`);
            return data.secure_url;
          } catch (error) {
            console.error(`Error uploading image ${index+1}:`, error);
            if (error.response) {
              console.error(`Cloudinary error response:`, error.response.data);
              // Log more detailed error information
              if (error.response.data && error.response.data.error) {
                console.error(`Cloudinary error details:`, error.response.data.error);
              }
            }
            throw error; // Re-throw to be caught by the outer try-catch
          }
        })
      );

      // Process profile image if exists
      let profileImageUrl = "";
      if (image) {
        try {
          if (typeof image === 'string' && image.startsWith('http')) {
            profileImageUrl = image;
          } else {
            const formData = createCloudinaryUploadForm(image);
            
            console.log("Uploading profile image...");
            const { data } = await axios.post(
              getCloudinaryUploadUrl(),
              formData,
              {
                headers: {
                  "Content-Type": "multipart/form-data",
                },
              }
            );
            console.log("Profile image uploaded successfully");
            profileImageUrl = data.secure_url;
          }
        } catch (error) {
          console.error("Error uploading profile image:", error);
          if (error.response) {
            console.error("Cloudinary profile image error:", error.response.data);
          }
          // Continue without profile image if upload fails
          toast({
            title: "Warning",
            description: "Failed to upload profile image, but continuing with ad submission.",
            status: "warning",
            duration: 3000,
            isClosable: true,
          });
        }
      }

      // Process job data
      let processedJobData = {};
      
      // Always initialize job data with required fields to pass validation
      processedJobData = {
        jobRole: title || 'Product Title',
        jobCategory: item || 'General',
        companyName: name || '',
        positionType: 'Full-time',
        salaryPeriod: 'Monthly',
        salaryFrom: price || '',
        salaryTo: '',
        educationRequired: 'Any',
        experienceRequired: 'Fresher',
        jobLocation: '',
        skills: '',
        openings: '1'
      };
      
      // If we have specific job data, use that instead
      if (jobData && typeof jobData === 'object') {
        // Validate and process the job data fields
        const validJobDataFields = [
          'jobRole', 'jobCategory', 'companyName', 'positionType', 
          'salaryPeriod', 'salaryFrom', 'salaryTo', 'educationRequired', 
          'experienceRequired', 'jobLocation', 'skills', 'openings'
        ];
        
        // Populate processedJobData with string values from jobData or defaults
        validJobDataFields.forEach(field => {
          if (jobData[field] !== undefined) {
            processedJobData[field] = String(jobData[field] || '');
          }
        });
        
        console.log('Processed job data for submission:', processedJobData);
      }
      
      // Make absolutely sure required fields are present
      if (!processedJobData.jobRole) processedJobData.jobRole = title || 'Product Title';
      if (!processedJobData.jobCategory) processedJobData.jobCategory = item || 'General';
      
      console.log('Final job data for submission:', processedJobData);
      
      // Prepare the data to be sent to the server
      const productData = {
        title,
        description,
        address: addorloc === "address" ? address : location,
        price,
        uploadedFiles: picUrls,
        image: profileImageUrl,
        name,
        phone: showMobileNumber ? (phone || userProfile?.phonenumber || "") : "", // send only if opted in
        showMobileNumber: !!showMobileNumber,
        catagory: category,
        subcatagory: item,
        vehicleData: vehicleData,
        categoryData: categoryData,
        propertyData: processedPropertyData,
        jobData: processedJobData
      };
      
      console.log("=== SELLFORM SUBMISSION DATA ===");
      console.log("Price being sent:", productData.price);
      console.log("Price type:", typeof productData.price);
      console.log("Phone number being sent:", productData.phone);
      console.log("Show mobile number being sent:", productData.showMobileNumber);
      console.log("Show mobile number type:", typeof productData.showMobileNumber);
      console.log("User profile phone:", userProfile?.phonenumber);
      console.log("Full product data being sent:", JSON.stringify(productData, null, 2));
      
      const token = localStorage.getItem('authToken');
      const response = await axios.post("https://retrend143-retrend30-08-be.onrender.com/add_product", productData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log("Server response:", response.data);
      
      // Clear all uploaded files after successful submission
      clearAllFiles();
      
      setLoading("redirect");

    } catch (error) {
      console.error("Error submitting form:", error);
      
      // Provide more detailed error message based on the error type
      let errorMessage = "Failed to post your ad. Please try again.";
      
      if (error.response) {
        // Server responded with an error status
        if (error.response.status === 400) {
          if (error.response.data && error.response.data.error) {
            errorMessage = `Error: ${error.response.data.error}`;
          } else {
            errorMessage = "Bad request: Please check your form data and try again.";
          }
        } else if (error.response.status === 401) {
          errorMessage = "Authentication error: Please log in again.";
        } else if (error.response.status === 413) {
          errorMessage = "Image file size too large. Please use smaller images.";
        } else if (error.response.status >= 500) {
          errorMessage = "Server error: Please try again later.";
        }
      } else if (error.message && error.message.includes("Network Error")) {
        errorMessage = "Network error: Please check your internet connection.";
      } else if (error.message && error.message.includes("timeout")) {
        errorMessage = "Request timed out: Please try again.";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      setLoading("");
    }
  };

  return (
    <div>
      {isValidCategory ? (
        <MDBContainer style={{ textAlign: "start" }} className="mt-3 mb-3">
          {loading === "post"? (
            <div className="back">
              <div className="lo-container">
                <ReactLoading
                  type="spin"
                  color="green"
                  height={"10%"}
                  width={"10%"}
                />
              </div>
            </div>
          ) : (
            <MDBCard>
              <MDBCardHeader>                
                <h5 style={{ textAlign: "center" }}>
                  <b>SELECTED CATEGORY</b>
                </h5>
                <div
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <p className="mt-2" style={{ fontWeight: "bold", margin: "0 auto", textAlign: "center" }}>
                    {category} / {item}
                  </p>
                  <button 
                    onClick={handleClick}
                    style={{ 
                      border: "none", 
                      background: "none", 
                      fontWeight: "bold",
                      cursor: "pointer",
                      transition: "color 0.3s ease"
                    }}
                    onMouseOver={(e) => e.target.style.color = "#0d6efd"}
                    onMouseOut={(e) => e.target.style.color = "initial"}
                  >
                    Back
                  </button>
                </div>
              </MDBCardHeader>
              <MDBListGroup flush>
                <MDBListGroupItem>
                  <h5>
                    INCLUDE SOME DETAILS
                    <Details
                      onTitleSelect={(title) =>
                        handleDetailsChange({ title, description })
                      }
                      onDescriptionSelect={(description) =>
                        handleDetailsChange({ title, description })
                      }
                      onBikeDataChange={handleBikeDataChange}
                    />{" "}
                  </h5>
                </MDBListGroupItem>
                


                {(category.toLowerCase() === "properties" || 
                  (item?.toLowerCase().includes("house") && !item?.toLowerCase().includes("household")) ||
                  item?.toLowerCase().includes("apartment") ||
                  item?.toLowerCase().includes("flat") ||
                  item?.toLowerCase().includes("villa") ||
                  item?.toLowerCase().includes("property")) && (
                  <MDBListGroupItem>
                    <h5>
                      PROPERTY DETAILS
                      <PropertySelector onPropertySelect={handlePropertyDataChange} />
                    </h5>
                  </MDBListGroupItem>
                )}
                
                {/* Add Jobs selector for job categories */}
                {(category.toLowerCase() === "jobs" || 
                  item?.toLowerCase().includes("job") ||
                  item?.toLowerCase().includes("jobs")) && (
                  <MDBListGroupItem>
                    <h5>
                      <b>JOB DETAILS</b>
                      <JobSelector onJobSelect={handleJobDataChange} />
                    </h5>
                  </MDBListGroupItem>
                )}
                
                {/* Add category fields for non-vehicle, non-property, non-job, non-service, and non-pet categories */}
                {!(category.toLowerCase().includes("cars") || 
                   category.toLowerCase() === "bikes" || 
                   item?.toLowerCase() === "motorcycles" ||
                   category.toLowerCase().includes("spare") || 
                   item?.toLowerCase().includes("spare") ||
                   category.toLowerCase().includes("parts") || 
                   item?.toLowerCase().includes("parts") ||
                   category.toLowerCase() === "properties" || 
                   (item?.toLowerCase().includes("house") && !item?.toLowerCase().includes("household")) ||
                   item?.toLowerCase().includes("apartment") ||
                   item?.toLowerCase().includes("flat") ||
                   item?.toLowerCase().includes("villa") ||
                   item?.toLowerCase().includes("property") ||
                   category.toLowerCase() === "jobs" ||
                   item?.toLowerCase().includes("job") ||
                   item?.toLowerCase().includes("jobs") ||
                   category.toLowerCase() === "services" ||
                   item?.toLowerCase().includes("service") ||
                   item?.toLowerCase().includes("services") ||
                   category.toLowerCase() === "pets" ||
                   item?.toLowerCase().includes("pet") ||
                   item?.toLowerCase().includes("pets") ||
                   item?.toLowerCase().includes("dog") ||
                   item?.toLowerCase().includes("fish") ||
                   item?.toLowerCase().includes("aquarium")) && (
                  <MDBListGroupItem>
                    <h5>
                      <b>CATEGORY DETAILS</b>
                      <CategoryFields category={category} onCategoryDataChange={handleCategoryDataChange} />
                    </h5>
                  </MDBListGroupItem>
                )}
                
                <MDBListGroupItem>
                  <h5>
                    <b>SET A PRICE</b>
                    <Price
                      onPriceSelect={(price) => handlePriceChange(price)}
                    />
                  </h5>
                </MDBListGroupItem>

                <MDBListGroupItem>
                  <h5>
                    <PhotoUploadGrid onFileSelect={handleFileChange} onFileRemove={handleFileRemove} />
                  </h5>
                </MDBListGroupItem>
                <MDBListGroupItem>
                  <h5>
                    <b>CONFIRM YOUR LOCATION</b>
                    <SelectLocation
                      onlocationSelect={(location) =>
                        handleAddressChange({ location, address, addorloc })
                      }
                      onaddressSelect={(address) =>
                        handleAddressChange({ location, address, addorloc })
                      }
                      setAddOrLoc={(addorloc) =>
                        handleAddressChange({ location, address, addorloc })
                      }
                    />
                  </h5>
                </MDBListGroupItem>
                <MDBListGroupItem>
                  <h5>
                    <b>REVIEW YOUR DETAILS</b>
                    <Addetails 
                      onNameSelect={handleNameSelect} 
                      onImageSelect={handleImageSelect}
                      onMobileVisibilityChange={handleMobileVisibilityChange}
                      onPhoneChange={handlePhoneChange}
                      userProfile={userProfile}
                    />
                  </h5>
                </MDBListGroupItem>
                <MDBListGroupItem>
                  <h5>
                    <form onSubmit={handleSubmit}>
                      <MDBBtn
                        className="mt-3"
                        type="submit"
                        size="lg"
                        color="info"
                        border="success"
                        disabled={profileLoading}
                      >
                        {profileLoading ? "Loading Profile..." : "POST"}
                      </MDBBtn>
                    </form>
                  </h5>
                </MDBListGroupItem>
              </MDBListGroup>
            </MDBCard>
          )}
        </MDBContainer>
      ) : (
        <NotFound />
      )}
      {loading === "redirect" && navigate('/adsuccess')}
    </div>
  );
}
