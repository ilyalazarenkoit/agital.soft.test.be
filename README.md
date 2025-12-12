# Agital.soft Online Shop - Backend

NestJS backend for an online software shop with product catalog, search, reviews, and user authentication.

## Architecture

### Technology Stack

- **NestJS 11**: Modular framework following clean architecture principles. Chosen for its dependency injection, decorators, and built-in validation.
- **MongoDB with Mongoose**: Document database with ODM for schema validation and type safety. Better fit than SQL for product catalog with flexible attributes.
- **JWT Authentication**: Stateless authentication using JSON Web Tokens. Simple and scalable for test assignment.

### Project Structure

Feature-based module organization:

- `products/`: Product management with catalog, search, and detail endpoints
- `reviews/`: Review system with filtering and pagination
- `auth/`: User registration and JWT-based authentication

Each module contains: schema, service (business logic), controller (HTTP layer), DTOs (validation).

## API Endpoints

### Products

**GET /products/home**

- Returns two curated lists: newest and top-rated products
- Query: `limit` (default: 10)
- Response: `{ newest: [], topRated: [] }`
- **Rationale**: Single request for homepage reduces client-side complexity

**GET /products**

- Catalog with pagination and sorting
- Query: `sort` (newest|top-rated), `page`, `limit` (default: 20)
- Response: `{ items: [], page, limit, total, totalPages }`
- **Rationale**: Separated from home endpoint for flexibility and scalability

**GET /products/search**

- Full-text search using MongoDB text index
- Query: `q` (required), `page`, `limit`
- Response: Same pagination structure, sorted by relevance score
- **Rationale**: Database-level search with weighted fields (name: 10, shortDescription: 5, longDescription: 1) ensures fast, relevant results

**GET /products/:id**

- Single product details
- **Rationale**: Separate from reviews endpoint to allow independent loading and caching

### Reviews

**GET /products/:productId/reviews**

- Paginated reviews with optional star filter
- Query: `stars` (1-5), `page`, `limit` (default: 10)
- Response: `{ items: [], page, limit, total, totalPages }`
- **Rationale**: Separated from product endpoint to handle large review volumes efficiently

**POST /products/:productId/reviews**

- Create review (no authentication required for test assignment)
- Body: `{ name, stars (1-5), text }`
- Automatically recalculates product `avgRating` and `reviewCount`
- **Rationale**: Anonymous reviews reduce friction; rating recalculation ensures data consistency

### Authentication

**POST /auth/register**

- User registration with email uniqueness check
- Body: `{ name, birth, email, password }`
- Returns JWT token and user data
- **Rationale**: Simple registration flow with password hashing (bcrypt, 10 rounds)

**POST /auth/login**

- User authentication
- Body: `{ email, password }`
- Returns JWT token (7-day expiration)
- **Rationale**: Stateless JWT eliminates need for server-side session storage

## Database Design

### Schemas

**Product Schema**

- Embedded subdocuments for `price` and `images` arrays
- Computed fields: `avgRating`, `reviewCount` (updated on review creation)
- Timestamps: `createdAt`, `updatedAt`

**Review Schema**

- References: `productId` (ObjectId), optional `userId` (ObjectId)
- Fields: `name`, `stars` (1-5), `text`, `createdAt`
- **Rationale**: Optional `userId` allows anonymous reviews while supporting future user association

**User Schema**

- Fields: `name`, `birth` (YYYY-MM-DD), `email` (unique), `password` (hashed)

### Indexes

**Text Index** (Product)

- Fields: `name`, `shortDescription`, `longDescription`
- Weights: name (10), shortDescription (5), longDescription (1)
- **Rationale**: Prioritizes product name matches in search results

**Compound Index** (Product)

- Fields: `{ inStock: 1, 'price.uvp': 1 }`
- **Rationale**: Optimizes filtered catalog queries (in-stock products sorted by price)

**Sorting Strategy**

- All queries include `_id` as secondary sort key
- **Rationale**: Ensures stable pagination when primary sort values are identical


## Seed Data

Seed scripts generate test data:

- `seeds/generate-products.js`: 100 products with random attributes
- `seeds/generate-reviews.js`: 2-5 reviews per product
- `seeds/generate-users.js`: 10 test users
- `seeds/import.js`: Imports all data and recalculates ratings

Run: `npm run seed:import`
