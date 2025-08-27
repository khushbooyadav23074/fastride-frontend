// frontend/src/components/Footer/Footer.jsx
import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom'; // Import Link for navigation
import { FaPhone, FaEnvelope, FaWhatsapp, FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa';
import styles from './Footer.module.css';

function Footer() {
  return (
    <footer className={styles.footerContainer}>
      <Container>
        <Row className="my-4">
          <Col md={4} className="mb-3 mb-md-0">
            <h5>Contact Us</h5>
            <p><FaPhone /> +91-9876543210</p>
            <p><FaEnvelope /> info@yourcompany.com</p>
            <p><FaWhatsapp /> +91-9876543210</p>
          </Col>
          <Col md={4} className="mb-3 mb-md-0">
            <h5>Quick Links</h5>
            <ul className="list-unstyled">
              <li><Link to="/" className={styles.footerLink}>Home</Link></li>
              <li><Link to="/book" className={styles.footerLink}>Book Now</Link></li>
              <li><Link to="/services" className={styles.footerLink}>Services</Link></li>
              <li><Link to="/about" className={styles.footerLink}>About Us</Link></li>
              <li><Link to="/contact" className={styles.footerLink}>Contact Us</Link></li>
              <li><Link to="/driver-signup" className={styles.footerLink}>Become a Driver</Link></li>
            </ul>
          </Col>
          <Col md={4}>
            <h5>Follow Us</h5>
            <div className={styles.socialIcons}>
              <a href="#" target="_blank" rel="noopener noreferrer" className={styles.socialLink}><FaFacebook /></a>
              <a href="#" target="_blank" rel="noopener noreferrer" className={styles.socialLink}><FaTwitter /></a>
              <a href="#" target="_blank" rel="noopener noreferrer" className={styles.socialLink}><FaInstagram /></a>
            </div>
          </Col>
        </Row>
        <hr className={styles.footerHr} />
        <Row>
          <Col className="text-center py-3">
            <p>&copy; {new Date().getFullYear()} Your Company Name. All rights reserved.</p>
            <p>
              <Link to="/privacy-policy" className={styles.footerLink}>Privacy Policy</Link> | <Link to="/terms-conditions" className={styles.footerLink}>Terms & Conditions</Link>
            </p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
}

export default Footer;