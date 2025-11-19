import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [count, setCount] = useState(0);
  const [health, setHealth] = useState('checking...');

  useEffect(() => {
    // Health check pour monitoring
    fetch('/health')
      .then(res => res.json())
      .then(data => setHealth(data.status))
      .catch(() => setHealth('error'));
  }, []);

  return (
    
      
        🚀 DevOps React App
        Health Status: <span className={health === 'ok' ? 'green' : 'red'}>{health}
        
          Counter: {count}
          <button onClick={() => setCount(count + 1)}>Increment
          <button onClick={() => setCount(0)}>Reset
        
        
          Version: 1.0.0
          Environment: {process.env.NODE_ENV}
        
      
    
  );
}

export default App; 
