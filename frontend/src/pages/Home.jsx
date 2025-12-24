import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({ totalReports: 0, recentReports: 0 });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await api.get('/reports/list');
      const reportsData = response.data.reports;
      setReports(reportsData);
      setStats({
        totalReports: reportsData.length,
        recentReports: reportsData.filter(r => {
          const reportDate = new Date(r.report_date || r.created_at);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return reportDate >= weekAgo;
        }).length
      });
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <h2 style={{ marginBottom: '24px' }}>Welcome, {user?.email}</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card">
          <h3 style={{ marginBottom: '8px', color: '#007bff' }}>Total Reports</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{stats.totalReports}</p>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '8px', color: '#28a745' }}>Recent Reports</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{stats.recentReports}</p>
          <p style={{ fontSize: '14px', color: '#666' }}>Last 7 days</p>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '8px', color: '#ffc107' }}>Role</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{user?.role}</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Quick Actions</h3>
        </div>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <Link to="/upload" className="btn btn-primary">Upload Report</Link>
          <Link to="/vitals" className="btn btn-primary">View Vitals</Link>
          <Link to="/shared" className="btn btn-primary">Shared Reports</Link>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Recent Reports</h3>
        {reports.length === 0 ? (
          <p>No reports yet. <Link to="/upload">Upload your first report</Link></p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>File Name</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {reports.slice(0, 5).map((report) => (
                  <tr key={report.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '12px' }}>{report.file_name}</td>
                    <td style={{ padding: '12px' }}>{report.report_type || '-'}</td>
                    <td style={{ padding: '12px' }}>
                      {report.report_date ? new Date(report.report_date).toLocaleDateString() : new Date(report.created_at).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '12px' }}>
                      {report.is_shared ? (
                        <span style={{ color: '#6c757d' }}>Shared</span>
                      ) : (
                        <span style={{ color: '#28a745' }}>Owned</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reports.length > 5 && (
              <p style={{ marginTop: '16px', textAlign: 'center' }}>
                <Link to="/shared">View all reports</Link>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;

