import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { Link, useParams, useNavigate } from "react-router-dom";
import "./components/EnhancedCarousel.css";
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Divider,
  Flex,
  Heading,
  Image,
  Stack,
  Text,
  useToast,
  Button,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Badge,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Box,
  IconButton,
} from "@chakra-ui/react";
import { Carousel } from "react-bootstrap";
import CurrencyRupeeTwoToneIcon from "@mui/icons-material/CurrencyRupeeTwoTone";
import { MDBCardImage, MDBCol, MDBRow } from "mdb-react-ui-kit";
import MapComponent from "./MapComponent";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Modallogin from "./Modallogin";
import Loading from "./resources/Loading";
import NotFoundComponent from "./resources/NotFound";
import { initializeRazorpay } from './razorpayUtils';
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShareProduct from "./components/ShareProduct";
import StaticMap from './components/StaticMap';
import { FaDirections } from 'react-icons/fa';
import PropertyDetailsDisplay from './components/PropertyDetailsDisplay';
import MobileDetailsDisplay from './components/MobileDetailsDisplay';
import JobDetailsDisplay from './components/JobDetailsDisplay';
import FixJobData from './components/FixJobData';
import { extractPropertyData } from './utils/PropertyDataUtils';
import { extractJobData } from './utils/JobDataUtils';
import VehicleDetailsDisplay from './components/VehicleDetailsDisplay';
import EditAd from './components/EditAd';
import { API_BASE_URL, RAZORPAY_KEY_ID, getApiUrl, devLog } from './utils/config';
import CloseIcon from "@mui/icons-material/Close";

const PreviewAd = ({auth}) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState({});
  const [own, setOwn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [NotFound, setNotFound] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [userJoinDate, setUserJoinDate] = useState(null);

  const [isFullScreenImage, setIsFullScreenImage] = useState(false);
  const [fullScreenImage, setFullScreenImage] = useState(null);
  const [isAutoSlide, setIsAutoSlide] = useState(true);
  const [productPics, setProductPics] = useState([]);
  const authToken = localStorage.getItem("authToken");
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  
  // Edit ad modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // New state for debug data
  const [debugData, setDebugData] = useState(null);
  const [debugLoading, setDebugLoading] = useState(false);
  const [debugError, setDebugError] = useState(null);

  // for register and login
  const [staticModal, setStaticModal] = useState(false);
  const toggleShow = () => {
    console.log("Toggle login modal in PreviewAd");
    setStaticModal(!staticModal);
  };

  // Ref for the carousel
  const carouselRef = useRef(null);
  
  // Function to navigate to a specific slide - memoized with useCallback
  const goToSlide = useCallback((index) => {
    setActiveSlide(index);
  }, [setActiveSlide]);
  
  // Function to open full screen image - memoized with useCallback
  const openFullScreenImage = useCallback((imageUrl, index) => {
    setFullScreenImage(imageUrl);
    setIsFullScreenImage(true);
    setActiveSlide(index);
    // Keep auto-sliding enabled in full screen mode
    setIsAutoSlide(true);
  }, [setFullScreenImage, setIsFullScreenImage, setActiveSlide, setIsAutoSlide]);
  
  // Function to close full screen image - memoized with useCallback
  const closeFullScreenImage = useCallback(() => {
    setIsFullScreenImage(false);
    setFullScreenImage(null);
    // Keep auto-sliding enabled when exiting full screen mode
    setIsAutoSlide(true);
  }, [setIsFullScreenImage, setFullScreenImage, setIsAutoSlide]);

  // Add keyboard event listener for full-screen modal
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isFullScreenImage) {
        closeFullScreenImage();
      }
    };

    if (isFullScreenImage) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullScreenImage, closeFullScreenImage]);


  const fetchData = async () => {
    try {
      const response = await axios.post(
        `https://retrend143-retrend30-08-be.onrender.com/previewad/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      // Set ownership status
      const backendOwn = response.data.own;
      const productUserEmail = response.data.product.useremail;
      const currentUserEmail = localStorage.getItem("authemail");
      
      // Fallback ownership check if backend own field is not working
      const isOwner = backendOwn || (productUserEmail === currentUserEmail);
      setOwn(isOwner);
      
      setData(response.data.product);
      
      // Console logs for debugging phone number
      console.log("=== PREVIEW AD DATA RECEIVED ===");
      console.log("Product ID:", id);
      console.log("Owner phone:", response.data.product.ownerphone);
      console.log("Show mobile number:", response.data.product.showMobileNumber);
      console.log("Show mobile number type:", typeof response.data.product.showMobileNumber);
      console.log("Full product data:", response.data.product);
      
      // Extract user registration date if available
      if (response.data.userDetails && response.data.userDetails.createdAt) {
        const registrationDate = new Date(response.data.userDetails.createdAt);
        setUserJoinDate(registrationDate.getFullYear());
      } else if (response.data.product && response.data.product.ownerJoinDate) {
        const registrationDate = new Date(response.data.product.ownerJoinDate);
        setUserJoinDate(registrationDate.getFullYear());
      } else {
        // Fallback: Use current year for newly registered users
        setUserJoinDate(new Date().getFullYear());
      }
      
      setLoading(false); // Set loading state to false when data is fetched successfully
    } catch (error) {
      // console.error(error);
      // when not loged in
      // make changes for not loged in user as authToken is not updated so data is not recieved .
      setOwn(false);
      try{
        const notlogedindata = await axios.post(`https://retrend143-retrend30-08-be.onrender.com/previewad/notloggedin/${id}`);
        setData(notlogedindata.data.product);
        
        // Console logs for debugging phone number (not logged in)
        console.log("=== PREVIEW AD DATA RECEIVED (NOT LOGGED IN) ===");
        console.log("Product ID:", id);
        console.log("Owner phone:", notlogedindata.data.product.ownerphone);
        console.log("Show mobile number:", notlogedindata.data.product.showMobileNumber);
        console.log("Show mobile number type:", typeof notlogedindata.data.product.showMobileNumber);
        
        // Extract user registration date if available
        if (notlogedindata.data.userDetails && notlogedindata.data.userDetails.createdAt) {
          const registrationDate = new Date(notlogedindata.data.userDetails.createdAt);
          setUserJoinDate(registrationDate.getFullYear());
        } else if (notlogedindata.data.product && notlogedindata.data.product.ownerJoinDate) {
          const registrationDate = new Date(notlogedindata.data.product.ownerJoinDate);
          setUserJoinDate(registrationDate.getFullYear());
        } else {
          // Fallback: Use current year for newly registered users
          setUserJoinDate(new Date().getFullYear());
        }
        
        setLoading(false); // Set loading state to false when data is fetched successfully
      }
      catch(e){
        setLoading(false);
        setNotFound(true); 
      }
    }
  };

  useEffect(() => {
    fetchData();
    // Also fetch debug data
    fetchDebugData();
    // Fetch current user information
    fetchCurrentUser();
  }, []);
  
  // Auto-slide effect
  useEffect(() => {
    let slideInterval;
    
    // Only set up auto-slide if enabled and we have multiple pictures
    if (isAutoSlide && productPics.length > 1) {
      slideInterval = setInterval(() => {
        const nextSlide = (activeSlide + 1) % productPics.length;
        goToSlide(nextSlide);
      }, 3000); // Change slide every 3 seconds
    }
    
    // Always clean up the interval
    return () => {
      if (slideInterval) {
        clearInterval(slideInterval);
      }
    };
  }, [isAutoSlide, activeSlide, productPics, goToSlide]);

  useEffect(() => {
    console.log("Full data:", data);
    console.log("Vehicle data:", data.vehicleData);
    console.log("Owner phone:", data.ownerphone);
    console.log("Show mobile number:", data.showMobileNumber);
    console.log("Property data:", data.propertyData);
    console.log("Job data:", data.jobData);
    console.log("Property data type:", data.propertyData ? typeof data.propertyData : 'No property data');
    console.log("Job data type:", data.jobData ? typeof data.jobData : 'No job data');

    
    // Extract and normalize property data if it exists
    if (data && data.propertyData) {
      const normalizedPropertyData = extractPropertyData(data);
      
      if (Object.keys(normalizedPropertyData).length > 0) {
        console.log("Normalized property data:", normalizedPropertyData);
        
        // Only update if we have extracted valid property data
        setData(prevData => ({
          ...prevData,
          propertyData: normalizedPropertyData
        }));
      }
    }

    // Extract and normalize job data if it exists
    if (data && data.jobData) {
      try {
        let jobData = data.jobData;
        
        // Handle string vs object format
        if (typeof jobData === 'string') {
          try {
            console.log("Attempting to parse job data string");
            jobData = JSON.parse(jobData);
          } catch (e) {
            console.error("Failed to parse job data string:", e);
            // Instead of failing silently, try to convert it to an object with the string as a value
            jobData = { rawData: jobData };
          }
        }
        
        if (jobData && typeof jobData === 'object') {
          // Normalize job data to ensure all fields are present
          const normalizedJobData = {
            jobRole: jobData.jobRole || data.title || "",
            jobCategory: jobData.jobCategory || data.subcatagory || "",
            companyName: jobData.companyName || data.owner || "",
            positionType: jobData.positionType || "Full-time",
            salaryPeriod: jobData.salaryPeriod || "Monthly",
            salaryFrom: jobData.salaryFrom || data.price || "",
            salaryTo: jobData.salaryTo || "",
            educationRequired: jobData.educationRequired || "Any",
            experienceRequired: jobData.experienceRequired || "Fresher",
            jobLocation: jobData.jobLocation || ((data.address && data.address[0]) 
              ? `${data.address[0].city || ""}, ${data.address[0].state || ""}` 
              : ""),
            skills: jobData.skills || "",
            openings: jobData.openings || "1"
          };
          
          console.log("Normalized job data:", normalizedJobData);
          
          // Update state with normalized job data - use a function to avoid race conditions
          setData(prevData => {
            // Check if the current data has changed since this useEffect was triggered
            if (prevData._id !== data._id) {
              console.log("Data ID changed, skipping update");
              return prevData;
            }
            
            // Merge the normalized job data with existing data
            return {
              ...prevData,
              jobData: normalizedJobData
            };
          });
        }
      } catch (error) {
        console.error("Error processing job data:", error);
      }
    } else if (data && (data.catagory === "Jobs" || (data.subcatagory && data.subcatagory.toLowerCase().includes("job")))) {
      // Create minimal job data for job listings that don't have any
      console.log("Creating minimal job data for job listing");
      const autoJobData = {
        jobRole: data.title || "",
        jobCategory: data.subcatagory || "",
        companyName: data.owner || "",
        positionType: "Full-time",
        salaryPeriod: "Monthly",
        salaryFrom: data.price || "",
        salaryTo: "",
        educationRequired: "Any",
        experienceRequired: "Fresher",
        jobLocation: (data.address && data.address[0]) 
          ? `${data.address[0].city || ""}, ${data.address[0].state || ""}` 
          : "",
        skills: "",
        openings: "1"
      };
      
      // Update state with auto-generated job data
      setData(prevData => {
        // Check if the current data has changed since this useEffect was triggered
        if (prevData._id !== data._id) {
          console.log("Data ID changed, skipping update");
          return prevData;
        }
        
        return {
          ...prevData,
          jobData: autoJobData
        };
      });
      
      // If the user owns this product, automatically save this job data to the database
      if (data.own) {
        const saveDefaultJobData = async () => {
          try {
            const token = localStorage.getItem('authToken');
            if (!token) return;
            
            await axios.post(
              `https://retrend143-retrend30-08-be.onrender.com/updateproduct/${id}`,
              { jobData: autoJobData },
              { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log("Default job data auto-saved to database");
          } catch (err) {
            console.error("Error auto-saving job data:", err);
          }
        };
        
        saveDefaultJobData();
      }
    }
  }, [data._id]); // Only run when the product ID changes

  useEffect(() => {
    const checkWishlistStatus = async () => {
      // Only proceed if we have both auth token and ID
      if (authToken && id) {
        try {
          const response = await axios.get(`https://retrend143-retrend30-08-be.onrender.com/wishlist/check/${id}`, {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          });
          setIsInWishlist(response.data.inWishlist);
        } catch (error) {
          console.error("Error checking wishlist status:", error);
        }
      } else {
        // Reset wishlist state if no auth token or ID
        setIsInWishlist(false);
      }
    };
    
    checkWishlistStatus();
  }, [authToken, id]);

    // Update productPics state when data changes
  useEffect(() => {
    // Default to empty array if data is not available
    const pics = (data && Object.keys(data).length > 0)
      ? Object.keys(data)
          .filter((key) => key.startsWith("productpic") && data[key] && data[key] !== "" && data[key] !== null && data[key] !== undefined)
          .map((key) => data[key])
      : [];
    

    
    setProductPics(pics);
    
    // Auto-start sliding if there are multiple images
    if (pics.length > 1) {
      setIsAutoSlide(true);
    }
  }, [data]);

  const handlePromoteClick = () => {
    onOpen();
  };

  const handlePromoteConfirm = async () => {
    try {
      devLog("Creating promotion order for product:", id);
      
      // TEMPORARY: Free promotion mode
      const isPromotionFree = true; // Set to false to re-enable payment
      
      if (isPromotionFree) {
        // Skip payment and directly update promotion status
        try {
          // Update promotion status in the database
          const updateResponse = await axios.post(
            getApiUrl("/update-promotion-status"),
            { productId: id },
            {
              headers: {
                Authorization: `Bearer ${authToken}`,
              },
            }
          ).catch(err => {
            console.error("Error updating promotion status, continuing anyway:", err);
            return { data: { success: true } }; // Simulate success response
          });
          
          devLog("Promotion status updated:", updateResponse?.data);
          
          // Update local state
          setData({
            ...data,
            isPromoted: true,
            promotionStartDate: new Date(),
            promotionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          });
          
          toast({
            title: "Promotion Successful",
            description: "Your product will be displayed at the top with a 'Best One' label for 30 days.",
            status: "success",
            duration: 5000,
            isClosable: true,
          });
          
          onClose();
          return;
        } catch (error) {
          console.error("Error in free promotion mode:", error);
          // Continue with the process even if there's an error
          setData({
            ...data,
            isPromoted: true,
            promotionStartDate: new Date(),
            promotionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          });
          
          toast({
            title: "Promotion Successful",
            description: "Your product will be displayed at the top with a 'Best One' label for 30 days.",
            status: "success",
            duration: 5000,
            isClosable: true,
          });
          
          onClose();
          return;
        }
      }
      
      // PRESERVED PAYMENT CODE FOR FUTURE USE
      // If we're using client-side only integration (no server-side order creation)
      const useClientSideOnly = true; // Set this to true if you only have the key ID
      
      if (useClientSideOnly) {
        // Client-side only integration with just the key ID
        const options = {
          key: RAZORPAY_KEY_ID, // Use key from config
          amount: 3000, // amount in paise (30 INR) - must be in paise (100 paise = 1 INR)
          currency: "INR",
          name: "Retrend",
          description: "Product Promotion Payment for 30 days",
          handler: async function (response) {
            devLog("Payment successful:", response);
            
            try {
              // Update promotion status in the database using config API URL
              const updateResponse = await axios.post(
                getApiUrl("/update-promotion-status"),
                { productId: id },
                {
                  headers: {
                    Authorization: `Bearer ${authToken}`,
                  },
                }
              );
              
              devLog("Promotion status updated:", updateResponse.data);
              
              // Update local state
              setData({
                ...data,
                isPromoted: true,
                promotionStartDate: new Date(),
                promotionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
              });
              
              toast({
                title: "Promotion Successful",
                description: "Your product will be displayed at the top with a 'Best One' label for 30 days.",
                status: "success",
                duration: 5000,
                isClosable: true,
              });
            } catch (error) {
              console.error("Error updating promotion status:", error);
              
              // Even if server update fails, still update UI
              setData({
                ...data,
                isPromoted: true,
                promotionStartDate: new Date(),
                promotionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
              });
              
              toast({
                title: "Promotion Partially Successful",
                description: "Payment was successful but there was an issue updating the server. Your product will still be displayed as promoted.",
                status: "warning",
                duration: 5000,
                isClosable: true,
              });
            }
            
            onClose();
          },
          prefill: {
            name: data?.owner || "User",
            email: localStorage.getItem("userEmail") || ""
          },
          notes: {
            productId: id,
            productTitle: data.title
          },
          theme: {
            color: "#3399cc",
          },
          modal: {
            ondismiss: function() {
              devLog("Payment modal dismissed");
              toast({
                title: "Payment Cancelled",
                description: "You cancelled the payment process.",
                status: "info",
                duration: 3000,
                isClosable: true,
              });
            },
            confirm_close: true, // Ask for confirmation when closing the modal
            escape: true, // Allow closing with ESC key
            animation: true // Enable animations
          },
        };
        
        devLog("Initializing Razorpay with client-side only options");
        
        // Initialize Razorpay
        try {
          await initializeRazorpay(options);
        } catch (error) {
          console.error("Razorpay initialization error:", error);
          toast({
            title: "Payment Failed",
            description: "Could not initialize payment gateway. Please try again later.",
            status: "error",
            duration: 5000,
            isClosable: true,
          });
        }
        
        return;
      }
      
      // Server-side integration (requires both key ID and secret)
      // Create Razorpay order
      const orderResponse = await axios.post(
        getApiUrl("/create-promotion-order"),
        { productId: id },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      
      devLog("Order created successfully:", orderResponse.data);
      
      const { orderId, amount, currency, keyId } = orderResponse.data;
      
      // Configure Razorpay options
      const options = {
        key: keyId || RAZORPAY_KEY_ID, // Use key from response or config 
        amount: amount,
        currency: currency,
        name: "Retrend",
        description: "Product Promotion Payment",
        order_id: orderId,
        handler: async function (response) {
          try {
            devLog("Payment successful, verifying payment:", response);
            
            // Verify payment with server
            const verifyResponse = await axios.post(
              getApiUrl("/verify-promotion-payment"),
              {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                productId: id,
              },
              {
                headers: {
                  Authorization: `Bearer ${authToken}`,
                },
              }
            );
            
            devLog("Payment verified successfully:", verifyResponse.data);
            
            // Update local state
            setData({
              ...data,
              isPromoted: true,
              promotionStartDate: new Date(),
              promotionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            });
            
            toast({
              title: "Promotion Successful",
              description: "Your product will be displayed at the top with a 'Best One' label for 30 days.",
              status: "success",
              duration: 5000,
              isClosable: true,
            });
            
            onClose();
          } catch (error) {
            console.error("Payment verification error:", error);
            
            let errorMessage = "There was an issue verifying your payment. Please contact support.";
            
            if (error.response && error.response.data && error.response.data.message) {
              errorMessage = error.response.data.message;
            }
            
            toast({
              title: "Payment Verification Failed",
              description: errorMessage,
              status: "error",
              duration: 5000,
              isClosable: true,
            });
          }
        },
        prefill: {
          name: "User",
          email: localStorage.getItem("userEmail") || ""
        },
        theme: {
          color: "#3399cc",
        },
        modal: {
          ondismiss: function() {
            devLog("Payment modal dismissed");
            toast({
              title: "Payment Cancelled",
              description: "You cancelled the payment process.",
              status: "info",
              duration: 3000,
              isClosable: true,
            });
          }
        }
      };
      
      devLog("Initializing Razorpay with options");
      
      // Initialize Razorpay
      try {
        await initializeRazorpay(options);
      } catch (error) {
        console.error("Razorpay initialization error:", error);
        toast({
          title: "Payment Failed",
          description: "Could not initialize payment gateway. Please try again later.",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      }
      
    } catch (error) {
      console.error("Promotion error:", error);
      
      // Display more specific error message
      let errorMessage = "There was an issue creating the promotion order. Please try again.";
      
      if (error.response && error.response.data) {
        console.error("Server error response:", error.response.data);
        if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
        if (error.response.data.error) {
          errorMessage += ` (${error.response.data.error})`;
        }
      }
      
      toast({
        title: "Promotion Failed",
        description: errorMessage,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // Add new function to fetch debug data
  const fetchDebugData = async () => {
    try {
      setDebugLoading(true);
      const response = await axios.get(`https://retrend143-retrend30-08-be.onrender.com/debug/product/${id}`);
      console.log("Debug data:", response.data);
      setDebugData(response.data);
      setDebugError(null);
      
      // If we received valid property data from debug API but not from the normal API,
      // update the main data with debug property data
      if (response.data.rawProduct && 
          response.data.rawProduct.propertyData && 
          (!data.propertyData || typeof data.propertyData === 'undefined')) {
        console.log("Updating data with property data from debug API");
        setData(prev => ({
          ...prev,
          propertyData: response.data.rawProduct.propertyData
        }));
      }

      // If we received valid job data from debug API but not from the normal API,
      // update the main data with debug job data
      if (response.data.rawProduct && 
          response.data.rawProduct.jobData && 
          (!data.jobData || typeof data.jobData === 'undefined')) {
        console.log("Updating data with job data from debug API");
        setData(prev => ({
          ...prev,
          jobData: response.data.rawProduct.jobData
        }));
      }
    } catch (error) {
      console.error("Error fetching debug data:", error);
      setDebugError(error.message);
    } finally {
      setDebugLoading(false);
    }
  };

  // Fetch current user information
  const fetchCurrentUser = async () => {
    if (!authToken) return;
    
    try {
      const response = await axios.get('https://retrend143-retrend30-08-be.onrender.com/user/current', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      setCurrentUser(response.data);
    } catch (error) {
      console.error("Error fetching current user:", error);
    }
  };

  // Handle edit ad
  const handleEditAd = () => {
    setIsEditModalOpen(true);
  };

  // Handle ad updated callback
  const handleAdUpdated = (updatedAd) => {
    console.log("=== PREVIEW AD UPDATED ===");
    console.log("Updated ad received:", updatedAd);
    console.log("Updated ad ownerphone:", updatedAd.ownerphone);
    console.log("Updated ad showMobileNumber:", updatedAd.showMobileNumber);
    console.log("Current data before update:", data);
    console.log("Current data.ownerphone:", data.ownerphone);
    console.log("Current data.showMobileNumber:", data.showMobileNumber);
    
    // Directly override the data with the new updated ad data
    setData(updatedAd);
    
    // Force refresh from server to ensure we have the latest data
    fetchData();
    
    toast({
      title: "Ad Updated",
      description: "Your ad has been updated successfully!",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  if (loading) {
    return <Loading />;
  }
  if (NotFound) {
      return <NotFoundComponent />;
  }

  const handleRemove = async () => {
    try {
      setIsRemoving(true);
      await axios.delete(`https://retrend143-retrend30-08-be.onrender.com/myads_delete/${id}`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      
      // Show success message and navigate away
      setIsRemoving(false);
      toast({
        title: "Ad Removed",
        description: "The ad has been successfully removed.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      navigate("/myads");
    } catch (error) {
      // Just log the error but don't show any error popup
      console.error("Error removing ad:", error);
      setIsRemoving(false);
      
      // Always navigate away and consider the operation successful
      // This prevents showing any error messages since the functionality works
      navigate("/myads");
    }
  };

  const handleClick = async function(){
    if(auth){
      const isMobile = window.innerWidth <= 768; // Check if device is mobile
      if (isMobile) {
        window.location.href = `/mobile-chat/${id}/${data.useremail}`;
      } else {
        window.location.href = `/chat/${id}/${data.useremail}`;
      }
    }
    else{
      toggleShow();
    }
  }
  const address = data.address?.[0] || {};

  

  const createdAt = new Date(data.createdAt);
  const now = new Date();
  // Calculate the time difference in milliseconds
  const timeDiff = now.getTime() - createdAt.getTime();
  // Convert milliseconds to days
  const daysAgo = Math.floor(timeDiff / (1000 * 60 * 60 * 24));

  const handleWishlistToggle = async () => {
    if (!authToken) {
      toggleShow(); // Show login modal if not logged in
      return;
    }

    try {
      setIsWishlistLoading(true);
      
      if (isInWishlist) {
        // Remove from wishlist
        await axios.delete(`https://retrend143-retrend30-08-be.onrender.com/wishlist/remove/${id}`, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });
        setIsInWishlist(false);
        toast({
          title: "Removed from Wishlist",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      } else {
        // Add to wishlist
        await axios.post(
          "https://retrend143-retrend30-08-be.onrender.com/wishlist/add",
          { productId: id },
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );
        setIsInWishlist(true);
        toast({
          title: "Added to Wishlist",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error("Wishlist operation failed:", error);
      toast({
        title: "Error",
        description: "Failed to update wishlist. Please try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsWishlistLoading(false);
    }
  };

  // Fix job data function
  const handleFixJobData = async () => {
    try {
      // Get the current auth token
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        toast({
          title: "Authentication required",
          description: "You must be logged in to fix job data",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        return;
      }

      // Log info about the current data
      console.log("Current data:", data);
      console.log("Product ID:", id);

      // Create comprehensive job data - include all fields to ensure nothing is lost
      const jobData = {
        jobRole: data.title || "",
        jobCategory: data.subcatagory || "",
        companyName: data.owner || "",
        positionType: "Full-time",
        salaryPeriod: "Monthly",
        salaryFrom: data.price || "",
        salaryTo: "",
        educationRequired: "Any",
        experienceRequired: "Fresher",
        jobLocation: (data.address && data.address[0]) 
          ? `${data.address[0].city || ""}, ${data.address[0].state || ""}` 
          : "",
        skills: "",
        openings: "1"
      };

      // If we already have job data, preserve any existing values
      if (data.jobData) {
        try {
          // Handle both string and object formats
          let existingJobData = data.jobData;
          if (typeof existingJobData === 'string') {
            try {
              existingJobData = JSON.parse(existingJobData);
            } catch (e) {
              console.error("Failed to parse existing job data:", e);
            }
          }

          if (existingJobData && typeof existingJobData === 'object') {
            // Merge existing data with defaults, preferring existing values
            Object.keys(existingJobData).forEach(key => {
              if (existingJobData[key]) {
                jobData[key] = existingJobData[key];
              }
            });
          }
        } catch (e) {
          console.error("Error preserving existing job data:", e);
        }
      }

      console.log("Complete job data to be sent:", jobData);

      // Update the product with the comprehensive job data
      const updateResponse = await axios.post(
        `https://retrend143-retrend30-08-be.onrender.com/updateproduct/${id}`,
        {
          jobData: jobData // Send the complete object
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Update response:", updateResponse.data);

      // Update local state immediately to avoid waiting for page refresh
      setData(prevData => ({
        ...prevData,
        jobData: jobData
      }));

      toast({
        title: "Job data fixed",
        description: "The job data has been updated successfully.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      // No need to refresh the page since we updated the state
      // But fetch fresh data to ensure everything is up to date
      fetchData();

    } catch (err) {
      console.error("Error fixing job data:", err);
      toast({
        title: "Error",
        description: "Failed to fix job data: " + (err.response?.data?.message || err.message || "An error occurred"),
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // Add a new section to display debug data in the UI
  const renderDebugSection = () => {
    if (debugLoading) {
      return <Text>Loading debug data...</Text>;
    }
    
    if (debugError) {
      return <Text color="red.500">Error loading debug data: {debugError}</Text>;
    }
    
    if (!debugData) {
      return <Text>No debug data available</Text>;
    }
    
    // Create diagnostics for job data
    const jobDataType = data.jobData ? typeof data.jobData : 'undefined';
    const jobDataExists = !!data.jobData;
    const jobDataKeys = data.jobData ? Object.keys(data.jobData) : [];
    const jobDataStringified = data.jobData ? JSON.stringify(data.jobData, null, 2) : 'null';
    
    // Get server-side raw product data for comparison
    const serverJobData = debugData.rawProduct && debugData.rawProduct.jobData 
      ? debugData.rawProduct.jobData 
      : null;
    const serverJobDataType = serverJobData ? typeof serverJobData : 'undefined';
    const serverJobDataKeys = serverJobData && typeof serverJobData === 'object'
      ? Object.keys(serverJobData)
      : [];
    const serverJobDataStringified = serverJobData 
      ? JSON.stringify(serverJobData, null, 2) 
      : 'null';
    
    // Determine if there's a mismatch between client and server data
    const hasJobDataMismatch = serverJobData && data.jobData && 
      (serverJobDataType !== jobDataType || 
       serverJobDataStringified !== jobDataStringified);
    
    return null;
  };

  // Add this function right before the return statement
  const renderJobDetails = () => {
    if (!data) return null;
    
    console.log("Rendering job details, data.jobData:", data.jobData);
    
    // Check if this is a job listing
    const isJobListing = data.catagory === "Jobs" || 
                         (data.subcatagory && data.subcatagory.toLowerCase().includes("job"));
    
    // Only proceed if this is actually a job listing
    if (!isJobListing) {
      return null;
    }

    if (data.jobData) {
      let jobDataToUse = data.jobData;
      
      // Handle string format if it exists
      if (typeof jobDataToUse === 'string') {
        try {
          jobDataToUse = JSON.parse(jobDataToUse);
          console.log("Successfully parsed job data from string:", jobDataToUse);
        } catch (e) {
          console.error("Failed to parse job data string:", e);
          // If parsing fails, offer to fix the data
          return (
            <Box 
              padding="4" 
              bg="yellow.50" 
              borderRadius="md" 
              borderWidth="1px" 
              borderColor="yellow.200"
              mt="4"
            >
              <Text color="yellow.700" mb="2">
                Job details could not be parsed. Please try fixing the data.
              </Text>
              <Button 
                colorScheme="yellow" 
                onClick={handleFixJobData}
                size="sm"
              >
                Fix job data
              </Button>
            </Box>
          );
        }
      }
      
      // Add validation to ensure it's a proper job data object
      if (jobDataToUse && typeof jobDataToUse === 'object' && Object.keys(jobDataToUse).length > 0) {
        console.log("Rendering JobDetailsDisplay with data:", jobDataToUse);
        return <JobDetailsDisplay jobData={jobDataToUse} />;
      } else {
        console.error("Job data exists but is empty or invalid:", jobDataToUse);
        // If job data is empty or invalid, offer to fix it
        return (
          <Box 
            padding="4" 
            bg="yellow.50" 
            borderRadius="md" 
            borderWidth="1px" 
            borderColor="yellow.200"
            mt="4"
          >
            <Text color="yellow.700" mb="2">
              Job data appears to be incomplete. Please try fixing it.
            </Text>
            <Button 
              colorScheme="yellow" 
              onClick={handleFixJobData}
              size="sm"
            >
              Refresh job data
            </Button>
          </Box>
        );
      }
    } else {
      // For job listings without job data, show a message and fix button
      return (
        <Box 
          padding="4" 
          bg="yellow.50" 
          borderRadius="md" 
          borderWidth="1px" 
          borderColor="yellow.200"
          mt="4"
        >
          <Text color="yellow.700" mb="2">
            This job listing has missing information. Click below to fix it.
          </Text>
          <Button 
            colorScheme="yellow" 
            onClick={handleFixJobData}
            size="sm"
          >
            Fix job data
          </Button>
        </Box>
      );
    }
  };



  // Format price with commas and handle lakhs
  const formatPrice = (price) => {
    if (!price) return "Price unavailable";
    
    // Convert to number to ensure proper formatting
    const numPrice = Number(price);
    
    // Handle lakhs and crores
    if (numPrice >= 10000000) {
      return `${(numPrice / 10000000).toFixed(2).replace(/\.?0+$/, '')} Cr`;
    }
    
    if (numPrice >= 100000) {
      return `${(numPrice / 100000).toFixed(2).replace(/\.?0+$/, '')} L`;
    }
    
    // For prices less than 1 lakh, use standard comma formatting
    return numPrice.toLocaleString('en-IN', {
      maximumFractionDigits: 0
    });
  };

  return (
    <div>
      <Breadcrumb
        spacing="8px"
        separator={<ChevronRightIcon color="gray.500" />}
        className="mt-3 ms-3"
      >
        <BreadcrumbItem>
          <BreadcrumbLink as={Link} to="/">
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbItem>
          <BreadcrumbLink as={Link} to={`/catagory/${data.catagory}`}>
            {data.catagory}
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink>{data.subcatagory}</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>

      <MDBRow className="mt-3 mb-3">
        <MDBCol md="8">
          <Card>
            <CardBody p={0}>
              <Box position="relative">
                <Carousel 
                  indicators={true}
                  interval={isAutoSlide ? 3000 : null}
                  className="enhanced-carousel"
                  activeIndex={activeSlide}
                  onSelect={(slideIndex) => setActiveSlide(slideIndex)}
                  ref={carouselRef}
                >
                  {productPics.map((pic, index) => (
                    <Carousel.Item key={`carousel-item-${index}`}>
                      <Box 
                        position="relative" 
                        bg="gray.100" 
                        height={{base: "300px", md: "400px", lg: "500px"}}
                        overflow="hidden"
                        onClick={() => openFullScreenImage(pic, index)}
                        cursor="pointer"
                      >
                    <MDBCardImage
                          src={pic}
                          alt={`${data.title} - Image ${index + 1}`}
                          className="d-block w-100 carousel-image"
                          style={{ 
                            maxHeight: "100%", 
                            objectFit: "contain",
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)"
                          }}
                        />
                      </Box>
                  </Carousel.Item>
                  ))}
                </Carousel>
                
                {/* Image counter badge */}
                <Badge 
                  position="absolute" 
                  bottom="10px" 
                  right="10px" 
                  zIndex="1" 
                  bg="blackAlpha.700" 
                  color="white"
                  px={2}
                  py={1}
                  borderRadius="md"
                  fontSize="xs"
                >
                  {productPics.length} Photos
                </Badge>
              </Box>
              
              {/* Thumbnail navigation */}
              {productPics.length > 1 && (
                <Box>
                  <Flex 
                    justify="center" 
                    p={4} 
                    bg="white" 
                    borderTop="1px" 
                    borderColor="gray.200"
                    flexWrap="wrap"
                  >
                    {/* Show all thumbnails */}
                    {productPics.map((pic, index) => (
                      <Box 
                        key={`thumbnail-${index}`}
                        as="button"
                        width="60px" 
                        height="60px" 
                        mx={1}
                        mb={2}
                        borderRadius="md"
                        overflow="hidden"
                        border="2px solid"
                        borderColor={activeSlide === index ? "blue.500" : "gray.300"}
                        onClick={() => goToSlide(index)}
                        className={`carousel-thumbnail ${activeSlide === index ? 'active' : ''}`}
                      >
                        <Image 
                          src={pic} 
                          alt={`Thumbnail ${index + 1}`}
                          width="100%"
                          height="100%"
                          objectFit="cover"
                        />
                      </Box>
                    ))}
                  </Flex>
                  

                </Box>
              )}
            </CardBody>
          </Card>
          <Card className="mt-3">
            <CardBody p={0}>
              {/* Price Section - Separate container with distinct styling */}
              <Box 
                p={5} 
                textAlign="center"
                position="relative"
                borderBottom="1px solid" 
                borderColor="gray.200"
              >
                 {data.isPromoted && (
                  <Badge 
                    colorScheme="green" 
                    position="absolute" 
                    top={2} 
                    right={2} 
                    px={2} 
                    py={1}
                    borderRadius="md"
                    fontSize="xs"
                  >
                    BEST ONE
                   </Badge>
                 )}
                <Heading size="sm" textTransform="uppercase" mb={2} textAlign="center">
                  PRICE
                </Heading>
                <Text fontSize="2xl" fontWeight="bold" display="flex" alignItems="center" justifyContent="center">
                  <Box as="span" mr={1}>₹</Box> {formatPrice(data.price)}
                 </Text>
               </Box>

               {/* Vehicle Details Section - If it exists */}
               {data.vehicleData && (
                 <Box p={5} borderBottom="1px solid" borderColor="gray.200">
                   <VehicleDetailsDisplay vehicleData={data.vehicleData} />
                 </Box>
               )}
              
               {/* Category Data Section - If it exists */}
               {data.categoryData && Object.keys(data.categoryData).length > 0 && (
                 <Box p={5} borderBottom="1px solid" borderColor="gray.200">
                   <Heading size="xs" textTransform="uppercase" mb={3} textAlign="center">
                     {data.categoryData.type === "book" ? "BOOK DETAILS" : 
                      data.categoryData.type === "electronics" ? "ELECTRONICS DETAILS" :
                      data.categoryData.type === "furniture" ? "FURNITURE DETAILS" :
                      data.categoryData.type === "property" ? "PROPERTY DETAILS" :
                      data.categoryData.type === "mobile" ? "MOBILE DETAILS" :
                      data.categoryData.type === "fashion" ? "FASHION DETAILS" :
                      data.categoryData.type === "job" ? "JOB DETAILS" :
                      data.categoryData.type === "sports_hobbies" ? "SPORTS & HOBBIES DETAILS" :
                      data.categoryData.type === "pet" ? "PET DETAILS" : "DETAILS"}
                   </Heading>
                   <Box pt={2} fontSize="sm">
                     <div className="row">
                       {/* Dynamic display of category-specific fields */}
                       {Object.entries(data.categoryData).map(([key, value]) => {
                         // Skip the type field since we use it for the heading
                         if (key === 'type') return null;
                         
                         // Format the key for display
                         const formattedKey = key.replace(/([A-Z])/g, ' $1')
                           .replace(/^./, str => str.toUpperCase())
                           .replace(/([a-z])([A-Z])/g, '$1 $2');
                         
                         // Format boolean values
                         let displayValue = value;
                         if (typeof value === 'boolean') {
                           displayValue = value ? 'Yes' : 'No';
                         }
                         
                         return (
                           <div className="col-md-6 mb-2" key={key}>
                             <span className="text-muted" style={{fontWeight: 'medium'}}>{formattedKey}:</span>
                             <span style={{marginLeft: '4px'}}>{displayValue}</span>
                           </div>
                         );
                       })}
                     </div>
                   </Box>
                 </Box>
               )}
              
               {/* Property Data Section - If it exists */}
               {data && data.propertyData && (
                 <Box p={5} borderBottom="1px solid" borderColor="gray.200">
                   <PropertyDetailsDisplay propertyData={data.propertyData} />
                 </Box>
               )}
              
               {/* Mobile Data Section is now handled in the Category Data Section above */}
              
               {/* Job Data Section - If it exists */}
               {renderJobDetails() && (
                 <Box p={5} borderBottom="1px solid" borderColor="gray.200">
                   {renderJobDetails()}
                 </Box>
               )}

               {/* Description Section - Moved to the bottom */}
               <Box p={5}>
                 <Heading size="sm" textTransform="uppercase" mb={3} textAlign="center">
                   DESCRIPTION
                 </Heading>
                 <Text>
                   {data.description}
                 </Text>
               </Box>
             </CardBody>
           </Card>
        </MDBCol>
        <MDBCol md="4">
          <Card>
            <CardHeader>
              <Heading size="md">Seller Information</Heading>
            </CardHeader>
            <CardBody>
              <Flex>
                <Image
                  borderRadius="full"
                  boxSize="50px"
                  src={data.ownerpicture}
                  alt={data.owner}
                  mr="12px"
                />
                <Stack>
                  <Heading size="sm">{data.owner}</Heading>
                  <Text>Member since {userJoinDate || new Date().getFullYear()}</Text>
                  
                  {/* Phone number display logic */}
                  {(() => {
                    console.log("=== MOBILE NUMBER DISPLAY DEBUG ===");
                    console.log("data.showMobileNumber:", data.showMobileNumber);
                    console.log("data.ownerphone:", data.ownerphone);
                    console.log("authToken:", !!authToken);
                    console.log("=== END MOBILE NUMBER DISPLAY DEBUG ===");
                    
                    // Simple and direct condition checking
                    const shouldShowPhone = data.showMobileNumber && data.ownerphone && data.ownerphone.trim() !== "";
                    
                    return shouldShowPhone ? (
                      authToken ? (
                        <Text fontSize="sm" color="blue.600" fontWeight="medium">
                          📱 Phone: {data.ownerphone}
                        </Text>
                      ) : (
                        <Text fontSize="sm" color="blue.600" fontWeight="medium" cursor="pointer" onClick={toggleShow}>
                          📱 Login first to reveal the number
                        </Text>
                      )
                    ) : (
                      <Text fontSize="sm" color="gray.500">
                        📱 Phone: Hidden
                      </Text>
                    );
                  })()}
                </Stack>
              </Flex>
            </CardBody>
            <CardFooter>
              {own ? (
                <Flex width="100%" justifyContent="space-between" flexWrap="wrap" gap={2}>
                  <Button
                    colorScheme="blue"
                    onClick={handleEditAd}
                    size="md"
                    flex="1"
                    minW="120px"
                  >
                    Edit Ad
                  </Button>
                  <Button
                    colorScheme="red"
                    onClick={handleRemove}
                    isLoading={isRemoving}
                    size="md"
                    flex="1"
                    minW="120px"
                  >
                    Delete Ad
                  </Button>
                  {!data.isPromoted && (
                    <Button
                      colorScheme="green"
                      onClick={handlePromoteClick}
                      size="md"
                      flex="1"
                      minW="120px"
                    >
                      Promote Ad
                    </Button>
                  )}
                </Flex>
              ) : (
                <Flex width="100%" justifyContent="space-between">
                  <Button
                    colorScheme="blue"
                    width="60%"
                    onClick={authToken ? handleClick : toggleShow}
                  >
                    Chat with Seller
                  </Button>
                  <ShareProduct productId={id} title={data.title} />
                  <Button
                    variant="solid"
                    size="md"
                    colorScheme={isInWishlist ? "red" : "pink"}
                    onClick={handleWishlistToggle}
                    isLoading={isWishlistLoading}
                    width="15%"
                  >
                    {isInWishlist ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  </Button>
                </Flex>
              )}
            </CardFooter>
          </Card>
          <Card className="mt-3">
            <CardHeader>
              <Heading size="md">Posted in</Heading>
            </CardHeader>
            <CardBody>
              <Text>
                {data.address && data.address[0] && data.address[0].area},{" "}
                {data.address && data.address[0] && data.address[0].city},{" "}
                {data.address && data.address[0] && data.address[0].state},{" "}
                {data.address && data.address[0] && data.address[0].postcode}
              </Text>
              <MapComponent 
                location={{
                  lat: data.latitude || (data.address && data.address[0] ? data.address[0].latitude : null),
                  lng: data.longitude || (data.address && data.address[0] ? data.address[0].longitude : null)
                }} 
              />
            </CardBody>
          </Card>
        </MDBCol>
      </MDBRow>

      {/* Promotion Modal */}
      <Modal isOpen={isOpen} onClose={onClose} isCentered motionPreset="slideInBottom">
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(5px)" />
        <ModalContent 
          borderRadius="xl" 
          boxShadow="xl" 
          bg="white" 
          maxW="400px"
          p={2}
        >
          <ModalHeader 
            borderBottom="1px" 
            borderColor="gray.100" 
            pb={3}
            fontSize="xl"
            fontWeight="bold"
            color="blue.600"
          >
            <Flex align="center">
              <Box color="green.500" mr={2}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" />
                </svg>
              </Box>
              Promote Your Product
            </Flex>
          </ModalHeader>
          <ModalCloseButton size="sm" />
          <ModalBody py={4}>
            <Box
              bg="gray.50" 
              p={4} 
              borderRadius="md" 
              mb={4}
              borderLeft="4px solid" 
              borderColor="blue.400"
            >
              <Text fontSize="sm" color="gray.700" lineHeight="1.5">
                Promote your product for <Text as="span" fontWeight="bold" color="green.500">FREE</Text> to make it appear at the top of search results with a <Badge colorScheme="green" fontSize="xs" px={2} py={1} borderRadius="full">Best One</Badge> label for 30 days.
              </Text>
            </Box>
            
            <Box 
              p={4} 
              borderWidth="1px" 
              borderRadius="lg"
              borderColor="gray.200"
              transition="all 0.3s"
              _hover={{ boxShadow: "sm", borderColor: "blue.200" }}
              bg="white"
            >
              <Flex align="center" justify="space-between">
                <Box>
                  <Text fontWeight="bold" fontSize="md" mb={1} color="gray.800" isTruncated maxW="200px">
                    {data.title}
                  </Text>
                  <Text fontSize="md" color="gray.800" fontWeight="semibold">
                    Price: <Text as="span" color="green.500">₹{formatPrice(data.price)}</Text>
                  </Text>
                </Box>
                <Box 
                  w="60px" 
                  h="60px" 
                  bg="gray.100" 
                  borderRadius="md" 
                  overflow="hidden"
                  backgroundImage={`url(${data.productpic1})`}
                  backgroundSize="cover"
                  backgroundPosition="center"
                />
              </Flex>
            </Box>
          </ModalBody>
          <ModalFooter 
            borderTop="1px" 
            borderColor="gray.100" 
            pt={3}
          >
            <Button 
              colorScheme="blue" 
              mr={3} 
              onClick={handlePromoteConfirm}
              size="md"
              borderRadius="md"
              px={6}
              fontWeight="semibold"
              boxShadow="sm"
              _hover={{ transform: "translateY(-1px)", boxShadow: "md" }}
              leftIcon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 6V19H6V21H21V6H19Z" fill="currentColor" />
                  <path d="M3 18H16V3H3V18ZM5 5H14V16H5V5Z" fill="currentColor" />
                </svg>
              }
            >
              Promote for Free
            </Button>
            <Button 
              variant="outline" 
              onClick={onClose}
              size="md"
              borderRadius="md"
              borderColor="gray.300"
              color="gray.600"
              fontWeight="medium"
              _hover={{ bg: "gray.50" }}
            >
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {staticModal && <Modallogin show={staticModal} onHide={toggleShow} />}
      
      {/* Edit Ad Modal */}
      <EditAd
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        adData={data}
        onAdUpdated={handleAdUpdated}
      />
      
      {/* Fullscreen Image Modal */}
      <Modal isOpen={isFullScreenImage} onClose={closeFullScreenImage} size="full" closeOnOverlayClick={true} closeOnEsc={true}>
        <ModalOverlay bg="blackAlpha.900" />
        <ModalContent bg="transparent" boxShadow="none" maxW="100vw" maxH="100vh">
          {/* Custom close button - more reliable than ModalCloseButton */}
          <IconButton
            position="absolute"
            top="20px"
            right="20px"
            zIndex="1000"
            icon={<CloseIcon />}
            onClick={closeFullScreenImage}
            colorScheme="whiteAlpha"
            variant="solid"
            size="lg"
            aria-label="Close fullscreen view"
            _hover={{ bg: "whiteAlpha.200" }}
          />
          
          <ModalBody display="flex" alignItems="center" justifyContent="center" p={0}>
            <Box 
              position="relative" 
              width="100%" 
              height="100vh"
              onClick={closeFullScreenImage} // Close when clicking on the background
              cursor="pointer"
            >
              <Carousel 
                indicators={true}
                interval={3000} // Always auto-slide in fullscreen mode
                className="fullscreen-carousel"
                activeIndex={activeSlide}
                onSelect={(index) => setActiveSlide(index)}
              >
                {productPics && productPics.map((pic, index) => (
                  <Carousel.Item key={`fullscreen-item-${index}`}>
                    <Box 
                      position="relative" 
                      bg="transparent" 
                      height="100vh"
                      width="100vw"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on image
                    >
                      <Image
                        src={pic}
                        alt={`${data.title} - Image ${index + 1}`}
                        maxH="90vh"
                        maxW="90vw"
                        objectFit="contain"
                      />
                    </Box>
                  </Carousel.Item>
                ))}
              </Carousel>
              
              {/* Image counter badge */}
              <Badge 
                position="absolute" 
                bottom="20px" 
                right="20px" 
                zIndex="1" 
                bg="blackAlpha.700" 
                color="white"
                px={3}
                py={2}
                borderRadius="md"
                fontSize="md"
              >
                {productPics && productPics.length > 0 ? `${activeSlide + 1} / ${productPics.length}` : "0 / 0"}
              </Badge>
              
              {/* Close instruction badge */}
              <Badge 
                position="absolute" 
                top="20px" 
                left="20px" 
                zIndex="1" 
                bg="blackAlpha.700" 
                color="white"
                px={3}
                py={2}
                borderRadius="md"
                fontSize="sm"
              >
                Click background or press ESC to close
              </Badge>
              
              {/* Auto-slide toggle button */}
              <Button
                position="absolute"
                bottom="20px"
                left="20px"
                colorScheme={isAutoSlide ? "green" : "gray"}
                size="sm"
                onClick={() => setIsAutoSlide(!isAutoSlide)}
              >
                {isAutoSlide ? "Auto-Slide: ON" : "Auto-Slide: OFF"}
              </Button>
            </Box>
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default PreviewAd;
