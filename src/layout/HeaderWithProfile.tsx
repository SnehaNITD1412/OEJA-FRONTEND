// src/layout/HeaderWithProfile.tsx
import { useEffect, useState } from "react";

interface DashboardUserData {
  fullName: string;
  specialization?: string;
  experience?: string | number;
  profilePhotoPath?: string;
}

const HeaderWithProfile = () => {
  const [isActive, setIsActive] = useState(false);
  const [user, setUser] = useState<DashboardUserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        if (!token) {
          setLoading(false);
          return;
        }
        const API_BASE = import.meta.env.VITE_API_URL || "/api";
        const res = await fetch(`${API_BASE}/dashboard-data`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          if (json?.success && json?.data) {
            setUser(json.data);
          }
        }
      } catch (e) {
        console.error("Failed to load dashboard header data", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const displayName = user?.fullName || "Doctor";
  const displaySubtitle = user
    ? `${user.specialization || "Specialist"} • ${
        user.experience ? `${user.experience}+ years experience` : ""
      }`.trim().replace(/ • $/, "")
    : "";

  const apiRoot = (import.meta.env.VITE_API_URL || "/api").replace("/api", "");
  const photoSrc = user?.profilePhotoPath
    ? `${apiRoot}/${user.profilePhotoPath}`
    : "/images/user/owner.jpg";

  return (
    <div className="min-h-screen font-sans">
      {/* Hero Section */}
      <div
        className="min-h-[80vh] bg-cover bg-center flex justify-center items-center pt-[100px] px-5"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url('/images/doctor/bg-image.webp')",
        }}
      >
        <div className="flex flex-wrap justify-between items-center w-full max-w-6xl mx-auto">
          {/* Greeting Text */}
          <div className="flex-1 min-w-[300px] p-5">
            <h1 className="text-4xl font-bold text-white leading-snug">
              Hello, Dr.{" "}
              <span className="text-white animate-pulse drop-shadow-glow">
                {loading ? "..." : displayName}
              </span>
            </h1>
            {!loading && (
              <p className="text-white text-xl mt-2">
                {displaySubtitle}
              </p>
            )}
          </div>

          {/* Profile Image */}
          <div
            className={`p-2 flex justify-center transform transition-transform duration-300 ${
              isActive ? "scale-105" : ""
            }`}
            onMouseEnter={() => setIsActive(true)}
            onMouseLeave={() => setIsActive(false)}
          >
            <div className="w-[280px] h-[280px] rounded-full bg-gradient-to-br from-fuchsia-500 to-cyan-400 flex items-center justify-center shadow-2xl">
              <div className="w-[270px] h-[270px] bg-[#121212] rounded-full flex items-center justify-center overflow-hidden">
                <div className="w-[260px] h-[260px] rounded-full shadow-lg overflow-hidden">
                  <img
                    src={photoSrc}
                    alt={displayName}
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/images/user/owner.jpg";
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeaderWithProfile;
