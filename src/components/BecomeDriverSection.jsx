// frontend/src/components/BecomeDriverSection.jsx
import React from 'react';
import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import styles from './BecomeDriverSection.module.css';

function BecomeDriverSection() {
  return (
    <section className={styles.becomeDriverSection}>
      <Container className="text-center">
        <h2 className={styles.sectionTitle}>Drive with Us & Earn More!</h2>
        <p className={styles.sectionDescription}>
          Join our network of trusted and professional drivers. Enjoy flexible hours,
          competitive earnings, and be part of a growing community.
        </p>
        {/* --- IMPORTANT CHANGE HERE: Updated 'to' prop --- */}
        <Button as={Link} to="/driversignup" variant="light" size="lg" className={styles.ctaButton}>
          Become a Driver
        </Button>
      </Container>
    </section>
  );
}

export default BecomeDriverSection;