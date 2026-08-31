import React from 'react';

const DebugManager = () => {
  console.log("DebugManager component rendered");
  
  return (
    <div style={{ padding: '20px' }}>
      <h1>Debug Manager Page</h1>
      <p>If you can see this, the routing is working correctly.</p>
      <p>Current time: {new Date().toLocaleTimeString()}</p>
    </div>
  );
};

export default DebugManager;
