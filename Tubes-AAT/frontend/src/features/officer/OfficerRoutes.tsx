import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { OfficerAssignedReports } from './OfficerAssignedReports';
import { OfficerCategories } from './OfficerCategories';
import { OfficerDashboard } from './OfficerDashboard';
import { OfficerReportDetail } from './OfficerReportDetail';

export const OfficerRoutes: React.FC = () => {
  return (
    <Routes>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<OfficerDashboard />} />
      <Route path="assigned" element={<OfficerAssignedReports />} />
      <Route path="assigned/:id" element={<OfficerReportDetail />} />
      <Route path="categories" element={<OfficerCategories />} />
    </Routes>
  );
};
