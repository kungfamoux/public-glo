# Dashboard API Specification

This document outlines the API endpoints used by the Globassets dashboard frontend.

## 🔴 NEW: Admin Endpoints

### Admin User Dashboard (Unified)
**Endpoint:** `GET /api/v1/custom_admin/user-dashboard/`
**Authentication:** Required (Admin only)

Returns a paginated list of all users (both personal and company) with their profile information in a unified format.

**Query Parameters:**
- `profile_type` (optional): Filter by profile type - "personal" or "company"
- `state` (optional): Filter by state UUID
- `page` (optional): Page number (default: 1)
- `page_size` (optional): Number of results per page (default: 20)

**Response Structure:**
```json
{
  "count": 2,
  "page": 1,
  "page_size": 20,
  "results": [
    {
      "user": {
        "id": "497f6eca-6276-4993-bfeb-53cbbbba6f08",
        "username": "john_doe",
        "email": "john@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "role": "personal"
      },
      "profile_type": "personal",
      "profile": {
        "gender": "male",
        "bio": "Software developer from Lagos",
        "state": "Lagos",
        "address": "123 Victoria Island",
        "date_of_birth": "1990-01-01",
        "image_key": "personal/497f6eca-profile.jpg",
        "facebook_url": "https://www.facebook.com/john.doe",
        "x_url": "https://x.com/john_doe",
        "linkedin_url": "https://www.linkedin.com/in/john-doe/",
        "tiktok_url": "https://www.tiktok.com/@john_doe",
        "instagram_url": "https://www.instagram.com/john_doe"
      }
    },
    {
      "user": {
        "id": "9e2f1a3b-8e97-4f34-b1d8-a1b2c3d4e5f6",
        "username": "acme_corp",
        "email": "contact@acme.com",
        "first_name": "Acme",
        "last_name": "Corp",
        "role": "company"
      },
      "profile_type": "company",
      "profile": {
        "company_name": "Acme Corporation",
        "description": "Leading provider of business solutions",
        "website": "https://www.acme.com",
        "address": "456 Corporate Ave, Lagos",
        "image_key": "company/9e2f1a3b-logo.jpg",
        "facebook_url": "https://www.facebook.com/acme.corp",
        "x_url": "https://x.com/acme_corp",
        "linkedin_url": "https://www.linkedin.com/company/acme-corp/",
        "tiktok_url": "https://www.tiktok.com/@acme_corp",
        "instagram_url": "https://www.instagram.com/acme_corp"
      }
    }
  ]
}
```

---

### Admin Dashboard Overview
**Endpoint:** `GET /api/v1/custom_admin/admin-dashboard-overview/`
**Authentication:** Required (Admin only)

Returns aggregated statistics for admin dashboard.

**Response:**
```json
{
  "total_properties": 150,
  "active_listings": 120,
  "verified_properties": 100,
  "pending_verification": 20,
  "total_personal_users": 85,
  "total_company_users": 15,
  "properties_by_type": {
    "houses_for_rent": 45,
    "houses_for_sale": 30,
    "lands": 25,
    "flatshares": 35,
    "shops": 15
  }
}
```

### List All Users (Admin)
**Endpoint:** `GET /api/v1/users/personal-profile/`
**Query Parameters:**
- `state` (optional): Filter by state UUID
- (Separate endpoint for company profiles)

**Response:** Array of personal profiles with user data

**Endpoint:** `GET /api/v1/users/company-profile/`
**Query Parameters:**
- `state` (optional): Filter by state UUID

**Response:** Array of company profiles with user data

### Get User's Properties
**Endpoint:** `GET /api/v1/properties/browse/?owner={username}`
**Authentication:** Required (Admin only)

**Description:** Fetches all properties owned by a specific user (identified by username).

**Response:** Array of properties (not paginated)

```json
[
  {
    "id": "property-uuid",
    "state": {
      "id": "state-uuid",
      "name": "Rivers",
      "capital_name": "Port Harcourt"
    },
    "region": {
      "id": "region-uuid",
      "name": "Trans Amadi",
      "state": { ... }
    },
    "images": [
      {
        "id": "image-uuid",
        "presigned_url": "https://...",
        "is_cover": false,
        "property_obj": "property-uuid",
        "key": "media/property-images/..."
      }
    ],
    "owner": {
      "id": "user-uuid",
      "username": "john_doe",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "personal"
    },
    "property_type": "Shop",
    "created_at": "2025-11-17T16:37:10.260015+01:00",
    "updated_at": "2025-11-19T10:54:13.596343+01:00",
    "name": "Property Name",
    "address": "Full Address",
    "is_verified": false,
    "is_active": false,
    "lister_role": "realtor",
    "phone": "+2348167379453",
    "size": "3.00",
    "rent": "100000.00"
  }
]
```

**Note:** The response is a direct array, not a paginated object with `count`, `page`, `results`.

### Toggle Property Active Status
**Endpoint:** `PATCH /api/v1/properties/browse/{id}/`
**Authentication:** Required (Admin only)

**Description:** Toggles a property's active status. When a property is inactive, it won't be shown in public listings.

**Request Body:**
```json
{
  "is_active": true  // or false
}
```

**Response:** Updated property object with new `is_active` status
```json
{
  "id": "property-uuid",
  "property_type": "HouseForRent",
  "name": "Property Name",
  "is_active": true,
  "is_verified": false,
  "updated_at": "2025-01-24T10:30:00Z"
}
```

### Delete Property (Admin)
**Endpoint:** `DELETE /api/v1/properties/{property_type}/{id}/`
**Authentication:** Required (Admin only)

**Description:** Permanently deletes a property from the system.

**Note:** Requires property_type slug (use `propertyTypeToSlug()` helper)
- Examples: `houses-for-rent`, `houses-for-sale`, `flatshares`, `lands`, `shops`

**Response:** 204 No Content on success

## ⚠️ CRITICAL: Owner Field Requirement

**ALL property GET endpoints MUST include the `owner` field** in the response. The owner object is essential for:

1. **Realtor page filtering** - Route `/realtor/{username}` requires `property.owner.username` to filter properties
2. **Property details display** - Shows who owns/lists the property
3. **Contact information** - Enables users to reach property owners
4. **Dashboard management** - Shows property ownership in user dashboards

### Endpoints That MUST Include Owner:
- ✅ `GET /properties/browse/` - Public property listing
- ✅ `GET /api/v1/properties/mine/all/` - User's properties (authenticated)
- ✅ `GET /api/v1/properties/{property_type}/{property_id}/` - Single property details
- ✅ `GET /api/v1/properties/owner/{ownerUsername}/` - Realtor properties

### Owner Object Structure:
```json
"owner": {
  "id": "user-uuid",
  "username": "john_realtor",     // REQUIRED for realtor routes
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",              // Optional
  "role": "personal"               // "personal" or "company"
}
```

## ⚠️ CRITICAL: Property Type Format Mapping

**The API returns `property_type` in a different format than what endpoints require.**

### The Issue:
- **API Response Format**: Returns property types in PascalCase (e.g., `"HouseForRent"`, `"HouseForSale"`)
- **Endpoint URL Format**: Requires slugified format (e.g., `"houses-for-rent"`, `"houses-for-sale"`)

### Impact:
Without proper format conversion, API calls will fail with URLs like:
```
PATCH /api/v1/properties/undefined/[property-id]/
```

### Solution:
Use the `propertyTypeToSlug()` helper function from `src/lib/api.ts`:

```typescript
import { propertyTypeToSlug } from "@/lib/api";

// Example: Editing a property
const property = await api.getPropertyById(id);
// property.property_type = "HouseForRent"

const slug = propertyTypeToSlug(property.property_type);
// slug = "houses-for-rent"

await api.updateProperty(slug, id, data);
```

### Format Mapping Table:
| API Response (`property_type`) | Required URL Slug |
|--------------------------------|-------------------|
| `HouseForRent`                 | `houses-for-rent` |
| `HouseForSale`                 | `houses-for-sale` |
| `Flatshare`                    | `flatshares`      |
| `Land`                         | `lands`           |
| `Shop`                         | `shops`           |

### Affected Endpoints:
- `POST /api/v1/properties/{property_type}/` - Create property
- `PATCH /api/v1/properties/{property_type}/{id}/` - Update property
- `DELETE /api/v1/properties/{property_type}/{id}/` - Delete property
- `GET /api/v1/properties/{property_type}/mine/` - Get user's properties by type

---

## Base URL
```
https://globassets.com/api/v1
```

## Authentication
All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## Browse Properties (Public)

### Get All Properties
Fetch all public properties without authentication.

**Endpoint:** `GET /properties/browse/`

**⚠️ IMPORTANT - Owner Field Required:**
This endpoint MUST include the `owner` field in each property object for the following features to work:
- Realtor page filtering (`/realtor/{username}`)
- Property ownership display
- Owner contact information

**Response:**
```json
[
  {
    "id": "uuid",
    "property_type": "HouseForRent|HouseForSale|Flatshare|Land|Shop",
    "name": "Property Name",
    "address": "Full Address",
    "state": {
      "id": "uuid",
      "name": "Lagos"
    },
    "region": {
      "id": "uuid", 
      "name": "Lekki"
    },
    "images": [
      {
        "id": "uuid",
        "url": "https://...",
        "is_cover": true,
        "property": "property-uuid",
        "created_at": "2025-01-15T10:30:00Z",
        "updated_at": "2025-01-15T10:30:00Z"
      }
    ],
    "owner": {
      "id": "user-uuid",
      "username": "john_realtor",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Smith",
      "role": "personal"
    },
    "is_verified": true,
    "lister_role": "realtor",
    "price": "50000000.00",  // For HouseForSale, Land, Shop
    "rent": "1200000.00"      // For HouseForRent, Flatshare
  }
]
```

---

**Note on Images:**
All properties include an `images` array containing `PropertyImage` objects with the following structure:
- `id`: UUID of the image
- `url`: Full URL to the image on R2 storage (use this to display images)
- `is_cover`: Boolean indicating if this is the cover/main image
- `property`: UUID of the associated property
- `created_at`: Image creation timestamp
- `updated_at`: Image update timestamp

To display property images, use `property.images[0].url` for the first/cover image.

**Note on Owner Field:**
The `owner` object contains:
- `id`: User UUID
- `username`: Username (REQUIRED for realtor page routes like `/realtor/{username}`)
- `email`: User email
- `first_name`: User's first name
- `last_name`: User's last name (optional)
- `role`: Account role ("personal" or "company")

---

## Location Management

### 1. States List with Search
**Endpoint:** `GET /api/v1/locations/states/`
**Query Parameters:**
- `search` (optional): Filter states by name

**Response:**
```json
[
  {
    "id": "state-uuid-1",
    "name": "Lagos",
    "code": "LA"
  },
  {
    "id": "state-uuid-2",
    "name": "Abuja",
    "code": "AB"
  }
]
```

### 2. Regions by State
**Endpoint:** `GET /api/v1/locations/states/{state_id}/regions/`

**Response:**
```json
[
  {
    "id": "region-uuid-1",
    "name": "Ikeja",
    "state_id": "state-uuid-1"
  },
  {
    "id": "region-uuid-2",
    "name": "Victoria Island",
    "state_id": "state-uuid-1"
  }
]
```

### 3. Create New Region
**Endpoint:** `POST /api/v1/locations/states/{state_id}/regions/`

**Request Body:**
```json
{
  "name": "Ikorodu"
}
```

**Response:**
```json
{
  "id": "region-uuid-3",
  "name": "Ikorodu",
  "state_id": "state-uuid-1",
  "created_at": "2025-01-15T10:30:00Z"
}
```

**Notes:**
- This endpoint allows users to add regions that don't exist in the system
- Should validate that the region name doesn't already exist for that state (case-insensitive)
- Region name should be trimmed and sanitized

### 4. Property Features List
**Endpoint:** `GET /api/v1/properties/features/`

**Response:**
```json
[
  {
    "id": "feature-uuid-1",
    "name": "Parking",
    "code": "parking"
  },
  {
    "id": "feature-uuid-2",
    "name": "Swimming Pool",
    "code": "pool"
  },
  {
    "id": "feature-uuid-3",
    "name": "Gym",
    "code": "gym"
  },
  {
    "id": "feature-uuid-4",
    "name": "Security",
    "code": "security"
  },
  {
    "id": "feature-uuid-5",
    "name": "Generator",
    "code": "generator"
  },
  {
    "id": "feature-uuid-6",
    "name": "Balcony",
    "code": "balcony"
  },
  {
    "id": "feature-uuid-7",
    "name": "Air Conditioning",
    "code": "ac"
  },
  {
    "id": "feature-uuid-8",
    "name": "WiFi",
    "code": "wifi"
  },
  {
    "id": "feature-uuid-9",
    "name": "Furnished",
    "code": "furnished"
  },
  {
    "id": "feature-uuid-10",
    "name": "Kitchen",
    "code": "kitchen"
  },
  {
    "id": "feature-uuid-11",
    "name": "Laundry",
    "code": "laundry"
  },
  {
    "id": "feature-uuid-12",
    "name": "TV",
    "code": "tv"
  },
  {
    "id": "feature-uuid-13",
    "name": "Heating",
    "code": "heating"
  },
  {
    "id": "feature-uuid-14",
    "name": "Garden",
    "code": "garden"
  },
  {
    "id": "feature-uuid-15",
    "name": "Gated Estate",
    "code": "gate"
  },
  {
    "id": "feature-uuid-16",
    "name": "CCTV",
    "code": "cctv"
  },
  {
    "id": "feature-uuid-17",
    "name": "24/7 Electricity",
    "code": "electricity"
  }
]
```

**Notes:**
- Features are applicable to: HouseForRent, HouseForSale, and Flatshare
- Each feature has a unique `code` that maps to an icon in the frontend:
  - `parking` → Car icon
  - `pool` → Waves icon
  - `gym` → Dumbbell icon
  - `security` → Shield icon
  - `generator` → Zap icon
  - `balcony` → Home icon
  - `ac` → Wind icon
  - `wifi` → WiFi icon
  - `furnished` → Armchair icon
  - `kitchen` → Utensils icon
  - `laundry` → Washing Machine icon
  - `tv` → TV icon
  - `heating` → Flame icon
  - `garden` → Tree icon
  - `gate` → Lock icon
  - `cctv` → Camera icon
  - `electricity` → Lightbulb icon
- When creating/updating properties, send selected feature IDs in the `feature_ids` array field
- The frontend dynamically fetches and displays features with their associated icons

### 5. Room Types List
**Endpoint:** `GET /api/v1/properties/room-types/`

**Note:** Room types are handled client-side with these IDs:
- `one_room` → "One Room"
- `self_contained` → "Self Contained"
- `one_bedroom` → "One Bedroom"
- `two_bedrooms` → "Two Bedrooms"
- `three_bedrooms` → "Three Bedrooms"

The frontend sends these IDs in the `room_type_id` field when creating properties.

### 6. Create Property (Enhanced)

When creating properties, the following fields can now be included:

**For HouseForRent, HouseForSale, and Flatshare:**
```json
{
  "address": "123 Main St",
  "state_id": "state-uuid-1",
  "region_id": "region-uuid-1",
  "room_type_id": "three_bedrooms",
  "rent": "250000.00",
  "feature_ids": ["feature-uuid-1", "feature-uuid-2"],
  "lister_role": "landlord"
}
```

**Sample Response:**
```json
{
  "id": "04e2f904-f38c-46e9-a3b5-fe5bed65de8f",
  "property_type": "HouseForRent",
  "name": "Luxury 3 Bedroom Apartment",
  "address": "123 Main St",
  "state": {
    "id": "state-uuid-1",
    "name": "Lagos",
    "code": "LA"
  },
  "region": {
    "id": "region-uuid-1",
    "name": "Lekki",
    "state_id": "state-uuid-1"
  },
  "room_type": {
    "id": "three_bedrooms",
    "name": "Three Bedrooms"
  },
  "rent": "250000.00",
  "bedrooms": 3,
  "bathrooms": 2,
  "size": "120",
  "description": "Beautiful apartment with modern amenities",
  "features": [
    {
      "id": "feature-uuid-1",
      "name": "Parking",
      "code": "parking"
    },
    {
      "id": "feature-uuid-2",
      "name": "Swimming Pool",
      "code": "pool"
    }
  ],
  "images": [],
  "lister_role": "landlord",
  "owner": {
    "id": "user-uuid",
    "username": "john_doe",
    "email": "john@example.com"
  },
  "is_verified": false,
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-15T10:30:00Z"


**Notes:**
- `feature_ids` is optional and should be an array of feature UUIDs
- Backend validates that all feature IDs exist before saving
- When returning property data, the full feature objects are included (not just IDs)
- Property includes owner information with username field for realtor pages

## Dashboard Endpoints

### 1. Dashboard Overview: `/api/v1/dashboard/`

**Method:** GET  
**Authentication:** Required (JWT)

**Response Structure:**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role": "personal"
  },
  "stats": {
    "total_properties": 15,
    "active_listings": 12,
    "verified_properties": 10,
    "pending_verification": 2,
    "total_views": 1250,
    "properties_by_type": {
      "houses_for_rent": 5,
      "houses_for_sale": 3,
      "lands": 2,
      "flatshares": 3,
      "shops": 2
    }
  },
  "recent_properties": [
    {
      "id": "650e8400-e29b-41d4-a716-446655440001",
      "property_type": "HouseForRent",
      "name": "Modern 3 Bedroom Apartment",
      "address": "123 Main St, Lekki, Lagos",
      "state": {
        "id": "state-uuid",
        "name": "Lagos"
      },
      "region": {
        "id": "region-uuid",
        "name": "Lekki"
      },
      "price_or_rent": "250000.00",
      "is_verified": true,
      "cover_image": "https://example.com/images/property1.jpg",
      "created_at": "2025-01-15T10:30:00Z"
    }
  ],
  "quick_actions": {
    "can_upload": true,
    "allowed_property_types": [
      "houses-for-rent",
      "houses-for-sale",
      "lands",
      "flatshares",
      "shops"
    ]
  }
}
```

### 2. Aggregated User Properties: `/api/v1/properties/mine/all/`

**Method:** GET  
**Authentication:** Required (JWT)

**Query Parameters:**
- `property_type` (optional): Filter by specific type (houses-for-rent, houses-for-sale, lands, flatshares, shops)
- `is_verified` (optional): Filter by verification status (true/false)
- `page` (optional): Page number for pagination
- `page_size` (optional): Number of items per page

**⚠️ IMPORTANT - Owner Field Required:**
This endpoint MUST include the `owner` field in each property object. The dashboard needs this for property management and display.

**Response Structure:**
```json
{
  "count": 15,
  "next": "https://api.globassets.com/api/v1/properties/mine/all/?page=2",
  "previous": null,
  "results": [
    {
      "id": "650e8400-e29b-41d4-a716-446655440001",
      "property_type": "HouseForRent",
      "name": "Modern 3 Bedroom Apartment",
      "address": "123 Main St, Lekki, Lagos",
      "state": {
        "id": "state-uuid",
        "name": "Lagos",
        "capital_name": "Ikeja"
      },
      "region": {
        "id": "region-uuid",
        "name": "Lekki"
      },
      "price_or_rent": "250000.00",
      "is_verified": true,
      "lister_role": "landlord",
      "owner": {
        "id": "user-uuid",
        "username": "john_landlord",
        "email": "john@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "role": "personal"
      },
      "images": [
        {
          "id": "image-uuid",
          "url": "https://example.com/images/property1.jpg",
          "is_cover": true,
          "property": "property-uuid",
          "created_at": "2025-01-15T10:30:00Z",
          "updated_at": "2025-01-15T10:30:00Z"
        }
      ],
      "room_type": {
        "id": "room-type-uuid",
        "name": "3 Bedroom"
      },
      "features": [
        {
          "id": "feature-uuid",
          "name": "Parking",
          "code": "parking"
        },
        {
          "id": "feature-uuid-2",
          "name": "Swimming Pool",
          "code": "pool"
        }
      ],
      "created_at": "2025-01-15T10:30:00Z",
      "updated_at": "2025-01-16T14:20:00Z"
    },
    {
      "id": "650e8400-e29b-41d4-a716-446655440002",
      "property_type": "Land",
      "name": "Prime Commercial Land",
      "address": "Plot 45, Victoria Island, Lagos",
      "state": {
        "id": "state-uuid",
        "name": "Lagos"
      },
      "region": {
        "id": "region-uuid-2",
        "name": "Victoria Island"
      },
      "price_or_rent": "50000000.00",
      "is_verified": false,
      "lister_role": "realtor",
      "owner": {
        "id": "user-uuid-2",
        "username": "jane_realtor",
        "email": "jane@example.com",
        "first_name": "Jane",
        "last_name": "Smith",
        "role": "company"
      },
      "images": [
        {
          "id": "image-uuid",
          "url": "https://example.com/images/land1.jpg",
          "is_cover": true,
          "property": "property-uuid",
          "created_at": "2025-01-10T08:15:00Z",
          "updated_at": "2025-01-10T08:15:00Z"
        }
      ],
      "size": "2.00",
      "created_at": "2025-01-10T08:15:00Z",
      "updated_at": "2025-01-10T08:15:00Z"
    }
  ],
  "summary": {
    "total_count": 15,
    "by_type": {
      "houses_for_rent": 5,
      "houses_for_sale": 3,
      "lands": 2,
      "flatshares": 3,
      "shops": 2
    },
    "verified_count": 10,
    "unverified_count": 5
  }
}
```

## Field Descriptions

### Dashboard Endpoint

- **user**: Current authenticated user information
  - `role`: Either "personal" or "company"

- **stats**: Aggregated statistics
  - `total_properties`: Total number of properties owned by user
  - `active_listings`: Properties currently active
  - `verified_properties`: Properties that have been verified
  - `pending_verification`: Properties awaiting verification
  - `total_views`: Total views across all properties (optional)
  - `properties_by_type`: Breakdown by property category

- **recent_properties**: Array of most recently created properties (limit to 5-10)
  - Simplified property objects with essential fields only

- **quick_actions**: Context-aware actions
  - `can_upload`: Boolean indicating if user can upload more properties
  - `allowed_property_types`: Array of property types the user can create based on their role

### Properties Mine Endpoint

- **Pagination**: Standard Django REST Framework pagination
- **price_or_rent**: Unified field showing either price or rent depending on property type
- **summary**: Additional metadata about the result set

## Implementation Notes

### For Personal Accounts
- Include all property types in `allowed_property_types`
- Show lister_role selection during upload (landlord/realtor)

### For Company Accounts
- Restrict `allowed_property_types` to: ["houses-for-rent", "houses-for-sale", "lands", "shops"]
- Skip lister_role selection (set to null)

### Property Type Mapping
Use these property_type discriminators consistently:
- `HouseForRent` → `/api/v1/properties/houses-for-rent/`
- `HouseForSale` → `/api/v1/properties/houses-for-sale/`
- `Flatshare` → `/api/v1/properties/flatshares/`
- `Land` → `/api/v1/properties/lands/`
- `Shop` → `/api/v1/properties/shops/`

**Critical Implementation Notes:**
- DELETE operations MUST use the correct property type slug in the endpoint
- Frontend maps `property.property_type` to the correct slug before making API calls
- Example: For a property with `property_type: "HouseForRent"`, use endpoint `DELETE /api/v1/properties/houses-for-rent/{id}/`
- EDIT operations constraint: Property type selection step is disabled/hidden when editing existing properties - users cannot change property type

### Optimization Tips

1. **Use select_related and prefetch_related** for nested objects (state, region, images, features)
2. **Add database indexes** on frequently queried fields (owner, property_type, is_verified, created_at)
3. **Implement caching** for dashboard stats (Redis recommended)
4. **Add API throttling** to prevent abuse
5. **Consider adding filters** for date ranges, price ranges, and location

## Frontend Integration

The React frontend expects these endpoints and will:
1. Call `/api/v1/dashboard/` on dashboard load for overview
2. Call `/api/v1/properties/mine/all/` for property management page
3. Use property type-specific endpoints following pattern `/api/v1/properties/{type}/{id}/` for operations
4. Handle pagination automatically
5. Display properties in responsive grid layouts
6. Support search and filtering client-side

**Realtor Page Integration:**
- Endpoint: `GET /api/v1/properties/owner/{ownerUsername}/`
- The realtor username is displayed from the route parameter and property owner data
- If the API response doesn't include `owner.username`, please add it to the property serializer
- Frontend displays: `@{ownerUsername}` as the realtor profile heading

## Example Django View Implementation

```python
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Count

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_overview(request):
    user = request.user
    
    # Get all user properties
    properties = Property.objects.filter(owner=user)
    
    # Calculate stats
    stats = {
        'total_properties': properties.count(),
        'active_listings': properties.filter(is_active=True).count(),
        'verified_properties': properties.filter(is_verified=True).count(),
        'pending_verification': properties.filter(is_verified=False).count(),
        'properties_by_type': {
            'houses_for_rent': HouseForRent.objects.filter(owner=user).count(),
            'houses_for_sale': HouseForSale.objects.filter(owner=user).count(),
            'lands': Land.objects.filter(owner=user).count(),
            'flatshares': Flatshare.objects.filter(owner=user).count(),
            'shops': Shop.objects.filter(owner=user).count(),
        }
    }
    
    # Get recent properties
    recent_properties = properties.order_by('-created_at')[:5]
    
    # Determine allowed types based on role
    allowed_types = ['houses-for-rent', 'houses-for-sale', 'lands', 'shops'] \
        if user.role == 'company' \
        else ['houses-for-rent', 'houses-for-sale', 'lands', 'flatshares', 'shops']
    
    return Response({
        'user': {
            'id': user.id,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role,
        },
        'stats': stats,
        'recent_properties': PropertySerializer(recent_properties, many=True).data,
        'quick_actions': {
            'can_upload': True,
            'allowed_property_types': allowed_types
        }
    })
```

---

## Image Upload Flow

The property upload process includes an integrated image upload workflow using Cloudflare R2 storage.

### Step-by-Step Process

#### 1. Generate Presigned URLs

**Endpoint:** `POST /api/v1/generate_presigned_url`

**Request:**
```json
{
  "files": [
    {
      "file_name": "property-image-1.jpg",
      "file_type": "image/jpeg"
    },
    {
      "file_name": "property-image-2.jpg",
      "file_type": "image/jpeg"
    }
  ],
  "folder_name": "property-images"
}
```

**Response:**
```json
[
  {
    "file_name": "property-image-1.jpg",
    "upload_url": "https://r2.cloudflare.com/presigned/...",
    "public_url": "https://cdn.globassets.com/property-images/unique-id-1.jpg",
    "key": "property-images/unique-id-1.jpg"
  },
  {
    "file_name": "property-image-2.jpg",
    "upload_url": "https://r2.cloudflare.com/presigned/...",
    "public_url": "https://cdn.globassets.com/property-images/unique-id-2.jpg",
    "key": "property-images/unique-id-2.jpg"
  }
]
```

#### 2. Upload to R2 (Direct)

For each file, make a direct PUT request to the `upload_url`:

**Request:**
```
PUT <upload_url>
Content-Type: image/jpeg

<binary file data>
```

**Note:** This bypasses the backend and uploads directly to Cloudflare R2.

#### 3. Create Property with Images

**Endpoint:** `POST /api/v1/properties/{property-type}/`

Create the property with all details including image keys.

**Request:**
```json
{
  "address": "123 Main Street",
  "state_id": "state-uuid",
  "region_id": "region-uuid",
  "room_type_id": "room-type-uuid",
  "rent": "250000",
  "image_keys": [
    "property-images/unique-id-1.jpg",
    "property-images/unique-id-2.jpg"
  ],
  "feature_ids": ["feature-uuid-1", "feature-uuid-2"]
}
```

**Response:**
```json
{
  "id": "property-uuid",
  "name": "Beautiful 3 Bedroom Apartment",
  "images": [
    {
      "id": "image-uuid-1",
      "key": "property-images/unique-id-1.jpg",
      "presigned_url": "https://cdn.globassets.com/property-images/unique-id-1.jpg?presigned-params",
      "is_cover": true,
      "property_obj": "property-uuid"
    },
    {
      "id": "image-uuid-2",
      "key": "property-images/unique-id-2.jpg",
      "presigned_url": "https://cdn.globassets.com/property-images/unique-id-2.jpg?presigned-params",
      "is_cover": false,
      "property_obj": "property-uuid"
    }
  ],
  ...
}
```

**Note:** The backend automatically creates PropertyImage records based on the `image_keys` array. The first image is automatically set as the cover image.

### PropertyImage Schema

```json
{
  "id": "uuid (read-only)",
  "key": "string (nullable, max 500 chars)",
  "presigned_url": "string (read-only)",
  "is_cover": "boolean (default: false)",
  "property_obj": "uuid (read-only)"
}
```

### Frontend Implementation

```javascript
// 1. Request presigned URLs
const fileRequests = uploadedImages.map(file => ({
  file_name: file.name,
  file_type: file.type,
}));

const presignedResponses = await api.generatePresignedUrl(
  fileRequests, 
  'property-images'
);

// 2. Upload to R2
await Promise.all(
  uploadedImages.map((file, index) =>
    api.uploadToR2(presignedResponses[index].upload_url, file)
  )
);

// 3. Create property with image keys
const propertyData = {
  ...formData,
  image_keys: presignedResponses.map(r => r.key)
};
const createdProperty = await api.createProperty(propertyType, propertyData);

// Images are automatically created and linked by the backend
// Access them via createdProperty.images[0].url (NOT presigned_url)
```

**Sample Complete Property Response:**
```json
{
  "id": "04e2f904-f38c-46e9-a3b5-fe5bed65de8f",
  "property_type": "HouseForRent",
  "name": "Beautiful 3 Bedroom Apartment",
  "address": "123 Main Street, Lekki, Lagos",
  "state": {
    "id": "state-uuid",
    "name": "Lagos",
    "code": "LA"
  },
  "region": {
    "id": "region-uuid",
    "name": "Lekki"
  },
  "room_type": {
    "id": "three_bedrooms",
    "name": "Three Bedrooms"
  },
  "rent": "250000.00",
  "bedrooms": 3,
  "bathrooms": 2,
  "size": "120",
  "description": "Modern apartment",
  "features": [
    {
      "id": "feature-uuid-1",
      "name": "Parking",
      "code": "parking"
    }
  ],
  "images": [
    {
      "id": "image-uuid-1",
      "url": "https://cdn.globassets.com/property-images/unique-id-1.jpg",
      "is_cover": true,
      "property": "04e2f904-f38c-46e9-a3b5-fe5bed65de8f",
      "created_at": "2025-01-15T10:30:00Z",
      "updated_at": "2025-01-15T10:30:00Z"
    }
  ],
  "lister_role": "landlord",
  "owner": {
    "id": "user-uuid",
    "username": "john_doe",
    "email": "john@example.com"
  },
  "is_verified": false,
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-15T10:30:00Z"
}
```

### Validation Rules

- **Minimum Images**: 1 image required
- **Maximum Images**: 5 images per property
- **File Types**: Only image files (JPEG, PNG, WebP, etc.)
- **Cover Photo**: First uploaded image is automatically set as cover
- **Image Size**: Recommended max 5MB per image (enforced on backend)

### Error Handling

- If presigned URL generation fails, abort the entire upload
- If R2 upload fails for any image, abort and show error
- If property creation succeeds but image linking fails, property exists but without images
- Recommend transaction or cleanup logic on backend

### API Endpoints Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/v1/generate_presigned_url` | POST | Get presigned URLs for R2 upload |
| `<upload_url>` | PUT | Direct upload to R2 |
| `/api/v1/properties/{type}/` | POST | Create property with image_keys |
| `/api/v1/properties/property-images/{id}/` | GET | Get specific image with presigned_url |
| `/api/v1/properties/property-images/{id}/` | PUT/PATCH | Update image |
| `/api/v1/properties/property-images/{id}/` | DELETE | Delete image |
