import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import styles from './About.module.css';

function About() {
  const sections = [
    {
      title: 'Why Choose Us',
      text: 'Fast Ridego is your trusted travel partner for safe, fast, and affordable rides. We’re here to ensure your journey is smooth and dependable every time.',
      video: '/videos/why-us.mp4',
    },
    {
      title: 'Our Mission',
      text: 'Our mission is to make every ride smooth, reliable, and comfortable. Whether it’s a city trip, airport transfer, or outstation journey – we’ve got you covered.',
      video: '/videos/our-mission.mp4',
    },
    {
      title: 'What Makes Us Different',
      text: 'We operate 24/7, with GPS-equipped vehicles and professionally trained drivers who know the local routes well. Our mobile app makes booking quick and easy.',
      video: '/videos/our-difference.mp4',
    },
    {
      title: 'Our Promise',
      text: 'Customer safety, punctuality, and satisfaction are at the heart of what we do. Choose Fast Ride – because every journey matters.',
      video: '/videos/our-promise.mp4',
    },
  ];

  return (
    <div className={styles.aboutWrapper}>
      <Container className="py-5">
        <Row className="mb-5 text-center">
          <Col>
            <h1 className={styles.pageTitle}>About Us</h1>
            <p className={styles.pageSubtitle}>
              Welcome to Fast Ridego Cab Service – your partner in hassle-free travel.
            </p>
          </Col>
        </Row>

        {sections.map((section, index) => (
          <Row
            className={`align-items-center mb-5 ${index % 2 === 0 ? '' : 'flex-row-reverse'}`}
            key={index}
          >
            <Col md={6} className="mb-3">
              <div className={styles.videoWrapper}>
                <video
                  className="img-fluid rounded"
                  controls
                  poster={`/images/video-thumb-${index + 1}.jpg`}
                >
                  <source src={section.video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </Col>
            <Col md={6}>
              <h4 className={styles.sectionTitle}>{section.title}</h4>
              <p className={styles.sectionText}>{section.text}</p>
            </Col>
          </Row>
        ))}
      </Container>
    </div>
  );
}

export default About;
