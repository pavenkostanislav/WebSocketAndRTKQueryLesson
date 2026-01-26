import React from 'react';
import EchoClient from './features/chat/components/EchoClient/EchoClient';

export default function App() {
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>WebSocket + RTK Query</h1>
      <EchoClient />
    </div>
  );
}