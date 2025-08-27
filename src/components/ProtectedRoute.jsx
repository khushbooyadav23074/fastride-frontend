// frontend/src/components/ProtectedRoute.jsx
import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

    // While authentication status is being checked (e.g., initial load, token validation)
    if (loading) {
        return <div>Loading user data...</div>; // Or a spinner/skeleton
    }

    // If not authenticated, redirect to login page
    if (!isAuthenticated) {
        return <Navigate to="/auth" replace />;
    }

    // If authenticated, but no user role or role not allowed, redirect to unauthorized or home
    // Ensure user and user.role exist before checking
    if (user && user.role && !allowedRoles.includes(user.role)) {
        // Option 1: Redirect to a general dashboard or home for unauthorized role
        // return <Navigate to="/userdashboard" replace />; // Or /dashboard/user
        // Option 2: Redirect to an unauthorized access page
        return <Navigate to="/unauthorized" replace />; // You'd create an Unauthorized.jsx page
    }

    // If authenticated and authorized, render the children components
    return children ? children : <Outlet />;
};

export default ProtectedRoute;