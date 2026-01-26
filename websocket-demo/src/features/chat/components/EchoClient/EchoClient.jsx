import React, { useState, useEffect, useRef } from 'react';
import { useChatConnection } from '../../hooks/useChatConnection';
import { DEFAULT_WS_URL } from '../../../../shared/constants';
import { CHAT_STATUS_CONFIG } from '../../constants/chatStatus';
import './EchoClient.css';

export default function EchoClient() {
  const [inputValue, setInputValue] = useState('');
  const [wsUrl, setWsUrl] = useState(DEFAULT_WS_URL);
  const chatContainerRef = useRef(null);

  const { data, isLoading, refetch, sendMessage } = useChatConnection(wsUrl);

  // Автопрокрутка чата вниз при новых сообщениях
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [data?.messages]);

  // Обработка отправки по Enter (без Shift)
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Отправка сообщения
  const handleSend = () => {
    const trimmed = inputValue.trim();
    if (!trimmed || !data || data.connectionState !== 'online') return;

    sendMessage(trimmed);
    setInputValue('');
  };

  // Обновление URL WebSocket-сервера
  const handleUrlChange = (e) => {
    setWsUrl(e.target.value);
  };

  // Принудительное переподключение
  const handleConnect = () => {
    refetch(); // Пересоздаёт соединение через RTK Query
  };

  if (isLoading && !data) {
    return <p className="loading">Загрузка чата...</p>;
  }

  const {
    messages = [],
    reconnectLogs = [],
    connectionState = 'idle',
  } = data || {};

  const status = CHAT_STATUS_CONFIG[connectionState] || CHAT_STATUS_CONFIG.idle;

  return (
    <div className="chat-container">
      {/* Управление URL */}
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

      {/* Статус соединения */}
      <div className="chat-header">
        <div
          className="status-dot"
          style={{ backgroundColor: status.color }}
        ></div>
        <span>{status.text}</span>
      </div>

      {/* История сообщений */}
      <div ref={chatContainerRef} className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-chat">Нет сообщений</div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={msg.id ?? idx}
              className={`message message--${msg.isOwn ? 'own' : 'incoming'}`}
            >
              <div className={`bubble bubble--${msg.isOwn ? 'own' : 'incoming'}`}>
                {msg.text}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Ввод нового сообщения */}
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
          disabled={!inputValue.trim() || connectionState !== 'online'}
          className="send-button"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22,2 15,22 11,13 2,9 22,2" />
          </svg>
        </button>
      </div>

      {/* Логи переподключений */}
      {reconnectLogs.length > 0 && (
        <div className="logs">
          <ul>
            {reconnectLogs.map((log, i) => (<li key={i}>{log}</li>))}
          </ul>
        </div>
      )}
    </div>
  );
}
