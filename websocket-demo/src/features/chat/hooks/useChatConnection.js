import { useRef, useCallback } from 'react';
import { useConnectToEchoQuery } from '../utils/echo';
import { getConnection } from '../utils/connectionRegistry';

/**
 * Хук для управления WebSocket-соединением.
 * Предоставляет данные, метод отправки и управление подключением.
 */
export const useChatConnection = (url) => {
  const sendMessageRef = useRef(null);

  // Подписываемся на RTK Query endpoint
  const result = useConnectToEchoQuery(url, {
    refetchOnFocus: false,
    refetchOnReconnect: false,
  });

  // Регистрация функции отправки изнутри RTK Query
  const registerSendMessage = useCallback((sendFn) => {
    sendMessageRef.current = sendFn;
  }, []);

  // Публичный метод отправки
  const sendMessage = useCallback((message) => {
    const sendFn = getConnection(url);
    if (typeof sendFn === 'function') {
      sendFn(message);
    }
  }, [url]);

  return {
    ...result,
    sendMessage,
    registerSendMessage,
  };
};