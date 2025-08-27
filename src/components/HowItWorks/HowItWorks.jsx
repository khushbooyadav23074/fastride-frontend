// frontend/src/components/HowItWorks/HowItWorks.jsx
import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom'; // Import Link for navigation
import styles from './HowItWorks.module.css'; // Import the CSS Module

function HowItWorks() {
  return (
    <section className={styles.howItWorksSection}> {/* Apply module CSS class */}
      <Container>
        <h2 className={`text-center mb-5 ${styles.sectionTitle}`}>How It Works</h2> {/* Apply module CSS class */}
        <Row className="text-center justify-content-center"> {/* Center columns */}
          <Col md={4} className="mb-4">
            <div className={styles.stepCard}> {/* Apply module CSS class */}
              <i className={`fas fa-map-location-dot ${styles.stepIcon}`}></i> {/* Font Awesome icon */}
              <h4 className={styles.stepTitle}>Choose Pickup & Drop</h4> {/* Apply module CSS class */}
              <p className={styles.stepDescription}>Easily select your origin and destination on the map or by address.</p> {/* Apply module CSS class */}
            </div>
          </Col>
          <Col md={4} className="mb-4">
            <div className={styles.stepCard}>
              <i className={`fas fa-clipboard-check ${styles.stepIcon}`}></i> {/* Font Awesome icon */}
              <h4 className={styles.stepTitle}>Confirm Booking</h4>
              <p className={styles.stepDescription}>Review details, select vehicle, and confirm your ride or tour instantly.</p>
            </div>
          </Col>
          <Col md={4} className="mb-4">
            <div className={styles.stepCard}>
              <i className={`fas fa-car ${styles.stepIcon}`}></i> {/* Font Awesome icon */}
              <h4 className={styles.stepTitle}>Enjoy Your Ride</h4>
              <p className={styles.stepDescription}>Track your professional driver and enjoy a comfortable journey.</p>
            </div>
          </Col>
        </Row>
        <div className="text-center mt-5">
          {/* Link the "Learn More" button to a relevant page, e.g., /services */}
          <Button as={Link} to="/services" variant="primary" size="lg" className={styles.learnMoreButton}>
            Learn More About Our Services
          </Button>
        </div>
      </Container>
    </section>
  );
}

export default HowItWorks;