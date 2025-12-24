# Digital Health Wallet Frontend

React.js frontend for Digital Health Wallet with JWT authentication and chart visualizations.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (optional):
```bash
VITE_API_URL=http://localhost:3000/api
```

3. Start development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## Features

- **Authentication**: Login and Register pages with JWT token management
- **Upload Reports**: Upload medical reports (PDF/Images) with metadata
- **Vitals Dashboard**: Track and visualize vitals over time with charts
- **Shared Reports**: View and share reports with read-only access
- **Clean UI**: Simple and intuitive user interface

## Pages

- `/login` - User login
- `/register` - User registration
- `/` - Dashboard home
- `/upload` - Upload health reports
- `/vitals` - Vitals dashboard with charts
- `/shared` - View and share reports

## Tech Stack

- React 18
- React Router DOM
- Axios (API calls)
- Recharts (Chart visualizations)
- Vite (Build tool)

