import { configureStore } from '@reduxjs/toolkit';
import certificatesReducer from './certificatesSlice';
import mailReducer from './mailSlice';
import testsReducer from './testsSlice';

export const store = configureStore({
  reducer: {
    certificates: certificatesReducer,
    mail: mailReducer,
    tests: testsReducer,
    // другие редукторы
  },
  // middleware автоматически включает thunk, поэтому дополнительная настройка не требуется
});

// Определение типа RootState
export type RootState = ReturnType<typeof store.getState>;

// Определение типа AppDispatch
export type AppDispatch = typeof store.dispatch;