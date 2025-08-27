import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import styles from './ServicesSection.module.css';

// Placeholder images for services (replace with actual images)
import airportPickupImg from '../../src/assets/airport-pickup.jpg'; // Example path
import cityTourImg from '../../src/assets/city-tour.jpg'; // Example path
import outstationTripImg from '../../src/assets/outstation-trip.jpg'; // Example path
import hourlyRentingImg from '../../src/assets/hourly-renting.jpg'; // Example path

function ServicesSection() {
  const services = [
    {
      id: 'airport-pickup',
      image: airportPickupImg,
      title: 'Airport Pickup',
      description: 'Hassle-free airport transfers to and from your destination.',
      link: '/services/book/airport-pickup', // Link to specific booking page
    },
    {
      id: 'city-tour',
      image: cityTourImg,
      title: 'City Tour Packages',
      description: 'Explore the city\'s best attractions with our guided tours.',
      link: '/services/book/city-tour', // Link to specific booking page
    },
    {
      id: 'outstation-trip',
      image: outstationTripImg,
      title: 'Outstation Trips',
      description: 'Comfortable and safe rides for your inter-city travels.',
      link: '/services/book/outstation-trip', // Link to specific booking page
    },
    {
      id: 'hourly-renting',
      image: hourlyRentingImg,
      title: 'Hourly Renting',
      description: 'Rent a car with a driver for a flexible number of hours.',
      link: '/services/book/hourly-renting', // Link to specific booking page
    },
  ];

  return (
    <section className={styles.servicesSection}>
      <Container>
        <h2 className="text-center mb-5">Our Popular Services</h2>
        <Row>
          {services.map((service) => (
            <Col key={service.id} md={6} lg={3} className="mb-4">
              <Card className={styles.serviceCard}>
                <Card.Img variant="top" src={service.image} alt={service.title} className={styles.cardImage} />
                <Card.Body>
                  <Card.Title className={styles.cardTitle}>{service.title}</Card.Title>
                  <Card.Text className={styles.cardText}>{service.description}</Card.Text>
                  <Button as={Link} to={service.link} variant="primary" className={styles.cardButton}>
                    Book Now
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  );
}

export default ServicesSection;