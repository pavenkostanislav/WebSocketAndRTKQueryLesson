import { useRef, useCallback } from 'react';
import { useConnectToChatQuery } from '../api/chatApi';
import { getConnection } from '../utils/connectionRegistry';

/**
 * Кастомный хук для управления WebSocket-соединением.
 * Предоставляет данные, метод отправки и управление подключением.
 */
export const useChatConnection = (wsUrl) => {
  const sendMessageRef = useRef(null);

  // Подписываемся на RTK Query endpoint
  const result = useConnectToChatQuery(wsUrl, {
    // Отключаем автоматические refetch при фокусе/ reconnect,
    // так как мы управляем соединением вручную через onCacheEntryAdded
    refetchOnFocus: false,
    refetchOnReconnect: false,
  });

  // Регистрация функции отправки изнутри RTK Query
  const registerSendMessage = useCallback((sendFn) => {
    sendMessageRef.current = sendFn;
  }, []);

  // Публичный метод отправки
  const sendMessage = useCallback((message) => {
    const sendFn = getConnection(wsUrl);
    if (typeof sendFn === 'function') {
      sendFn(message);
    }
  }, [wsUrl]);

  return {
    ...result,
    sendMessage,
    registerSendMessage,
  };
};