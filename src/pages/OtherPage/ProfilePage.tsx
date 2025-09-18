/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { API_BASE } from '../../api';
import { useNavigate } from 'react-router-dom';

// Import profile display components
import UserMetaCard from '../../components/UserProfile/UserMetaCard';
import UserInfoCard from '../../components/UserProfile/UserInfoCard';
import UserAddressCard from '../../components/UserProfile/UserAddressCard';

// Backend profile data structure
interface ProfileData {
    fullName: string;
    
    specialization: string;
    profilePhotoPath: string;
    experience: number;
    qualification: string;
    medicalRegNumber: string;
    contactNumber: string;
    user: {
        email: string;
    };
    practiceLocations: any[];
}

export default function ProfilePage() {
    const [profileData, setProfileData] = useState<ProfileData | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfileData = async () => {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                navigate('/signin');
                return;
            }

                    try {
                        const result = await (await fetch(`${API_BASE}/dashboard-data`, { headers: { 'Authorization': `Bearer ${token}` } })).json();
                        if (result?.success) setProfileData(result.data);
                    } catch {
                        // failed to fetch profile data
                    } finally {
                        setLoading(false);
                    }
        };

        fetchProfileData();
    }, [navigate]);

    if (loading) {
        return <div className="p-8 text-center">Loading profile...</div>;
    }

    if (!profileData) {
        return <div className="p-8 text-center">Could not load profile data. Please try logging in again.</div>;
    }

    return (
        <div className="p-4 md:p-8 space-y-8">
            {/* Ab hum data ko props ke zariye pass kar rahe hain */}
            <UserMetaCard data={profileData as any} />
            <UserInfoCard data={profileData as any} />
            <UserAddressCard data={profileData as any} />
        </div>
    );
}
