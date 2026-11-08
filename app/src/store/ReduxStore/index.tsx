import { configureStore } from '@reduxjs/toolkit';
import balanceReducer from './balanceSlice';
import authReducer from './authSlice';
import contentReducer from './contentSlice';

export const store = configureStore({
  reducer: {
    balance: balanceReducer,
    auth: authReducer,
    content: contentReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
