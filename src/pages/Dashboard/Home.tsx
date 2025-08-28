import React from "react";
import PageMeta from "../../components/common/PageMeta";

// 👇 Add this import
import HeaderWithProfile from "../../layout/HeaderWithProfile";


export default function Home() {
  return (
    <>
      <PageMeta
        title="Dashboard - doctor"
        description="This is the doctor dashboard page"
      />

      {/* ✅ Add your custom doctor header here */}
      <HeaderWithProfile />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* ... rest of the dashboard ... */}
      </div>
    </>
  );
}
