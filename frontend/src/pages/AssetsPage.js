import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AssetsPage() {
  const navigate = useNavigate();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'crypto',
    value: '',
    description: '',
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }

    // Demo data
    setAssets([
      { id: 1, name: 'Bitcoin Holdings', type: 'crypto', value: 50000, description: '5 BTC in cold storage' },
      { id: 2, name: 'MacBook Pro', type: 'digital', value: 2000, description: '16-inch M1 Pro' },
      { id: 3, name: 'Family House', type: 'physical', value: 500000, description: 'Main residence' },
    ]);
    setLoading(false);
  }, [navigate]);

  const handleAddAsset = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.value) {
      alert('Please fill all fields');
      return;
    }

    const newAsset = {
      id: Date.now(),
      ...formData,
      value: parseFloat(formData.value),
    };

    setAssets([...assets, newAsset]);
    setFormData({ name: '', type: 'crypto', value: '', description: '' });
    setShowForm(false);
  };

  const handleDeleteAsset = (id) => {
    setAssets(assets.filter((asset) => asset.id !== id));
  };

  if (loading) {
    return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>💼 My Assets</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: '#28a745',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          {showForm ? '✕ Cancel' : '+ Add Asset'}
        </button>
      </div>

      {showForm && (
        <div
          style={{
            padding: '1.5rem',
            background: '#f8f9fa',
            borderRadius: '8px',
            marginBottom: '2rem',
          }}
        >
          <h3>Add New Asset</h3>
          <form onSubmit={handleAddAsset}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Asset Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Bitcoin"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '4px',
                    border: '1px solid #ddd',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '4px',
                    border: '1px solid #ddd',
                    boxSizing: 'border-box',
                  }}
                >
                  <option value="crypto">Cryptocurrency</option>
                  <option value="digital">Digital Account</option>
                  <option value="physical">Physical Asset</option>
                  <option value="financial">Financial Asset</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Value ($)</label>
                <input
                  type="number"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  placeholder="0"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '4px',
                    border: '1px solid #ddd',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Additional details"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '4px',
                    border: '1px solid #ddd',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>
            <button
              type="submit"
              style={{
                background: '#28a745',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Add Asset
            </button>
          </form>
        </div>
      )}

      {assets.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', background: '#f8f9fa', borderRadius: '8px' }}>
          <p style={{ fontSize: '1.1rem', color: '#666' }}>No assets added yet. Add your first asset!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {assets.map((asset) => (
            <div
              key={asset.id}
              style={{
                padding: '1.5rem',
                border: '1px solid #ddd',
                borderRadius: '8px',
                display: 'grid',
                gridTemplateColumns: '1fr auto auto',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <div>
                <h3 style={{ margin: '0 0 0.5rem 0' }}>{asset.name}</h3>
                <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
                  Type: {asset.type} | Description: {asset.description || 'N/A'}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    color: '#007bff',
                  }}
                >
                  ${asset.value.toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => handleDeleteAsset(asset.id)}
                style={{
                  background: '#dc3545',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      <div
        style={{
          marginTop: '2rem',
          padding: '1rem',
          background: '#e3f2fd',
          border: '1px solid #90caf9',
          borderRadius: '8px',
          color: '#1565c0',
        }}
      >
        <p style={{ margin: 0 }}>
          <strong>Total Assets Value:</strong> ${assets.reduce((sum, a) => sum + a.value, 0).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
