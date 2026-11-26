import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated } from './isAuthenticated';

/**
 * ProtectedRoute Component
 * @param {Object} props 
 * @param {JSX.Element} props.children - Child component to render
 * @param {Array<string>} props.allowedRoles - Array of roles allowed to access this route (e.g. ['admin', 'user'])
 * @param {string} props.redirectPath - Path to redirect if unauthorized (default: '/login')
 */
export const ProtectedRoute = ({ children, allowedRoles }) => {
    const user = isAuthenticated();

    // 1. If not logged in, go to login
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // 2. If logged in but role is not allowed
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect logic based on role to prevent looping
        if (user.role === 'admin') {
            return <Navigate to="/admin/dashboard" replace />;
        } else {
            return <Navigate to="/" replace />;
        }
    }

    // 3. Authorized
    return children;
};
