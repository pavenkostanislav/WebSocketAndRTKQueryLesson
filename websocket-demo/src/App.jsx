import React from 'react';
import Chat from './features/Chat/Chat';
import './App.css';

const App = () => {
  return (
    <div className="app">
      <h1>WebSocket + RTK Query</h1>
      <Chat />
    </div>
  );
}

export default App;