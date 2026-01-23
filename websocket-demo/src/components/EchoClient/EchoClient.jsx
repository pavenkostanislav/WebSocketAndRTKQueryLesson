import React, { useState, useEffect, useRef } from 'react';
import { useEchoQuery } from '../../api/websocketApi';
import './EchoClient.css';

const DEFAULT_WS_URL = 'wss://echo.websocket.org';
const status = {
  connecting: { text: 'Подключение…', color: '#ff9800' },
  online: { text: 'В сети', color: '#4caf50' },
  closed: { text: 'Соединение разорвано', color: '#9e9e9e' },
  error: { text: 'Ошибка подключения', color: '#f44336' },
  default: { text: 'Неизвестно', color: '#757575' }
};

export default function EchoClient() {
  const [inputValue, setInputValue] = useState('');
  const [wsUrl, setWsUrl] = useState(DEFAULT_WS_URL);
  const chatContainerRef = useRef(null);

  const { data, refetch } = useEchoQuery(wsUrl);

  const handleSend = () => {
    if (!inputValue.trim() || !data || data.connectionState !== 'online') return;
    const event = new MessageEvent('send', { data: inputValue });
    window.dispatchEvent(event);
    setInputValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleUrlChange = (e) => {
    setWsUrl(e.target.value);
  };

  const handleConnect = () => {
    refetch();
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [data?.messages]);

  if (!data) return <p>Загрузка чата...</p>;

  const { messages, reconnectLogs, connectionState } = data;

  const statusConfig = status[connectionState] || status.default;

  return (
    <div className="chat-container">
      <div className="url-control">
        <input
          type="text"
          value={wsUrl}
          onChange={handleUrlChange}
          placeholder="WebSocket URL"
          className="url-input"
        />
        <button onClick={handleConnect} className="connect-button">
          Переподключиться
        </button>
      </div>

      <div className="chat-header">
        <div
          className="status-dot"
          style={{ backgroundColor: statusConfig.color }}
        ></div>
        <span>{statusConfig.text}</span>
      </div>

      <div ref={chatContainerRef} className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-chat">Нет сообщений</div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`message message--${msg.isOwn ? 'own' : 'incoming'}`} >
              <div className={`bubble bubble--${msg.isOwn ? 'own' : 'incoming'}`} >
                {msg.text}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="input-area">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Введите сообщение..."
          className="textarea"
          rows="1"
        />
        <button
          onClick={handleSend}
          disabled={!inputValue.trim() || data.connectionState !== 'online'}
          className="send-button"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22,2 15,22 11,13 2,9 22,2" />
          </svg>
        </button>
      </div>

      {reconnectLogs.length > 0 && (
        <div className="logs">
          <ul>{reconnectLogs.map((log, i) => (<li key={i}>{log}</li>))}</ul>
        </div>
      )}
    </div>
  );
}