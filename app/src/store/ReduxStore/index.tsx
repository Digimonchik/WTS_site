import { configureStore } from '@reduxjs/toolkit';
import certificatesReducer from './certificatesSlice';

export const store = configureStore({
  reducer: {
    certificates: certificatesReducer,
    // другие редукторы
  },
  // middleware автоматически включает thunk, поэтому дополнительная настройка не требуется
});

// Определение типа RootState
export type RootState = ReturnType<typeof store.getState>;

// Определение типа AppDispatch
export type AppDispatch = typeof store.dispatch;