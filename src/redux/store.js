// frontend/src/redux/store.js
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import bookingReducer from './slices/bookingSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    booking: bookingReducer,
    // Add other slices here as your application grows
  },
  // DevTools are enabled by default in development, disabled in production
  devTools: process.env.NODE_ENV !== 'production',
});