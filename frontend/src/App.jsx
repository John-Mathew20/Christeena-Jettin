import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import WeddingLayout from './layouts/WeddingLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import Home from './pages/Home';
import Story from './pages/Story';
import Schedule from './pages/Schedule';
import Gallery from './pages/Gallery';
import Address from './pages/Address';
import Login from './pages/Login';
import GuestMyUploads from './pages/GuestMyUploads';
import UploadPage from './pages/UploadPage';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import Settings from './pages/admin/Settings';
import Guests from './pages/admin/Guests';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Nuptial Pages within Wedding Layout */}
        <Route element={<WeddingLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/story" element={<Story />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/address" element={<Address />} />
          <Route path="/login" element={<Login />} />
          <Route path="/guest/my-uploads" element={<GuestMyUploads />} />
        </Route>

        {/* Public QR Upload Portal — no login required */}
        <Route path="/upload" element={<UploadPage />} />

        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Portal */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="settings" element={<Settings />} />
          <Route path="guests" element={<Guests />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
