// frontend/src/pages/DriverDashboard.jsx
import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    fetchRideHistory,
    acceptRide,
    rejectRide,
    updateRideStatus,
    clearBookingMessages,
    // findNearbyDrivers // Not typically used by driver to 'find' rides, but to listen for them
} from '../redux/slices/bookingSlice'; // Adjust path if needed
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/DriverDashboard.css'; // Create this CSS file for styling

const DriverDashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const {
        rideHistory,
        loading,
        error,
        successMessage,
        currentBooking // This might be used if a ride is clicked and becomes 'current'
    } = useSelector((state) => state.booking);
    const { user } = useSelector((state) => state.auth);

    const [incomingRequests, setIncomingRequests] = useState([]);
    const [activeRide, setActiveRide] = useState(null);
    const [isOnline, setIsOnline] = useState(false); // Driver's online/offline status

    useEffect(() => {
        // Fetch driver's ride history on component mount
        dispatch(fetchRideHistory());

        // --- Simulate Incoming Ride Requests ---
        // In a real application, this would come from a WebSocket or polling
        // For demonstration, let's just use a placeholder
        const simulateIncoming = setInterval(() => {
            // Check if there's no active ride and driver is online
            if (isOnline && !activeRide && Math.random() < 0.5) { // 50% chance to simulate a new request
                const newRequestId = `REQ-${Date.now().toString().slice(-6)}`;
                const newRequest = {
                    _id: newRequestId,
                    bookingId: newRequestId,
                    serviceType: 'ride',
                    pickupLocation: { address: `Random Pickup St ${Math.floor(Math.random() * 100)}` },
                    dropoffLocation: { address: `Random Dropoff Ave ${Math.floor(Math.random() * 100)}` },
                    fare: (Math.random() * 500 + 100).toFixed(2),
                    status: 'searching', // Or 'pending'
                    pickupTime: 'Now',
                    rider: { name: `Rider ${Math.floor(Math.random() * 100)}`, phone: '987-654-3210' },
                    createdAt: new Date().toISOString(),
                    // Add any other relevant details for driver to see
                };
                setIncomingRequests((prev) => {
                    // Prevent duplicate requests for this simple simulation
                    if (!prev.some(req => req._id === newRequest._id)) {
                        toast.info(`New ride request: ${newRequest.pickupLocation.address}`);
                        return [...prev, newRequest];
                    }
                    return prev;
                });
            }
        }, 10000); // Check for new requests every 10 seconds

        return () => {
            clearInterval(simulateIncoming);
            dispatch(clearBookingMessages());
        };
    }, [dispatch, isOnline, activeRide]);

    // Update active ride and clear incoming requests if one is accepted
    useEffect(() => {
        if (rideHistory && user) {
            // Find the driver's current active ride (accepted, driver-on-the-way, arrived, started)
            const current = rideHistory.find(
                ride => ride.driver?._id === user._id &&
                ['accepted', 'driver-on-the-way', 'arrived-at-pickup', 'started'].includes(ride.status)
            );
            setActiveRide(current);
        }
    }, [rideHistory, user]); // Depend on rideHistory and user for updates

    // Handle toast messages from Redux state
    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage);
            dispatch(clearBookingMessages());
            dispatch(fetchRideHistory()); // Re-fetch history to reflect changes
        }
        if (error) {
            toast.error(error);
            dispatch(clearBookingMessages());
        }
    }, [successMessage, error, dispatch]);


    const handleAccept = async (rideId) => {
        await dispatch(acceptRide(rideId));
        setIncomingRequests(prev => prev.filter(req => req._id !== rideId)); // Remove from incoming
    };

    const handleReject = async (rideId) => {
        await dispatch(rejectRide(rideId));
        setIncomingRequests(prev => prev.filter(req => req._id !== rideId)); // Remove from incoming
    };

    const handleUpdateStatus = async (rideId, status) => {
        await dispatch(updateRideStatus({ rideId, status }));
    };

    const handleViewRideDetails = (rideId) => {
        navigate(`/rides/${rideId}`);
    };

    const toggleOnlineStatus = () => {
        setIsOnline(prev => !prev);
        // In a real app, this would update driver status in backend
        toast.info(`Driver status: ${!isOnline ? 'Online' : 'Offline'}`);
    };

    // Helper to format date and time
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const formatTime = (timeString) => {
        if (!timeString) return 'N/A';
        const [hours, minutes] = timeString.split(':');
        const date = new Date();
        date.setHours(hours, minutes);
        const options = { hour: '2-digit', minute: '2-digit', hour12: true };
        return date.toLocaleTimeString(undefined, options);
    };

    return (
        <div className="driver-dashboard-container">
            <h1>Driver Dashboard - {user?.name}</h1>
            <p className={`status-indicator ${isOnline ? 'online' : 'offline'}`}>
                You are currently: <strong>{isOnline ? 'ONLINE' : 'OFFLINE'}</strong>
                <button onClick={toggleOnlineStatus} className="toggle-online-btn">
                    Go {isOnline ? 'Offline' : 'Online'}
                </button>
            </p>

            {loading && <div className="loading-spinner"></div>}
            {error && <p className="error-message">{error}</p>}

            {/* Section for Active Ride */}
            <div className="dashboard-section active-ride-section">
                <h2>Current Active Ride</h2>
                {activeRide ? (
                    <div className="ride-card active">
                        <h3>Ride ID: {activeRide.bookingId}</h3>
                        <p><strong>Status:</strong> <span className={`status-${activeRide.status.toLowerCase()}`}>{activeRide.status}</span></p>
                        <p><strong>Pickup:</strong> {activeRide.pickupLocation?.address}</p>
                        <p><strong>Drop-off:</strong> {activeRide.dropoffLocation?.address}</p>
                        <p><strong>Rider:</strong> {activeRide.rider?.name} ({activeRide.rider?.phone})</p>
                        <p><strong>Fare:</strong> ₹{activeRide.fare?.toFixed(2) || 'N/A'}</p>

                        <div className="ride-actions">
                            {activeRide.status === 'accepted' && (
                                <button onClick={() => handleUpdateStatus(activeRide._id, 'driver-on-the-way')} className="btn-driver-action primary">Start Journey to Pickup</button>
                            )}
                            {activeRide.status === 'driver-on-the-way' && (
                                <button onClick={() => handleUpdateStatus(activeRide._id, 'arrived-at-pickup')} className="btn-driver-action primary">Arrived at Pickup</button>
                            )}
                            {activeRide.status === 'arrived-at-pickup' && (
                                <button onClick={() => handleUpdateStatus(activeRide._id, 'started')} className="btn-driver-action success">Start Ride with Rider</button>
                            )}
                            {activeRide.status === 'started' && (
                                <button onClick={() => handleUpdateStatus(activeRide._id, 'completed')} className="btn-driver-action complete">Complete Ride</button>
                            )}
                            <button onClick={() => handleViewRideDetails(activeRide._id)} className="btn-driver-action secondary">View Full Details</button>
                        </div>
                    </div>
                ) : (
                    <p>No active ride at the moment.</p>
                )}
            </div>

            {/* Section for Incoming Ride Requests */}
            <div className="dashboard-section incoming-requests-section">
                <h2>Incoming Ride Requests ({incomingRequests.length})</h2>
                {incomingRequests.length === 0 ? (
                    <p>No new ride requests.</p>
                ) : (
                    <div className="requests-list">
                        {incomingRequests.map((request) => (
                            <div key={request._id} className="ride-card incoming">
                                <h3>Request ID: {request.bookingId}</h3>
                                <p><strong>Pickup:</strong> {request.pickupLocation?.address}</p>
                                <p><strong>Drop-off:</strong> {request.dropoffLocation?.address}</p>
                                <p><strong>Approx. Fare:</strong> ₹{request.fare}</p>
                                <p><strong>Service:</strong> {request.serviceType}</p>
                                <div className="request-actions">
                                    <button onClick={() => handleAccept(request._id)} className="btn-driver-action accept">Accept</button>
                                    <button onClick={() => handleReject(request._id)} className="btn-driver-action reject">Reject</button>
                                    <button onClick={() => handleViewRideDetails(request._id)} className="btn-driver-action secondary">Details</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Section for Ride History */}
            <div className="dashboard-section ride-history-section">
                <h2>My Ride History</h2>
                {rideHistory.length === 0 ? (
                    <p>No past rides to display.</p>
                ) : (
                    <div className="history-list">
                        {rideHistory.filter(ride => ride.status === 'completed' || ride.status === 'cancelled' || ride.status === 'rejected').map((ride) => (
                            <div key={ride._id} className="ride-card history">
                                <p><strong>ID:</strong> {ride.bookingId}</p>
                                <p><strong>Date:</strong> {formatDate(ride.createdAt)}</p>
                                <p><strong>Status:</strong> <span className={`status-${ride.status.toLowerCase()}`}>{ride.status}</span></p>
                                <p><strong>From:</strong> {ride.pickupLocation?.address}</p>
                                <p><strong>To:</strong> {ride.dropoffLocation?.address}</p>
                                <p><strong>Fare:</strong> ₹{ride.fare?.toFixed(2) || 'N/A'}</p>
                                <button onClick={() => handleViewRideDetails(ride._id)} className="btn-driver-action small">View Details</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {/* Optional: Driver Location Sending - Placeholder for future development */}
            {isOnline && (
                 <div className="dashboard-section location-tracking-section">
                    <h2>Live Location Tracking (Coming Soon)</h2>
                    <p>Your current location will be shared with the system when online.</p>
                    {/* Placeholder for actual map or location display */}
                    <button onClick={() => toast.info('Real-time location updates are being developed!')} className="btn-driver-action secondary">Simulate Location Update</button>
                 </div>
            )}
        </div>
    );
};

export default DriverDashboard;