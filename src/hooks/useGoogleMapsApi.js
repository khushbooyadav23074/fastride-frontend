// frontend/src/hooks/useGoogleMapsApi.js
import { useState, useEffect } from 'react';

const Maps_API_KEY = import.meta.env.VITE_Maps_CLIENT_API_KEY;

/**
 * Custom hook to load the Google Maps JavaScript API script.
 * @param {string[]} libraries - Array of Google Maps libraries to load (e.g., ['places', 'geometry']).
 * @returns {{isLoaded: boolean, loadError: string|null}} - Loading status and any error.
 */
const useGoogleMapsApi = (libraries = []) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [loadError, setLoadError] = useState(null);

    useEffect(() => {
        if (!Maps_API_KEY) {
            setLoadError('Google Maps API Key (VITE_Maps_CLIENT_API_KEY) is not set in your .env file.');
            return;
        }

        // Check if the script is already loaded
        if (window.google && window.google.maps) {
            setIsLoaded(true);
            return;
        }

        // Create the script element
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${Maps_API_KEY}&libraries=${libraries.join(',')}&callback=initMap`;
        script.async = true;
        script.defer = true;

        // Define the callback function globally (Google Maps requires this for dynamic loading)
        window.initMap = () => {
            setIsLoaded(true);
            setLoadError(null); // Clear any previous errors on successful load
        };

        script.onerror = () => {
            setLoadError('Failed to load Google Maps API script. Check your API key, network connection, and browser console for more details.');
            setIsLoaded(false);
        };

        // Append the script to the document head
        document.head.appendChild(script);

        // Cleanup function to remove the script if component unmounts
        return () => {
            document.head.removeChild(script);
            delete window.initMap; // Clean up global callback to prevent memory leaks
        };
    }, [Maps_API_KEY, libraries]);

    return { isLoaded, loadError };
};

export default useGoogleMapsApi;