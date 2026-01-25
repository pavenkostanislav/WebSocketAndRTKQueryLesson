import { configureStore } from '@reduxjs/toolkit';
import { websocketApi } from '../api/websocketApi';

export const store = configureStore({
  reducer: {
    [websocketApi.reducerPath]: websocketApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(websocketApi.middleware),
});