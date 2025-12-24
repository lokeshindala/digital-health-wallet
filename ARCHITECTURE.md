# System Architecture Documentation

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                 │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │         ReactJS Frontend Application (Port 3001)             │  │
│  │                                                               │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │  │
│  │  │   Pages     │  │ Components  │  │  Services   │          │  │
│  │  │             │  │             │  │             │          │  │
│  │  │ - Login     │  │ - Navbar    │  │ - API       │          │  │
│  │  │ - Register  │  │ - Private   │  │   Service   │          │  │
│  │  │ - Home      │  │   Route     │  │   (Axios)   │          │  │
│  │  │ - Upload    │  │             │  │             │          │  │
│  │  │ - Vitals    │  │             │  │ - Auth      │          │  │
│  │  │ - Shared    │  │             │  │   Context   │          │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘          │  │
│  │                                                               │  │
│  │  State Management: React Context API                         │  │
│  │  Routing: React Router DOM                                  │  │
│  │  Charts: Recharts Library                                    │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API
                              │ JWT Bearer Token
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      BACKEND SERVER LAYER                            │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │      Node.js + Express.js Server (Port 3000)                 │  │
│  │                                                               │  │
│  │  ┌──────────────────────────────────────────────────────┐   │  │
│  │  │              Middleware Layer                        │   │  │
│  │  │  - CORS                                              │   │  │
│  │  │  - Body Parser                                      │   │  │
│  │  │  - JWT Authentication                               │   │  │
│  │  │  - Role-Based Authorization                         │   │  │
│  │  │  - File Upload (Multer)                            │   │  │
│  │  └──────────────────────────────────────────────────────┘   │  │
│  │                                                               │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │  │
│  │  │ Auth Routes  │  │Report Routes │  │Vitals Routes │      │  │
│  │  │              │  │              │  │              │      │  │
│  │  │ POST /register│  │ POST /upload │  │ POST /add    │      │  │
│  │  │ POST /login  │  │ GET /list    │  │ GET /fetch   │      │  │
│  │  │              │  │ GET /:id/file│  │ GET /:id      │      │  │
│  │  │              │  │ POST /:id/    │  │              │      │  │
│  │  │              │  │    share     │  │              │      │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘      │  │
│  │                                                               │  │
│  │  Business Logic:                                             │  │
│  │  - Password Hashing (bcryptjs)                              │  │
│  │  - JWT Token Generation/Verification                        │  │
│  │  - File Validation & Storage                                │  │
│  │  - Access Control Enforcement                                │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
                ▼                           ▼
┌──────────────────────────────┐   ┌──────────────────────────────┐
│    DATA PERSISTENCE LAYER    │   │      FILE STORAGE LAYER      │
│                              │   │                              │
│  SQLite Database             │   │  Local File System           │
│  (health_wallet.db)          │   │  (/backend/uploads/)         │
│                              │   │                              │
│  ┌────────────────────────┐  │   │  Storage Strategy:          │
│  │  users                 │  │   │  - Unique filenames          │
│  │  - id                  │  │   │  - Secure directory         │
│  │  - email (unique)      │  │   │  - Access via API only      │
│  │  - password (hashed)   │  │   │                              │
│  │  - role                │  │   │  File Types:                 │
│  │  - created_at          │  │   │  - PDF documents            │
│  └────────────────────────┘  │   │  - Medical images (JPG/PNG)  │
│                              │   │                              │
│  ┌────────────────────────┐  │   │  Production Recommendation:  │
│  │  reports               │  │   │  - Cloud Storage (S3/Azure)  │
│  │  - id                  │  │   │  - CDN Integration          │
│  │  - user_id (FK)        │  │   │  - Backup & Replication     │
│  │  - file_path           │  │   │                              │
│  │  - file_name           │  │   │                              │
│  │  - file_type           │  │   │                              │
│  │  - report_type         │  │   │                              │
│  │  - report_date         │  │   │                              │
│  │  - vitals_data (JSON)  │  │   │                              │
│  └────────────────────────┘  │   │                              │
│                              │   │                              │
│  ┌────────────────────────┐  │   │                              │
│  │  vitals                │  │   │                              │
│  │  - id                  │  │   │                              │
│  │  - user_id (FK)        │  │   │                              │
│  │  - blood_pressure      │  │   │                              │
│  │  - heart_rate          │  │   │                              │
│  │  - temperature         │  │   │                              │
│  │  - weight              │  │   │                              │
│  │  - height              │  │   │                              │
│  │  - blood_sugar         │  │   │                              │
│  │  - notes               │  │   │                              │
│  │  - recorded_at         │  │   │                              │
│  └────────────────────────┘  │   │                              │
│                              │   │                              │
│  ┌────────────────────────┐  │   │                              │
│  │  shared_reports        │  │   │                              │
│  │  - id                  │  │   │                              │
│  │  - report_id (FK)      │  │   │                              │
│  │  - shared_with_user_id │  │   │                              │
│  │  - shared_by_user_id   │  │   │                              │
│  │  - created_at          │  │   │                              │
│  └────────────────────────┘  │   │                              │
└──────────────────────────────┘   └──────────────────────────────┘
```

## Data Flow

### Authentication Flow
```
User → Login Form → POST /api/auth/login
  → Backend validates credentials
  → Generate JWT token
  → Return token to client
  → Client stores token in localStorage
  → Token included in subsequent requests
```

### File Upload Flow
```
User → Upload Form → POST /api/reports/upload
  → Multer validates file (type, size)
  → Generate unique filename
  → Save file to /uploads directory
  → Store metadata in database
  → Return success response
```

### Report Access Flow
```
User → Request Report → GET /api/reports/:id/file
  → Verify JWT token
  → Check ownership or shared access
  → Query database for file path
  → Stream file to client
```

### Vitals Visualization Flow
```
User → Vitals Dashboard → GET /api/vitals/fetch
  → Verify JWT token
  → Query user's vitals from database
  → Return JSON data
  → Client renders charts using Recharts
```

## Security Layers

1. **Transport Layer**: HTTPS (in production)
2. **Authentication Layer**: JWT tokens
3. **Authorization Layer**: Role-based access control
4. **Data Layer**: SQL injection prevention (parameterized queries)
5. **File Layer**: File type validation, size limits
6. **Storage Layer**: Hashed passwords, secure file paths

## Scalability Considerations

### Current Architecture (Suitable for)
- Small to medium user base (< 10,000 users)
- Moderate file storage (< 100GB)
- Single server deployment

### Scaling Options

1. **Database**
   - Migrate to PostgreSQL/MySQL for better concurrency
   - Implement read replicas
   - Add database connection pooling

2. **File Storage**
   - Move to cloud storage (AWS S3, Azure Blob)
   - Implement CDN for faster file delivery
   - Add file compression

3. **Application**
   - Horizontal scaling with load balancer
   - Implement caching (Redis)
   - Add message queue for async operations

4. **Frontend**
   - CDN for static assets
   - Code splitting and lazy loading
   - Service worker for offline support

