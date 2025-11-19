import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [count, setCount] = useState(0);
  const [health, setHealth] = useState('checking...');

  useEffect(() => {
    fetch('/health')
      .then(res => res.json())
      .then(data => setHealth(data.status))
      .catch(() => setHealth('error'));
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>🚀 DevOps React App</h1>
        <p>
          Health Status:{' '}
          <span className={health === 'ok' ? 'green' : 'red'}>{health}</span>
        </p>

        <div className="counter">
          <h2>Counter: {count}</h2>
          <div className="actions">
            <button onClick={() => setCount(count + 1)}>Increment</button>
            <button onClick={() => setCount(0)}>Reset</button>
          </div>
        </div>

        <div className="info">
          <p>Version: 1.0.0</p>
          <p>Environment: {process.env.NODE_ENV}</p>
        </div>
      </header>
    </div>
  );
}

export default App;