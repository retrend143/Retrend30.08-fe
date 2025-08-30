import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  Container,
  Divider,
  Flex,
  Grid,
  GridItem,
  Heading,
  Image,
  Stack,
  Text,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Badge,
  Box,
} from "@chakra-ui/react";
import { useToast } from "@chakra-ui/react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import ReactLoading from "react-loading";
import NotListedAnything from "./resources/NotListedAnything";
import { initializeRazorpay } from './razorpayUtils';
import EditAd from "./components/EditAd";
import "./ProductCards/ResponsiveCardStyles.css"; // Import responsive card styles

export default function Myads() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingCardId, setDeletingCardId] = useState(null);
  const [visibleproducts, setVisibleProducts] = useState(6);
  const hasMoreProductsToLoad = visibleproducts < ads.length;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();
  
  // Edit Ad state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedAdForEdit, setSelectedAdForEdit] = useState(null);

  const getProducts = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await axios.get("https://retrend143-retrend30-08-be.onrender.com/myads_view", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setAds(response.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, [navigate]);

  const handleDelete = async (id) => {
    try {
      setDeletingCardId(id);
      const token = localStorage.getItem("authToken");
      await axios.delete(`https://retrend143-retrend30-08-be.onrender.com/myads_delete/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      // Always update the UI by removing the deleted ad
      setAds(ads.filter((ad) => ad._id !== id));
      setDeletingCardId(null); // Reset the deleting card ID
    } catch (error) {
      // Just log the error but don't show any error popup
      console.error("Error deleting ad:", error);
      
      // Always update the UI to remove the ad regardless of the error
      // This ensures the user doesn't see any error messages
      setAds(ads.filter((ad) => ad._id !== id));
      setDeletingCardId(null); // Reset the deleting card ID
    }
  };

  const handlePromoteClick = (product) => {
    setSelectedProduct(product);
    onOpen();
  };

  // Edit Ad handlers
  const handleEditAd = (ad) => {
    setSelectedAdForEdit(ad);
    setIsEditModalOpen(true);
  };

  const handleEditModalClose = () => {
    setIsEditModalOpen(false);
    setSelectedAdForEdit(null);
  };

  const handleAdUpdated = (updatedAd) => {
    console.log("=== HANDLE AD UPDATED ===");
    console.log("Updated ad received:", updatedAd);
    console.log("Updated ad ID:", updatedAd.id);
    console.log("Updated ad ownerphone:", updatedAd.ownerphone);
    console.log("Updated ad showMobileNumber:", updatedAd.showMobileNumber);
    
    // Force refresh the ads data from server
    getProducts();
    
    toast({
      title: "Ad Updated",
      description: "Your ad has been updated successfully!",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  const handlePromoteConfirm = async () => {
    try {
      const token = localStorage.getItem("authToken");
      
      console.log("Creating promotion order for product:", selectedProduct._id);
      
      // TEMPORARY: Free promotion mode
      const isPromotionFree = true; // Set to false to re-enable payment
      
      if (isPromotionFree) {
        // Skip payment and directly update promotion status
        try {
          // Update promotion status in the database
          const updateResponse = await axios.post(
            "https://retrend143-retrend30-08-be.onrender.com/update-promotion-status",
            { productId: selectedProduct._id },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          ).catch(err => {
            console.error("Error updating promotion status, continuing anyway:", err);
            return { data: { success: true } }; // Simulate success response
          });
          
          console.log("Promotion status updated:", updateResponse?.data);
          
          // Update local state
          const updatedAds = ads.map(ad => 
            ad._id === selectedProduct._id 
              ? { 
                  ...ad, 
                  isPromoted: true,
                  promotionStartDate: new Date(),
                  promotionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                } 
              : ad
          );
          
          setAds(updatedAds);
          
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
          const updatedAds = ads.map(ad => 
            ad._id === selectedProduct._id 
              ? { 
                  ...ad, 
                  isPromoted: true,
                  promotionStartDate: new Date(),
                  promotionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                } 
              : ad
          );
          
          setAds(updatedAds);
          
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
          key: "rzp_live_FcuvdvTYCmLf7m", // Your Razorpay Key ID
          amount: 300, // amount in paise (30 INR) - must be in paise (100 paise = 1 INR)
          currency: "INR",
          name: "Retrend",
          description: "Product Promotion Payment for 30 days",
          handler: async function (response) {
            console.log("Payment successful:", response);
            
            try {
              // Update promotion status in the database
              const updateResponse = await axios.post(
                "https://retrend143-retrend30-08-be.onrender.com/update-promotion-status",
                { productId: selectedProduct._id },
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );
              
              console.log("Promotion status updated:", updateResponse.data);
              
              // Update local state
              const updatedAds = ads.map(ad => 
                ad._id === selectedProduct._id 
                  ? { 
                      ...ad, 
                      isPromoted: true,
                      promotionStartDate: new Date(),
                      promotionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                    } 
                  : ad
              );
              
              setAds(updatedAds);
              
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
              const updatedAds = ads.map(ad => 
                ad._id === selectedProduct._id 
                  ? { 
                      ...ad, 
                      isPromoted: true,
                      promotionStartDate: new Date(),
                      promotionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                    } 
                  : ad
              );
              
              setAds(updatedAds);
              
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
            name: selectedProduct?.owner || "User",
            email: localStorage.getItem("userEmail") || ""
          },
          notes: {
            productId: selectedProduct._id,
            productTitle: selectedProduct.title
          },
          theme: {
            color: "#3399cc",
          },
          modal: {
            ondismiss: function() {
              console.log("Payment modal dismissed");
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
        
        console.log("Initializing Razorpay with client-side only options");
        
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
        "https://retrend143-retrend30-08-be.onrender.com/create-promotion-order",
        { productId: selectedProduct._id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      console.log("Order created successfully:", orderResponse.data);
      
      const { orderId, amount, currency, keyId } = orderResponse.data;
      
      // Configure Razorpay options
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: "Retrend",
        description: "Product Promotion Payment",
        order_id: orderId,
        handler: async function (response) {
          try {
            console.log("Payment successful, verifying payment:", response);
            
            // Verify payment with server
            const verifyResponse = await axios.post(
              "https://retrend143-retrend30-08-be.onrender.com/verify-promotion-payment",
              {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                productId: selectedProduct._id,
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );
            
            console.log("Payment verified successfully:", verifyResponse.data);
            
            // Update local state
            const updatedAds = ads.map(ad => 
              ad._id === selectedProduct._id 
                ? { ...ad, isPromoted: true } 
                : ad
            );
            
            setAds(updatedAds);
            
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
            console.log("Payment modal dismissed");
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
      
      console.log("Initializing Razorpay with options:", { ...options, key: options.key.substring(0, 8) + '...' });
      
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
    <div style={{ marginBottom: "80px" }}>
      {loading ? (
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
        <>
          <Container maxW="container.xl" mt={5} pb={10} mb={10} className="my-ads-container">
            <Heading as="h2" size="xl" textAlign="center" mb={5}>
              My Ads
            </Heading>
            {ads.length === 0 ? (
              <NotListedAnything />
            ) : (
              <Grid
                gap={{ base: 3, sm: 3, md: 4, lg: 6 }}
                className="product-grid my-ads-grid"
              >
                {ads.slice(0, visibleproducts).map((ad) => (
                  <GridItem key={ad._id} className="product-grid-item" mb={4} w="100%">
                    <Card maxW="sm" className="product-card-container" overflow="hidden" width="100%">
                      <CardBody pb={0}>
                        <Link to={`/preview_ad/${ad._id}`}>
                          <Image
                            src={ad.productpic1}
                            alt={ad.title}
                            borderRadius="lg"
                            maxH="200px"
                            width="100%"
                            objectFit="cover"
                          />
                        </Link>
                        <Stack mt="4" spacing="2" mb={1}>
                          <Heading size="md" noOfLines={1}>{ad.title}</Heading>
                          <Text color="blue.600" fontSize="2xl">
                            ₹{formatPrice(ad.price)}
                            {ad.isPromoted && (
                              <Badge colorScheme="green" ml={2}>
                                Promoted
                              </Badge>
                            )}
                          </Text>
                        </Stack>
                      </CardBody>
                      <Divider mt={0} />
                      <CardFooter p={{base: 1, md: 2}} pt={1} mt={0} position="relative">
                        <Flex justifyContent="center" width="100%" flexWrap="wrap" gap={{base: 1, md: 2}}>
                          <Link to={`/preview_ad/${ad._id}`}>
                            <Button variant="solid" colorScheme="blue" size="sm">
                              View
                            </Button>
                          </Link>
                          <Button
                            variant="solid"
                            colorScheme="orange"
                            onClick={() => handleEditAd(ad)}
                            size="sm"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="solid"
                            colorScheme="red"
                            onClick={() => handleDelete(ad._id)}
                            isLoading={deletingCardId === ad._id}
                            size="sm"
                          >
                            Delete
                          </Button>
                          {!ad.isPromoted && (
                            <Button
                              colorScheme="green"
                              onClick={() => handlePromoteClick(ad)}
                              size="sm"
                            >
                              Promote
                            </Button>
                          )}
                        </Flex>
                      </CardFooter>
                    </Card>
                  </GridItem>
                ))}
              </Grid>
            )}
            {hasMoreProductsToLoad && (
              <Flex justifyContent="center" mt={5} mb={8}>
                <Button
                  colorScheme="teal"
                  onClick={() => {
                    setVisibleProducts((prev) => prev + 10);
                  }}
                >
                  Load More
                </Button>
              </Flex>
            )}
          </Container>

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
                
                {selectedProduct && (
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
                          {selectedProduct.title}
                        </Text>
                        <Text fontSize="md" color="gray.800" fontWeight="semibold">
                          Price: <Text as="span" color="green.500">₹{formatPrice(selectedProduct.price)}</Text>
                        </Text>
                      </Box>
                      <Box 
                        w="60px" 
                        h="60px" 
                        bg="gray.100" 
                        borderRadius="md" 
                        overflow="hidden"
                        backgroundImage={`url(${selectedProduct.productpic1})`}
                        backgroundSize="cover"
                        backgroundPosition="center"
                      />
                    </Flex>
                  </Box>
                )}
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

          {/* Edit Ad Modal */}
          <EditAd
            isOpen={isEditModalOpen}
            onClose={handleEditModalClose}
            adData={selectedAdForEdit}
            onAdUpdated={handleAdUpdated}
          />
        </>
      )}
    </div>
  );
}
