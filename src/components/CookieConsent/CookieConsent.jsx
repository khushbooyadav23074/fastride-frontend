import React, { useState, useEffect } from 'react';
import { Button, Card } from 'react-bootstrap';
import styles from './CookieConsent.module.css';

const COOKIE_CONSENT_KEY = 'cookie_consent_accepted';

function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if the user has already accepted cookies
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) {
      setShowBanner(true); // Show banner if no consent found
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'true'); // Store consent
    setShowBanner(false); // Hide banner
  };

  if (!showBanner) {
    return null; // Don't render if banner should not be shown
  }

  return (
    <Card className={styles.cookieBanner}>
      <Card.Body className="d-flex align-items-center justify-content-between flex-wrap">
        <p className="mb-0 me-3">
          We use cookies to ensure you get the best experience on our website. By continuing to use our site, you agree to our <a href="/privacy-policy" className={styles.privacyLink}>Privacy Policy</a>.
        </p>
        <Button variant="primary" onClick={handleAccept} className={styles.acceptButton}>
          Accept All Cookies
        </Button>
      </Card.Body>
    </Card>
  );
}

export default CookieConsent;