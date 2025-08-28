import { useState, useEffect } from "react";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import UserMetaCard from "../components/UserProfile/UserMetaCard";
import UserInfoCard from "../components/UserProfile/UserInfoCard";
import UserAddressCard from "../components/UserProfile/UserAddressCard";
import PageMeta from "../components/common/PageMeta";

interface UserData {
  fullName: string;
  gender: string;
  dob: string;
  contactNumber: string;
  medicalRegNumber: string;
  qualification: string;
  specialization: string;
  experience: string;
  practiceLocations: Array<{
    clinicName: string;
    clinicAddress: string;
    startTime: string;
    endTime: string;
  }>;
  onlineStartTime: string;
  onlineEndTime: string;
  profilePhotoPath: string;
}

export default function UserProfiles() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const API_BASE = import.meta.env.VITE_API_URL || '/api';
        const response = await fetch(`${API_BASE}/dashboard-data`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setUserData(result.data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading profile...</div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-red-500">Failed to load profile data</div>
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title="Doctor Profile | Dashboard"
        description="View and manage your doctor profile information"
      />
      <PageBreadcrumb pageTitle="Profile" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">
          Doctor Profile
        </h3>
        <div className="space-y-6">
          <UserMetaCard data={userData} />
          <UserInfoCard data={userData} />
          <UserAddressCard data={userData} />
        </div>
      </div>
    </>
  );
}
