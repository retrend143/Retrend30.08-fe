import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  VStack,
  HStack,
  useToast,
  Box,
  Text,
  Select,
  Divider,
  Heading,
  Badge,
  Flex,
  Image,
  IconButton,
  InputGroup,
  InputRightElement,
  Icon,
} from "@chakra-ui/react";
import { CloseIcon, AddIcon, DragHandleIcon } from "@chakra-ui/icons";
import { FaUpload, FaTrash, FaArrowsAlt } from "react-icons/fa";
import PhotoUploadGrid from "../SellFormComponents/PhotoUploadGrid";
import { getCloudinaryUploadUrl, createCloudinaryUploadForm } from "../utils/cloudinaryConfig";
import { categories } from "../resources/Catagories";

const EditAd = ({ isOpen, onClose, adData, onAdUpdated }) => {
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const toast = useToast();
  const authToken = localStorage.getItem("authToken");

  // Initialize form data when adData changes
  useEffect(() => {
    if (adData) {
      console.log("=== EDIT AD INITIALIZATION ===");
      console.log("adData received:", adData);
      console.log("adData.ownerphone:", adData.ownerphone);
      console.log("adData.showMobileNumber:", adData.showMobileNumber);
      console.log("adData.showMobileNumber type:", typeof adData.showMobileNumber);
      console.log("adData._id:", adData._id);
      console.log("adData.id:", adData.id);
      
      setFormData({
        title: adData.title || "",
        description: adData.description || "",
        price: adData.price || "",
        subcatagory: adData.subcatagory || "",
        address: adData.address || [],
        propertyData: adData.propertyData || {},
        vehicleData: adData.vehicleData || {},
        categoryData: adData.categoryData || {},
        showCustomSubcategory: false, // Initialize custom subcategory state
        phone: adData.ownerphone || "",
        showMobileNumber: Boolean(adData.showMobileNumber), // Ensure it's a boolean
      });
      
      console.log("Form data initialized with phone:", adData.ownerphone || "");
      console.log("Form data initialized with showMobileNumber:", Boolean(adData.showMobileNumber));
      console.log("=== END EDIT AD INITIALIZATION ===");
      
      // Initialize uploaded files from existing images
      const existingImages = [];
      for (let i = 1; i <= 20; i++) {
        const imageKey = `productpic${i}`;
        if (adData[imageKey]) {
          existingImages.push({
            id: `existing_${i}`,
            file: adData[imageKey], // This will be a URL string
            imageUrl: adData[imageKey],
            isExisting: true,
            key: imageKey,
            index: i
          });
        }
      }
      setUploadedFiles(existingImages);
    }
  }, [adData]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Validate phone number (simple 10-digit validation)
  const validatePhone = (value) => {
    const trimmed = (value || "").replace(/\s+/g, "");
    const regex = /^[0-9]{10}$/;
    return regex.test(trimmed);
  };

  const handleAddressChange = (index, field, value) => {
    const newAddress = [...formData.address];
    if (!newAddress[index]) {
      newAddress[index] = {};
    }
    newAddress[index][field] = value;
    setFormData(prev => ({
      ...prev,
      address: newAddress
    }));
  };

  // Function to get available subcategories based on main category
  const getAvailableSubcategories = () => {
    if (!adData?.catagory) return [];
    
    const category = categories.find(cat => 
      cat.title.toLowerCase() === adData.catagory.toLowerCase()
    );
    
    return category ? category.items : [];
  };

  // Function to handle subcategory change
  const handleSubcategoryChange = (value) => {
    if (value === "custom") {
      // If custom is selected, show input field
      setFormData(prev => ({
        ...prev,
        subcatagory: "",
        showCustomSubcategory: true
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        subcatagory: value,
        showCustomSubcategory: false
      }));
    }
  };

  // Function to handle custom subcategory input
  const handleCustomSubcategoryChange = (value) => {
    setFormData(prev => ({
      ...prev,
      subcatagory: value
    }));
  };

  // Handle new file selection from PhotoUploadGrid
  const handleFileChange = (file) => {
    // Create a new image object for the new file
    setUploadedFiles(prev => {
      const newIndex = prev.length + 1;
      const newImage = {
        id: `new_${Date.now()}_${Math.random()}`,
        file: file,
        imageUrl: URL.createObjectURL(file),
        isExisting: false,
        key: `productpic${newIndex}`,
        index: newIndex
      };
      
      console.log("=== ADDING NEW IMAGE ===");
      console.log("Current files count:", prev.length);
      console.log("New image key:", newImage.key);
      console.log("New image index:", newImage.index);
      console.log("=== END ADDING NEW IMAGE ===");
      
      return [...prev, newImage];
    });
  };

  // Handle file removal from PhotoUploadGrid
  const handleFileRemove = (fileToRemove) => {
    setUploadedFiles(prev => {
      const filtered = prev.filter(file => file.id !== fileToRemove.id);
      
      // Update indexes for remaining files
      return filtered.map((file, index) => ({
        ...file,
        index: index + 1,
        key: `productpic${index + 1}`
      }));
    });
    
    // Clean up object URL if it's a new file
    if (!fileToRemove.isExisting) {
      URL.revokeObjectURL(fileToRemove.imageUrl);
    }
  };

  const handleSubmit = async () => {
    try {
      console.log("=== EDIT AD SUBMIT START ===");
      console.log("Initial formData:", formData);
      console.log("Initial adData:", adData);
      
      // Validate phone number if showMobileNumber is enabled
      if (formData.showMobileNumber && (!formData.phone || !validatePhone(formData.phone))) {
        toast({
          title: "Invalid Phone Number",
          description: "Please enter a valid 10-digit phone number.",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        return;
      }

      setIsLoading(true);
      setIsUploadingImage(true);
      
      // Process image uploads for new files
      console.log("=== IMAGE PROCESSING DEBUG ===");
      console.log("Total uploaded files:", uploadedFiles.length);
      console.log("Uploaded files:", uploadedFiles.map(f => ({ id: f.id, key: f.key, isExisting: f.isExisting, index: f.index })));
      
      const processedImages = [];
      
      for (let i = 0; i < uploadedFiles.length; i++) {
        const file = uploadedFiles[i];
        
        if (file.isExisting) {
          // Keep existing image URL
          processedImages.push({
            key: file.key,
            url: file.file // This is already a URL string
          });
        } else {
          // Upload new file to Cloudinary
          try {
            const formData = createCloudinaryUploadForm(file.file);
            
            const { data } = await axios.post(
              getCloudinaryUploadUrl(),
              formData,
              {
                headers: {
                  "Content-Type": "multipart/form-data",
                },
              }
            );
            
            processedImages.push({
              key: file.key,
              url: data.secure_url
            });
          } catch (error) {
            console.error(`Error uploading image ${i + 1}:`, error);
            toast({
              title: "Image Upload Failed",
              description: `Failed to upload image ${i + 1}. Please try again.`,
              status: "error",
              duration: 3000,
              isClosable: true,
            });
            return;
          }
        }
      }
      
      // Prepare the data to send - direct and simple
      const updateData = {
        title: formData.title,
        description: formData.description,
        price: formData.price,
        subcatagory: formData.subcatagory,
        address: formData.address,
        phone: formData.phone || "",
        showMobileNumber: formData.showMobileNumber,
        ownerphone: formData.phone || "",
      };
      
      console.log("=== MOBILE NUMBER DEBUG ===");
      console.log("formData.showMobileNumber:", formData.showMobileNumber);
      console.log("formData.phone:", formData.phone);
      console.log("updateData.phone:", updateData.phone);
      console.log("updateData.ownerphone:", updateData.ownerphone);
      console.log("updateData.showMobileNumber:", updateData.showMobileNumber);
      console.log("=== END MOBILE NUMBER DEBUG ===");

      // Clear all existing image fields first
      for (let i = 1; i <= 20; i++) {
        updateData[`productpic${i}`] = "";
      }
      
      // Add processed images in order
      console.log("=== FINAL IMAGE DATA ===");
      console.log("Processed images count:", processedImages.length);
      processedImages.forEach(image => {
        updateData[image.key] = image.url;
        console.log(`Setting ${image.key}:`, image.url);
      });
      console.log("=== END FINAL IMAGE DATA ===");

      // Add category-specific data if it exists
      if (Object.keys(formData.propertyData).length > 0) {
        updateData.propertyData = formData.propertyData;
      }
      if (Object.keys(formData.vehicleData).length > 0) {
        updateData.vehicleData = formData.vehicleData;
      }
      if (Object.keys(formData.categoryData).length > 0) {
        updateData.categoryData = formData.categoryData;
      }

      // Send PUT request to update the ad
      console.log("=== SENDING TO BACKEND ===");
      console.log("Final updateData:", JSON.stringify(updateData, null, 2));
      console.log("Image fields in updateData:", Object.keys(updateData).filter(key => key.startsWith('productpic')));
      console.log("=== END SENDING TO BACKEND ===");
      
      const response = await axios.put(
        `https://retrend143-retrend30-08-be.onrender.com/api/ads/${adData._id}`,
        updateData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      toast({
        title: "Ad Updated",
        description: "Your ad has been updated successfully!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      console.log("=== BACKEND RESPONSE ===");
      console.log("Response data:", response.data);
      console.log("Updated product:", response.data.product);
      console.log("Response product.ownerphone:", response.data.product.ownerphone);
      console.log("Response product.showMobileNumber:", response.data.product.showMobileNumber);
      console.log("Response product.showMobileNumber type:", typeof response.data.product.showMobileNumber);
      console.log("Response product.ownerphone type:", typeof response.data.product.ownerphone);
      console.log("=== END BACKEND RESPONSE ===");
      
      // Call the callback to refresh the ad data
      if (onAdUpdated) {
        console.log("=== CALLING ON AD UPDATED ===");
        console.log("Calling onAdUpdated with:", response.data.product);
        onAdUpdated(response.data.product);
      }

      onClose();
    } catch (error) {
      console.error("Error updating ad:", error);
      console.error("Error response:", error.response?.data);
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Failed to update ad. Please try again.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
      setIsUploadingImage(false);
    }
  };

  const renderPropertyFields = () => {
    if (!formData.propertyData || Object.keys(formData.propertyData).length === 0) {
      return null;
    }

    return (
      <Box>
        <Divider my={4} />
        <Heading size="sm" mb={3}>Property Details</Heading>
        <VStack spacing={3} align="stretch">
          {Object.entries(formData.propertyData).map(([key, value]) => {
            if (key === 'type') return null;
            
            const formattedKey = key.replace(/([A-Z])/g, ' $1')
              .replace(/^./, str => str.toUpperCase());
            
            return (
              <FormControl key={key}>
                <FormLabel>{formattedKey}</FormLabel>
                <Input
                  value={value || ""}
                  onChange={(e) => {
                    const newPropertyData = { ...formData.propertyData };
                    newPropertyData[key] = e.target.value;
                    setFormData(prev => ({
                      ...prev,
                      propertyData: newPropertyData
                    }));
                  }}
                />
              </FormControl>
            );
          })}
        </VStack>
      </Box>
    );
  };

  const renderVehicleFields = () => {
    if (!formData.vehicleData || Object.keys(formData.vehicleData).length === 0) {
      return null;
    }

    return (
      <Box>
        <Divider my={4} />
        <Heading size="sm" mb={3}>Vehicle Details</Heading>
        <VStack spacing={3} align="stretch">
          {Object.entries(formData.vehicleData).map(([key, value]) => {
            if (key === 'type') return null;
            
            const formattedKey = key.replace(/([A-Z])/g, ' $1')
              .replace(/^./, str => str.toUpperCase());
            
            return (
              <FormControl key={key}>
                <FormLabel>{formattedKey}</FormLabel>
                <Input
                  value={value || ""}
                  onChange={(e) => {
                    const newVehicleData = { ...formData.vehicleData };
                    newVehicleData[key] = e.target.value;
                    setFormData(prev => ({
                      ...prev,
                      vehicleData: newVehicleData
                    }));
                  }}
                />
              </FormControl>
            );
          })}
        </VStack>
      </Box>
    );
  };



  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent maxW="900px">
        <ModalHeader>
          <Flex align="center" justify="space-between">
            <Text>Edit Ad</Text>
            <Badge colorScheme="blue">{adData?.catagory}</Badge>
          </Flex>
        </ModalHeader>
        <ModalCloseButton />
        
        <ModalBody>
          <VStack spacing={4} align="stretch">
            {/* Basic Information */}
            <Box>
              <Heading size="sm" mb={3}>Basic Information</Heading>
              <VStack spacing={3} align="stretch">
                <FormControl isRequired>
                  <FormLabel>Title</FormLabel>
                  <Input
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Enter ad title"
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Description</FormLabel>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Enter ad description"
                    rows={4}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Price (₹)</FormLabel>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    placeholder="Enter price"
                    min={0}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Subcategory</FormLabel>
                  <Text fontSize="sm" color="gray.600" mb={2}>
                    Current Category: <Badge colorScheme="blue" variant="subtle">{adData?.catagory}</Badge>
                  </Text>
                  <Select
                    value={formData.subcatagory === "" && formData.showCustomSubcategory ? "custom" : formData.subcatagory}
                    onChange={(e) => handleSubcategoryChange(e.target.value)}
                    placeholder="Select subcategory"
                  >
                    {getAvailableSubcategories().map((subcategory) => (
                      <option key={subcategory} value={subcategory}>
                        {subcategory}
                      </option>
                    ))}
                    <option value="custom">Custom Subcategory</option>
                  </Select>
                  
                  {/* Show custom input field when custom is selected */}
                  {formData.showCustomSubcategory && (
                    <Input
                      mt={2}
                      value={formData.subcatagory}
                      onChange={(e) => handleCustomSubcategoryChange(e.target.value)}
                      placeholder="Enter custom subcategory"
                    />
                  )}
                  
                  {/* Help text */}
                  <Text fontSize="xs" color="gray.500" mt={1}>
                    Choose from predefined options or select "Custom Subcategory" to enter your own
                  </Text>
                </FormControl>
              </VStack>
            </Box>

            {/* Contact Information */}
            <Box>
              <Divider my={4} />
              <Heading size="sm" mb={3}>Contact Information</Heading>
              <VStack spacing={3} align="stretch">
                <FormControl>
                  <FormLabel>Show Mobile Number</FormLabel>
                  <Text fontSize="sm" color="gray.600" mb={2}>
                    If enabled, buyers can see your phone number
                  </Text>
                  <input
                    type="checkbox"
                    checked={formData.showMobileNumber}
                    onChange={(e) => handleInputChange('showMobileNumber', e.target.checked)}
                    style={{ marginRight: '8px' }}
                  />
                  <Text as="span" fontSize="sm">Show my number</Text>
                </FormControl>

                {formData.showMobileNumber && (
                  <FormControl>
                    <FormLabel>Phone Number</FormLabel>
                    <Input
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="Enter 10-digit phone number"
                      maxLength={15}
                    />
                    {formData.phone && !validatePhone(formData.phone) && (
                      <Text fontSize="sm" color="red.500" mt={1}>
                        Please enter a valid 10-digit phone number
                      </Text>
                    )}
                  </FormControl>
                )}
              </VStack>
            </Box>

            {/* Address Information */}
            {formData.address && formData.address.length > 0 && (
              <Box>
                <Divider my={4} />
                <Heading size="sm" mb={3}>Location</Heading>
                <VStack spacing={3} align="stretch">
                  {formData.address.map((addr, index) => (
                    <Box key={index} p={3} border="1px" borderColor="gray.200" borderRadius="md">
                      <Text fontSize="sm" fontWeight="medium" mb={2}>Address {index + 1}</Text>
                      <VStack spacing={2} align="stretch">
                        <Input
                          placeholder="Area"
                          value={addr.area || ""}
                          onChange={(e) => handleAddressChange(index, 'area', e.target.value)}
                        />
                        <Input
                          placeholder="City"
                          value={addr.city || ""}
                          onChange={(e) => handleAddressChange(index, 'city', e.target.value)}
                        />
                        <Input
                          placeholder="State"
                          value={addr.state || ""}
                          onChange={(e) => handleAddressChange(index, 'state', e.target.value)}
                        />
                        <Input
                          placeholder="Postcode"
                          value={addr.postcode || ""}
                          onChange={(e) => handleAddressChange(index, 'postcode', e.target.value)}
                        />
                      </VStack>
                    </Box>
                  ))}
                </VStack>
              </Box>
            )}

            {/* Category-specific fields */}
            {renderPropertyFields()}
            {renderVehicleFields()}

            {/* Images */}
            <Box>
              <Divider my={4} />
              <Heading size="sm" mb={3}>Images</Heading>
              
              <PhotoUploadGrid 
                onFileSelect={handleFileChange}
                onFileRemove={handleFileRemove}
                initialImages={uploadedFiles}
              />
              
              <Text fontSize="sm" color="gray.600" mt={3}>
                Upload up to 20 photos. The first image will be the main image.
              </Text>
            </Box>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button
            colorScheme="blue"
            onClick={handleSubmit}
            isLoading={isLoading}
            loadingText="Updating..."
          >
            Update Ad
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default EditAd;
