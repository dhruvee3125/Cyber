import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function WillsPage() {
  const navigate = useNavigate();
  const [wills, setWills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }

    // Demo data
    setWills([
      { id: 1, title: 'My Personal Will', status: 'draft', created: '2026-03-20', beneficiaries: 2 },
      { id: 2, title: 'Business Assets Will', status: 'active', created: '2026-03-15', beneficiaries: 5 },
      { id: 3, title: 'Family Estate Plan', status: 'draft', created: '2026-03-10', beneficiaries: 3 },
    ]);
    setLoading(false);
  }, [navigate]);

  if (loading) {
    return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>📋 My Wills</h1>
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
          + Create New Will
        </Link>
      </div>

      {wills.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', background: '#f8f9fa', borderRadius: '8px' }}>
          <p style={{ fontSize: '1.1rem', color: '#666' }}>No wills yet. Create your first will to get started!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {wills.map((will) => (
            <div
              key={will.id}
              style={{
                padding: '1.5rem',
                border: '1px solid #ddd',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <h3 style={{ margin: '0 0 0.5rem 0' }}>{will.title}</h3>
                <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
                  Created: {will.created} | {will.beneficiaries} beneficiaries
                </p>
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span
                  style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '20px',
                    background: will.status === 'draft' ? '#fff3cd' : '#d4edda',
                    color: will.status === 'draft' ? '#856404' : '#155724',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                  }}
                >
                  {will.status.charAt(0).toUpperCase() + will.status.slice(1)}
                </span>
                <button
                  style={{
                    background: '#17a2b8',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
