// frontend/src/components/Navbar/Navbar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Navbar as RBNavbar, Nav, Container, Button } from 'react-bootstrap';
import styles from './Navbar.module.css';

// Import Font Awesome icons
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHome,
  faBook,      // Could be used for "Book Now"
  faTools,     // Could be used for "Services"
  faInfoCircle,
  faEnvelope,
  faSignInAlt, // For Login
  faUserPlus,  // For Sign Up
  faIdCardAlt, // Icon for Driver Signup
  faCar,       // Alternative for Driver Signup
  faTaxi       // Another alternative for Driver Signup
} from '@fortawesome/free-solid-svg-icons'; // Ensure you've installed '@fortawesome/free-solid-svg-icons'

// Import your actual company logo JPG file
// --- IMPORTANT: CORRECTED LOGO PATH ---
import companyLogo from '../../assets/my-company-logo.jpg'; // <--- CORRECTED THIS LINE

function Navbar() {
  return (
    <RBNavbar expand="lg" className={styles.navbarContainer}>
      <Container>
        <RBNavbar.Brand as={NavLink} to="/" className={styles.logo}>
          <img
            src={companyLogo}
            alt="Your Company Logo"
            className={styles.companyLogoImage} // Apply CSS module class for styling
          />
          {/* <span className="ms-2">YourBrandName</span> {/* Uncomment if you want text next to logo */}
        </RBNavbar.Brand>
        <RBNavbar.Toggle aria-controls="basic-navbar-nav" />
        <RBNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto"> {/* ms-auto pushes nav links to the right */}
            <Nav.Link as={NavLink} to="/" className={styles.navLink}>
              <FontAwesomeIcon icon={faHome} className="me-1" /> Home
            </Nav.Link>
            <Nav.Link as={NavLink} to="/services/book/ride" className={styles.navLink}>
              <FontAwesomeIcon icon={faBook} className="me-1" /> Book Now
            </Nav.Link>
            <Nav.Link as={NavLink} to="/services" className={styles.navLink}>
              <FontAwesomeIcon icon={faTools} className="me-1" /> Services
            </Nav.Link>
            <Nav.Link as={NavLink} to="/about" className={styles.navLink}>
              <FontAwesomeIcon icon={faInfoCircle} className="me-1" /> About
            </Nav.Link>
            <Nav.Link as={NavLink} to="/contact" className={styles.navLink}>
              <FontAwesomeIcon icon={faEnvelope} className="me-1" /> Contact
            </Nav.Link>

            {/* Driver Signup Link */}
            <Nav.Link as={NavLink} to="/driversignup" className={styles.navLink}>
              <FontAwesomeIcon icon={faCar} className="me-1" /> Driver Signup {/* Changed to faCar for a more direct visual */}
            </Nav.Link>

            {/* Separated Login and Sign Up buttons */}
            <Button as={NavLink} to="/auth" variant="outline-primary" className={`ms-lg-3 ${styles.navButton}`}>
              <FontAwesomeIcon icon={faSignInAlt} className="me-1" /> Login
            </Button>
            
          </Nav>
        </RBNavbar.Collapse>
      </Container>
    </RBNavbar>
  );
}

export default Navbar;