// React import removed (not required with modern JSX transform)
import PageMeta from "../../components/common/PageMeta";
import HeaderWithProfile from "../../layout/HeaderWithProfile";

export default function Home() {
  return (
    <>
      <PageMeta
        title="Dashboard - doctor"
        description="This is the doctor dashboard page"
      />
      
      {/* Ab yeh seedha render ho raha hai, bina 'user' prop ke */}
      <HeaderWithProfile />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* ... rest of the dashboard ... */}
      </div>
    </>
  );
}