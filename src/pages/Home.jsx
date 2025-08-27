// frontend/src/pages/Home.jsx
import React from 'react';
// import { Container } from 'react-bootstrap'; // Not directly used in Home.jsx itself now, but components use it

// Import your existing and new components
import HeroSection from '../components/HeroSection/HeroSection.jsx';
import FeaturesSection from '../components/FeaturesSection.jsx'; // Make sure path is correct
import ServicesSection from '../components/ServicesSection.jsx';
import HowItWorks from '../components/HowItWorks/HowItWorks.jsx'; // Make sure path is correct

// --- NEW IMPORTS for the new sections ---

import DownloadAppSection from '../components/DownloadAppSection.jsx';
import BecomeDriverSection from '../components/BecomeDriverSection.jsx';

// import styles from './Home.module.css'; // Your Home page specific styles (if any)

function Home() {
  return (
    <> {/* Using a Fragment as the root element */}
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Features Section */}
      <FeaturesSection />

      {/* 3. Tour Packages / Services Section */}
      <ServicesSection />


      {/* 4. How It Works Section */}
      <HowItWorks />

      
      {/* 5. Download Our App Section */}
      <DownloadAppSection />

      {/* 6. Become a Driver Section (CTA) */}
      <BecomeDriverSection />

      {/* The previous generic "Welcome to the Home Page!" section can be removed or repurposed if desired */}
      {/* <section className="py-5 bg-light-subtle">
        <Container>
          <h2 className="text-center">Welcome to the Home Page!</h2>
          <p className="text-center">Your main content goes here.</p>
        </Container>
      </section> */}
    </>
  );
}

export default Home;