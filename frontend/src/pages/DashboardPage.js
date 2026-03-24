import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/pages/DashboardPage.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [wills, setWills] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }

    try {
      setUser(JSON.parse(userData));
      // Demo data
      setWills([
        { id: 1, title: 'My Personal Will', status: 'draft', created: '2026-03-20' },
        { id: 2, title: 'Business Assets Will', status: 'active', created: '2026-03-15' },
      ]);
      setAssets([
        { id: 1, name: 'Bitcoin Holdings', type: 'crypto', value: '$50,000' },
        { id: 2, name: 'MacBook Pro', type: 'digital', value: '$2,000' },
        { id: 3, name: 'Family House', type: 'physical', value: '$500,000' },
      ]);
    } catch (e) {
      navigate('/login');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div className="dashboard-header">
          <h1>Welcome, {user.email}! 👋</h1>
          <p>Manage your digital assets and create secure wills</p>
        </div>
        <button
          onClick={handleLogout}
          style={{
            background: '#dc3545',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>

      {/* Stats Cards */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>📄 Wills</h3>
          <div className="number">{wills.length}</div>
        </div>
        <div className="stat-card">
          <h3>💰 Assets</h3>
          <div className="number">{assets.length}</div>
        </div>
        <div className="stat-card">
          <h3>🔐 Role</h3>
          <div className="number" style={{ fontSize: '1rem', fontWeight: 'normal' }}>
            {user.role || 'Asset Owner'}
          </div>
        </div>
      </div>

      {/* Wills Section */}
      <div className="wills-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>📋 My Wills</h2>
          <Link
            to="/create-will"
            style={{
              background: '#007bff',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              textDecoration: 'none',
            }}
          >
            + Create Will
          </Link>
        </div>

        <div className="wills-list">
          {wills.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
              No wills yet. Create your first will to get started.
            </div>
          ) : (
            wills.map((will) => (
              <div key={will.id} className="will-item">
                <div className="will-info">
                  <h4>{will.title}</h4>
                  <p>Created: {will.created}</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <span className={`status-badge status-${will.status}`}>
                    {will.status.charAt(0).toUpperCase() + will.status.slice(1)}
                  </span>
                  <button className="button" style={{ marginRight: '1rem' }}>
                    View
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Assets Section */}
      <div className="wills-section" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>💼 My Assets</h2>
          <Link
            to="/assets"
            style={{
              background: '#28a745',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              textDecoration: 'none',
            }}
          >
            + Add Asset
          </Link>
        </div>

        <div className="wills-list">
          {assets.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
              No assets added yet. Add your digital assets to protect them.
            </div>
          ) : (
            assets.map((asset) => (
              <div key={asset.id} className="will-item">
                <div className="will-info">
                  <h4>{asset.name}</h4>
                  <p>Type: {asset.type}</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', color: '#333' }}>
                    {asset.value}
                  </span>
                  <button className="button">Edit</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Security Banner */}
      <div
        style={{
          background: '#e3f2fd',
          border: '1px solid #90caf9',
          padding: '1.5rem',
          borderRadius: '8px',
          marginTop: '2rem',
        }}
      >
        <p style={{ margin: 0, color: '#1565c0' }}>
          🔒 <strong>Security Notice:</strong> Your data is encrypted with AES-256-GCM and protected with multi-layer security.
        </p>
      </div>
    </div>
  );
}
