// frontend/src/pages/CurrentRideScreen.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import { Container, Spinner, Alert, Card, Button } from "react-bootstrap";
import MapDisplay from "../components/MapDisplay";
// REMOVE THIS LINE: import { Wrapper } from "@googlemaps/react-wrapper";
import useGoogleMapsApi from "../hooks/useGoogleMapsApi";
import io from "socket.io-client"; // Import socket.io-client

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

function CurrentRideScreen() {
    const { rideId } = useParams();
    const navigate = useNavigate();
    const { token, user } = useSelector((state) => state.auth);

    const [rideDetails, setRideDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [driverLocation, setDriverLocation] = useState(null); // State to track live driver location
    const socketRef = useRef(null);

    // Load Google Maps API using your custom hook
    const { isLoaded: isMapsApiLoaded, loadError: mapsApiLoadError } = useGoogleMapsApi();

    // Effect to fetch ride details on component mount
    useEffect(() => {
        const fetchRideDetails = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${token}` },
                };
                const response = await axios.get(`${BACKEND_URL}/api/rides/${rideId}`, config); // Assuming an API endpoint for fetching ride details
                setRideDetails(response.data);
                setError(null);
            } catch (err) {
                console.error("Error fetching ride details:", err);
                setError(err.response?.data?.message || "Failed to load ride details.");
                toast.error(err.response?.data?.message || "Failed to load ride details.");
            } finally {
                setLoading(false);
            }
        };
        fetchRideDetails();
    }, [rideId, token]);

    // Effect for WebSocket connection and handling live location updates
    useEffect(() => {
        if (!rideDetails || !user) return; // Wait for rideDetails and user to be loaded

        // Determine if the current user is the rider or the driver
        const isRider = user.role === 'rider' || user.role === 'user';
        const isDriver = user.role === 'driver';

        // Connect to WebSocket server
        socketRef.current = io(BACKEND_URL, {
            query: { token, rideId }, // Send token and rideId for authentication and room joining
        });

        socketRef.current.on('connect', () => {
            console.log(`Socket connected for ride ${rideId}`);
            // Join a room specific to this ride
            socketRef.current.emit('joinRideRoom', rideId);
            toast.info(`Connected to ride updates for ${rideId}`);
        });

        socketRef.current.on('disconnect', () => {
            console.log(`Socket disconnected for ride ${rideId}`);
            toast.warn('Disconnected from ride updates.');
        });

        socketRef.current.on('driverLocationUpdate', (location) => {
            console.log('Received driver location update:', location);
            setDriverLocation(location); // Update driver's live location
        });

        socketRef.current.on('rideStatusUpdate', (status) => {
            console.log('Received ride status update:', status);
            setRideDetails(prevDetails => ({ ...prevDetails, status }));
            toast.info(`Ride status updated to: ${status}`);

            if (status === 'completed' || status === 'cancelled') {
                toast.success(`Ride ${status}! Redirecting...`);
                // Consider redirecting after a short delay
                setTimeout(() => {
                    navigate(isRider ? '/dashboard/user' : '/dashboard/driver');
                }, 3000);
            }
        });

        socketRef.current.on('error', (err) => {
            console.error('Socket error:', err);
            toast.error(`Socket error: ${err.message || 'An unknown error occurred'}`);
        });

        // If current user is the driver and location permissions are granted, start sending location
        let locationInterval;
        if (isDriver && navigator.geolocation) {
            locationInterval = setInterval(() => {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const { latitude, longitude } = position.coords;
                        const currentLocation = { lat: latitude, lng: longitude };
                        socketRef.current.emit('updateDriverLocation', { rideId, location: currentLocation });
                        console.log("Emitting driver location:", currentLocation);
                    },
                    (geoError) => {
                        console.warn("Error getting driver GPS location:", geoError);
                        // toast.warn("Failed to get current GPS location for driver updates."); // Too chatty
                    },
                    { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
                );
            }, 5000); // Send location every 5 seconds
        }


        return () => {
            console.log(`Cleaning up socket for ride ${rideId}`);
            if (socketRef.current) {
                socketRef.current.emit('leaveRideRoom', rideId);
                socketRef.current.disconnect();
            }
            if (locationInterval) {
                clearInterval(locationInterval);
            }
        };
    }, [rideDetails, rideId, token, user, navigate]); // Re-run if rideDetails or user changes

    // Handlers for driver actions
    const handleUpdateRideStatus = useCallback(async (newStatus) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };
            await axios.put(`${BACKEND_URL}/api/rides/${rideId}/status`, { status: newStatus }, config);
            // Status update will be received via WebSocket and trigger state update
            toast.success(`Ride status updated to ${newStatus}`);
        } catch (err) {
            console.error(`Error updating ride status to ${newStatus}:`, err);
            toast.error(err.response?.data?.message || `Failed to update ride status to ${newStatus}.`);
        }
    }, [rideId, token]);

    if (loading) {
        return (
            <Container className="text-center my-5">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
                <p className="mt-3">Loading ride details...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="my-5">
                <Alert variant="danger">
                    Error: {error}
                    <Button variant="link" onClick={() => navigate(-1)}>Go Back</Button>
                </Alert>
            </Container>
        );
    }

    if (!rideDetails) {
        return (
            <Container className="my-5">
                <Alert variant="info">
                    No ride details found. This ride might not exist or you don't have access.
                    <Button variant="link" onClick={() => navigate('/')}>Go Home</Button>
                </Alert>
            </Container>
        );
    }

    const isRider = user?.role === 'rider' || user?.role === 'user';
    const isDriver = user?.role === 'driver';

    // Determine map center
    let mapCenter = null;
    if (driverLocation) {
        mapCenter = driverLocation;
    } else if (rideDetails.pickupLocation?.latitude && rideDetails.pickupLocation?.longitude) {
        mapCenter = { lat: rideDetails.pickupLocation.latitude, lng: rideDetails.pickupLocation.longitude };
    }

    // Drivers/Markers for the map: rider's pickup and dropoff, and driver's current location
    const mapMarkers = [];
    if (rideDetails.pickupLocation?.latitude && rideDetails.pickupLocation?.longitude) {
        mapMarkers.push({
            id: 'pickup',
            position: { lat: rideDetails.pickupLocation.latitude, lng: rideDetails.pickupLocation.longitude },
            label: 'P',
            title: 'Pickup Location',
            icon: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png' // Green for pickup
        });
    }
    if (rideDetails.dropoffLocation?.latitude && rideDetails.dropoffLocation?.longitude) {
        mapMarkers.push({
            id: 'dropoff',
            position: { lat: rideDetails.dropoffLocation.latitude, lng: rideDetails.dropoffLocation.longitude },
            label: 'D',
            title: 'Drop-off Location',
            icon: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png' // Red for dropoff
        });
    }
    if (driverLocation) {
        mapMarkers.push({
            id: 'driver',
            position: driverLocation,
            label: 'C', // Car icon or 'C' for Car
            title: `${rideDetails.driver?.name || 'Driver'}'s Current Location`,
            icon: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' // Blue for driver
        });
    }


    return (
        <Container className="my-5">
            <h1 className="text-center mb-4">Live Ride Tracking</h1>
            <Card className="mb-4 shadow-sm">
                <Card.Header className="bg-primary text-white">
                    <h5>Ride ID: {rideDetails._id}</h5>
                </Card.Header>
                <Card.Body>
                    <Row>
                        <Col md={6}>
                            <p><strong>Status:</strong> <span className={`badge ${rideDetails.status === 'pending' ? 'bg-warning' : rideDetails.status === 'accepted' ? 'bg-info' : rideDetails.status === 'on-route' ? 'bg-primary' : rideDetails.status === 'started' ? 'bg-success' : 'bg-secondary'}`}>{rideDetails.status.toUpperCase()}</span></p>
                            <p><strong>Pickup:</strong> {rideDetails.pickupLocation.address}</p>
                            <p><strong>Drop-off:</strong> {rideDetails.dropoffLocation?.address || 'N/A'}</p>
                            <p><strong>Fare:</strong> ₹{rideDetails.fare?.toFixed(2) || 'N/A'}</p>
                            <p><strong>Passengers:</strong> {rideDetails.passengers}</p>
                        </Col>
                        <Col md={6}>
                            <p><strong>Driver:</strong> {rideDetails.driver?.name || 'Assigning Driver...'}</p>
                            <p><strong>Driver Contact:</strong> {rideDetails.driver?.phone || 'N/A'}</p>
                            <p><strong>Vehicle:</strong> {rideDetails.driver?.vehicleType || 'N/A'} ({rideDetails.driver?.licensePlate || 'N/A'})</p>
                            {driverLocation && (
                                <p><strong>Driver Location:</strong> Lat: {driverLocation.lat.toFixed(4)}, Lng: {driverLocation.lng.toFixed(4)}</p>
                            )}
                        </Col>
                    </Row>
                    {isDriver && (
                        <div className="mt-3 d-flex justify-content-end gap-2">
                            {rideDetails.status === 'pending' && (
                                <Button variant="success" onClick={() => handleUpdateRideStatus('accepted')}>Accept Ride</Button>
                            )}
                             {rideDetails.status === 'accepted' && (
                                <Button variant="info" onClick={() => handleUpdateRideStatus('on-route')}>On Route</Button>
                            )}
                            {rideDetails.status === 'on-route' && (
                                <Button variant="primary" onClick={() => handleUpdateRideStatus('started')}>Start Ride</Button>
                            )}
                            {rideDetails.status === 'started' && (
                                <Button variant="success" onClick={() => handleUpdateRideStatus('completed')}>Complete Ride</Button>
                            )}
                            {['pending', 'accepted', 'on-route', 'started'].includes(rideDetails.status) && (
                                <Button variant="danger" onClick={() => handleUpdateRideStatus('cancelled')}>Cancel Ride</Button>
                            )}
                        </div>
                    )}
                </Card.Body>
            </Card>

            <h3 className="text-center mb-3">Live Map</h3>
            {mapsApiLoadError && <Alert variant="danger">Map Loading Error: {mapsApiLoadError}</Alert>}
            {!isMapsApiLoaded ? (
                <div className="text-center my-5">
                    <Spinner animation="border" role="status" />
                    <p className="mt-3">Loading map...</p>
                </div>
            ) : (
                <div style={{ height: '500px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
                    <MapDisplay
                        center={mapCenter}
                        markers={mapMarkers} // Pass combined markers
                        zoom={12} // Adjust zoom as needed
                    />
                </div>
            )}
        </Container>
    );
}

export default CurrentRideScreen;