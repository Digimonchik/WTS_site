import { configureStore } from '@reduxjs/toolkit';
import balanceReducer from './balanceSlice';
import authReducer from './authSlice';

export const store = configureStore({
  reducer: {
    balance: balanceReducer,
    auth: authReducer,
    // другие редукторы
  },
  // middleware автоматически включает thunk, поэтому дополнительная настройка не требуется
});

// Определение типа RootState
export type RootState = ReturnType<typeof store.getState>;

// Определение типа AppDispatch
export type AppDispatch = typeof store.dispatch;