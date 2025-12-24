import React, { useState } from 'react';
import api from '../services/api';

const UploadReport = () => {
  const [file, setFile] = useState(null);
  const [reportType, setReportType] = useState('');
  const [reportDate, setReportDate] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [temperature, setTemperature] = useState('');
  const [weight, setWeight] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('report_type', reportType);
    formData.append('report_date', reportDate);
    
    const vitalsData = {};
    if (bloodPressure) vitalsData.blood_pressure = bloodPressure;
    if (heartRate) vitalsData.heart_rate = heartRate;
    if (temperature) vitalsData.temperature = temperature;
    if (weight) vitalsData.weight = weight;
    
    if (Object.keys(vitalsData).length > 0) {
      formData.append('vitals_data', JSON.stringify(vitalsData));
    }

    try {
      await api.post('/reports/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setMessage('Report uploaded successfully!');
      setFile(null);
      setReportType('');
      setReportDate('');
      setBloodPressure('');
      setHeartRate('');
      setTemperature('');
      setWeight('');
      document.getElementById('file-input').value = '';
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginBottom: '24px' }}>Upload Health Report</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>File (PDF or Image)</label>
            <input
              id="file-input"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Report Type</label>
            <input
              type="text"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              placeholder="e.g., Blood Test, X-Ray, MRI"
            />
          </div>

          <div className="form-group">
            <label>Report Date</label>
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
            />
          </div>

          <h3 style={{ marginTop: '24px', marginBottom: '16px' }}>Vitals (Optional)</h3>

          <div className="form-group">
            <label>Blood Pressure</label>
            <input
              type="text"
              value={bloodPressure}
              onChange={(e) => setBloodPressure(e.target.value)}
              placeholder="e.g., 120/80"
            />
          </div>

          <div className="form-group">
            <label>Heart Rate (bpm)</label>
            <input
              type="number"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              placeholder="e.g., 72"
            />
          </div>

          <div className="form-group">
            <label>Temperature (°F)</label>
            <input
              type="number"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              placeholder="e.g., 98.6"
            />
          </div>

          <div className="form-group">
            <label>Weight (lbs)</label>
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="e.g., 150"
            />
          </div>

          {error && <div className="error">{error}</div>}
          {message && <div className="success">{message}</div>}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Uploading...' : 'Upload Report'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadReport;

