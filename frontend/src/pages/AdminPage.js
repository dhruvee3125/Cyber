import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalWills: 0,
    totalAssets: 0,
    activeWills: 0,
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'admin') {
      navigate('/dashboard');
      return;
    }

    setUser(parsedUser);
    // Demo stats
    setStats({
      totalUsers: 156,
      totalWills: 342,
      totalAssets: 1024,
      activeWills: 67,
    });
  }, [navigate]);

  if (!user || user.role !== 'admin') return null;

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1>👨‍💼 Admin Dashboard</h1>
      <p>Admin: {user.email}</p>

      {/* Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        <div
          style={{
            padding: '1.5rem',
            background: '#e3f2fd',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          <h3 style={{ margin: '0 0 0.5rem 0' }}>👥 Total Users</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1976d2' }}>
            {stats.totalUsers}
          </div>
        </div>

        <div
          style={{
            padding: '1.5rem',
            background: '#f3e5f5',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          <h3 style={{ margin: '0 0 0.5rem 0' }}>📋 Total Wills</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#7b1fa2' }}>
            {stats.totalWills}
          </div>
        </div>

        <div
          style={{
            padding: '1.5rem',
            background: '#e8f5e9',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          <h3 style={{ margin: '0 0 0.5rem 0' }}>💰 Total Assets</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#388e3c' }}>
            {stats.totalAssets}
          </div>
        </div>

        <div
          style={{
            padding: '1.5rem',
            background: '#fff3e0',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          <h3 style={{ margin: '0 0 0.5rem 0' }}>✅ Active Wills</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f57c00' }}>
            {stats.activeWills}
          </div>
        </div>
      </div>

      {/* Admin Actions */}
      <div style={{ padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>System Management</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
          <button
            style={{
              background: '#1976d2',
              color: 'white',
              border: 'none',
              padding: '0.75rem',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            View All Users
          </button>
          <button
            style={{
              background: '#388e3c',
              color: 'white',
              border: 'none',
              padding: '0.75rem',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            View All Wills
          </button>
          <button
            style={{
              background: '#f57c00',
              color: 'white',
              border: 'none',
              padding: '0.75rem',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            System Logs
          </button>
          <button
            style={{
              background: '#c62828',
              color: 'white',
              border: 'none',
              padding: '0.75rem',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Backups
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div style={{ marginTop: '2rem', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Recent Activity</h2>
        <div style={{ color: '#666', fontSize: '0.9rem' }}>
          <p>✓ User registered: john@example.com - 2 hours ago</p>
          <p>✓ Will created: "My Estate Plan" - 1 hour ago</p>
          <p>✓ Asset uploaded: Bitcoin Holdings - 30 minutes ago</p>
          <p>✓ Will executed: "Family Assets" - 25 minutes ago</p>
        </div>
      </div>
    </div>
  );
}
