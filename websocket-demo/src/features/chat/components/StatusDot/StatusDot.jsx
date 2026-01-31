import React from 'react';
import './StatusDot.css';

const CHAT_STATUS = {
  connecting: { text: 'Подключение…', color: '#ff9800' },
  online: { text: 'В сети', color: '#4caf50' },
  closed: { text: 'Соединение разорвано', color: '#9e9e9e' },
  error: { text: 'Ошибка подключения', color: '#f44336' },
  idle: { text: 'Готов к подключению', color: '#757575' },
};

const StatusDot = ({ data }) => {
    const { connectionState = 'idle' } = data || {};
    const status = CHAT_STATUS[connectionState];

    return (
        <div className="chat-header">
            <div className="status-dot" style={{ backgroundColor: status.color }} ></div>
            <span>{status.text}</span>
        </div>
    );
}
export default StatusDot;