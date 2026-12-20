import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CitizenReportList } from './CitizenReportList';
import { CitizenMyReports } from './CitizenMyReports';
import { CitizenReportDetail } from './CitizenReportDetail';
import { CitizenCreateReport } from './CitizenCreateReport';

export const CitizenRoutes: React.FC = () => {
  return (
    <Routes>
      <Route index element={<Navigate to="reports" replace />} />
      <Route path="reports" element={<CitizenReportList />} />
      <Route path="my-reports" element={<CitizenMyReports />} />
      <Route path="reports/new" element={<CitizenCreateReport />} />
      <Route path="reports/:id" element={<CitizenReportDetail />} />
    </Routes>
  );
};
