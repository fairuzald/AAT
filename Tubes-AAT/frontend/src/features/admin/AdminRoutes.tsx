import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminDashboard } from './AdminDashboard';
import { AdminDepartments } from './AdminDepartments';
import { AdminCategories } from './AdminCategories';
import { AdminUsers } from './AdminUsers';
import { AdminReports } from './AdminReports';
import { AdminReportDetail } from './AdminReportDetail';

export const AdminRoutes: React.FC = () => {
  return (
    <Routes>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="departments" element={<AdminDepartments />} />
      <Route path="categories" element={<AdminCategories />} />
      <Route path="users" element={<AdminUsers />} />
      <Route path="reports" element={<AdminReports />} />
      <Route path="reports/:id" element={<AdminReportDetail />} />
    </Routes>
  );
};
