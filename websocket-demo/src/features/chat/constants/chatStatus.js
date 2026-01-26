// src/features/chat/constants/chatStatus.js

export const CHAT_STATUS_CONFIG = {
  connecting: { text: 'Подключение…', color: '#ff9800' },
  online: { text: 'В сети', color: '#4caf50' },
  closed: { text: 'Соединение разорвано', color: '#9e9e9e' },
  error: { text: 'Ошибка подключения', color: '#f44336' },
  idle: { text: 'Готов к подключению', color: '#757575' },
};

// Опционально: типы для TypeScript
export const CHAT_STATUSES = {
  CONNECTING: 'connecting',
  ONLINE: 'online',
  CLOSED: 'closed',
  ERROR: 'error',
  IDLE: 'idle',
};