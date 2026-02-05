import React, { type ReactNode } from 'react';
import Sidebar from './Sidebar.tsx';
import Navbar from './Navbar.tsx';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <main className="content-container">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
