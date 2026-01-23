import React from 'react';
import { useEchoQuery } from '../api/websocketApi';

const status = {
  connecting: { text: 'Подключаемся…', color: 'orange' },
  online: { text: '✅ Онлайн', color: 'green' },
  closed: { text: '⚠️ Соединение разорвано', color: 'gray' },
  error: { text: '❌ Ошибка подключения', color: 'red' }
}

export default function EchoClient() {
  const { data } = useEchoQuery();

  const handleReconnect = () => window.location.reload();

  if (!data) return <p>Загрузка...</p>;

  const { messages, reconnectLogs, connectionState } = data;

  const statusConfig = status[connectionState];

  return (
    <div>
      <div>
        <strong>Статус:</strong>{' '}
        <span style={{ color: statusConfig.color }}>{statusConfig.text}</span>
      </div>

        <button onClick={handleReconnect} style={{ margin: '8px 0' }} disabled={connectionState !== 'error' && connectionState !== 'closed'}>
          🔄 Переподключиться
        </button>

      <h3>Отправили на сервер:</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        <li>Hello from RTK Query!</li>
      </ul>

      <h3>Что ответил сервер:</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {messages.length > 0
          ? messages.map((msg, i) => <li key={i}>«{msg}»</li>)
          : <li>Пока ничего...</li>}
      </ul>

      {(reconnectLogs?.length > 0) && (
        <>
          <h3>Логи:</h3>
          <ul style={{ fontSize: '0.9em', color: '#555' }}>
            {reconnectLogs.map((log, i) => <li key={i}>{log}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}