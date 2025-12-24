# Digital Health Wallet

A comprehensive digital health wallet application that allows users to securely store, manage, and share their medical reports and track vital signs over time.

## 📚 Documentation

- **[SETUP.md](./SETUP.md)** - Detailed setup and installation instructions
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System architecture and design documentation
- **[SECURITY.md](./SECURITY.md)** - Security considerations and implementation details
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Production deployment guide
- **[CONTRIBUTING.md](./CONTRIBUTING.md)** - Contribution guidelines

## 📐 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              ReactJS Frontend (Port 3001)                 │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │  │
│  │  │  Login   │  │ Register │  │  Upload  │  │  Vitals  │ │  │
│  │  │  Page   │  │   Page   │  │  Report  │  │ Dashboard│ │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │  │
│  │                                                           │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │         AuthContext (JWT Token Management)         │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                           │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │      Axios Service (API Calls with Interceptors)  │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API
                              │ (JWT Authentication)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND SERVER LAYER                       │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Node.js + Express.js Server (Port 3000)         │  │
│  │                                                           │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │  │
│  │  │ Auth Routes  │  │Report Routes │  │Vitals Routes │  │  │
│  │  │ (register,   │  │ (upload,      │  │ (add, fetch) │  │  │
│  │  │  login)      │  │  list, share) │  │              │  │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │  │
│  │                                                           │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │         Auth Middleware (JWT Verification)         │  │  │
│  │  │         Role-Based Access Control (RBAC)           │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                           │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │         Multer (File Upload Handler)               │  │  │
│  │  │         File Validation & Storage                  │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
                ▼                           ▼
┌──────────────────────────┐   ┌──────────────────────────┐
│    DATABASE LAYER        │   │    FILE STORAGE          │
│                          │   │                          │
│  SQLite Database         │   │  Local File System       │
│  (health_wallet.db)      │   │  (/backend/uploads/)     │
│                          │   │                          │
│  Tables:                 │   │  - PDF Reports           │
│  - users                 │   │  - Medical Images        │
│  - reports               │   │  - Secure File Access    │
│  - vitals                │   │                          │
│  - shared_reports        │   │  Note: In production,    │
│                          │   │  consider cloud storage  │
│                          │   │  (AWS S3, Azure Blob)     │
└──────────────────────────┘   └──────────────────────────┘
```

### Architecture Components

1. **Client Layer (ReactJS)**
   - Single Page Application (SPA) built with React 18
   - React Router for client-side routing
   - Context API for state management (authentication)
   - Axios for HTTP requests with automatic JWT token injection
   - Recharts for data visualization

2. **Backend Server (Node.js + Express)**
   - RESTful API architecture
   - Modular route structure (auth, reports, vitals)
   - Middleware-based authentication and authorization
   - File upload handling with Multer

3. **Database (SQLite)**
   - Lightweight, file-based database
   - ACID-compliant transactions
   - Suitable for small to medium-scale applications
   - Easy deployment and backup

4. **File Storage (Local)**
   - **Current Choice**: Local file system (`/backend/uploads/`)
   - **Rationale**: 
     - Simple setup for development and small deployments
     - No additional service dependencies
     - Direct file access control
   - **Production Recommendation**: 
     - Cloud storage (AWS S3, Azure Blob Storage, Google Cloud Storage)
     - Benefits: Scalability, CDN integration, backup, security
     - File metadata stored in database, actual files in cloud

## 🔐 Security Considerations

### User Data Protection

1. **Password Security**
   - Passwords are hashed using `bcryptjs` with salt rounds (10)
   - Plain text passwords are never stored in the database
   - Password hashing occurs during registration and login verification

2. **JWT Authentication**
   - JSON Web Tokens (JWT) for stateless authentication
   - Tokens expire after 7 days (configurable)
   - Secret key stored in environment variables (not in code)
   - Tokens stored in browser localStorage (consider httpOnly cookies for production)

3. **Data Encryption**
   - HTTPS should be used in production (TLS/SSL)
   - Sensitive data transmission encrypted over the wire
   - Database file should have restricted file permissions

### Access Control Mechanisms

1. **Role-Based Access Control (RBAC)**
   - Two roles: `OWNER` and `VIEWER`
   - `OWNER`: Can upload reports, add vitals, share reports
   - `VIEWER`: Can view shared reports (read-only)
   - Role checked via middleware before sensitive operations

2. **Resource Ownership**
   - Users can only access their own reports and vitals
   - Shared reports accessible only to authorized recipients
   - Database queries filter by `user_id` to prevent unauthorized access

3. **JWT Token Verification**
   - Every protected route requires valid JWT token
   - Token verified on each request via `authenticateToken` middleware
   - Invalid/expired tokens result in 401/403 responses
   - Automatic logout on token expiration

4. **File Access Control**
   - Files stored with unique names to prevent enumeration
   - File access verified against database records
   - Users can only download files they own or have been shared with
   - File paths not exposed directly to clients

### Secure File Uploads

1. **File Validation**
   - File type validation (only PDF, JPG, JPEG, PNG allowed)
   - File size limit: 10MB maximum
   - MIME type verification
   - Filename sanitization

2. **Storage Security**
   - Files stored outside web root directory
   - Unique filenames prevent overwrite attacks
   - File metadata stored in database, not in filename
   - Access controlled through API endpoints only

3. **Upload Process**
   - Files validated before storage
   - Original filenames preserved in database for user reference
   - Physical files stored with generated unique names
   - Error handling prevents partial uploads

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd digital-health-wallet
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Create .env file
   echo "PORT=3000" > .env
   echo "JWT_SECRET=your-secret-key-change-in-production" >> .env
   
   # Start backend server
   npm start
   # Or for development with auto-reload:
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   
   # Optional: Create .env file
   echo "VITE_API_URL=http://localhost:3000/api" > .env
   
   # Start frontend development server
   npm run dev
   ```

4. **Access the Application**
   - Frontend: http://localhost:3001
   - Backend API: http://localhost:3000

### First Time Setup

1. Register a new user account (role: OWNER)
2. Login with your credentials
3. Upload your first health report
4. Add vitals data
5. Share reports with other users

## 📦 Tech Stack

### Frontend
- **React 18** - UI library
- **React Router DOM 6** - Client-side routing
- **Axios** - HTTP client for API calls
- **Recharts** - Chart library for data visualization
- **Vite** - Build tool and development server

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite3** - Database
- **jsonwebtoken** - JWT token generation/verification
- **bcryptjs** - Password hashing
- **multer** - File upload handling
- **dotenv** - Environment variable management
- **cors** - Cross-origin resource sharing

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "role": "OWNER"  // or "VIEWER"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "OWNER"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "OWNER"
  }
}
```

### Report Endpoints

#### Upload Report
```http
POST /api/reports/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <file>
report_type: "Blood Test"
report_date: "2024-01-15"
vitals_data: {"blood_pressure": "120/80", "heart_rate": 72}
```

**Response:**
```json
{
  "message": "Report uploaded successfully",
  "report": {
    "id": 1,
    "file_name": "report.pdf",
    "report_type": "Blood Test",
    "report_date": "2024-01-15"
  }
}
```

#### List Reports
```http
GET /api/reports/list
Authorization: Bearer <token>
```

**Response:**
```json
{
  "reports": [
    {
      "id": 1,
      "file_name": "report.pdf",
      "file_type": "application/pdf",
      "report_type": "Blood Test",
      "report_date": "2024-01-15",
      "vitals_data": {"blood_pressure": "120/80"},
      "created_at": "2024-01-15T10:00:00Z",
      "is_shared": false
    }
  ]
}
```

#### Get Report File
```http
GET /api/reports/:id/file
Authorization: Bearer <token>
```

**Response:** Binary file download

#### Share Report
```http
POST /api/reports/:id/share
Authorization: Bearer <token>
Content-Type: application/json

{
  "shared_with_email": "viewer@example.com"
}
```

**Response:**
```json
{
  "message": "Report shared successfully"
}
```

### Vitals Endpoints

#### Add Vitals
```http
POST /api/vitals/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "blood_pressure": "120/80",
  "heart_rate": 72,
  "temperature": 98.6,
  "weight": 150,
  "height": 70,
  "blood_sugar": 100,
  "notes": "Feeling good"
}
```

**Response:**
```json
{
  "message": "Vitals recorded successfully",
  "vitals_id": 1
}
```

#### Fetch Vitals
```http
GET /api/vitals/fetch?limit=100&offset=0
Authorization: Bearer <token>
```

**Response:**
```json
{
  "vitals": [
    {
      "id": 1,
      "blood_pressure": "120/80",
      "heart_rate": 72,
      "temperature": 98.6,
      "weight": 150,
      "height": 70,
      "blood_sugar": 100,
      "notes": "Feeling good",
      "recorded_at": "2024-01-15T10:00:00Z"
    }
  ],
  "count": 1
}
```

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('OWNER', 'VIEWER')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Reports Table
```sql
CREATE TABLE reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  report_type TEXT,
  report_date DATE,
  vitals_data TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Vitals Table
```sql
CREATE TABLE vitals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  blood_pressure TEXT,
  heart_rate INTEGER,
  temperature REAL,
  weight REAL,
  height REAL,
  blood_sugar REAL,
  notes TEXT,
  recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Shared Reports Table
```sql
CREATE TABLE shared_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL,
  shared_with_user_id INTEGER NOT NULL,
  shared_by_user_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  FOREIGN KEY (shared_with_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (shared_by_user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(report_id, shared_with_user_id)
);
```

## 📁 Project Structure

```
digital-health-wallet/
├── backend/
│   ├── db.js                 # Database connection and schema
│   ├── index.js              # Express server entry point
│   ├── package.json
│   ├── .env                  # Environment variables
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   ├── reports.js        # Report management routes
│   │   └── vitals.js         # Vitals tracking routes
│   ├── uploads/              # File storage directory
│   └── health_wallet.db      # SQLite database file
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main app component
│   │   ├── main.jsx          # React entry point
│   │   ├── index.css         # Global styles
│   │   ├── components/
│   │   │   ├── Navbar.jsx    # Navigation component
│   │   │   └── PrivateRoute.jsx  # Protected route wrapper
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx    # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.jsx     # Login page
│   │   │   ├── Register.jsx  # Registration page
│   │   │   ├── Home.jsx      # Dashboard
│   │   │   ├── UploadReport.jsx   # Upload page
│   │   │   ├── VitalsDashboard.jsx  # Vitals with charts
│   │   │   └── SharedReports.jsx    # Shared reports page
│   │   └── services/
│   │       └── api.js        # Axios API service
│   ├── package.json
│   ├── vite.config.js        # Vite configuration
│   └── index.html            # HTML entry point
│
└── README.md                 # This file
```

## 🧪 Testing the Application

### Manual Testing Steps

1. **Authentication Flow**
   - Register a new user
   - Login with credentials
   - Verify JWT token is stored
   - Logout and verify token removal

2. **Report Management**
   - Upload a PDF report
   - Upload an image report
   - View list of reports
   - Download a report
   - Share report with another user

3. **Vitals Tracking**
   - Add vitals record
   - View vitals dashboard
   - Verify charts display correctly
   - Check historical data

4. **Access Control**
   - Try accessing reports without authentication
   - Verify VIEWER role restrictions
   - Test shared report access

## 🚢 Deployment Considerations

### Backend Deployment
- Use environment variables for sensitive data
- Set strong JWT_SECRET
- Enable HTTPS/SSL
- Configure CORS for production domain
- Use process manager (PM2) for Node.js
- Set up database backups

### Frontend Deployment
- Build production bundle: `npm run build`
- Serve static files via Nginx or similar
- Configure API proxy or CORS
- Use environment variables for API URL

### Database Migration
- SQLite suitable for small-medium scale
- For larger scale, consider PostgreSQL or MySQL
- Implement migration scripts for schema changes

### File Storage Migration
- Move from local storage to cloud storage (AWS S3, Azure Blob)
- Update file paths in database
- Implement file migration script

## 📝 License

This project is open source and available for educational purposes.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📧 Support

For issues and questions, please open an issue in the GitHub repository.

---

**Note**: This application is for demonstration purposes. For production use, implement additional security measures, error handling, logging, and monitoring.

