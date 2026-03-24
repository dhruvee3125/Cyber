import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(userData));
  }, [navigate]);

  const handleChangePassword = () => {
    alert('Password change would be sent to: ' + user?.email);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1>⚙️ Settings</h1>

      {/* Account Section */}
      <div style={{ marginBottom: '2rem', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Account</h2>
        <p>Email: <strong>{user?.email}</strong></p>
        <p>Role: <strong>{user?.role || 'Asset Owner'}</strong></p>
        <p>ID: <strong>{user?.id}</strong></p>
        <button
          onClick={handleChangePassword}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Change Password
        </button>
      </div>

      {/* Security Section */}
      <div style={{ marginBottom: '2rem', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Security</h2>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input
              type="checkbox"
              checked={mfaEnabled}
              onChange={(e) => setMfaEnabled(e.target.checked)}
            />
            <span>Enable Two-Factor Authentication (2FA)</span>
          </label>
        </div>
        {mfaEnabled && (
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            2FA would require an additional verification code when logging in.
          </p>
        )}
      </div>

      {/* Notifications Section */}
      <div style={{ marginBottom: '2rem', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Notifications</h2>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => setNotifications(e.target.checked)}
          />
          <span>Email Notifications</span>
        </label>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>
          {notifications ? 'You will receive email notifications for important events.' : 'Email notifications are disabled.'}
        </p>
      </div>

      {/* Danger Zone */}
      <div style={{ padding: '1.5rem', border: '2px solid #dc3545', borderRadius: '8px', background: '#fff5f5' }}>
        <h2 style={{ color: '#dc3545' }}>Danger Zone</h2>
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to delete your account? This cannot be undone.')) {
              alert('Account deletion would be processed.');
            }
          }}
          style={{
            background: '#dc3545',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Delete Account
        </button>
      </div>
    </div>
  );
}
