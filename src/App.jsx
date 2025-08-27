// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useSelector } from 'react-redux'; // To access auth state for routing

// Import for Toast Notifications
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import your layout component
import Layout from './components/Layout.jsx';

// Import all your page components
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import DriverSignup from './pages/DriverSignup.jsx';
import Auth from './pages/Auth.jsx';
import UserDashboard from './pages/UserDashboard.jsx'; // User/Rider's main dashboard
import DriverDashboard from './pages/DriverDashboard.jsx'; // Driver's main dashboard (assuming this will be a full page now)
import BookRideTour from './pages/BookRideTour.jsx';
import NotFound from './pages/NotFound.jsx';
import Services from './pages/Services.jsx';
import RideDetails from './pages/RideDetails.jsx'; // New page for individual ride details
import TourDetails from './pages/TourDetails.jsx'; // New page for individual tour details
import CurrentRideScreen from './pages/CurrentRideScreen.jsx'; // Import the new screen for live tracking

// Import a ProtectedRoute component
import ProtectedRoute from './components/ProtectedRoute.jsx';

import './App.css'; // Your main app styling

function App() {
    const { isAuthenticated, user } = useSelector((state) => state.auth);

    return (
        <BrowserRouter>
            <Routes>
                {/* The Layout component wraps all other routes, providing Navbar and Footer */}
                <Route path="/" element={<Layout />}>
                    {/* Public Routes */}
                    <Route index element={<Home />} /> {/* Renders Home at the root path "/" */}
                    <Route path="about" element={<About />} />
                    <Route path="services" element={<Services />} />
                    <Route path="contact" element={<Contact />} />
                    <Route path="driversignup" element={<DriverSignup />} />
                    <Route path="auth" element={<Auth />} />

                    {/* Service Booking Route */}
                    {/* This route will now match /services/book/airport-pickup, /services/book/city-tour, etc. */}
                    <Route path="services/book/:serviceType" element={<BookRideTour />} />

                    {/* --- Protected Routes --- */}
                    {/* The ProtectedRoute component will handle redirection if not authenticated/authorized */}

                    {/* User/Rider Dashboard */}
                    <Route
                        path="dashboard/user"
                        element={
                            <ProtectedRoute isAuthenticated={isAuthenticated} allowedRoles={['user', 'rider', 'admin']}>
                                <UserDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Driver Dashboard */}
                    <Route
                        path="dashboard/driver"
                        element={
                            <ProtectedRoute isAuthenticated={isAuthenticated} allowedRoles={['driver', 'admin']}>
                                <DriverDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Individual Ride Details Page */}
                    <Route
                        path="rides/:id"
                        element={
                            <ProtectedRoute isAuthenticated={isAuthenticated} allowedRoles={['user', 'rider', 'driver', 'admin']}>
                                <RideDetails />
                            </ProtectedRoute>
                        }
                    />

                    {/* Individual Tour Details Page */}
                    <Route
                        path="tours/:id"
                        element={
                            <ProtectedRoute isAuthenticated={isAuthenticated} allowedRoles={['user', 'rider', 'admin']}>
                                <TourDetails />
                            </ProtectedRoute>
                        }
                    />

                    {/* NEW RIDER/DRIVER TRACKING PAGE */}
                    {/* This route allows both riders and drivers to track an ongoing ride */}
                    <Route
                        path="/current-ride/:rideId"
                        element={
                            <ProtectedRoute isAuthenticated={isAuthenticated} allowedRoles={['user', 'rider', 'driver', 'admin']}>
                                <CurrentRideScreen />
                            </ProtectedRoute>
                        }
                    />

                    {/* Fallback route for any undefined paths (404) */}
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
            {/* ToastContainer should be rendered outside of Routes but inside BrowserRouter */}
            <ToastContainer
                position="top-center"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
        </BrowserRouter>
    );
}

export default App;