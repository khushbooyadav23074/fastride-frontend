// frontend/src/pages/BookRideTour.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Container, Form, Button, Row, Col, Alert, Spinner, ListGroup } from 'react-bootstrap';
import axios from 'axios';
import { useSelector } from 'react-redux'; // To get JWT token for authenticated requests
import { useNavigate, useParams } from 'react-router-dom'; // To get serviceType from URL and navigate
import { toast } from 'react-toastify'; // For user notifications

import MapDisplay from '../components/MapDisplay'; // Import the new MapDisplay component
import useGoogleMapsApi from '../hooks/useGoogleMapsApi'; // Import the custom hook for map loading
import styles from './BookRideTour.module.css'; // Assuming you have a CSS module for this page

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

function BookRideTour() {
    const navigate = useNavigate();
    const { serviceType: urlServiceType } = useParams(); // Get serviceType from URL params

    // State for rider's input and location
    const [pickupLocation, setPickupLocation] = useState({ address: '', latitude: null, longitude: null });
    const [dropoffLocation, setDropoffLocation] = useState({ address: '', latitude: null, longitude: null });
    const [passengers, setPassengers] = useState(1);
    const [serviceType, setServiceType] = useState(urlServiceType || 'ride'); // Initialize from URL or default
    const [specificServiceType, setSpecificServiceType] = useState(
        serviceType === 'ride' ? 'airport-pickup' : 'city-tour' // Default based on serviceType
    );

    // State for fare estimation
    const [estimatedFare, setEstimatedFare] = useState(null);
    const [loadingFare, setLoadingFare] = useState(false);
    const [fareError, setFareError] = useState(null);

    // State for driver matching and display
    const [nearbyDrivers, setNearbyDrivers] = useState([]);
    const [loadingDrivers, setLoadingDrivers] = useState(false);
    const [findingDriversError, setFindingDriversError] = useState(null);
    const [selectedDriver, setSelectedDriver] = useState(null); // State to store the selected driver

    // State for booking process
    const [bookingLoading, setBookingLoading] = useState(false);
    const [bookingError, setBookingError] = useState(null);

    // State for user's current GPS location
    const [userCurrentLocation, setUserCurrentLocation] = useState(null);
    const [gettingLocation, setGettingLocation] = useState(false);
    const [locationError, setLocationError] = useState(null);

    // Refs for Google Places Autocomplete inputs
    const pickupAutocompleteRef = useRef(null);
    const dropoffAutocompleteRef = useRef(null); // Ref for dropoff
    // Load Google Maps API with 'places' library for autocomplete
    const { isLoaded: isMapsApiLoaded, loadError: mapsApiLoadError } = useGoogleMapsApi(['places']);

    // Get authentication token from Redux store
    const { token } = useSelector(state => state.auth);

    // --- Effects ---

    // Effect to set specificServiceType when serviceType changes
    useEffect(() => {
        if (serviceType === 'ride') {
            setSpecificServiceType('airport-pickup');
        } else {
            setSpecificServiceType('city-tour');
        }
    }, [serviceType]);

    // Effect to get user's current GPS location on component mount
    useEffect(() => {
        setGettingLocation(true);
        setLocationError(null); // Clear previous location errors
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setUserCurrentLocation({ latitude, longitude });
                    setGettingLocation(false);
                },
                (error) => {
                    console.error("Error getting user's GPS location:", error);
                    setLocationError(`Failed to get current location: ${error.message}. Please allow location access.`);
                    setGettingLocation(false);
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 } // High accuracy, 10s timeout, no cached position
            );
        } else {
            setLocationError('Geolocation is not supported by your browser.');
            setGettingLocation(false);
        }
    }, []);

    // Effect for Google Places Autocomplete on pickup location input
    useEffect(() => {
        if (isMapsApiLoaded && pickupAutocompleteRef.current) {
            const autocomplete = new window.google.maps.places.Autocomplete(
                pickupAutocompleteRef.current,
                { types: ['address'], componentRestrictions: { country: 'in' } } // Restrict to India
            );

            autocomplete.addListener('place_changed', () => {
                const place = autocomplete.getPlace();
                if (place.geometry) {
                    setPickupLocation({
                        address: place.formatted_address,
                        latitude: place.geometry.location.lat(),
                        longitude: place.geometry.location.lng(),
                    });
                } else {
                    setPickupLocation({ address: pickupAutocompleteRef.current.value, latitude: null, longitude: null });
                }
            });
        }
    }, [isMapsApiLoaded]);

    // Effect for Google Places Autocomplete on dropoff location input
    useEffect(() => {
        if (isMapsApiLoaded && dropoffAutocompleteRef.current) {
            const autocomplete = new window.google.maps.places.Autocomplete(
                dropoffAutocompleteRef.current,
                { types: ['address'], componentRestrictions: { country: 'in' } } // Restrict to India
            );

            autocomplete.addListener('place_changed', () => {
                const place = autocomplete.getPlace();
                if (place.geometry) {
                    setDropoffLocation({
                        address: place.formatted_address,
                        latitude: place.geometry.location.lat(),
                        longitude: place.geometry.location.lng(),
                    });
                } else {
                    setDropoffLocation({ address: dropoffAutocompleteRef.current.value, latitude: null, longitude: null });
                }
            });
        }
    }, [isMapsApiLoaded]);

    // Effect to calculate fare whenever pickup or dropoff locations change
    useEffect(() => {
        const calculateFare = async () => {
            if (!pickupLocation.latitude || !dropoffLocation.latitude) {
                setEstimatedFare(null);
                setFareError(null);
                return;
            }

            setLoadingFare(true);
            setFareError(null);

            try {
                const config = {
                    headers: { 'Content-Type': 'application/json' },
                };
                const response = await axios.post(
                    `${BACKEND_URL}/api/bookings/estimate-fare`,
                    {
                        pickupLatitude: pickupLocation.latitude,
                        pickupLongitude: pickupLocation.longitude,
                        dropoffLatitude: dropoffLocation.latitude,
                        dropoffLongitude: dropoffLocation.longitude,
                        serviceType,
                        specificServiceType,
                    },
                    config
                );
                setEstimatedFare(response.data.estimatedFare);
            } catch (err) {
                console.error('Error estimating fare:', err);
                setFareError(err.response?.data?.message || 'Failed to estimate fare.');
                setEstimatedFare(null);
            } finally {
                setLoadingFare(false);
            }
        };

        const handler = setTimeout(() => {
            calculateFare();
        }, 500); // Debounce fare calculation

        return () => clearTimeout(handler);
    }, [pickupLocation, dropoffLocation, serviceType, specificServiceType]);


    // --- Handlers ---

    // Handler to set pickup location to user's current GPS location
    const handleUseCurrentLocation = async () => {
        if (userCurrentLocation && userCurrentLocation.latitude && userCurrentLocation.longitude) {
            setGettingLocation(true);
            setLocationError(null);
            try {
                // Reverse geocode to get a readable address for the map input
                const response = await axios.get(
                    `https://maps.googleapis.com/maps/api/geocode/json?latlng=${userCurrentLocation.latitude},${userCurrentLocation.longitude}&key=${import.meta.env.VITE_Maps_CLIENT_API_KEY}`
                );
                if (response.data.status === 'OK' && response.data.results.length > 0) {
                    const address = response.data.results[0].formatted_address;
                    setPickupLocation({
                        address: address,
                        latitude: userCurrentLocation.latitude,
                        longitude: userCurrentLocation.longitude,
                    });
                } else {
                    setPickupLocation({
                        address: `Lat: ${userCurrentLocation.latitude.toFixed(4)}, Lng: ${userCurrentLocation.longitude.toFixed(4)}`,
                        latitude: userCurrentLocation.latitude,
                        longitude: userCurrentLocation.longitude,
                    });
                    toast.warn("Could not get a readable address for your current location, using coordinates.");
                }
            } catch (error) {
                console.error("Error reverse geocoding:", error);
                setPickupLocation({
                    address: `Lat: ${userCurrentLocation.latitude.toFixed(4)}, Lng: ${userCurrentLocation.longitude.toFixed(4)}`,
                    latitude: userCurrentLocation.latitude,
                    longitude: userCurrentLocation.longitude,
                });
                toast.error("Failed to get readable address. Ensure your API key is valid and billing is enabled.");
            } finally {
                setGettingLocation(false);
            }
        } else {
            toast.error("Current location not available. Please ensure GPS is on and permissions are granted.");
            setLocationError("Current location not available. Please ensure GPS is on and permissions are granted.");
        }
    };

    // Handler to find nearby drivers
    const handleFindDrivers = async (e) => {
        e.preventDefault();
        setNearbyDrivers([]); // Clear previous search results
        setSelectedDriver(null); // Clear selected driver
        setFindingDriversError(null); // Clear previous errors
        setLoadingDrivers(true); // Indicate loading state

        if (!pickupLocation.latitude || !pickupLocation.longitude) {
            setFindingDriversError('Please select a valid pickup location with coordinates (use autocomplete or current location).');
            setLoadingDrivers(false);
            return;
        }

        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`, // Send JWT token for protected route
                },
            };
            const response = await axios.post(
                `${BACKEND_URL}/api/bookings/find-drivers`,
                { pickupLocation }, // Send the pickup location object
                config
            );
            setNearbyDrivers(response.data.drivers); // Set the found drivers
            setFindingDriversError(null); // Clear errors on success
            if (response.data.drivers.length === 0) {
                toast.info("No drivers found nearby. Please try a different location or time.");
            } else {
                toast.success(`${response.data.drivers.length} drivers found nearby!`);
            }
        } catch (err) {
            console.error('Error finding drivers:', err);
            const errorMessage = err.response?.data?.message || 'Failed to find drivers. Please try again.';
            setFindingDriversError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoadingDrivers(false); // End loading state
        }
    };

    // Handler to select a driver
    const handleSelectDriver = (driver) => {
        setSelectedDriver(driver);
        toast.info(`You've selected ${driver.name}. Click 'Book Now' to confirm.`);
    };

    // Handler to initiate the booking
    const handleBookRideOrTour = async () => {
        setBookingLoading(true);
        setBookingError(null);

        if (!selectedDriver) {
            setBookingError("Please select a driver first.");
            toast.error("Please select a driver first.");
            setBookingLoading(false);
            return;
        }
        if (!pickupLocation.latitude || !dropoffLocation.latitude) {
            setBookingError("Pickup and Drop-off locations are required for booking.");
            toast.error("Pickup and Drop-off locations are required for booking.");
            setBookingLoading(false);
            return;
        }
        if (!estimatedFare) {
             setBookingError("Fare estimation failed. Please re-enter locations.");
             toast.error("Fare estimation failed. Please re-enter locations.");
             setBookingLoading(false);
             return;
        }


        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            };

            const bookingData = {
                serviceType,
                specificServiceType,
                pickupLocation,
                dropoffLocation,
                passengers: parseInt(passengers), // Ensure it's a number
                fare: estimatedFare,
                driverId: selectedDriver._id,
            };

            const response = await axios.post(
                `${BACKEND_URL}/api/bookings/create`, // This endpoint needs to be created on backend
                bookingData,
                config
            );

            toast.success('Booking successful!');
            navigate(`/rides/${response.data.booking._id}`); // Navigate to ride details page
        } catch (err) {
            console.error('Error booking ride/tour:', err);
            const errorMessage = err.response?.data?.message || 'Failed to book ride/tour. Please try again.';
            setBookingError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setBookingLoading(false);
        }
    };


    return (
        <Container className="my-5">
            <Row className="justify-content-center">
                <Col md={10} lg={9}>
                    <div className="p-4 shadow-sm bg-white rounded-3">
                        <h1 className="text-center mb-4">Book Your {serviceType === 'ride' ? 'Ride' : 'Tour'}</h1>
                        <p className="text-center mb-4 text-muted">
                            Enter your details to find available {serviceType === 'ride' ? 'drivers' : 'tour guides'}.
                        </p>

                        {/* Display API loading or general errors */}
                        {mapsApiLoadError && <Alert variant="danger">Map API Load Error: {mapsApiLoadError}</Alert>}
                        {locationError && <Alert variant="warning">{locationError}</Alert>}
                        {findingDriversError && <Alert variant="danger">{findingDriversError}</Alert>}
                        {fareError && <Alert variant="danger">{fareError}</Alert>}
                        {bookingError && <Alert variant="danger">{bookingError}</Alert>}

                        <Form onSubmit={handleFindDrivers}>
                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Pickup Location</Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="pickupLocation"
                                            placeholder="Enter pickup location"
                                            value={pickupLocation.address}
                                            onChange={(e) => setPickupLocation({ ...pickupLocation, address: e.target.value })}
                                            ref={pickupAutocompleteRef} // Attach ref for Autocomplete
                                            required
                                            disabled={!isMapsApiLoaded} // Disable if Maps API not loaded
                                        />
                                        <Button
                                            variant="outline-secondary"
                                            size="sm"
                                            className="mt-2"
                                            onClick={handleUseCurrentLocation}
                                            disabled={gettingLocation || !userCurrentLocation || !isMapsApiLoaded}
                                        >
                                            {gettingLocation ? <Spinner as="span" animation="border" size="sm" /> : 'Use Current Location'}
                                        </Button>
                                        {pickupLocation.latitude && pickupLocation.longitude && (
                                            <Form.Text className="text-success ms-2">
                                                Lat: {pickupLocation.latitude.toFixed(4)}, Lng: {pickupLocation.longitude.toFixed(4)}
                                            </Form.Text>
                                        )}
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Drop-off Location</Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="dropoffLocation"
                                            placeholder="Enter drop-off location"
                                            value={dropoffLocation.address}
                                            onChange={(e) => setDropoffLocation({ ...dropoffLocation, address: e.target.value })}
                                            ref={dropoffAutocompleteRef} // Attach ref for Autocomplete
                                            required
                                            disabled={!isMapsApiLoaded}
                                        />
                                        {dropoffLocation.latitude && dropoffLocation.longitude && (
                                            <Form.Text className="text-success ms-2">
                                                Lat: {dropoffLocation.latitude.toFixed(4)}, Lng: {dropoffLocation.longitude.toFixed(4)}
                                            </Form.Text>
                                        )}
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row className="mb-3">
                                <Col md={4}>
                                    <Form.Group>
                                        <Form.Label>Passengers</Form.Label>
                                        <Form.Control
                                            type="number"
                                            name="passengers"
                                            value={passengers}
                                            onChange={(e) => setPassengers(e.target.value)}
                                            min="1"
                                            required
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={4}>
                                    <Form.Group>
                                        <Form.Label>Service Type</Form.Label>
                                        <Form.Control as="select" name="serviceType" value={serviceType} onChange={(e) => setServiceType(e.target.value)} required>
                                            <option value="ride">Ride</option>
                                            <option value="tour">Tour</option>
                                        </Form.Control>
                                    </Form.Group>
                                </Col>
                                <Col md={4}>
                                    <Form.Group>
                                        <Form.Label>Specific Service</Form.Label>
                                        <Form.Control as="select" name="specificServiceType" value={specificServiceType} onChange={(e) => setSpecificServiceType(e.target.value)} required>
                                            {serviceType === 'ride' ? (
                                                <>
                                                    <option value="airport-pickup">Airport Pickup</option>
                                                    <option value="outstation-trip">Outstation Trip</option>
                                                    <option value="city-ride">City Ride</option>
                                                </>
                                            ) : (
                                                <>
                                                    <option value="city-tour">City Tour</option>
                                                    <option value="buddhist-circuit">Buddhist Circuit</option>
                                                    <option value="vaishali-tour">Vaishali Tour</option>
                                                </>
                                            )}
                                        </Form.Control>
                                    </Form.Group>
                                </Col>
                            </Row>

                            <div className="d-grid gap-2 mt-4">
                                <Button
                                    variant="primary"
                                    type="submit"
                                    disabled={loadingDrivers || !pickupLocation.latitude || !dropoffLocation.latitude || !isMapsApiLoaded || loadingFare}
                                >
                                    {loadingDrivers ? (
                                        <>
                                            <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                                            <span className="ms-2">Finding {serviceType === 'ride' ? 'Drivers' : 'Guides'}...</span>
                                        </>
                                    ) : `Find Nearby ${serviceType === 'ride' ? 'Drivers' : 'Guides'}`}
                                </Button>
                            </div>
                        </Form>

                        <hr className="my-4" />

                        {/* Estimated Fare Display */}
                        {loadingFare ? (
                            <div className="text-center my-3">
                                <Spinner animation="border" size="sm" className="me-2" /> Estimating Fare...
                            </div>
                        ) : estimatedFare !== null && (
                            <Alert variant="info" className="text-center">
                                <h3>Estimated Fare: ₹{estimatedFare.toFixed(2)}</h3>
                            </Alert>
                        )}


                        {/* Display Map and Drivers List */}
                        <h3 className="text-center mb-3">Available {serviceType === 'ride' ? 'Drivers' : 'Guides'}</h3>
                        <div className={styles.mapContainer}>
                            <MapDisplay
                                center={pickupLocation.latitude ? { lat: pickupLocation.latitude, lng: pickupLocation.longitude } : undefined}
                                drivers={nearbyDrivers} // Drivers for map markers
                                pickupLocation={pickupLocation}
                            />
                        </div>

                        {nearbyDrivers.length > 0 && (
                            <div className="mt-4">
                                <h4 className="mb-3">{serviceType === 'ride' ? 'Drivers' : 'Guides'} Found:</h4>
                                <ListGroup>
                                    {nearbyDrivers.map(driver => (
                                        <ListGroup.Item
                                            key={driver._id}
                                            className={`d-flex justify-content-between align-items-center ${selectedDriver?._id === driver._id ? 'border-primary border-3' : ''}`}
                                        >
                                            <div>
                                                <strong>{driver.name}</strong> ({driver.vehicleType || 'N/A'})
                                                <br />
                                                <small className="text-muted">
                                                    License: {driver.licensePlate || 'N/A'} | Approx. {driver.distanceToPickupKm.toFixed(1)} km away
                                                </small>
                                            </div>
                                            <div className="d-flex align-items-center">
                                                <span className="badge bg-primary rounded-pill fs-6 py-2 px-3 me-3">
                                                    ETA: {driver.etaMinutes} min
                                                </span>
                                                <Button
                                                    variant={selectedDriver?._id === driver._id ? "success" : "outline-primary"}
                                                    onClick={() => handleSelectDriver(driver)}
                                                    disabled={selectedDriver?._id === driver._id}
                                                    size="sm"
                                                >
                                                    {selectedDriver?._id === driver._id ? 'Selected' : 'Select'}
                                                </Button>
                                            </div>
                                        </ListGroup.Item>
                                    ))}
                                </ListGroup>
                            </div>
                        )}

                        {!loadingDrivers && nearbyDrivers.length === 0 && !findingDriversError && (
                            <p className="text-center text-muted mt-3">No {serviceType === 'ride' ? 'drivers' : 'guides'} found or search not yet initiated.</p>
                        )}

                        <div className="d-grid gap-2 mt-4">
                            <Button
                                variant="success"
                                size="lg"
                                onClick={handleBookRideOrTour}
                                disabled={bookingLoading || !selectedDriver || !estimatedFare}
                            >
                                {bookingLoading ? (
                                    <>
                                        <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                                        <span className="ms-2">Booking...</span>
                                    </>
                                ) : 'Book Now'}
                            </Button>
                        </div>
                    </div>
                </Col>
            </Row>
        </Container>
    );
}

export default BookRideTour;