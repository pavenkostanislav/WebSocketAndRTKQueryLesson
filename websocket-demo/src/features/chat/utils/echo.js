import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { WebsocketManager } from './websocketManager';
import { setConnection, removeConnection } from './connectionRegistry';

const REDUCE_PATH = 'echo'
const MAX_RECONNECT_ATTEMPTS = 3;
const DEFAULT_QUERY_OPTION = {
  data: {
    messages: [],
    reconnectLogs: [],
    connectionState: 'idle',
  },
};

export const echo = createApi({
  reducerPath: REDUCE_PATH,
  baseQuery: fetchBaseQuery({ baseUrl: '/' }),
  endpoints: (builder) => ({
    connectToEcho: builder.query({
      queryFn: () => DEFAULT_QUERY_OPTION,
      async onCacheEntryAdded(wsUrl, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        let reconnectAttempts = 0;
        let reconnectTimeout = null;
        let wsManager = null;

        const logReconnect = (message) => {
          updateCachedData((draft) => {
            draft.reconnectLogs.push(message);
          });
        };

        const connect = () => {
          if (reconnectAttempts > 0) {
            logReconnect(`🔄 Попытка переподключения #${reconnectAttempts}`);
          }

          updateCachedData((draft) => {
            draft.connectionState = 'connecting';
          });

          // Функция отправки сообщения — будет зарегистрирована при onOpen
          let sendMessageFn = null;

          const wsManagerConfig = {
            onOpen: () => {
              reconnectAttempts = 0;
              updateCachedData((draft) => {
                draft.connectionState = 'online';
              });

              // Создаём и регистрируем функцию отправки
              sendMessageFn = (message) => {
                wsManager.send(message);
                updateCachedData((draft) => {
                  draft.messages.push({ id: Date.now(), text: message, isOwn: true });
                });
              };

              // Регистрируем в реестре
              setConnection(wsUrl, sendMessageFn);
            },
            onMessage: (data) => {
              updateCachedData((draft) => {
                draft.messages.push({ id: Date.now(), text: data, isOwn: false });
              });
            },
            onError: handleReconnect,
            onClose: () => {
              updateCachedData((draft) => {
                draft.connectionState = reconnectAttempts <= MAX_RECONNECT_ATTEMPTS ? 'closed' : 'error';
              });
              handleReconnect();
            },
          };

          wsManager = new WebsocketManager(wsUrl, wsManagerConfig);
          wsManager.connect();
        };

        const handleReconnect = () => {
          if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
            logReconnect(`❌ Достигнут лимит попыток (${MAX_RECONNECT_ATTEMPTS})`);
            updateCachedData((draft) => {
              draft.connectionState = 'error';
            });
            return;
          }

          reconnectAttempts++;
          logReconnect(`⚠️ Попытка #${reconnectAttempts} не удалась. Повтор через 2 сек...`);
          updateCachedData((draft) => {
            draft.connectionState = 'closed';
          });

          reconnectTimeout = setTimeout(connect, 2000);
        };

        try {
          connect();
          await cacheDataLoaded;
          await cacheEntryRemoved;
        } finally {
          if (reconnectTimeout) clearTimeout(reconnectTimeout);
          // Удаляем из реестра при завершении
          removeConnection(wsUrl);
          wsManager?.destroy();
          wsManager = null;
        }
      },
    }),
  }),
});

export const { useConnectToEchoQuery } = echo;