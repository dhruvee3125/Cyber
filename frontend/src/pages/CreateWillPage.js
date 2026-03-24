import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CreateWillPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [newBeneficiary, setNewBeneficiary] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddBeneficiary = () => {
    if (newBeneficiary.trim()) {
      setBeneficiaries([...beneficiaries, newBeneficiary]);
      setNewBeneficiary('');
    }
  };

  const handleRemoveBeneficiary = (index) => {
    setBeneficiaries(beneficiaries.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title || !description) {
      setError('Title and description are required');
      return;
    }

    if (beneficiaries.length === 0) {
      setError('Add at least one beneficiary');
      return;
    }

    setLoading(true);

    try {
      // Demo: Just store in localStorage
      const newWill = {
        id: Date.now(),
        title,
        description,
        beneficiaries,
        status: 'draft',
        created: new Date().toISOString().split('T')[0],
      };

      const wills = JSON.parse(localStorage.getItem('wills') || '[]');
      wills.push(newWill);
      localStorage.setItem('wills', JSON.stringify(wills));

      setTimeout(() => {
        navigate('/wills');
      }, 500);
    } catch (err) {
      setError('Failed to create will. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1>📝 Create New Will</h1>

      {error && (
        <div
          style={{
            background: '#ffebee',
            color: '#c62828',
            padding: '0.75rem',
            borderRadius: '4px',
            marginBottom: '1rem',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Will Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., My Personal Will"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '4px',
              border: '1px solid #ddd',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the purpose of this will"
            disabled={loading}
            rows="4"
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '4px',
              border: '1px solid #ddd',
              boxSizing: 'border-box',
              fontFamily: 'Arial, sans-serif',
            }}
          />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Add Beneficiaries
          </label>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              type="text"
              value={newBeneficiary}
              onChange={(e) => setNewBeneficiary(e.target.value)}
              placeholder="Beneficiary name or email"
              disabled={loading}
              style={{
                flex: 1,
                padding: '0.75rem',
                borderRadius: '4px',
                border: '1px solid #ddd',
              }}
            />
            <button
              type="button"
              onClick={handleAddBeneficiary}
              disabled={loading}
              style={{
                background: '#28a745',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Add
            </button>
          </div>

          {beneficiaries.length > 0 && (
            <div>
              <h4 style={{ marginBottom: '0.5rem' }}>Beneficiaries:</h4>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                {beneficiaries.map((beneficiary, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.75rem',
                      background: '#f8f9fa',
                      borderRadius: '4px',
                    }}
                  >
                    <span>{beneficiary}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBeneficiary(index)}
                      disabled={loading}
                      style={{
                        background: '#dc3545',
                        color: 'white',
                        border: 'none',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '4px',
              cursor: 'pointer',
              flex: 1,
            }}
          >
            {loading ? 'Creating...' : 'Create Will'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/wills')}
            disabled={loading}
            style={{
              background: '#6c757d',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '4px',
              cursor: 'pointer',
              flex: 1,
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
