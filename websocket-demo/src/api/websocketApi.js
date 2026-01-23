import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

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
  baseQuery: fetchBaseQuery({ baseUrl: '/' }),
  endpoints: (builder) => ({
    echo: builder.query({
      queryFn: () => ({ 
        data: {
          messages: [...globalMessages], 
          reconnectLogs: [...reconnectLogs],
          connectionState: 'connecting' 
        }
      }),
      async onCacheEntryAdded(wsUrl, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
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

          const socket = new WebSocket(wsUrl);

          // === HEARTBEAT ===
          const startHeartbeat = () => {
            heartbeatInterval = setInterval(() => {
              if (socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ type: 'ping' }));
              }
            }, 30_000); // каждые 30 секунд
          };

          const stopHeartbeat = () => {
            if (heartbeatInterval) {
              clearInterval(heartbeatInterval);
              heartbeatInterval = null;
            }
          };
          // ================

          window.addEventListener('send', (event) => {
            if (socket.readyState === WebSocket.OPEN) {
              socket.send(event.data);
              globalMessages.push(event.data);
              updateCachedData(draft => {
                draft.messages.push({
                  id: draft.messages.length,
                  text: event.data,
                  isOwn: true,
                });
              });
            }
          });

          socket.onopen = () => {
            reconnectAttempts = 0;
            updateCachedData((draft) => {
              draft.connectionState = 'online';
            });
            
            const event = new MessageEvent('send', { data: 'Добрый день! Поболтаем?' });
            window.dispatchEvent(event);
            startHeartbeat();
          };

          socket.onmessage = (event) => {
            globalMessages.push(event.data);
            updateCachedData((draft) => {
              draft.messages.push({
                id: draft.messages.length,
                text: event.data,
                isOwn: false,
              });
            });
          };

          socket.onerror = () => {
            handleReconnect();
          };

          socket.onclose = async () => {
              updateCachedData(draft => {
                draft.connectionState = reconnectAttempts <= MAX_RECONNECT_ATTEMPTS ? 'closed' : 'error';
              });
          };

          const handleReconnect = () => {
            if (!shouldReconnect) {
              socket.close();
              return;
            }

            reconnectAttempts++;
            if (reconnectAttempts <= MAX_RECONNECT_ATTEMPTS) {
              reconnectLogs.push(`⚠️ Попытка #${reconnectAttempts} не удалась. Повтор через 2 сек...`);
              updateCachedData(draft => {
                draft.reconnectLogs = [...reconnectLogs];
                draft.connectionState = 'closed';
              });

              setTimeout(() => { if (shouldReconnect)  connect() }, 2000);
            } else {
              reconnectLogs.push(`❌ Достигнут лимит попыток (${MAX_RECONNECT_ATTEMPTS}). Переподключение остановлено.`);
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