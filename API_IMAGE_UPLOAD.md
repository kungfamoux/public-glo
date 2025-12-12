# Image Upload Flow Documentation

## Overview
This document describes the image upload flow used for profile pictures and company logos in the Globasset platform.

## Two-Step Upload Process

### Step 1: Select Image (Local Preview)
When a user selects an image file:
1. File is validated (must be an image type)
2. Local preview is created using `URL.createObjectURL(file)`
3. User can change their selection or remove it
4. **No upload happens at this stage**

### Step 2: Upload to R2 Storage
When user clicks "Upload" button:
1. Generate presigned URL from backend
2. Upload file directly to R2 using presigned URL
3. Store the file key in form data
4. Update preview to use public URL

## API Endpoint: Generate Presigned URL

**Endpoint:** `POST /api/v1/generate_presigned_url/`

### Request Format

```json
{
  "bucket_name": "profile-pictures",
  "files": [
    {
      "file_name": "user-profile.jpg",
      "file_type": "image/jpeg"
    }
  ]
}
```

### Request Parameters

- **bucket_name** (string, required): The R2 bucket to upload to
  - For profile pictures: `"profile-pictures"`
  - For company logos: `"company-logos"`
  
- **files** (array, required): Array of file objects to upload
  - **file_name** (string, required): Original filename with extension
  - **file_type** (string, required): MIME type (e.g., "image/jpeg", "image/png")

### Response Format

```json
{
  "files": [
    {
      "file_name": "user-profile.jpg",
      "key": "profile-pictures/abc123-user-profile.jpg",
      "upload_url": "https://r2-bucket.cloudflare.com/presigned-upload-url",
      "public_url": "https://cdn.globassets.com/profile-pictures/abc123-user-profile.jpg"
    }
  ]
}
```

### Response Fields

- **file_name**: Original filename
- **key**: Unique storage key for the uploaded file (save this to database)
- **upload_url**: Presigned URL for uploading file to R2 (valid for limited time)
- **public_url**: Public URL to access the uploaded file

## Frontend Implementation Example

```typescript
// 1. File Selection - Show Preview Only
const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  // Validate file type
  if (!file.type.startsWith('image/')) {
    toast({ title: 'Invalid file type', variant: 'destructive' });
    return;
  }

  // Create local preview (no upload yet)
  const previewUrl = URL.createObjectURL(file);
  setImagePreview(previewUrl);
  setSelectedFile(file);
};

// 2. Upload - When User Clicks Upload Button
const handleImageUpload = async () => {
  if (!selectedFile) return;

  try {
    // Generate presigned URL
    const response = await api.generatePresignedUrl(
      [{ file_name: selectedFile.name, file_type: selectedFile.type }],
      'profile-pictures'
    );

    const uploadData = response.files[0];
    
    // Upload file to R2
    await api.uploadToR2(uploadData.upload_url, selectedFile);
    
    // Save the key to form data
    setFormData(prev => ({ ...prev, picture_key: uploadData.key }));
    
    // Update preview to public URL
    setImagePreview(uploadData.public_url);
    
    toast({ title: 'Image uploaded successfully' });
  } catch (error) {
    toast({ title: 'Upload failed', variant: 'destructive' });
  }
};
```

## Loading Existing Images

To display an existing uploaded image, use the stored key:

```typescript
const loadImage = async (key: string) => {
  try {
    const response = await api.generatePresignedUrl(
      [{ file_name: key, file_type: 'image/jpeg' }],
      'profile-pictures'
    );
    
    if (response.files && response.files[0]) {
      setImagePreview(response.files[0].public_url);
    }
  } catch (error) {
    console.error('Error loading image:', error);
  }
};
```

## Saving Profile Images to Backend

After successfully uploading to R2, save the key to the backend:

**Endpoint:** `POST /api/v1/save-profile-image/{key}/`

### Response Format

```json
{
  "view_image_url": "https://r2-presigned-get-url.cloudflare.com/...",
  "key": "media/profile-pictures/abc123-user-profile.jpg"
}
```

The `view_image_url` is a presigned GET URL (valid for 24 hours) that should be used to display the image in the UI.

## Property Image Viewing

Property images use the same presigned URL system as profile images:

1. **Storage**: Property images are stored in R2 with unique keys
2. **Database**: Only the `key` is stored in the PropertyImage model
3. **Viewing**: When displaying property images, the backend generates presigned GET URLs
4. **Expiration**: Presigned GET URLs are temporary (typically 24 hours) and must be regenerated when expired

The property detail and listing pages automatically handle fetching fresh presigned URLs from the backend when displaying images.

## Notes

- Presigned URLs are temporary and expire after a set time (upload URLs: 3 minutes, view URLs: 24 hours)
- Always validate file types before upload
- Store only the `key` in your database, not the full URL
- Use presigned GET URLs from the backend for displaying images in the UI
- Maximum file sizes and allowed types are enforced by the backend
