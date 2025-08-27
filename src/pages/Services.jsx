// frontend/src/pages/Services.jsx
import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import styles from './Services.module.css';
import BookingModal from '../components/BookingModal';

// --- IMPORTANT: Ensure these .jpg illustration files are in 'src/images/' ---
import airportPickupIllustration from '../../src/images/airport-pickup-illustration.jpg?url';
import cityTourIllustration from '../../src/images/city-tour-illustration.jpg?url';
import outstationTripIllustration from '../../src/images/outstation-trip-illustration.jpg?url';
import hourlyRentingIllustration from '../../src/images/hourly-renting-illustration.jpg?url'; // Make sure this image exists!

const BACKEND_URL = import.meta.env.VITE_APP_BACKEND_URL || 'http://localhost:5000/api';

function Services() {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const [bookingStatus, setBookingStatus] = useState(null);
  const [message, setMessage] = useState('');

  const handleShowBookingModal = (service) => {
    setSelectedService(service);
    setShowBookingModal(true);
    setBookingStatus(null);
    setMessage('');
  };

  const handleCloseBookingModal = () => {
    setShowBookingModal(false);
    setSelectedService(null);
  };

  const handleBookingSubmit = async (formData) => {
    setBookingStatus(null);
    setMessage('');
    try {
      const response = await fetch(`${BACKEND_URL}/bookings/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': `Bearer ${yourAuthToken}` // Add if needed
        },
        body: JSON.stringify({
          ...formData,
          serviceType: selectedService === 'city-tour' ? 'tour' : 'ride',
          specificServiceType: selectedService,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Booking failed!');
      }

      const result = await response.json();
      setBookingStatus('success');
      setMessage(result.message || `Your ${selectedService.replace('-', ' ')} booking has been successfully received!`);
      handleCloseBookingModal();
    } catch (error) {
      console.error('Booking Error:', error);
      setBookingStatus('error');
      setMessage(error.message || 'Failed to submit booking. Please try again.');
    }
  };

  return (
    <div className={styles.servicesSectionWrapper}>
      <Container className={`my-5 ${styles.servicesPage}`}>
        <p className={`text-center ${styles.featuresSmallTitle}`}>FEATURES</p>
        <h1 className={`text-center mb-5 ${styles.featuresMainTitle}`}>Our Tour Packages & Services.</h1>

        <Row className="justify-content-center">
          {/* Card 1: Airport Pickup */}
          {/* --- CHANGE lg={4} to lg={3} HERE --- */}
          <Col md={6} lg={3} className="mb-4 d-flex">
            <Card className={styles.featureCard}>
              <Card.Body className="d-flex flex-column align-items-center text-center">
                <div className={styles.cardIllustrationContainer}>
                  <Card.Img variant="top" src={airportPickupIllustration} alt="Airport Pickup Illustration" className={styles.cardIllustration} />
                </div>
                <Card.Title className={styles.cardTitle}>Airport Pickup</Card.Title>
                <Card.Text className={styles.cardDescription}>
                  Hassle-free airport ride.
                </Card.Text>
                <Button variant="link" className={styles.moreButton} onClick={() => handleShowBookingModal('airport-pickup')}>
                  MORE
                </Button>
              </Card.Body>
            </Card>
          </Col>

          {/* Card 2: City Tour Packages */}
          {/* --- CHANGE lg={4} to lg={3} HERE --- */}
          <Col md={6} lg={3} className="mb-4 d-flex">
            <Card className={styles.featureCard}>
              <Card.Body className="d-flex flex-column align-items-center text-center">
                <div className={styles.cardIllustrationContainer}>
                  <Card.Img variant="top" src={cityTourIllustration} alt="City Tour Illustration" className={styles.cardIllustration} />
                </div>
                <Card.Title className={styles.cardTitle}>City Tour Packages</Card.Title>
                <Card.Text className={styles.cardDescription}>
                  City exploration with guide.
                </Card.Text>
                <Button variant="link" className={styles.moreButton} onClick={() => handleShowBookingModal('city-tour')}>
                  MORE
                </Button>
              </Card.Body>
            </Card>
          </Col>

          {/* Card 3: Outstation Trips */}
          {/* --- CHANGE lg={4} to lg={3} HERE --- */}
          <Col md={6} lg={3} className="mb-4 d-flex">
            <Card className={styles.featureCard}>
              <Card.Body className="d-flex flex-column align-items-center text-center">
                <div className={styles.cardIllustrationContainer}>
                  <Card.Img variant="top" src={outstationTripIllustration} alt="Outstation Trip Illustration" className={styles.cardIllustration} />
                </div>
                <Card.Title className={styles.cardTitle}>Outstation Trips</Card.Title>
                <Card.Text className={styles.cardDescription}>
                  Long distance outstation rides.
                </Card.Text>
                <Button variant="link" className={styles.moreButton} onClick={() => handleShowBookingModal('outstation-trip')}>
                  MORE
                </Button>
              </Card.Body>
            </Card>
          </Col>

          {/* NEW CARD: Hourly Renting */}
          {/* --- CHANGE lg={4} to lg={3} HERE --- */}
          <Col md={6} lg={3} className="mb-4 d-flex">
            <Card className={styles.featureCard}>
              <Card.Body className="d-flex flex-column align-items-center text-center">
                <div className={styles.cardIllustrationContainer}>
                  <Card.Img variant="top" src={hourlyRentingIllustration} alt="Hourly Renting Illustration" className={styles.cardIllustration} />
                </div>
                <Card.Title className={styles.cardTitle}>Hourly Renting</Card.Title>
                <Card.Text className={styles.cardDescription}>
                  Rent a car by the hour for flexible travel.
                </Card.Text>
                <Button variant="link" className={styles.moreButton} onClick={() => handleShowBookingModal('hourly-renting')}>
                  MORE
                </Button>
              </Card.Body>
            </Card>
          </Col>

        </Row>

        {/* Confirmation message on the same page */}
        {bookingStatus === 'success' && <Alert variant="success" className="mt-4">{message}</Alert>}
        {bookingStatus === 'error' && <Alert variant="danger" className="mt-4">{message}</Alert>}

        {/* The Booking Modal component */}
        <BookingModal
          show={showBookingModal}
          handleClose={handleCloseBookingModal}
          serviceType={selectedService}
          onSubmit={handleBookingSubmit}
        />
      </Container>
    </div>
  );
}

export default Services;