import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import styles from './FeaturesSection.module.css';

function FeaturesSection() {
  const features = [
    {
      icon: 'fas fa-mobile-alt', // Font Awesome icon class
      title: 'Easy Booking',
      description: 'Book your ride or tour in just a few taps with our intuitive app.',
    },
    {
      icon: 'fas fa-map-marker-alt', // Font Awesome icon class
      title: 'Real-time Tracking',
      description: 'Track your driver or tour vehicle live on the map.',
    },
    {
      icon: 'fas fa-wallet', // Font Awesome icon class
      title: 'Multiple Payment Options',
      description: 'Pay conveniently with cash, card, or integrated digital wallets.',
    },
    {
      icon: 'fas fa-shield-alt', // Font Awesome icon class
      title: 'Verified Drivers',
      description: 'Travel safely with our rigorously vetted and professional drivers.',
    },
  ];

  return (
    <section className={styles.featuresSection}>
      <Container>
        <h2 className="text-center mb-5">Why Choose Us?</h2>
        <Row className="justify-content-center">
          {features.map((feature, index) => (
            <Col key={index} md={6} lg={3} className="mb-4">
              <div className={styles.featureCard}>
                <i className={`${feature.icon} ${styles.featureIcon}`}></i>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDescription}>{feature.description}</p>
              </div>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  );
}

export default FeaturesSection;