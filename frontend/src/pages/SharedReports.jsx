import React, { useState, useEffect } from 'react';
import api from '../services/api';

const SharedReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shareEmail, setShareEmail] = useState('');
  const [shareReportId, setShareReportId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await api.get('/reports/list');
      setReports(response.data.reports);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await api.post(`/reports/${shareReportId}/share`, {
        shared_with_email: shareEmail
      });
      setMessage('Report shared successfully!');
      setShareEmail('');
      setShareReportId(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to share report');
    }
  };

  const handleDownload = async (reportId, fileName) => {
    try {
      const response = await api.get(`/reports/${reportId}/file`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('Failed to download file');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const ownReports = reports.filter(r => !r.is_shared);
  const sharedReports = reports.filter(r => r.is_shared);

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <h2 style={{ marginBottom: '24px' }}>Shared Reports</h2>

      {error && <div className="error" style={{ marginBottom: '20px' }}>{error}</div>}
      {message && <div className="success" style={{ marginBottom: '20px' }}>{message}</div>}

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>My Reports</h3>
        {ownReports.length === 0 ? (
          <p>No reports uploaded yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>File Name</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {ownReports.map((report) => (
                  <tr key={report.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '12px' }}>{report.file_name}</td>
                    <td style={{ padding: '12px' }}>{report.report_type || '-'}</td>
                    <td style={{ padding: '12px' }}>{report.report_date ? formatDate(report.report_date) : formatDate(report.created_at)}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        className="btn btn-primary"
                        style={{ marginRight: '8px' }}
                        onClick={() => handleDownload(report.id, report.file_name)}
                      >
                        Download
                      </button>
                      <button
                        className="btn btn-secondary"
                        onClick={() => setShareReportId(report.id)}
                      >
                        Share
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {shareReportId && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Share Report</h3>
          <form onSubmit={handleShare}>
            <div className="form-group">
              <label>Email of user to share with</label>
              <input
                type="email"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
                required
                placeholder="user@example.com"
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn btn-primary">
                Share
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShareReportId(null);
                  setShareEmail('');
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Reports Shared With Me</h3>
        {sharedReports.length === 0 ? (
          <p>No reports have been shared with you.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>File Name</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Shared By</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sharedReports.map((report) => (
                  <tr key={report.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '12px' }}>{report.file_name}</td>
                    <td style={{ padding: '12px' }}>{report.report_type || '-'}</td>
                    <td style={{ padding: '12px' }}>{report.report_date ? formatDate(report.report_date) : formatDate(report.created_at)}</td>
                    <td style={{ padding: '12px' }}>{report.shared_by_email}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleDownload(report.id, report.file_name)}
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SharedReports;

