import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar/Navbar.jsx';
import Footer from './Footer/Footer.jsx';
import CookieConsent from './CookieConsent/CookieConsent.jsx'; // Import the new component

function Layout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <CookieConsent /> {/* Render the cookie consent banner */}
    </>
  );
}

export default Layout;