import { configureStore } from '@reduxjs/toolkit';
import { echo } from './features/Chat/utils/echo';

export const store = configureStore({
  reducer: {
    [echo.reducerPath]: echo.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(echo.middleware),
});