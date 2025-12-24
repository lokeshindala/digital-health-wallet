# Deployment Guide

This guide covers deploying the Digital Health Wallet application to production.

## Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] Strong JWT secret set (32+ characters)
- [ ] HTTPS/SSL certificate obtained
- [ ] Database backup strategy in place
- [ ] File storage solution decided (local vs cloud)
- [ ] CORS configured for production domain
- [ ] Error logging and monitoring setup
- [ ] Security headers configured
- [ ] Rate limiting implemented
- [ ] Dependencies updated to latest secure versions

## Deployment Options

### Option 1: Traditional VPS/Server

#### Backend Deployment

1. **Server Setup**
   ```bash
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Install PM2 (Process Manager)
   sudo npm install -g pm2
   ```

2. **Application Setup**
   ```bash
   # Clone repository
   git clone <repository-url>
   cd digital-health-wallet/backend
   
   # Install dependencies
   npm install --production
   
   # Create .env file
   nano .env
   # Add: PORT=3000, JWT_SECRET=<strong-secret>
   
   # Create uploads directory
   mkdir -p uploads
   chmod 700 uploads
   ```

3. **Start with PM2**
   ```bash
   # Start application
   pm2 start index.js --name health-wallet-api
   
   # Save PM2 configuration
   pm2 save
   pm2 startup
   ```

4. **Nginx Configuration**
   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

#### Frontend Deployment

1. **Build Frontend**
   ```bash
   cd frontend
   npm install
   npm run build
   ```

2. **Nginx Configuration**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       root /path/to/digital-health-wallet/frontend/dist;
       index index.html;
       
       location / {
           try_files $uri $uri/ /index.html;
       }
       
       location /api {
           proxy_pass http://localhost:3000;
       }
   }
   ```

3. **Enable HTTPS**
   ```bash
   # Install Certbot
   sudo apt-get install certbot python3-certbot-nginx
   
   # Obtain SSL certificate
   sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com
   ```

### Option 2: Cloud Platform (Heroku, Railway, Render)

#### Heroku Deployment

**Backend:**
```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
heroku create health-wallet-api

# Set environment variables
heroku config:set JWT_SECRET=your-secret-key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main
```

**Frontend:**
```bash
# Create app
heroku create health-wallet-frontend

# Build and deploy
npm run build
# Use buildpack for static sites
```

#### Railway/Render Deployment

1. Connect GitHub repository
2. Set environment variables
3. Configure build and start commands
4. Deploy automatically on push

### Option 3: Docker Deployment

#### Dockerfile (Backend)

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

RUN mkdir -p uploads

EXPOSE 3000

CMD ["node", "index.js"]
```

#### Dockerfile (Frontend)

```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - JWT_SECRET=${JWT_SECRET}
    volumes:
      - ./backend/uploads:/app/uploads
      - ./backend/health_wallet.db:/app/health_wallet.db

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
```

## Production Configuration

### Environment Variables

**Backend (.env):**
```env
NODE_ENV=production
PORT=3000
JWT_SECRET=<strong-random-secret-32-chars-minimum>
CORS_ORIGIN=https://yourdomain.com
```

**Frontend (.env.production):**
```env
VITE_API_URL=https://api.yourdomain.com/api
```

### Security Enhancements

1. **Add Helmet.js**
   ```bash
   npm install helmet
   ```
   ```javascript
   // backend/index.js
   const helmet = require('helmet');
   app.use(helmet());
   ```

2. **Rate Limiting**
   ```bash
   npm install express-rate-limit
   ```
   ```javascript
   const rateLimit = require('express-rate-limit');
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   app.use('/api/', limiter);
   ```

3. **CORS Configuration**
   ```javascript
   app.use(cors({
     origin: process.env.CORS_ORIGIN || 'https://yourdomain.com',
     credentials: true
   }));
   ```

### Database Migration

For production, consider migrating to PostgreSQL:

1. **Install PostgreSQL client**
   ```bash
   npm install pg
   ```

2. **Update db.js** to use PostgreSQL connection

3. **Run migration scripts** to transfer data

### File Storage Migration

**Move to Cloud Storage (AWS S3 Example):**

1. **Install AWS SDK**
   ```bash
   npm install aws-sdk
   ```

2. **Update upload logic** in `routes/reports.js`

3. **Configure S3 bucket** and IAM permissions

4. **Update file retrieval** to use S3 URLs

## Monitoring and Logging

### Application Monitoring

1. **PM2 Monitoring**
   ```bash
   pm2 monit
   pm2 logs
   ```

2. **Error Tracking**
   - Consider Sentry or similar service
   - Log errors to file or service

3. **Health Checks**
   - Monitor `/api/health` endpoint
   - Set up uptime monitoring

### Database Backups

**Automated Backup Script:**
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
cp health_wallet.db backups/health_wallet_$DATE.db
# Keep only last 7 days
find backups/ -name "*.db" -mtime +7 -delete
```

**Schedule with Cron:**
```bash
0 2 * * * /path/to/backup.sh
```

## Scaling Considerations

### Horizontal Scaling

1. **Load Balancer** (Nginx/HAProxy)
2. **Multiple Backend Instances**
3. **Shared Database** (PostgreSQL)
4. **Shared File Storage** (S3/Cloud)

### Database Scaling

- Use connection pooling
- Implement read replicas
- Add database caching (Redis)

### File Storage Scaling

- Use CDN for file delivery
- Implement file compression
- Use cloud storage with CDN

## Post-Deployment

1. **Test all functionality**
2. **Monitor error logs**
3. **Check performance metrics**
4. **Verify backups are working**
5. **Set up alerts for critical issues**

## Rollback Plan

1. Keep previous version tagged in Git
2. Database migration rollback scripts
3. Quick revert process documented
4. Backup before major changes

---

**Important**: Always test deployment in a staging environment before production!

