// frontend/src/components/MapDisplay.jsx
import React, { useRef, useEffect } from 'react';
import useGoogleMapsApi from '../hooks/useGoogleMapsApi'; // Import the custom hook

const DEFAULT_CENTER = { lat: 25.5941, lng: 85.1376 }; // Default: Patna, Bihar, India
const DEFAULT_ZOOM = 12;

/**
 * Renders a Google Map with rider's pickup location and nearby driver markers.
 * @param {Object} props
 * @param {{lat: number, lng: number}} [props.center] - Initial map center.
 * @param {number} [props.zoom] - Initial map zoom level.
 * @param {Array<Object>} props.drivers - List of driver objects (must contain _id, currentLocation.coordinates, name, vehicleType, licensePlate, etaMinutes, distanceToPickupKm).
 * @param {{address: string, latitude: number, longitude: number}|null} props.pickupLocation - Rider's pickup location.
 */
function MapDisplay({ center = DEFAULT_CENTER, zoom = DEFAULT_ZOOM, drivers = [], pickupLocation = null }) {
    const mapRef = useRef(null); // Reference to the DOM element where the map will be rendered
    const googleMap = useRef(null); // Reference to the Google Map object itself
    const driverMarkers = useRef({}); // Stores references to Google Maps Marker objects for drivers
    const pickupMarker = useRef(null); // Stores reference to the Google Maps Marker object for pickup

    // Load Google Maps API with 'places' and 'geometry' libraries
    const { isLoaded, loadError } = useGoogleMapsApi(['places', 'geometry']);

    // Effect to initialize the map once the API is loaded and map container is available
    useEffect(() => {
        if (isLoaded && mapRef.current && !googleMap.current) {
            googleMap.current = new window.google.maps.Map(mapRef.current, {
                center: center,
                zoom: zoom,
                mapTypeControl: false,
                streetViewControl: false,
                fullscreenControl: false,
                zoomControl: true,
                gestureHandling: 'greedy' // Allows full map interaction
            });
        }
    }, [isLoaded, center, zoom]); // Re-run if API loaded or initial center/zoom change

    // Effect to update driver markers on the map
    useEffect(() => {
        if (!googleMap.current || !isLoaded) return; // Map or API not ready

        // Remove markers for drivers who are no longer in the 'drivers' array
        const currentDriverIds = new Set(drivers.map(d => d._id));
        for (const driverId in driverMarkers.current) {
            if (!currentDriverIds.has(driverId)) {
                driverMarkers.current[driverId].setMap(null); // Remove marker from map
                delete driverMarkers.current[driverId]; // Remove reference
            }
        }

        // Add or update markers for current drivers
        drivers.forEach(driver => {
            const driverLat = driver.currentLocation.coordinates[1]; // Latitude is the second element
            const driverLng = driver.currentLocation.coordinates[0]; // Longitude is the first element
            const position = { lat: driverLat, lng: driverLng };

            const etaText = driver.etaMinutes ? `ETA: ${driver.etaMinutes} min` : 'ETA: N/A';
            const distanceText = driver.distanceToPickupKm ? `${driver.distanceToPickupKm} km` : '';

            if (driverMarkers.current[driver._id]) {
                // Update existing marker's position and label if it exists
                driverMarkers.current[driver._id].setPosition(position);
                driverMarkers.current[driver._id].setLabel({
                    text: `${driver.name}\n${etaText} ${distanceText}`,
                    color: '#000',
                    fontSize: '12px',
                    fontWeight: 'bold',
                });
            } else {
                // Create a new marker for the driver
                const marker = new window.google.maps.Marker({
                    position: position,
                    map: googleMap.current,
                    title: `${driver.name} (${driver.vehicleType})`,
                    icon: {
                        url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png', // A simple red car icon or custom SVG
                        scaledSize: new window.google.maps.Size(32, 32)
                    },
                    label: {
                        text: `${driver.name}\n${etaText} ${distanceText}`,
                        color: '#000',
                        fontSize: '12px',
                        fontWeight: 'bold',
                    },
                });
                driverMarkers.current[driver._id] = marker; // Store reference

                // Add an info window for more details on marker click
                const infoWindow = new window.google.maps.InfoWindow({
                    content: `
                        <div style="font-family: Arial, sans-serif; font-size: 14px;">
                            <strong>${driver.name}</strong> (${driver.vehicleType})<br>
                            License: ${driver.licensePlate}<br>
                            ETA: ${driver.etaMinutes} min<br>
                            Distance: ${driver.distanceToPickupKm} km
                        </div>
                    `
                });
                marker.addListener('click', () => {
                    infoWindow.open(googleMap.current, marker);
                });
            }
        });
    }, [isLoaded, drivers]); // Re-run if API loaded or drivers array changes

    // Effect to update the rider's pickup location marker and center the map
    useEffect(() => {
        if (!googleMap.current || !isLoaded) return;

        if (pickupLocation && pickupLocation.latitude && pickupLocation.longitude) {
            const position = { lat: pickupLocation.latitude, lng: pickupLocation.longitude };
            if (pickupMarker.current) {
                // Update existing pickup marker position
                pickupMarker.current.setPosition(position);
            } else {
                // Create new pickup marker
                pickupMarker.current = new window.google.maps.Marker({
                    position: position,
                    map: googleMap.current,
                    title: 'Your Pickup Location',
                    icon: {
                        url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png', // A simple blue dot icon
                        scaledSize: new window.google.maps.Size(32, 32)
                    }
                });
            }
            // Center the map on the pickup location and adjust zoom
            googleMap.current.setCenter(position);
            googleMap.current.setZoom(14); // Zoom in closer
        } else {
            // If pickup location is cleared, remove the marker
            if (pickupMarker.current) {
                pickupMarker.current.setMap(null);
                pickupMarker.current = null;
            }
        }
    }, [isLoaded, pickupLocation]); // Re-run if API loaded or pickupLocation changes

    // Display loading or error messages
    if (loadError) {
        return <div className="alert alert-danger text-center">{loadError}</div>;
    }

    if (!isLoaded) {
        return <div className="text-center p-3"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading map...</span></div><p>Loading Google Maps...</p></div>;
    }

    return (
        <div
            ref={mapRef}
            style={{ width: '100%', height: '500px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #ddd' }}
            aria-label="Google Map displaying nearby drivers"
        >
            {/* The map will be rendered inside this div */}
        </div>
    );
}

export default MapDisplay;