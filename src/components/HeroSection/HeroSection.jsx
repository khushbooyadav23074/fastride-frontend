// frontend/src/components/HeroSection.jsx
import React from 'react';
import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import styles from './HeroSection.module.css';

// Import image - Ensure this path is correct for your project
import heroBackgroundImage from '../../assets/ride.jpg'; 

function HeroSection() {
  return (
    <div
      className={styles.heroContainer}
      style={{ backgroundImage: `url(${heroBackgroundImage})` }}
    >
      <Container className="text-center text-white">
        {/* Changed h1 to use the .heroTitle class as defined in HeroSection.module.css */}
        <h1 className={styles.heroTitle}>Explore the City with Ease - Book Rides & Tours Instantly!</h1>
        {/* Changed p to use the .heroSubtitle class as defined in HeroSection.module.css */}
        <p className={`lead my-4 ${styles.heroSubtitle}`}>
          Your reliable partner for comfortable and safe travel experiences.
        </p>
        <div>
          {/* Download App Button - Using .ctaButton and .downloadAppButton classes */}
          <Button
            variant="light" // Using variant light, styles from module.css will apply
            size="lg"
            className={`${styles.ctaButton} ${styles.downloadAppButton} me-3`} // Apply custom styles
            href="https://play.google.com/store/apps/details?id=your.app.id"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-google-play me-2"></i> Download App
          </Button>

          {/* Book a Ride Button - IMPORTANT: Corrected 'to' prop */}
          <Button
            variant="primary" // Using variant primary, styles from module.css will apply
            size="lg"
            as={Link}
            to="/services/book/general-ride" // <--- CHANGED THIS LINE
            className={`${styles.ctaButton} ${styles.bookRideButton}`} // Apply custom styles
          >
            Book a Ride
          </Button>
        </div>
      </Container>
    </div>
  );
}

export default HeroSection;