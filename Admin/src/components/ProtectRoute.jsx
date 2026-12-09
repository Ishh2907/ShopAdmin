import React from 'react'
import useAuth from '../hooks/useAuth'
import { Navigate } from 'react-router-dom'

export default function ProtectRoute({ children }) {

    const { user, loading, isAuthenticated } = useAuth();

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    console.log("Current User:", user);
    console.log("User Role:", user?.role);

    if (!["admin", "superadmin"].includes(user?.role)) {
    return <div>Access Denied: You do not have permission to view this page.</div>;
}

    return children;
}