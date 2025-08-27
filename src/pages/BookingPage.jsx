// frontend/src/pages/BookingPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Container, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { bookRide, bookTour, clearBookingMessages, setError as setBookingError } from '../redux/slices/bookingSlice'; // Import setError from slice
import styles from './BookingPage.module.css';

// --- New imports for @react-google-maps/api ---
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import axios from 'axios'; // For fare estimation API call

// Define your backend URL from environment variables (using VITE_APP_ prefix for Vite)
const BACKEND_URL = import.meta.env.VITE_APP_BACKEND_URL || 'http://localhost:5000/api';

const containerStyle = {
  width: '100%',
  height: '400px', // Adjust map height as needed
  borderRadius: '12px', // Rounded corners for the map
  boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
};

const center = {
  lat: 25.6093, // Default center for Patna, Bihar, India
  lng: 85.1376
};

const libraries = ['places']; // For Autocomplete

const BookingPage = () => {
  const { serviceType: urlServiceType } = useParams(); // Get serviceType from URL
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error, successMessage } = useSelector((state) => state.booking);

  // Determine the primary service category based on URL parameter
  const initialServiceCategory =
    urlServiceType === 'airport-pickup' || urlServiceType === 'outstation-trip' ? 'ride' : 'tour';

  const [serviceCategory, setServiceCategory] = useState(initialServiceCategory); // 'ride' or 'tour'
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [tourPackage, setTourPackage] = useState(urlServiceType === 'city-tour' ? 'city-tour' : ''); // Pre-select if from URL
  const [tourDate, setTourDate] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [fareEstimate, setFareEstimate] = useState(null);
  const [isEstimating, setIsEstimating] = useState(false); // Local loading state for estimate

  // Specific fields for Airport/Outstation
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [tripType, setTripType] = useState('one-way'); // 'one-way' or 'round-trip'
  const [vehicleType, setVehicleType] = useState('');
  const [luggageCount, setLuggageCount] = useState(0);


  // State for map
  const [map, setMap] = useState(null);
  const [pickupMarker, setPickupMarker] = useState(null);
  const [dropMarker, setDropMarker] = useState(null);

  // Google Maps Autocomplete refs
  const pickupInputRef = useRef(null);
  const dropInputRef = useRef(null);

  // Load Google Maps API script
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_APP_GOOGLE_MAPS_API_KEY, // Accessing Vite env vars
    libraries,
  });

  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback() {
    setMap(null);
  }, []);

  // Set initial service category and clear messages on component mount/url change
  useEffect(() => {
    dispatch(clearBookingMessages()); // Clear any previous success/error messages

    const category =
      urlServiceType === 'airport-pickup' || urlServiceType === 'outstation-trip' ? 'ride' : 'tour';
    setServiceCategory(category);

    // Reset form states based on new service type
    setPickup('');
    setDrop('');
    setTourPackage(urlServiceType === 'city-tour' ? 'city-tour' : '');
    setTourDate('');
    setPickupDate('');
    setPickupTime('');
    setReturnDate('');
    setTripType('one-way');
    setVehicleType('');
    setLuggageCount(0);
    setPassengers(1);
    setFareEstimate(null);
  }, [urlServiceType, dispatch]); // Re-run when URL service type changes

  // Google Maps Autocomplete for pickup/drop
  useEffect(() => {
    if (isLoaded && window.google && window.google.maps && window.google.maps.places) {
      // Pickup Autocomplete
      const pickupAutocomplete = new window.google.maps.places.Autocomplete(pickupInputRef.current, {
        types: ['geocode', 'establishment'],
        componentRestrictions: { country: 'in' }, // Restrict to India
      });
      pickupAutocomplete.addListener('place_changed', () => {
        const place = pickupAutocomplete.getPlace();
        if (place.geometry) {
          setPickup(place.formatted_address);
          setPickupMarker({
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          });
          map && map.panTo({ lat: place.geometry.location.lat(), lng: place.geometry.location.lng() });
        }
      });

      // Drop Autocomplete
      const dropAutocomplete = new window.google.maps.places.Autocomplete(dropInputRef.current, {
        types: ['geocode', 'establishment'],
        componentRestrictions: { country: 'in' },
      });
      dropAutocomplete.addListener('place_changed', () => {
        const place = dropAutocomplete.getPlace();
        if (place.geometry) {
          setDrop(place.formatted_address);
          setDropMarker({
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          });
          // Optionally zoom out to show both markers
          if (pickupMarker && place.geometry && map) {
            const bounds = new window.google.maps.LatLngBounds();
            bounds.extend(pickupMarker);
            bounds.extend(place.geometry.location);
            map.fitBounds(bounds);
          }
        }
      });
    }
  }, [isLoaded, map, pickupMarker]); // Re-run effect if map/markers change

  const handleEstimateFare = async () => {
    dispatch(clearBookingMessages()); // Clear previous messages
    setIsEstimating(true);
    setFareEstimate(null); // Clear previous estimate

    let requestData = { specificServiceType: urlServiceType }; // Always send the specific serviceType from URL

    if (serviceCategory === 'ride') {
      if (!pickup || !drop || !pickupDate || !pickupTime) {
        dispatch(setBookingError('Please enter pickup/drop-off, date, and time to estimate fare.'));
        setIsEstimating(false);
        return;
      }
      requestData = {
        ...requestData,
        pickupLocation: pickup,
        dropLocation: drop,
        pickupDate,
        pickupTime,
        passengers,
        vehicleType,
        luggageCount,
        tripType: urlServiceType === 'outstation-trip' ? tripType : undefined, // Only for outstation
        returnDate: urlServiceType === 'outstation-trip' && tripType === 'round-trip' ? returnDate : undefined,
      };
    } else if (serviceCategory === 'tour') {
      if (!tourPackage || !tourDate || !passengers) {
        dispatch(setBookingError('Please select a tour package, date, and number of passengers to estimate fare.'));
        setIsEstimating(false);
        return;
      }
      requestData = {
        ...requestData,
        tourPackage,
        tourDate,
        passengers,
        // Add more tour-specific data if needed
      };
    }

    try {
      // Call your backend API to calculate fare
      const response = await axios.post(`${BACKEND_URL}/bookings/estimate-fare`, requestData);
      setFareEstimate(`₹ ${response.data.estimatedFare.toFixed(2)}`);
      // Optionally display distance/time: `(Est. ${response.data.estimatedDistance}, ${response.data.estimatedTime})`
    } catch (err) {
      console.error("Fare estimation failed:", err.response?.data?.message || err.message);
      dispatch(setBookingError(err.response?.data?.message || 'Could not estimate fare. Please try again.'));
    } finally {
      setIsEstimating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(clearBookingMessages()); // Clear previous messages

    if (!fareEstimate || isEstimating) {
      dispatch(setBookingError("Please get a fare estimate first."));
      return;
    }

    // Prepare common booking data
    const commonBookingData = {
      fare: parseFloat(fareEstimate.replace('₹ ', '')), // Clean fare for backend
      passengers,
      specificServiceType: urlServiceType, // Send the exact service type from URL
    };

    if (serviceCategory === 'ride') {
      if (!pickup || !drop || !pickupDate || !pickupTime) {
        dispatch(setBookingError('Please fill in all required ride details.'));
        return;
      }
      dispatch(bookRide({
        ...commonBookingData,
        pickupLocation: pickup,
        dropLocation: drop,
        pickupDate,
        pickupTime,
        vehicleType,
        luggageCount,
        tripType: urlServiceType === 'outstation-trip' ? tripType : undefined,
        returnDate: urlServiceType === 'outstation-trip' && tripType === 'round-trip' ? returnDate : undefined,
      }));
    } else { // serviceCategory === 'tour'
      if (!tourPackage || !tourDate || !passengers) {
        dispatch(setBookingError('Please fill in all required tour details.'));
        return;
      }
      dispatch(bookTour({
        ...commonBookingData,
        tourPackage,
        tourDate,
        // Include other tour-specific fields as needed
      }));
    }
  };

  if (loadError) return <Alert variant="danger" className="text-center">Error loading maps: {loadError.message}</Alert>;


  return (
    <Container className={`my-5 ${styles.bookPage}`}>
      <h1 className="text-center mb-4">
        Book Your {urlServiceType ? urlServiceType.replace('-', ' ').toUpperCase() : 'Service'}
      </h1>

      <Form onSubmit={handleSubmit}>
        {/* Service Category Selector (disabled as it's driven by URL) */}
        <Form.Group className="mb-3">
          <Form.Label>Service Category</Form.Label>
          <Form.Control
            as="select"
            value={serviceCategory}
            onChange={(e) => setServiceCategory(e.target.value)}
            disabled={true} // Disable as it's driven by URL
          >
            <option value="ride">Ride (Airport/Outstation)</option>
            <option value="tour">Tour Package</option>
          </Form.Control>
        </Form.Group>

        {serviceCategory === 'ride' ? (
          <>
            {/* Display specific ride type from URL */}
            <h4 className="text-center mb-3 text-muted">
              {urlServiceType === 'airport-pickup' && 'Airport Pickup Details'}
              {urlServiceType === 'outstation-trip' && 'Outstation Trip Details'}
            </h4>

            <Form.Group className="mb-3">
              <Form.Label>Pickup Location</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter pickup location"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                ref={pickupInputRef}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Drop-off Location</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter drop-off location"
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
                ref={dropInputRef}
                required
              />
            </Form.Group>
             <Form.Group className="mb-3">
              <Form.Label>Number of Passengers</Form.Label>
              <Form.Control type="number" min="1" value={passengers} onChange={(e) => setPassengers(e.target.value)} required />
            </Form.Group>

            <Row className="mb-3">
                <Col md={6}>
                    <Form.Group>
                        <Form.Label>Pickup Date</Form.Label>
                        <Form.Control type="date" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} required />
                    </Form.Group>
                </Col>
                <Col md={6}>
                    <Form.Group>
                        <Form.Label>Pickup Time</Form.Label>
                        <Form.Control type="time" value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} required />
                    </Form.Group>
                </Col>
            </Row>

            <Form.Group className="mb-3">
                <Form.Label>Vehicle Type</Form.Label>
                <Form.Select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
                    <option value="">Select Type</option>
                    <option value="sedan">Sedan</option>
                    <option value="suv">SUV</option>
                    <option value="prime">Prime Sedan</option>
                </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Luggage Count</Form.Label>
                <Form.Control type="number" min="0" value={luggageCount} onChange={(e) => setLuggageCount(e.target.value)} />
            </Form.Group>

            {urlServiceType === 'outstation-trip' && (
              <>
                <Form.Group className="mb-3">
                    <Form.Label>Return Date (Optional)</Form.Label>
                    <Form.Control type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Trip Type</Form.Label>
                    <div>
                        <Form.Check
                            inline
                            type="radio"
                            label="One-Way"
                            name="tripType"
                            value="one-way"
                            checked={tripType === 'one-way'}
                            onChange={(e) => setTripType(e.target.value)}
                            id="oneWay"
                        />
                        <Form.Check
                            inline
                            type="radio"
                            label="Round-Trip"
                            name="tripType"
                            value="round-trip"
                            checked={tripType === 'round-trip'}
                            onChange={(e) => setTripType(e.target.value)}
                            id="roundTrip"
                        />
                    </div>
                </Form.Group>
              </>
            )}
          </>
        ) : ( // serviceCategory === 'tour'
          <>
            <Form.Group className="mb-3">
              <Form.Label>Select Tour Package</Form.Label>
              <Form.Control
                as="select"
                value={tourPackage}
                onChange={(e) => setTourPackage(e.target.value)}
                required
                // Disable if pre-selected by URL and not changeable by user
                disabled={urlServiceType === 'city-tour'}
              >
                <option value="">-- Select a Tour --</option>
                <option value="city-tour">Patna City Tour (Full Day)</option>
                <option value="buddhist-circuit">Buddhist Circuit Tour (2 Days)</option>
                <option value="vaishali-tour">Vaishali Historical Tour (Half Day)</option>
                {/* Add more tour packages from your backend */}
              </Form.Control>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Tour Date</Form.Label>
              <Form.Control type="date" value={tourDate} onChange={(e) => setTourDate(e.target.value)} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Number of Passengers</Form.Label>
              <Form.Control type="number" min="1" value={passengers} onChange={(e) => setPassengers(e.target.value)} required />
            </Form.Group>
            {/* Add more tour-specific fields (e.g., custom itinerary, vehicle type) */}
          </>
        )}

        {/* Google Map Integration */}
        <div className="mb-3">
          {isLoaded ? (
            <GoogleMap
              mapContainerStyle={containerStyle}
              center={center}
              zoom={12}
              onLoad={onLoad}
              onUnmount={onUnmount}
            >
              {pickupMarker && <Marker position={pickupMarker} label="P" />}
              {dropMarker && <Marker position={dropMarker} label="D" />}
            </GoogleMap>
          ) : (
            <div className="text-center py-5">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading Map...</span>
                </Spinner>
                <p className="mt-2">Loading Map...</p>
            </div>
          )}
        </div>


        <div className="d-grid gap-2 mb-3">
          <Button variant="info" onClick={handleEstimateFare} disabled={isEstimating || loading}>
            {isEstimating ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                <span className="ms-2">Estimating...</span>
              </>
            ) : 'Estimate Fare'}
          </Button>
        </div>

        {fareEstimate && (
          <Alert variant="info" className="text-center">
            Estimated Fare: <strong>{fareEstimate}</strong> (Final fare may vary)
          </Alert>
        )}

        {error && <Alert variant="danger">{error}</Alert>}
        {successMessage && <Alert variant="success">{successMessage}</Alert>}

        <div className="d-grid gap-2">
          <Button variant="primary" type="submit" disabled={loading || !fareEstimate}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                <span className="ms-2">Booking...</span>
              </>
            ) : 'Book Now'}
          </Button>
        </div>
      </Form>
    </Container>
  );
};

export default BookingPage; // Export as BookingPage