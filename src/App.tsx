import { Routes, Route, Navigate } from "react-router-dom";
import React, { Suspense } from 'react';
import type { ComponentType } from 'react';
import AppLayout from "./layout/AppLayout";
import Home from "./pages/Dashboard/Home";
import Calendar from "./pages/Calendar";
import UserProfiles from "./pages/UserProfiles";
import Inbox from "./components/inbox/Inbox";
import ReportSection from "./pages/Reports/ReportSection";
import BasicTables from "./pages/Tables/BasicTables";
import Alerts from "./pages/UiElements/Alerts";
import Avatars from "./pages/UiElements/Avatars";
import Badges from "./pages/UiElements/Badges";
import Buttons from "./pages/UiElements/Buttons";
import Images from "./pages/UiElements/Images";
import Videos from "./pages/UiElements/Videos";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import Logout from "./pages/AuthPages/Logout";
import NotFound from "./pages/OtherPage/NotFound";
import ProtectedRoute from "./routes/ProtectedRoute";
import PatientHub from "./pages/PatientHub";
import Appointments from "./pages/Appointments";
import Consultation from "./pages/Consultation";
const CompleteProfileForm = React.lazy(() =>
  import("./components/auth/CompleteProfileForm.jsx") as Promise<{
    default: ComponentType<any>;
  }>
);

export default function App() {
  return (
    <Routes>
      {/* Public Auth Routes (render pages directly - they already include their own layout) */}
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/logout" element={<Logout />} />

      {/* Protected App Routes */}
      <Route element={<ProtectedRoute />}> 
        <Route element={<AppLayout />}> 
          <Route index element={<Home />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/profile" element={<UserProfiles />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/reports" element={<ReportSection />} />
          <Route path="/tables/basic" element={<BasicTables />} />
          <Route path="/ui/alerts" element={<Alerts />} />
          <Route path="/ui/avatars" element={<Avatars />} />
          <Route path="/ui/badges" element={<Badges />} />
          <Route path="/ui/buttons" element={<Buttons />} />
          <Route path="/ui/images" element={<Images />} />
          <Route path="/ui/videos" element={<Videos />} />
          <Route path="/patient-hub" element={<PatientHub />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/consultation" element={<Consultation />} />
        </Route>
        {/* Protected, but outside App layout to show a full-screen onboarding form */}
        <Route
          path="/complete-profile"
          element={
            <Suspense fallback={null}>
              <CompleteProfileForm />
            </Suspense>
          }
        />
      </Route>

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/signin" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

