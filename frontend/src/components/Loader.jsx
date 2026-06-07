import React from 'react';

const Loader = ({ text = 'Loading...' }) => (
  <div className="loader-container">
    <div className="loader-spinner" />
    <span style={{ fontSize: '0.85rem' }}>{text}</span>
  </div>
);

export default Loader;
