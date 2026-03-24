import React from 'react';
import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header style={{ 
      background: '#333', 
      color: '#fff', 
      padding: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <h2>🔐 CyberWill</h2>
      <nav style={{ display: 'flex', gap: '1rem' }}>
        <Link to="/" style={{ color: '#fff', textDecoration: 'none' }}>Dashboard</Link>
        <Link to="/wills" style={{ color: '#fff', textDecoration: 'none' }}>Wills</Link>
        <Link to="/assets" style={{ color: '#fff', textDecoration: 'none' }}>Assets</Link>
      </nav>
    </header>
  );
}
