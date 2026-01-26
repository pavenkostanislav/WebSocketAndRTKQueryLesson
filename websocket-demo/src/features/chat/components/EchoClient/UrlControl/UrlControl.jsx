import React from 'react';
import './UrlControl.css';

const UrlControl = ({ refetch, wsUrl, setWsUrl }) => {
  // Обновление URL WebSocket-сервера
  const handleUrlChange = (e) => {
    setWsUrl(e.target.value);
  };

  // Принудительное переподключение
  const handleConnect = () => {
    refetch(); // Пересоздаёт соединение через RTK Query
  };

  return (
    <div className="url-control">
      <input
        type="text"
        value={wsUrl}
        onChange={handleUrlChange}
        placeholder="WebSocket URL"
        className="url-input"
      />
      <button onClick={handleConnect} className="connect-button" >
        Переподключиться
      </button>
    </div>
  );
}

export default UrlControl;