# Globassets API Integration Guide

This document explains how to integrate the Globassets frontend with your Django REST Framework backend.

## Backend API Base URL

The API base URL is configured via environment variable. Create a `.env` file in the project root:

```bash
VITE_API_BASE_URL=https://your-api-domain.com
```

Or for local development:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

## API Endpoints Integrated

The following backend endpoints from your Swagger schema are integrated:

### Authentication

- **POST** `/api/v1/auths/register` - User registration
  - Body: `{ email, first_name, last_name?, password, role: 'personal' | 'company' }`
  
- **POST** `/api/v1/auths/login` - User login
  - Body: `{ email, password }`
  - Returns: `{ access, refresh, email, role }`
  
- **POST** `/api/v1/auths/logout` - User logout (requires authentication)
  - Body: `{ refresh }`
  
- **POST** `/api/v1/auths/refresh` - Refresh access token
  - Body: `{ refresh }`
  - Returns: `{ access }`

### File Upload

- **POST** `/api/v1/generate_presigned_url` - Generate presigned URL for S3 upload
  - Body: `{ file_name, file_type, folder_name? }`
  - Returns: `{ upload_url, public_url, key }`

## Authentication Flow

1. **Registration**: User fills the registration form → API creates account → Auto-login
2. **Login**: User enters credentials → API returns JWT tokens → Tokens stored in localStorage
3. **Authenticated Requests**: Access token sent in Authorization header: `Bearer {token}`
4. **Token Refresh**: When access token expires, refresh token is used to get new access token
5. **Logout**: Refresh token is blacklisted on backend, tokens cleared from localStorage

## Token Storage

Tokens are stored in localStorage:
- `access_token` - JWT access token for API requests
- `refresh_token` - JWT refresh token for renewing access
- `user_email` - User's email address
- `user_role` - User's role (personal/company)

## Using the Auth Context

The `AuthContext` provides authentication functionality throughout the app:

```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, register, logout } = useAuth();
  
  // Check if user is logged in
  if (isAuthenticated) {
    console.log('User:', user.email, user.role);
  }
  
  // Login
  await login(email, password);
  
  // Register
  await register({
    email,
    first_name: 'John',
    last_name: 'Doe',
    password,
    role: 'personal'
  });
  
  // Logout
  await logout();
}
```

## API Helper Functions

The `src/lib/api.ts` file contains helper functions for API calls:

```typescript
import { api } from '@/lib/api';

// Login
const response = await api.login({ email, password });

// Register
await api.register({ email, first_name, last_name, password, role });

// Logout
await api.logout();

// Refresh token
const newAccessToken = await api.refreshToken();

// Generate presigned URL for file upload
const { upload_url, public_url, key } = await api.generatePresignedUrl(
  'image.jpg',
  'image/jpeg',
  'properties'
);
```

## CORS Configuration

Ensure your Django backend has CORS configured to allow requests from your frontend domain:

```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:8080",  # Vite dev server
    "https://your-frontend-domain.com",
]

CORS_ALLOW_CREDENTIALS = True
```

## Error Handling

All API functions throw errors that can be caught and displayed to users:

```typescript
try {
  await login(email, password);
  toast({ title: "Success", description: "Logged in successfully" });
} catch (error) {
  toast({
    title: "Error",
    description: error.message,
    variant: "destructive"
  });
}
```

## Next Steps

To extend the integration:

1. **Add Property Endpoints**: Create API functions for fetching, creating, updating properties
2. **Add Search**: Integrate property search with filters
3. **Add Favorites**: Allow users to save favorite properties
4. **Add Profile Management**: User profile updates
5. **Add Property Management**: CRUD operations for property owners

## Testing the Integration

1. Start your Django backend server
2. Configure the API URL in `.env`
3. Start the Vite dev server: `npm run dev`
4. Test registration and login flows
5. Check browser DevTools Network tab for API requests
6. Verify tokens are stored in localStorage

## Property Type Format Mapping

**CRITICAL**: The backend returns `property_type` in human-readable format (e.g., "HouseForRent") but requires slugified format for API endpoints (e.g., "houses-for-rent").

### Issue
When editing properties, you may encounter errors like:
```
PATCH /api/v1/properties/undefined/[property-id]/
```

### Solution
Always use the `propertyTypeToSlug` helper function from `src/lib/api.ts`:

```typescript
import { api, propertyTypeToSlug } from "@/lib/api";

// When creating or updating properties
const slug = propertyTypeToSlug(property.property_type);
await api.updateProperty(slug, propertyId, data);
```

### Format Mapping
| API Response Format | Required URL Format |
|---------------------|---------------------|
| HouseForRent        | houses-for-rent     |
| HouseForSale        | houses-for-sale     |
| Flatshare           | flatshares          |
| Land                | lands               |
| Shop                | shops               |

## Security Notes

- Never commit `.env` file to version control
- Use HTTPS in production
- Implement token refresh logic before expiration
- Clear sensitive data from localStorage on logout
- Validate and sanitize all user inputs
- Use environment variables for API URLs and secrets
