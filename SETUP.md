# Setup Instructions

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (v7 or higher) - Comes with Node.js
- **Git** (optional) - For cloning the repository

Verify installation:
```bash
node --version
npm --version
```

## Quick Start

### 1. Clone or Download the Repository

```bash
git clone <repository-url>
cd digital-health-wallet
```

Or download and extract the ZIP file.

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
# On Windows (PowerShell):
New-Item -Path .env -ItemType File
Add-Content -Path .env -Value "PORT=3000"
Add-Content -Path .env -Value "JWT_SECRET=your-secret-key-change-in-production-min-32-chars"

# On Linux/Mac:
cat > .env << EOF
PORT=3000
JWT_SECRET=your-secret-key-change-in-production-min-32-chars
EOF

# Start the backend server
npm start

# Or for development with auto-reload (requires nodemon):
npm run dev
```

The backend server will start on `http://localhost:3000`

**Note**: The database (`health_wallet.db`) and `uploads/` directory will be created automatically on first run.

### 3. Frontend Setup

Open a new terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Optional: Create environment file
# On Windows (PowerShell):
New-Item -Path .env -ItemType File
Add-Content -Path .env -Value "VITE_API_URL=http://localhost:3000/api"

# On Linux/Mac:
echo "VITE_API_URL=http://localhost:3000/api" > .env

# Start the development server
npm run dev
```

The frontend will start on `http://localhost:3001`

### 4. Access the Application

1. Open your browser and navigate to `http://localhost:3001`
2. Register a new user account
3. Login with your credentials
4. Start using the application!

## Detailed Setup

### Backend Configuration

#### Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PORT=3000
JWT_SECRET=your-very-secure-secret-key-minimum-32-characters-long
```

**Important**: 
- Change `JWT_SECRET` to a strong, random string
- Never commit `.env` file to version control
- Use different secrets for development and production

#### Database Initialization

The SQLite database is automatically created and initialized when the server starts. The schema is defined in `backend/db.js`.

Database file location: `backend/health_wallet.db`

#### File Upload Directory

The `uploads/` directory is automatically created in the `backend/` folder. This is where uploaded medical reports are stored.

### Frontend Configuration

#### Environment Variables

Create a `.env` file in the `frontend/` directory (optional):

```env
VITE_API_URL=http://localhost:3000/api
```

If not set, the frontend defaults to `http://localhost:3000/api`

#### Development Server

The frontend uses Vite as the build tool. The development server includes:
- Hot Module Replacement (HMR)
- Fast refresh
- API proxy configuration

## Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Production Mode

**Build Frontend:**
```bash
cd frontend
npm run build
```

**Start Backend:**
```bash
cd backend
npm start
```

**Serve Frontend:**
You can serve the built frontend using:
- Nginx
- Apache
- Any static file server
- Or use `npm run preview` in the frontend directory

## Troubleshooting

### Port Already in Use

If port 3000 or 3001 is already in use:

**Backend:**
Change the port in `backend/.env`:
```env
PORT=3001
```

**Frontend:**
Change the port in `vite.config.js`:
```javascript
server: {
  port: 3002,
  // ...
}
```

### Database Errors

If you encounter database errors:
1. Delete `backend/health_wallet.db`
2. Restart the backend server
3. The database will be recreated automatically

### File Upload Issues

If file uploads fail:
1. Ensure `backend/uploads/` directory exists
2. Check file permissions
3. Verify file size is under 10MB
4. Check file type (only PDF, JPG, JPEG, PNG allowed)

### CORS Errors

If you see CORS errors:
1. Ensure backend is running on port 3000
2. Check `backend/index.js` has CORS enabled
3. Verify frontend is making requests to correct API URL

### Module Not Found Errors

If you see "module not found" errors:
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### JWT Token Issues

If authentication fails:
1. Check `.env` file has `JWT_SECRET` set
2. Ensure secret is the same if restarting server
3. Clear browser localStorage and login again

## Testing the Setup

### 1. Test Backend API

```bash
# Health check
curl http://localhost:3000/api/health

# Expected response:
# {"status":"OK","message":"Digital Health Wallet API is running"}
```

### 2. Test Frontend

1. Open `http://localhost:3001`
2. You should see the login page
3. Try registering a new user
4. Login and navigate through the app

### 3. Test File Upload

1. Login as OWNER role
2. Go to Upload Report page
3. Select a PDF or image file
4. Fill in report details
5. Submit and verify upload success

### 4. Test Vitals

1. Go to Vitals Dashboard
2. Click "Add Vitals"
3. Fill in vitals data
4. Submit and verify it appears in the chart

## Development Tips

### Backend Development

- Use `npm run dev` for auto-reload on file changes
- Check console logs for errors
- Database changes require server restart
- Use Postman or curl to test API endpoints

### Frontend Development

- Use browser DevTools for debugging
- Check Network tab for API calls
- React DevTools extension helpful for state debugging
- Hot reload updates automatically

### Database Management

- Use SQLite browser tools to view database:
  - DB Browser for SQLite
  - VS Code SQLite extension
- Database file: `backend/health_wallet.db`

## Next Steps

After setup:
1. Read the main [README.md](./README.md) for overview
2. Review [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
3. Check [SECURITY.md](./SECURITY.md) for security details
4. Explore the API documentation in README.md

## Getting Help

If you encounter issues:
1. Check the troubleshooting section above
2. Review error messages in console
3. Verify all prerequisites are installed
4. Ensure ports are not in use
5. Check environment variables are set correctly

---

**Ready to go!** Start the backend and frontend servers, then open `http://localhost:3001` in your browser.

