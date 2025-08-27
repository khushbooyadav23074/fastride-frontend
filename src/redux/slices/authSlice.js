// frontend/src/redux/slices/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// --- IMPORTANT FIX: Use VITE_BACKEND_URL for Vite projects ---
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

// Async Thunks for Authentication
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/auth/register`, userData); // Assuming /api/auth path
      return response.data;
    } catch (error) { // Changed 'err' to 'error' for consistency
      return rejectWithValue(error.response?.data?.message || 'Registration failed.');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/auth/login`, credentials); // Assuming /api/auth path
      localStorage.setItem('userToken', response.data.token); // Store token, named 'userToken' for clarity
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Login failed.');
    }
  }
);

// New Thunk for Social Login (conceptual)
export const socialLogin = createAsyncThunk(
  'auth/socialLogin',
  async ({ provider, token }, { rejectWithValue }) => {
    try {
      // In a real app, you'd send the provider (e.g., 'google', 'facebook') and the token
      // received from the social login SDK to your backend for verification.
      const response = await axios.post(`${BACKEND_URL}/api/auth/social-login/${provider}`, { token }); // Added /api/auth
      localStorage.setItem('userToken', response.data.token); // Store token
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || `Social login with ${provider} failed.`);
    }
  }
);

// --- NEW ASYNC THUNK FOR PASSWORD RESET REQUEST ---
export const requestPasswordReset = createAsyncThunk(
  'auth/requestPasswordReset',
  async (emailData, { rejectWithValue }) => {
    try {
      // Replace with your actual backend endpoint for requesting password reset
      const response = await axios.post(`${BACKEND_URL}/api/auth/request-password-reset`, emailData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send reset link.');
    }
  }
);


const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: localStorage.getItem('userToken') || null, // Changed from 'token' to 'userToken' for consistency
    isAuthenticated: !!localStorage.getItem('userToken'),
    loading: false,
    error: null,
    successMessage: null,

    // --- NEW STATES FOR PASSWORD RESET FEATURE ---
    resetLoading: false,
    resetError: null,
    resetSuccessMessage: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('userToken'); // Changed from 'token' to 'userToken'
      state.error = null;
      state.successMessage = null;
    },
    clearAuthMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    // --- NEW REDUCERS FOR PASSWORD RESET FEATURE ---
    clearPasswordResetMessages: (state) => {
      state.resetError = null;
      state.resetSuccessMessage = null;
    },
    setResetError: (state, action) => { // For manually setting an error, e.g., if email is empty
      state.resetError = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Register User
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message || 'Registration successful! Please login.';
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed.';
      })
      // Login User
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.successMessage = action.payload.message || 'Login successful!';
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed.';
      })
      // Social Login
      .addCase(socialLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(socialLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.successMessage = action.payload.message || 'Social login successful!';
      })
      .addCase(socialLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Social login failed.';
      })
      // --- NEW: Extra Reducers for requestPasswordReset ---
      .addCase(requestPasswordReset.pending, (state) => {
        state.resetLoading = true;
        state.resetError = null;
        state.resetSuccessMessage = null;
      })
      .addCase(requestPasswordReset.fulfilled, (state, action) => {
        state.resetLoading = false;
        state.resetSuccessMessage = action.payload.message || 'Password reset link sent to your email!';
        state.resetError = null;
      })
      .addCase(requestPasswordReset.rejected, (state, action) => {
        state.resetLoading = false;
        state.resetError = action.payload || 'Failed to send password reset link.';
        state.resetSuccessMessage = null;
      });
  },
});

// --- UPDATED EXPORT LIST ---
export const { logout, clearAuthMessages, setError, clearPasswordResetMessages, setResetError } = authSlice.actions;
export default authSlice.reducer;