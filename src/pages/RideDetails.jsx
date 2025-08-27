// frontend/src/pages/RideDetails.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    fetchRideById,
    updateRideStatus,
    acceptRide, // If a driver lands here before accepting
    rejectRide, // If a driver lands here before rejecting
    clearBookingMessages
} from '../redux/slices/bookingSlice'; // Adjust path if needed
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/RideDetails.css'; // Create this CSS file for styling

const RideDetails = () => {
    const { id: rideId } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { currentBooking: ride, loading, error, successMessage } = useSelector((state) => state.booking);
    const { user } = useSelector((state) => state.auth);

    const [cancellationReason, setCancellationReason] = useState('');
    const [showCancelModal, setShowCancelModal] = useState(false);

    useEffect(() => {
        if (rideId) {
            dispatch(fetchRideById(rideId));
        }
        // Clear messages when component mounts
        return () => {
            dispatch(clearBookingMessages());
        };
    }, [dispatch, rideId]);

    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage);
            dispatch(clearBookingMessages()); // Clear message after displaying
            // Refetch ride details to reflect status change
            dispatch(fetchRideById(rideId));
        }
        if (error) {
            toast.error(error);
            dispatch(clearBookingMessages()); // Clear error after displaying
        }
    }, [successMessage, error, dispatch, rideId]);

    if (loading && !ride) {
        return <div className="ride-details-container loading">Loading ride details...</div>;
    }

    if (error && !ride) {
        return <div className="ride-details-container error">Error: {error || 'Could not fetch ride details.'}</div>;
    }

    if (!ride) {
        return <div className="ride-details-container">Ride not found or no data.</div>;
    }

    // Determine user's role in relation to this ride
    const isRider = user && ride.rider && user._id === ride.rider._id;
    const isDriver = user && ride.driver && user._id === ride.driver._id;
    const isAdmin = user && user.role === 'admin';

    const handleStatusUpdate = async (status) => {
        if (!window.confirm(`Are you sure you want to set ride status to "${status}"?`)) {
            return;
        }
        dispatch(updateRideStatus({ rideId, status }));
    };

    const handleAcceptRide = async () => {
        if (!window.confirm('Are you sure you want to accept this ride?')) {
            return;
        }
        dispatch(acceptRide(rideId));
    };

    const handleRejectRide = async () => {
        if (!window.confirm('Are you sure you want to reject this ride?')) {
            return;
        }
        dispatch(rejectRide(rideId));
    };

    const handleCancelRide = async () => {
        if (!cancellationReason) {
            toast.error('Please provide a reason for cancellation.');
            return;
        }
        if (!window.confirm(`Are you sure you want to cancel this ride? Reason: ${cancellationReason}`)) {
            return;
        }
        dispatch(updateRideStatus({
            rideId,
            status: 'cancelled',
            cancellationReason,
            cancelledBy: isRider ? 'rider' : (isDriver ? 'driver' : 'admin')
        }));
        setShowCancelModal(false); // Close modal after dispatch
        setCancellationReason(''); // Clear reason
    };

    // Helper to format date and time
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const formatTime = (timeString) => {
        if (!timeString) return 'N/A';
        // Assuming timeString is like "HH:MM"
        const [hours, minutes] = timeString.split(':');
        const date = new Date();
        date.setHours(hours, minutes);
        const options = { hour: '2-digit', minute: '2-digit', hour12: true };
        return date.toLocaleTimeString(undefined, options);
    };

    return (
        <div className="ride-details-container">
            <h1>Ride Details - {ride.bookingId}</h1>

            <div className="ride-summary-card">
                <p><strong>Status:</strong> <span className={`status-${ride.status.toLowerCase()}`}>{ride.status}</span></p>
                <p><strong>Service Type:</strong> {ride.serviceType}</p>
                <p><strong>Pickup:</strong> {ride.pickupLocation?.address}</p>
                <p><strong>Drop-off:</strong> {ride.dropoffLocation?.address}</p>
                <p><strong>Pickup Date:</strong> {formatDate(ride.pickupDate)}</p>
                <p><strong>Pickup Time:</strong> {ride.pickupTime ? formatTime(ride.pickupTime) : 'N/A'}</p>
                <p><strong>Passengers:</strong> {ride.passengers}</p>
                <p><strong>Vehicle Type:</strong> {ride.vehicleType}</p>
                <p><strong>Fare:</strong> ₹{ride.fare?.toFixed(2) || 'N/A'}</p>
                <p><strong>Payment Method:</strong> {ride.paymentMethod}</p>
                <p><strong>Payment Status:</strong> {ride.paymentStatus}</p>

                {ride.tripType && <p><strong>Trip Type:</strong> {ride.tripType}</p>}
                {ride.returnDate && <p><strong>Return Date:</strong> {formatDate(ride.returnDate)}</p>}
                {ride.luggageCount > 0 && <p><strong>Luggage:</strong> {ride.luggageCount}</p>}
            </div>

            <div className="user-info-section">
                <h2>{isRider || isAdmin ? 'Driver Info' : 'Rider Info'}</h2>
                {isRider || isAdmin ? (
                    ride.driver ? (
                        <div className="info-card">
                            <p><strong>Name:</strong> {ride.driver.name}</p>
                            <p><strong>Phone:</strong> {ride.driver.phone}</p>
                            {ride.driverVehicle && (
                                <>
                                    <p><strong>Vehicle:</strong> {ride.driverVehicle.make} {ride.driverVehicle.model} ({ride.driverVehicle.color})</p>
                                    <p><strong>License Plate:</strong> {ride.driverVehicle.licensePlate}</p>
                                </>
                            )}
                            {/* Display driver's current location if available (for tracking) */}
                            {ride.driver.currentLocation && <p><strong>Driver Location:</strong> {ride.driver.currentLocation.coordinates[1].toFixed(4)}, {ride.driver.currentLocation.coordinates[0].toFixed(4)}</p>}
                        </div>
                    ) : (
                        <p>No driver assigned yet.</p>
                    )
                ) : (
                    ride.rider ? (
                        <div className="info-card">
                            <p><strong>Name:</strong> {ride.rider.name}</p>
                            <p><strong>Phone:</strong> {ride.rider.phone}</p>
                        </div>
                    ) : (
                        <p>Rider information not available.</p>
                    )
                )}
            </div>

            {/* Action Buttons based on Role and Ride Status */}
            <div className="action-buttons">
                {/* Driver Actions */}
                {isDriver && (ride.status === 'pending' || ride.status === 'searching') && (
                    <>
                        <button onClick={handleAcceptRide} className="btn-action accept">Accept Ride</button>
                        <button onClick={handleRejectRide} className="btn-action reject">Reject Ride</button>
                    </>
                )}

                {isDriver && ride.status === 'accepted' && (
                    <button onClick={() => handleStatusUpdate('driver-on-the-way')} className="btn-action primary">Driver On The Way</button>
                )}

                {isDriver && ride.status === 'driver-on-the-way' && (
                    <button onClick={() => handleStatusUpdate('arrived-at-pickup')} className="btn-action primary">Arrived at Pickup</button>
                )}

                {isDriver && ride.status === 'arrived-at-pickup' && (
                    <button onClick={() => handleStatusUpdate('started')} className="btn-action success">Start Ride</button>
                )}

                {isDriver && ride.status === 'started' && (
                    <button onClick={() => handleStatusUpdate('completed')} className="btn-action complete">Complete Ride</button>
                )}

                {/* Rider/Driver/Admin Cancel Button */}
                {(isRider || isDriver || isAdmin) && !['completed', 'cancelled', 'failed', 'no-driver-found'].includes(ride.status) && (
                    <button onClick={() => setShowCancelModal(true)} className="btn-action cancel">Cancel Ride</button>
                )}

                {/* Tracking / Map for Rider/Driver (Placeholder) */}
                {(isRider || isDriver) && ['accepted', 'driver-on-the-way', 'arrived-at-pickup', 'started'].includes(ride.status) && (
                    <button onClick={() => toast.info('Map tracking feature coming soon!')} className="btn-action secondary">View Live Map</button>
                )}
            </div>

            {showCancelModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Cancel Ride</h2>
                        <textarea
                            placeholder="Reason for cancellation (optional)"
                            value={cancellationReason}
                            onChange={(e) => setCancellationReason(e.target.value)}
                        ></textarea>
                        <div className="modal-actions">
                            <button onClick={handleCancelRide} className="btn-action cancel">Confirm Cancel</button>
                            <button onClick={() => setShowCancelModal(false)} className="btn-action secondary">Back</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RideDetails;