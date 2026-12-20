import React from 'react';
import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export const Layout: React.FC = () => {
  return (
    <div className="flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8 min-h-screen">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};
