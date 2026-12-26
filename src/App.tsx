import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { findApp, useDb } from './lib/store';
import AadhaarStatus from './pages/AadhaarStatus';
import Acknowledgement from './pages/Acknowledgement';
import Dashboard from './pages/Dashboard';
import Ekyc from './pages/Ekyc';
import Home from './pages/Home';
import Inbox from './pages/Inbox';
import NewRegistration from './pages/NewRegistration';
import RegistrationForm from './pages/RegistrationForm';
import TrackStatus from './pages/TrackStatus';
import VerifyOtp from './pages/VerifyOtp';

function SignedIn({ children }: { children: ReactNode }) {
  const { session } = useDb();
  return findApp(session) ? children : <Navigate to="/registration/new?mode=trn" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/registration" element={<Navigate to="/registration/new" replace />} />
      <Route path="/registration/new" element={<NewRegistration key="single" kind="single" />} />
      <Route path="/registration/multi-state" element={<NewRegistration key="master" kind="master" />} />
      <Route path="/registration/verify" element={<VerifyOtp />} />
      <Route path="/registration/track" element={<TrackStatus />} />
      <Route path="/dashboard" element={<SignedIn><Dashboard /></SignedIn>} />
      <Route path="/registration/form/:tab" element={<SignedIn><RegistrationForm /></SignedIn>} />
      <Route path="/registration/acknowledgement" element={<SignedIn><Acknowledgement /></SignedIn>} />
      <Route path="/registration/aadhaar-status" element={<SignedIn><AadhaarStatus /></SignedIn>} />
      <Route path="/ekyc/:trn/:person" element={<Ekyc />} />
      <Route path="/demo/inbox" element={<Inbox />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
