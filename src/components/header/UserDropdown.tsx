import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
// Assuming these are your custom components. Adjust paths if needed.
import { Dropdown } from "../ui/dropdown/Dropdown"; 

// A placeholder for your icon components
const ChevronDownIcon = () => (
    <svg className="stroke-gray-500 dark:stroke-gray-400 transition-transform duration-200 w-[18px] h-[20px]" viewBox="0 0 18 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.3125 8.65625L9 13.3437L13.6875 8.65625" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// Define the structure of the user data we expect from the backend
interface UserData {
    fullName: string;
    profilePhotoPath: string;
    user: {
        email: string;
        firstName: string;
    };
}

export default function UserDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    // State to store the fetched user data
    const [userData, setUserData] = useState<UserData | null>(null);
    // State to manage loading status
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // This effect runs once when the component mounts to fetch user data
    useEffect(() => {
        const fetchUserData = async () => {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                setLoading(false);
                navigate('/signin'); // If no token, redirect to signin
                return;
            }

            try {
                const API_BASE = import.meta.env.VITE_API_URL || '/api';
                const response = await fetch(`${API_BASE}/dashboard-data`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    // If token is invalid or expired, clear it and redirect
                    localStorage.removeItem('accessToken');
                    navigate('/signin');
                    throw new Error('Failed to fetch user data, token might be invalid.');
                }

                const result = await response.json();
                if (result.success) {
                    setUserData(result.data); // Save fetched data to state
                }
            } catch (error) {
                console.error("Failed to fetch user data for dropdown:", error);
            } finally {
                setLoading(false); // Stop loading, whether success or fail
            }
        };

        fetchUserData();
    }, [navigate]); // Dependency array ensures this runs only once

    // Function to handle user logout
    const handleLogout = () => {
        localStorage.removeItem('accessToken');
        setIsOpen(false);
        navigate('/signin');
    };

    // --- RENDER LOGIC ---

    if (loading) {
        return <div className="text-white">Loading...</div>;
    }

    if (!userData) {
        // If there's no user data after loading, show a login link
        return <Link to="/signin" className="text-white">Sign In</Link>;
    }

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center text-gray-700 dropdown-toggle dark:text-gray-400"
            >
                <span className="mr-3 overflow-hidden rounded-full h-11 w-11">
                    <img 
                        src={`${(import.meta.env.VITE_API_URL || '/api').replace('/api','')}/${userData.profilePhotoPath}`} 
                        alt="User" 
                        className="object-cover w-full h-full"
                        onError={(e) => { e.currentTarget.src = '/images/user/owner.jpg'; }}
                    />
                </span>

                <span className="block mr-1 font-medium text-theme-sm">{userData.fullName}</span>
                <div className={isOpen ? "rotate-180" : ""}>
                    <ChevronDownIcon />
                </div>
            </button>

            <Dropdown
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                className="absolute right-0 mt-[17px] flex w-[260px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark"
            >
                <div>
                    <span className="block font-medium text-gray-700 text-theme-sm dark:text-gray-400">
                        {userData.fullName}
                    </span>
                    <span className="mt-0.5 block text-theme-xs text-gray-500 dark:text-gray-400">
                        {userData.user.email}
                    </span>
                </div>

                <ul className="flex flex-col gap-1 pt-4 pb-3 border-b border-gray-200 dark:border-gray-800">
                    <li>
                        <Link to="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-2 ...">
                            {/* Profile Icon SVG */}
                            Edit profile
                        </Link>
                    </li>
                    {/* Add other dropdown items here */}
                </ul>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-2 mt-3 font-medium text-gray-700 ..."
                >
                    {/* Sign Out Icon SVG */}
                    Sign out
                </button>
            </Dropdown>
        </div>
    );
}
