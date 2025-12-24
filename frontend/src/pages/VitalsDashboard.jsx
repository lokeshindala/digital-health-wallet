import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import api from '../services/api';

const VitalsDashboard = () => {
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newVitals, setNewVitals] = useState({
    blood_pressure: '',
    heart_rate: '',
    temperature: '',
    weight: '',
    height: '',
    blood_sugar: '',
    notes: ''
  });
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchVitals();
  }, []);

  const fetchVitals = async () => {
    try {
      const response = await api.get('/vitals/fetch');
      setVitals(response.data.vitals);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch vitals');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVitals = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await api.post('/vitals/add', newVitals);
      setMessage('Vitals added successfully!');
      setNewVitals({
        blood_pressure: '',
        heart_rate: '',
        temperature: '',
        weight: '',
        height: '',
        blood_sugar: '',
        notes: ''
      });
      setShowForm(false);
      fetchVitals();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add vitals');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const heartRateData = vitals
    .filter(v => v.heart_rate)
    .map(v => ({
      date: formatDate(v.recorded_at),
      'Heart Rate': v.heart_rate
    }))
    .slice(-20);

  const weightData = vitals
    .filter(v => v.weight)
    .map(v => ({
      date: formatDate(v.recorded_at),
      'Weight': v.weight
    }))
    .slice(-20);

  const temperatureData = vitals
    .filter(v => v.temperature)
    .map(v => ({
      date: formatDate(v.recorded_at),
      'Temperature': v.temperature
    }))
    .slice(-20);

  const bloodSugarData = vitals
    .filter(v => v.blood_sugar)
    .map(v => ({
      date: formatDate(v.recorded_at),
      'Blood Sugar': v.blood_sugar
    }))
    .slice(-20);

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Vitals Dashboard</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'Add Vitals'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Add New Vitals</h3>
          <form onSubmit={handleAddVitals}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div className="form-group">
                <label>Blood Pressure</label>
                <input
                  type="text"
                  value={newVitals.blood_pressure}
                  onChange={(e) => setNewVitals({ ...newVitals, blood_pressure: e.target.value })}
                  placeholder="e.g., 120/80"
                />
              </div>

              <div className="form-group">
                <label>Heart Rate (bpm)</label>
                <input
                  type="number"
                  value={newVitals.heart_rate}
                  onChange={(e) => setNewVitals({ ...newVitals, heart_rate: e.target.value })}
                  placeholder="e.g., 72"
                />
              </div>

              <div className="form-group">
                <label>Temperature (°F)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newVitals.temperature}
                  onChange={(e) => setNewVitals({ ...newVitals, temperature: e.target.value })}
                  placeholder="e.g., 98.6"
                />
              </div>

              <div className="form-group">
                <label>Weight (lbs)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newVitals.weight}
                  onChange={(e) => setNewVitals({ ...newVitals, weight: e.target.value })}
                  placeholder="e.g., 150"
                />
              </div>

              <div className="form-group">
                <label>Height (inches)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newVitals.height}
                  onChange={(e) => setNewVitals({ ...newVitals, height: e.target.value })}
                  placeholder="e.g., 70"
                />
              </div>

              <div className="form-group">
                <label>Blood Sugar (mg/dL)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newVitals.blood_sugar}
                  onChange={(e) => setNewVitals({ ...newVitals, blood_sugar: e.target.value })}
                  placeholder="e.g., 100"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Notes</label>
              <textarea
                value={newVitals.notes}
                onChange={(e) => setNewVitals({ ...newVitals, notes: e.target.value })}
                rows="3"
              />
            </div>

            {error && <div className="error">{error}</div>}
            {message && <div className="success">{message}</div>}

            <button type="submit" className="btn btn-primary">
              Add Vitals
            </button>
          </form>
        </div>
      )}

      {error && !showForm && <div className="error">{error}</div>}

      {vitals.length === 0 ? (
        <div className="card">
          <p>No vitals data available. Add your first vitals record!</p>
        </div>
      ) : (
        <>
          {heartRateData.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '16px' }}>Heart Rate Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={heartRateData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="Heart Rate" stroke="#8884d8" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {weightData.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '16px' }}>Weight Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weightData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="Weight" stroke="#82ca9d" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {temperatureData.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '16px' }}>Temperature Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={temperatureData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="Temperature" stroke="#ffc658" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {bloodSugarData.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '16px' }}>Blood Sugar Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={bloodSugarData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Blood Sugar" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="card">
            <h3 style={{ marginBottom: '16px' }}>Recent Vitals Records</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #ddd' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Blood Pressure</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Heart Rate</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Temperature</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Weight</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Blood Sugar</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {vitals.slice(0, 10).map((vital) => (
                    <tr key={vital.id} style={{ borderBottom: '1px solid #ddd' }}>
                      <td style={{ padding: '12px' }}>{formatDate(vital.recorded_at)}</td>
                      <td style={{ padding: '12px' }}>{vital.blood_pressure || '-'}</td>
                      <td style={{ padding: '12px' }}>{vital.heart_rate || '-'}</td>
                      <td style={{ padding: '12px' }}>{vital.temperature || '-'}</td>
                      <td style={{ padding: '12px' }}>{vital.weight || '-'}</td>
                      <td style={{ padding: '12px' }}>{vital.blood_sugar || '-'}</td>
                      <td style={{ padding: '12px' }}>{vital.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VitalsDashboard;

