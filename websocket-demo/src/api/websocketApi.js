import { createApi } from '@reduxjs/toolkit/query/react';

/*
RTK Query пересоздаёт кэш при каждом новом подключении.
- Чтобы сохранить историю между переподключениями, мы храним данные **вне кэша**.
- При каждом обновлении (`updateCachedData`) — копируем актуальные значения в кэш.

В коммерческом продукте такие данные лучше хранить в самом Redux Store или использовать `refetch` без пересоздания соединения.
*/
let globalMessages = [];
let reconnectLogs = [];

export const websocketApi = createApi({
  reducerPath: 'websocketApi',
  baseQuery: () => ({ data: null }),
  endpoints: (builder) => ({
    echo: builder.query({
      queryFn: () => ({ 
        data: {
          messages: [...globalMessages], 
          reconnectLogs: [...reconnectLogs],
          connectionState: 'connecting' 
        }
      }),
      async onCacheEntryAdded(_, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        const MAX_RECONNECT_ATTEMPTS = 3;
        let reconnectAttempts = 0;
        let shouldReconnect = true;
        
        const connect = async () => {
          if (reconnectAttempts > 0) {
            const logMessage = `🔄 Попытка переподключения #${reconnectAttempts}`;
            reconnectLogs.push(logMessage);
            updateCachedData(draft => {
              draft.reconnectLogs = [...reconnectLogs];
            });
          }

          // Начинаем с состояния "подключаемся" с задержкой для наглядности
          updateCachedData((draft) => {
            draft.connectionState = 'connecting';
          });

          // Задержка 1 секунда — чтобы увидеть изменение статусов
          await new Promise(resolve => setTimeout(resolve, 1000));
          if (!shouldReconnect) return;

          const socket = new WebSocket('wss://echo.websocket.org');
          // const socket = new WebSocket('wss://invalid.websocket.org');

          socket.onopen = () => {
            reconnectAttempts = 0; // сброс счётчика при успехе
            updateCachedData((draft) => {
              draft.connectionState = 'online';
            });
            socket.send('Hello from RTK Query!');
          };

          socket.onmessage = (event) => {
            globalMessages.push(event.data);
            updateCachedData((draft) => {
              draft.messages = [...globalMessages];
            });
          };

          socket.onerror = () => {
            handleReconnect();
          };

          socket.onclose = () => {
            updateCachedData((draft) => {
              draft.connectionState = 'closed';
            });
          };

          const handleReconnect = () => {
            if (!shouldReconnect) {
              socket.close();
              return;
            }

            reconnectAttempts++;
            if (reconnectAttempts <= MAX_RECONNECT_ATTEMPTS) {
              const logMessage = `⚠️ Попытка #${reconnectAttempts} не удалась. Повтор через 2 сек...`;
              reconnectLogs.push(logMessage);
              updateCachedData(draft => {
                draft.reconnectLogs = [...reconnectLogs];
                draft.connectionState = 'closed';
              });

              setTimeout(() => {
                if (shouldReconnect) {
                  connect();
                }
              }, 2000);
            } else {
              const logMessage = `❌ Достигнут лимит попыток (${MAX_RECONNECT_ATTEMPTS}). Переподключение остановлено.`;
              reconnectLogs.push(logMessage);
              updateCachedData(draft => {
                draft.reconnectLogs = [...reconnectLogs];
                draft.connectionState = 'error';
              });
              shouldReconnect = false;
            }
          };

          try {
            await cacheDataLoaded;
            await cacheEntryRemoved;
          } finally {
            shouldReconnect = false;
            socket.close();
          }
        };

        await connect();
      },
    }),
  }),
});

export const { useEchoQuery } = websocketApi;