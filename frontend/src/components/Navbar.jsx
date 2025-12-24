import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  return (
    <nav style={{
      background: '#007bff',
      color: 'white',
      padding: '16px 0',
      marginBottom: '20px'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '20px', fontWeight: 'bold' }}>
            Digital Health Wallet
          </Link>
        </div>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <Link to="/upload" style={{ color: 'white', textDecoration: 'none' }}>Upload Report</Link>
          <Link to="/vitals" style={{ color: 'white', textDecoration: 'none' }}>Vitals</Link>
          <Link to="/shared" style={{ color: 'white', textDecoration: 'none' }}>Shared Reports</Link>
          <span style={{ marginLeft: '10px' }}>{user?.email}</span>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ marginLeft: '10px' }}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

