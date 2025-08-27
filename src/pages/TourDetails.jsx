// frontend/src/pages/TourDetails.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    fetchTourById,
    updateRideStatus, // Can potentially reuse if tours also have 'cancelled' status logic
    clearBookingMessages
} from '../redux/slices/bookingSlice'; // Adjust path if needed
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/TourDetails.css'; // Create this CSS file for styling

const TourDetails = () => {
    const { id: tourId } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { currentBooking: tour, loading, error, successMessage } = useSelector((state) => state.booking);
    const { user } = useSelector((state) => state.auth);

    const [cancellationReason, setCancellationReason] = useState('');
    const [showCancelModal, setShowCancelModal] = useState(false);

    useEffect(() => {
        if (tourId) {
            dispatch(fetchTourById(tourId));
        }
        // Clear messages when component mounts
        return () => {
            dispatch(clearBookingMessages());
        };
    }, [dispatch, tourId]);

    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage);
            dispatch(clearBookingMessages()); // Clear message after displaying
            // Refetch tour details to reflect status change if any
            dispatch(fetchTourById(tourId));
        }
        if (error) {
            toast.error(error);
            dispatch(clearBookingMessages()); // Clear error after displaying
        }
    }, [successMessage, error, dispatch, tourId]);

    if (loading && !tour) {
        return <div className="tour-details-container loading">Loading tour details...</div>;
    }

    if (error && !tour) {
        return <div className="tour-details-container error">Error: {error || 'Could not fetch tour details.'}</div>;
    }

    if (!tour) {
        return <div className="tour-details-container">Tour not found or no data.</div>;
    }

    // Determine user's role in relation to this tour
    const isUser = user && tour.user && user._id === tour.user._id;
    const isAdmin = user && user.role === 'admin';

    const handleCancelTour = async () => {
        if (!cancellationReason) {
            toast.error('Please provide a reason for cancellation.');
            return;
        }
        if (!window.confirm(`Are you sure you want to cancel this tour? Reason: ${cancellationReason}`)) {
            return;
        }
        // Assuming Tour model can also use a 'cancelled' status and a similar update mechanism
        // If your Tour model update logic is different, you might need a separate thunk for tours.
        // For simplicity, I'm reusing updateRideStatus conceptual pattern.
        // You'd ideally have: dispatch(updateTourStatus({ tourId, status: 'cancelled', cancellationReason }));
        // For now, let's just simulate the concept, you'd implement the actual API call.
        console.log(`Cancelling tour ${tourId} with reason: ${cancellationReason}`);
        // Dispatch an action to update tour status (you'll need to implement this backend API route and thunk)
        // For example: dispatch(updateTourStatus({ tourId, status: 'cancelled', cancellationReason, cancelledBy: isUser ? 'user' : 'admin' }));
        toast.info('Tour cancellation logic to be fully implemented with backend endpoint.');
        setShowCancelModal(false);
        setCancellationReason('');
        // Immediately update local state for better UX, then refetch
        dispatch(fetchTourById(tourId)); // Refetch to show actual status after backend update
    };

    // Helper to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    return (
        <div className="tour-details-container">
            <h1>Tour Details - {tour.bookingId}</h1>

            <div className="tour-summary-card">
                <p><strong>Status:</strong> <span className={`status-${tour.status.toLowerCase()}`}>{tour.status}</span></p>
                <p><strong>Tour Package:</strong> {tour.tourPackageName}</p>
                <p><strong>Tour Date:</strong> {formatDate(tour.tourDate)}</p>
                <p><strong>Number of Passengers:</strong> {tour.numberOfPassengers}</p>
                <p><strong>Total Price:</strong> ₹{tour.totalPrice?.toFixed(2) || 'N/A'}</p>
                <p><strong>Payment Method:</strong> {tour.paymentMethod}</p>
                <p><strong>Payment Status:</strong> {tour.paymentStatus}</p>
                {tour.notes && <p><strong>Notes:</strong> {tour.notes}</p>}
            </div>

            <div className="user-info-section">
                <h2>Booked By</h2>
                {tour.user ? (
                    <div className="info-card">
                        <p><strong>Name:</strong> {tour.user.name}</p>
                        <p><strong>Phone:</strong> {tour.user.phone}</p>
                        <p><strong>Email:</strong> {tour.user.email}</p>
                    </div>
                ) : (
                    <p>User information not available.</p>
                )}
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
                {(isUser || isAdmin) && !['completed', 'cancelled', 'failed'].includes(tour.status) && (
                    <button onClick={() => setShowCancelModal(true)} className="btn-action cancel">Cancel Tour</button>
                )}
            </div>

            {showCancelModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Cancel Tour</h2>
                        <textarea
                            placeholder="Reason for cancellation (optional)"
                            value={cancellationReason}
                            onChange={(e) => setCancellationReason(e.target.value)}
                        ></textarea>
                        <div className="modal-actions">
                            <button onClick={handleCancelTour} className="btn-action cancel">Confirm Cancel</button>
                            <button onClick={() => setShowCancelModal(false)} className="btn-action secondary">Back</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TourDetails;