import { createApi } from '@reduxjs/toolkit/query/react';

export const websocketApi = createApi({
  reducerPath: 'websocketApi',
  baseQuery: () => ({ data: null }),
  endpoints: (builder) => ({
    echo: builder.query({
      queryFn: () => ({
        data: { messages: [], connectionState: 'connecting' },
      }),
      async onCacheEntryAdded(_, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        updateCachedData((draft) => {
          draft.connectionState = 'connecting';
        });

        await new Promise((resolve) => setTimeout(resolve, 1000));

        // const socket = new WebSocket('wss://echo.websocket.org');
        const socket = new WebSocket('wss://invalid');

        socket.onopen = () => {
          updateCachedData((draft) => {
            draft.connectionState = 'online';
          });
          // Первое тестовое сообщение
          socket.send('Hello!');
        };

        socket.onmessage = (event) => {
          updateCachedData((draft) => {
            draft.messages.push(event.data);
          });
        };

        socket.onerror = () => {
          updateCachedData((draft) => {
            draft.connectionState = 'error';
          });
        };

        socket.onclose = () => {
          updateCachedData((draft) => {
            draft.connectionState = 'closed';
          });
        };

        try {
          await cacheDataLoaded;
          await cacheEntryRemoved;
        } finally {
          socket.close();
        }
      },
    }),
  }),
});

export const { useEchoQuery } = websocketApi;