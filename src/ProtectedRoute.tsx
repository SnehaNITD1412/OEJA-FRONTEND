import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
    // 1. Browser ke wallet (localStorage) se keycard (token) check karein
    const token = localStorage.getItem('accessToken');

    // 2. Faisla lein
    if (token) {
        // Agar keycard hai, to user ko us page par jaane dein jo woh chahta hai
        return <Outlet />;
    } else {
        // Agar keycard nahi hai, to use zabardasti login page par bhej dein
        return <Navigate to="/signin" />;
    }
};

export default ProtectedRoute;
