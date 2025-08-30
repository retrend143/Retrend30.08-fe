import React, { useState, useRef, useEffect } from "react";
import { useToast } from "@chakra-ui/react";
import "./PhotoUploadGrid.css";

const PhotoUploadGrid = ({ onFileSelect, onFileRemove, initialImages = [] }) => {
  const [uploadedImages, setUploadedImages] = useState([]);
  const fileInputRef = useRef(null);
  const idCounterRef = useRef(0);
  const toast = useToast();
  const MAX_IMAGES = 20;

  // Initialize with existing images if provided
  useEffect(() => {
    if (initialImages && initialImages.length > 0) {
      const existingImages = initialImages.map(img => ({
        id: img.id || `existing_${Date.now()}_${Math.random()}`,
        file: img.file,
        imageUrl: img.imageUrl,
        isExisting: true
      }));
      setUploadedImages(existingImages);
    }
  }, [initialImages]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    
    // Check if adding these files would exceed the limit
    if (uploadedImages.length + files.length > MAX_IMAGES) {
      toast({
        title: "Upload limit reached",
        description: `You can only upload a maximum of ${MAX_IMAGES} photos.`,
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      
      // Only take the number of files that would reach the limit
      const remainingSlots = MAX_IMAGES - uploadedImages.length;
      if (remainingSlots <= 0) return;
      
      files.splice(remainingSlots);
    }
    
    // Process each file
    files.forEach(file => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please upload only image files",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        return;
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload images smaller than 5MB",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        return;
      }
      
      // Create a preview URL
      const imageUrl = URL.createObjectURL(file);
      
      // Create a stable id for reliable deletion
      const id = `${Date.now()}_${idCounterRef.current++}`;
      
      // Add to state
      setUploadedImages(prev => [...prev, { id, file, imageUrl, isExisting: false }]);
      
      // Pass to parent component
      onFileSelect(file);
    });
    // Allow selecting the same file again later
    e.target.value = "";
  };

  const triggerFileInput = () => {
    // Clear the file input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    fileInputRef.current.click();
  };

  // Cleanup function to revoke object URLs when component unmounts
  useEffect(() => {
    return () => {
      uploadedImages.forEach(image => {
        // Only revoke URLs for new files, not existing ones
        if (!image.isExisting && image.imageUrl && image.imageUrl.startsWith('blob:')) {
          URL.revokeObjectURL(image.imageUrl);
        }
      });
    };
  }, [uploadedImages]);

  // Function to clear all images (useful for form reset)
  const clearAllImages = () => {
    uploadedImages.forEach(image => {
      // Only revoke URLs for new files
      if (!image.isExisting && image.imageUrl && image.imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(image.imageUrl);
      }
    });
    setUploadedImages([]);
  };
  
  // Simple direct function to delete an image
  const removeImage = (id) => {
    console.log("Removing image with id:", id);
    setUploadedImages((currentImages) => {
      const imageToRemove = currentImages.find((img) => img.id === id);
      if (imageToRemove) {
        console.log("Found image to remove:", imageToRemove);
        
        // Only revoke URLs for new files
        if (!imageToRemove.isExisting && imageToRemove.imageUrl && imageToRemove.imageUrl.startsWith('blob:')) {
          URL.revokeObjectURL(imageToRemove.imageUrl);
        }
        
        // Notify parent component about file removal
        if (onFileRemove) {
          onFileRemove(imageToRemove.file || imageToRemove);
        }
      }
      const newImages = currentImages.filter((img) => img.id !== id);
      console.log("New images array length:", newImages.length);
      return newImages;
    });
  };



  // Camera icon SVG for the first cell
  const CameraIcon = () => (
    <svg width="40px" height="40px" viewBox="0 0 24 24" fill="#000">
      <path d="M20 5h-3.17L15 3H9L7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-5 11.5c-2.48 0-4.5-2.02-4.5-4.5s2.02-4.5 4.5-4.5 4.5 2.02 4.5 4.5-2.02 4.5-4.5 4.5z"/>
    </svg>
  );

  // Camera icon SVG for placeholders
  const PlaceholderIcon = () => (
    <svg width="36px" height="36px" viewBox="0 0 24 24" fill="#aaa">
      <path d="M20 5h-3.17L15 3H9L7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-5 11.5c-2.48 0-4.5-2.02-4.5-4.5s2.02-4.5 4.5-4.5 4.5 2.02 4.5 4.5-2.02 4.5-4.5 4.5z"/>
      <circle cx="15" cy="12" r="4.5" fill="none"/>
    </svg>
  );
  


  // Always show all images by default
  const displayedImages = uploadedImages;
  
  // Calculate how many placeholders to show
  const placeholdersToShow = Math.min(MAX_IMAGES - uploadedImages.length, 20);
  
  return (
    <div className="photo-upload-grid">
      <div className="photo-upload-title">UPLOAD UP TO 20 PHOTOS</div>
      
      <div className="photo-grid">
        {/* Display all uploaded images */}
        {displayedImages.map((image, index) => (
          <div key={image.id} className="photo-grid-item">
            <div className="image-container">
              <img
                src={image.imageUrl}
                alt={`Uploaded image ${index + 1}`}
                className="uploaded-image"
              />
              <div 
                className="delete-button"
                onClick={() => {
                  console.log("Delete button clicked for image:", image.id);
                  removeImage(image.id);
                }}
              >
                <span className="delete-x">×</span>
              </div>
            </div>
          </div>
        ))}



        {/* Show placeholders */}
        {Array.from({ length: placeholdersToShow }).map((_, index) => (
          <div
            key={`placeholder-${index}`}
            className={`photo-grid-item placeholder-item ${
              index === 0 ? 'add-photo-item' : ''
            }`}
            onClick={triggerFileInput}
          >
            <div>
              {index === 0 ? (
                <>
                  <CameraIcon />
                  <div className="add-photo-text">Add Photo</div>
                </>
              ) : (
                <PlaceholderIcon />
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="upload-controls">
        <span className="photo-count">{uploadedImages.length}/{MAX_IMAGES} photos</span>
      </div>
      
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        ref={fileInputRef}
        className="file-input"
      />
    </div>
  );
};

export default PhotoUploadGrid;
