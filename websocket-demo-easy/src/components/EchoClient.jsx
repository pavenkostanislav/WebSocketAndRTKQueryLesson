import React from 'react';
import { useEchoQuery } from '../api/websocketApi';

export default function EchoClient() {
  const { data } = useEchoQuery();

  const handleReconnect = () => window.location.reload();

  if (!data) return <p>Загрузка...</p>;

  const { messages, connectionState } = data;

  const statusConfig = {
    connecting: { text: 'Подключаемся…', color: 'orange' },
    online: { text: '✅ Онлайн', color: 'green' },
    closed: { text: '⚠️ Соединение разорвано', color: 'gray' },
    error: { text: '❌ Ошибка подключения', color: 'red' },
  }[connectionState];

  return (
    <div>
      <div>
        <strong>Статус:</strong>{' '}
        <span style={{ color: statusConfig.color }}>{statusConfig.text}</span>
      </div>

      {(connectionState === 'error' || connectionState === 'closed') && (
        <button onClick={handleReconnect} style={{ margin: '8px 0' }}>
          Переподключиться
        </button>
      )}

      <h3>Сообщения:</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {messages.length > 0
          ? messages.map((msg, i) => <li key={i}>«{msg}»</li>)
          : <li>Нет данных</li>}
      </ul>
    </div>
  );
}