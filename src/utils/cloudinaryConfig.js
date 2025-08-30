/**
 * Cloudinary configuration utility
 */

// Cloudinary configuration
export const CLOUDINARY_CONFIG = {
  cloudName: 'dqqemwtic',
  uploadPreset: 'ml_default'  // This should be an unsigned upload preset configured in your Cloudinary console
};

// Helper function to get the Cloudinary upload URL
export const getCloudinaryUploadUrl = () => {
  return `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`;
};

// Helper function to create a Cloudinary upload form
export const createCloudinaryUploadForm = (file) => {
  const formData = new FormData();
  
  // For client-side uploads, we need to use the file object directly
  if (file instanceof File || file instanceof Blob) {
    formData.append('file', file);
  } 
  // Handle base64 images (often from canvas or image previews)
  else if (typeof file === 'string' && file.startsWith('data:')) {
    formData.append('file', file);
  }
  // Handle other cases
  else {
    console.warn('Unexpected file type for Cloudinary upload:', typeof file);
    formData.append('file', file);
  }
  
  // For unsigned uploads, we only need the upload_preset
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
  
  return formData;
};
