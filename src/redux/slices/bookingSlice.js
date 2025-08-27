// frontend/src/redux/slices/bookingSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Ensure this uses VITE_APP_ for frontend env variables
const BACKEND_URL = import.meta.env.VITE_APP_BACKEND_URL;

const getAuthHeaders = (getState) => {
    const token = getState().auth.token;
    if (!token) {
        // You might want to dispatch a logout action or redirect to login here
        // For now, just throwing an error to indicate missing token
        throw new Error('No authentication token found. Please log in.');
    }
    return {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
};

// New Thunk for Payment Processing (typically called after booking)
export const processPayment = createAsyncThunk(
    'booking/processPayment',
    async (paymentData, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            const response = await axios.post(`${BACKEND_URL}/payments/process`, paymentData, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Payment processing failed.' });
        }
    }
);

// Unified booking creation for ride and tour
export const createBooking = createAsyncThunk(
    'booking/createBooking',
    async (bookingData, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            // Calls the unified /api/bookings/create endpoint
            const response = await axios.post(`${BACKEND_URL}/bookings/create`, bookingData, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Network error or unknown issue during booking.' });
        }
    }
);

export const fetchRideHistory = createAsyncThunk(
    'booking/fetchRideHistory',
    async (_, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            const response = await axios.get(`${BACKEND_URL}/bookings/ride-history`, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Network error or unknown issue.' });
        }
    }
);

export const fetchTourHistory = createAsyncThunk(
    'booking/fetchTourHistory',
    async (_, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            const response = await axios.get(`${BACKEND_URL}/bookings/tour-history`, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Network error or unknown issue.' });
        }
    }
);

// New Thunk: Find Nearby Drivers
export const findNearbyDrivers = createAsyncThunk(
    'booking/findNearbyDrivers',
    async (pickupLocation, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            const response = await axios.post(`${BACKEND_URL}/bookings/find-drivers`, { pickupLocation }, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Failed to find nearby drivers.' });
        }
    }
);

// New Thunk: Accept Ride (Driver action)
export const acceptRide = createAsyncThunk(
    'booking/acceptRide',
    async (rideId, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            const response = await axios.put(`${BACKEND_URL}/bookings/${rideId}/accept`, {}, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Failed to accept ride.' });
        }
    }
);

// New Thunk: Reject Ride (Driver action)
export const rejectRide = createAsyncThunk(
    'booking/rejectRide',
    async (rideId, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            const response = await axios.put(`${BACKEND_URL}/bookings/${rideId}/reject`, {}, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Failed to reject ride.' });
        }
    }
);

// New Thunk: Update Ride Status (Driver/Rider action)
export const updateRideStatus = createAsyncThunk(
    'booking/updateRideStatus',
    async ({ rideId, status, driverLocation = null, estimatedFare = null }, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            const payload = { status };
            if (driverLocation) payload.driverLocation = driverLocation; // For driver picking up or en route
            if (estimatedFare) payload.estimatedFare = estimatedFare; // For fare updates if needed

            const response = await axios.put(`${BACKEND_URL}/bookings/${rideId}/status`, payload, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Failed to update ride status.' });
        }
    }
);

// New Thunk: Fetch Ride by ID
export const fetchRideById = createAsyncThunk(
    'booking/fetchRideById',
    async (rideId, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            const response = await axios.get(`${BACKEND_URL}/bookings/ride/${rideId}`, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Failed to fetch ride details.' });
        }
    }
);

// New Thunk: Fetch Tour by ID
export const fetchTourById = createAsyncThunk(
    'booking/fetchTourById',
    async (tourId, { rejectWithValue, getState }) => {
        try {
            const config = getAuthHeaders(getState);
            const response = await axios.get(`${BACKEND_URL}/bookings/tour/${tourId}`, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Failed to fetch tour details.' });
        }
    }
);

const bookingSlice = createSlice({
    name: 'booking',
    initialState: {
        loading: false,
        error: null,
        successMessage: null,
        rideHistory: [],
        tourHistory: [],
        currentBooking: null, // To store details of an ongoing/selected booking
        nearbyDrivers: [], // To store available drivers
        fareEstimate: null, // Store the calculated fare estimate
    },
    reducers: {
        clearBookingMessages: (state) => {
            state.error = null;
            state.successMessage = null;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        // Reset specific booking state when a new booking process starts or completes
        resetBookingState: (state) => {
            state.loading = false;
            state.error = null;
            state.successMessage = null;
            state.currentBooking = null;
            state.nearbyDrivers = [];
            state.fareEstimate = null;
        },
        // Manually set fare estimate from a component
        setFareEstimate: (state, action) => {
            state.fareEstimate = action.payload;
        },
        // Update a specific ride/tour in history if its status changes
        updateBookingInHistory: (state, action) => {
            const updatedBooking = action.payload;
            // Check ride history
            const rideIndex = state.rideHistory.findIndex(
                (ride) => ride._id === updatedBooking._id || ride.bookingId === updatedBooking.bookingId
            );
            if (rideIndex !== -1) {
                state.rideHistory[rideIndex] = { ...state.rideHistory[rideIndex], ...updatedBooking };
            }
            // Check tour history
            const tourIndex = state.tourHistory.findIndex(
                (tour) => tour._id === updatedBooking._id || tour.bookingId === updatedBooking.bookingId
            );
            if (tourIndex !== -1) {
                state.tourHistory[tourIndex] = { ...state.tourHistory[tourIndex], ...updatedBooking };
            }
            // If the updated booking is the currently selected one
            if (state.currentBooking && (state.currentBooking._id === updatedBooking._id || state.currentBooking.bookingId === updatedBooking.bookingId)) {
                state.currentBooking = { ...state.currentBooking, ...updatedBooking };
            }
        }
    },
    extraReducers: (builder) => {
        builder
            // Process Payment
            .addCase(processPayment.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(processPayment.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = action.payload.message || 'Payment processed successfully!';
                // Potentially clear currentBooking if payment marks end of transaction
            })
            .addCase(processPayment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message || 'Payment processing failed.';
            })

            // Create Booking (unified for ride/tour)
            .addCase(createBooking.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.successMessage = null;
                state.currentBooking = null; // Clear previous booking while new one is pending
            })
            .addCase(createBooking.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = action.payload.message || 'Booking created successfully!';
                state.currentBooking = action.payload.booking; // Assuming the backend returns the created booking object
                // Add to history if needed, or let fetch history handle it
            })
            .addCase(createBooking.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message || 'Booking failed.';
            })

            // Fetch Ride History
            .addCase(fetchRideHistory.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchRideHistory.fulfilled, (state, action) => {
                state.loading = false;
                state.rideHistory = action.payload;
            })
            .addCase(fetchRideHistory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message || 'Failed to fetch ride history.';
            })

            // Fetch Tour History
            .addCase(fetchTourHistory.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTourHistory.fulfilled, (state, action) => {
                state.loading = false;
                state.tourHistory = action.payload;
            })
            .addCase(fetchTourHistory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message || 'Failed to fetch tour history.';
            })

            // Find Nearby Drivers
            .addCase(findNearbyDrivers.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.nearbyDrivers = []; // Clear previous drivers
            })
            .addCase(findNearbyDrivers.fulfilled, (state, action) => {
                state.loading = false;
                state.nearbyDrivers = action.payload.drivers || []; // Assuming backend returns an array of drivers
                state.successMessage = action.payload.message || 'Nearby drivers found!';
            })
            .addCase(findNearbyDrivers.rejected, (state, action) => {
                state.loading = false;
                state.nearbyDrivers = [];
                state.error = action.payload.message || 'Failed to find nearby drivers.';
            })

            // Accept Ride
            .addCase(acceptRide.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(acceptRide.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = action.payload.message || 'Ride accepted successfully!';
                state.currentBooking = action.payload.booking; // Update current booking with accepted status
                // Also update in history if present
                bookingSlice.caseReducers.updateBookingInHistory(state, { payload: action.payload.booking });
            })
            .addCase(acceptRide.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message || 'Failed to accept ride.';
            })

            // Reject Ride
            .addCase(rejectRide.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(rejectRide.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = action.payload.message || 'Ride rejected.';
                state.currentBooking = action.payload.booking; // Update current booking with rejected status
                // Also update in history
                bookingSlice.caseReducers.updateBookingInHistory(state, { payload: action.payload.booking });
            })
            .addCase(rejectRide.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message || 'Failed to reject ride.';
            })

            // Update Ride Status
            .addCase(updateRideStatus.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updateRideStatus.fulfilled, (state, action) => {
                state.loading = false;
                state.successMessage = action.payload.message || 'Ride status updated successfully!';
                state.currentBooking = action.payload.booking; // Update current booking with new status
                // Also update in history
                bookingSlice.caseReducers.updateBookingInHistory(state, { payload: action.payload.booking });
            })
            .addCase(updateRideStatus.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message || 'Failed to update ride status.';
            })

            // Fetch Ride By ID
            .addCase(fetchRideById.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.currentBooking = null; // Clear previous while fetching new
            })
            .addCase(fetchRideById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentBooking = action.payload; // Set the fetched ride as current booking
                state.error = null;
            })
            .addCase(fetchRideById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message || 'Failed to fetch ride details.';
                state.currentBooking = null;
            })

            // Fetch Tour By ID
            .addCase(fetchTourById.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.currentBooking = null; // Clear previous while fetching new
            })
            .addCase(fetchTourById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentBooking = action.payload; // Set the fetched tour as current booking
                state.error = null;
            })
            .addCase(fetchTourById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message || 'Failed to fetch tour details.';
                state.currentBooking = null;
            });
    },
});

export const { clearBookingMessages, setError, resetBookingState, setFareEstimate, updateBookingInHistory } = bookingSlice.actions;
export default bookingSlice.reducer;