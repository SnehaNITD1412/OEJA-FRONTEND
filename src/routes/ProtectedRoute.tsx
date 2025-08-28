import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute: React.FC = () => {
    // 1. Browser ke wallet (localStorage) se keycard (token) check karein
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    // 2. Faisla lein
    if (token) {
        // Agar keycard hai, to user ko us page par jaane dein jo woh chahta hai
        return <Outlet />;
    } else {
        // Agar keycard nahi hai, to use zabardasti login page par bhej dein
        return <Navigate to="/signin" replace />;
    }
};

export default ProtectedRoute;








