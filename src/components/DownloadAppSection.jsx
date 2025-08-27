// frontend/src/components/DownloadAppSection.jsx
import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import styles from './DownloadAppSection.module.css';

// Placeholder image for app mockup - CORRECTED PATH
// Assuming your app mockup image is named app-mockup.png or .jpg and is in src/images
import appMockupImg from '../../src/assets/app-mockup.jpg' // <--- CORRECTED THIS LINE (assuming .png, adjust if .jpg)

function DownloadAppSection() {
  return (
    <section className={styles.downloadAppSection}>
      <Container>
        <Row className="align-items-center">
          <Col md={6} className="text-center mb-4 mb-md-0">
            <img
              src={appMockupImg}
              alt="App Mockup"
              className={styles.appMockupImage}
              loading="lazy"
            />
          </Col>
          <Col md={6} className="text-center text-md-start">
            <h2 className={styles.sectionTitle}>Download Our App Today!</h2>
            <p className={styles.sectionDescription}>
              Experience seamless booking, real-time tracking, and exclusive offers.
              Available on both Android and iOS devices.
            </p>
            <div className={styles.appButtons}>
              <Button
                variant="dark"
                size="lg"
                href="https://play.google.com/store/apps/details?id=your.app.id"
                target="_blank"
                rel="noopener noreferrer"
                className={`me-3 ${styles.appStoreButton}`}
              >
                <i className="fab fa-google-play me-2"></i> Google Play
              </Button>
              <Button
                variant="dark"
                size="lg"
                href="https://apps.apple.com/app/your-app-id"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.appStoreButton}
              >
                <i className="fab fa-apple me-2"></i> App Store
              </Button>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}

export default DownloadAppSection;