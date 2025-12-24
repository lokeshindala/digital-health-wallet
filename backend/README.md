# Digital Health Wallet Backend

Express.js backend for Digital Health Wallet with SQLite database and JWT authentication.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update `.env` with your JWT_SECRET

4. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Reports
- `POST /api/reports/upload` - Upload medical report (requires OWNER role)
- `GET /api/reports/list` - List all reports (own + shared)
- `GET /api/reports/:id` - Get report metadata
- `GET /api/reports/:id/file` - Download report file
- `POST /api/reports/:id/share` - Share report with another user (requires OWNER role)

### Vitals
- `POST /api/vitals/add` - Add vitals record (requires OWNER role)
- `GET /api/vitals/fetch` - Fetch vitals history
- `GET /api/vitals/:id` - Get specific vitals record

## Authentication

Include JWT token in Authorization header:
```
Authorization: Bearer <token>
```

## Database Schema

- **users**: id, email, password, role (OWNER/VIEWER), created_at
- **reports**: id, user_id, file_path, file_name, file_type, report_type, report_date, vitals_data, created_at
- **vitals**: id, user_id, blood_pressure, heart_rate, temperature, weight, height, blood_sugar, notes, recorded_at
- **shared_reports**: id, report_id, shared_with_user_id, shared_by_user_id, created_at

