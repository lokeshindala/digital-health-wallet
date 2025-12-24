# Security Documentation

## Security Overview

This document outlines the security measures implemented in the Digital Health Wallet application to protect user data and ensure secure access control.

## 🔒 User Data Protection

### Password Security

**Implementation:**
- Passwords are hashed using `bcryptjs` with 10 salt rounds
- Plain text passwords are never stored in the database
- Password hashing occurs during:
  - User registration
  - Password verification during login

**Code Location:**
```javascript
// backend/routes/auth.js
const hashedPassword = await bcrypt.hash(password, 10);
const validPassword = await bcrypt.compare(password, user.password);
```

**Best Practices:**
- Salt rounds (10) provide good balance between security and performance
- Passwords are hashed before database insertion
- Password comparison uses constant-time comparison to prevent timing attacks

### JWT Token Security

**Implementation:**
- JSON Web Tokens (JWT) for stateless authentication
- Tokens expire after 7 days (configurable)
- Secret key stored in environment variables
- Token payload includes: user ID, email, role

**Code Location:**
```javascript
// backend/routes/auth.js
const token = jwt.sign(
  { id: user.id, email: user.email, role: user.role },
  JWT_SECRET,
  { expiresIn: '7d' }
);
```

**Security Measures:**
- Secret key should be strong and unique (minimum 32 characters)
- Tokens include expiration to limit exposure window
- Token verification on every protected route

**Production Recommendations:**
- Use httpOnly cookies instead of localStorage for token storage
- Implement token refresh mechanism
- Add token blacklisting for logout
- Use shorter expiration times (1-2 hours) with refresh tokens

### Data Encryption

**In Transit:**
- HTTPS/TLS should be used in production
- All API communications encrypted over the wire
- Prevents man-in-the-middle attacks

**At Rest:**
- Database file should have restricted file permissions (chmod 600)
- Environment variables stored securely
- File storage directory outside web root

**Production Recommendations:**
- Enable HTTPS with valid SSL certificate
- Use database encryption for sensitive fields
- Implement field-level encryption for highly sensitive data

## 🛡️ Access Control Mechanisms

### Role-Based Access Control (RBAC)

**Roles:**
1. **OWNER**
   - Can upload medical reports
   - Can add vitals records
   - Can share reports with other users
   - Can view own reports and vitals
   - Can view shared reports

2. **VIEWER**
   - Can view reports shared with them (read-only)
   - Cannot upload reports
   - Cannot add vitals
   - Cannot share reports

**Implementation:**
```javascript
// backend/middleware/auth.js
function requireRole(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}
```

**Usage:**
```javascript
// backend/routes/reports.js
router.post('/upload', authenticateToken, requireRole(['OWNER']), ...);
```

### Resource Ownership

**Implementation:**
- All database queries filter by `user_id`
- Users can only access their own resources
- Shared resources verified through `shared_reports` table

**Code Example:**
```javascript
// Users can only see their own vitals
const vitals = await query(
  'SELECT * FROM vitals WHERE user_id = ?',
  [userId]
);
```

**Shared Resource Access:**
```javascript
// Check if user owns report OR has shared access
const report = await get(
  `SELECT r.* FROM reports r
   WHERE r.id = ? AND (
     r.user_id = ? OR
     EXISTS (
       SELECT 1 FROM shared_reports sr
       WHERE sr.report_id = r.id AND sr.shared_with_user_id = ?
     )
   )`,
  [reportId, userId, userId]
);
```

### JWT Token Verification

**Middleware Chain:**
1. Extract token from Authorization header
2. Verify token signature
3. Check token expiration
4. Attach user data to request object
5. Proceed to route handler

**Code Location:**
```javascript
// backend/middleware/auth.js
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}
```

**Error Handling:**
- 401 Unauthorized: Missing or invalid token
- 403 Forbidden: Expired token or insufficient permissions
- Automatic logout on token expiration (frontend)

## 📁 Secure File Uploads

### File Validation

**File Type Validation:**
- Only PDF, JPG, JPEG, PNG files allowed
- MIME type verification
- File extension validation

**Code Location:**
```javascript
// backend/routes/reports.js
const upload = multer({
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  }
});
```

**File Size Limits:**
- Maximum file size: 10MB
- Prevents DoS attacks via large file uploads
- Configurable limit

**Code:**
```javascript
limits: { fileSize: 10 * 1024 * 1024 } // 10MB
```

### Storage Security

**File Naming:**
- Unique filenames prevent overwrite attacks
- Original filename stored in database
- Physical file has generated unique name

**Code:**
```javascript
filename: (req, file, cb) => {
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  cb(null, uniqueSuffix + path.extname(file.originalname));
}
```

**Directory Security:**
- Files stored outside web root directory
- Access controlled through API endpoints only
- Direct file access prevented

**File Path:**
```
backend/uploads/  (not accessible via web)
```

### Upload Process Security

**Validation Flow:**
1. Check file presence
2. Validate file type (MIME + extension)
3. Check file size
4. Generate secure filename
5. Save file to secure directory
6. Store metadata in database
7. Return success response

**Error Handling:**
- Invalid file type: 400 Bad Request
- File too large: 400 Bad Request
- Upload failure: 500 Internal Server Error
- Prevents partial uploads

**Code:**
```javascript
router.post('/upload', authenticateToken, requireRole(['OWNER']), upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'File is required' });
  }
  // ... rest of upload logic
});
```

## 🔐 Additional Security Measures

### SQL Injection Prevention

**Implementation:**
- Parameterized queries for all database operations
- No string concatenation in SQL queries

**Example:**
```javascript
// ✅ Safe - Parameterized query
await query('SELECT * FROM users WHERE email = ?', [email]);

// ❌ Unsafe - String concatenation (NOT USED)
// await query(`SELECT * FROM users WHERE email = '${email}'`);
```

### Cross-Origin Resource Sharing (CORS)

**Implementation:**
- CORS enabled for frontend domain
- Configurable allowed origins

**Code:**
```javascript
// backend/index.js
app.use(cors());
```

**Production Configuration:**
```javascript
app.use(cors({
  origin: 'https://yourdomain.com',
  credentials: true
}));
```

### Input Validation

**Client-Side:**
- Form validation before submission
- Type checking for inputs

**Server-Side:**
- Validate all inputs
- Sanitize user inputs
- Check required fields

**Example:**
```javascript
if (!email || !password) {
  return res.status(400).json({ error: 'Email and password required' });
}
```

### Error Handling

**Security-Conscious Error Messages:**
- Generic error messages for authentication failures
- No sensitive information in error responses
- Detailed errors logged server-side only

**Example:**
```javascript
// Generic error for user
return res.status(401).json({ error: 'Invalid credentials' });

// Detailed error logged server-side
console.error('Login error:', error);
```

## 🚨 Security Checklist

### Development
- [x] Password hashing with bcrypt
- [x] JWT token authentication
- [x] Role-based access control
- [x] File upload validation
- [x] SQL injection prevention
- [x] Input validation
- [x] Secure file storage

### Production (Recommended)
- [ ] HTTPS/SSL enabled
- [ ] Strong JWT secret (32+ characters)
- [ ] Environment variables secured
- [ ] Database file permissions restricted
- [ ] Rate limiting implemented
- [ ] Logging and monitoring
- [ ] Regular security audits
- [ ] Cloud storage for files
- [ ] Backup strategy
- [ ] Security headers (Helmet.js)

## 📋 Security Best Practices

1. **Never commit sensitive data** to version control
2. **Use environment variables** for secrets
3. **Regular dependency updates** to patch vulnerabilities
4. **Implement rate limiting** to prevent brute force attacks
5. **Monitor and log** security events
6. **Regular backups** of database and files
7. **Security testing** before production deployment
8. **Keep dependencies updated** to latest secure versions

## 🔍 Security Audit

Before deploying to production, review:
- [ ] All environment variables are set correctly
- [ ] JWT secret is strong and unique
- [ ] File upload limits are appropriate
- [ ] Database permissions are restricted
- [ ] HTTPS is enabled
- [ ] Error messages don't leak sensitive info
- [ ] All routes are properly protected
- [ ] CORS is configured correctly
- [ ] Dependencies are up to date
- [ ] Security headers are configured

---

**Note**: This application implements security best practices for a development/demonstration environment. For production deployment, additional security measures should be implemented as outlined in the checklist above.

