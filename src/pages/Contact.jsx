// frontend/src/pages/Contact.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPhone,
  faEnvelope,
  faMapMarkerAlt, // Location icon
  faClock,        // Working hours icon
  faUser,         // For First/Last Name, using generic user icon
  faMobileAlt,    // For Mobile No.
  faArrowRight,   // For submit button
  faSyncAlt       // For captcha refresh icon
} from '@fortawesome/free-solid-svg-icons';
import styles from './Contact.module.css';

// No longer importing a static captcha image

function Contact() {
  const [captchaText, setCaptchaText] = useState('');
  const [userCaptchaInput, setUserCaptchaInput] = useState('');
  const captchaCanvasRef = useRef(null);

  // Function to generate a random captcha string
  const generateCaptchaText = (length = 6) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // Function to draw the captcha on the canvas
  const drawCaptcha = (canvas, text) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear previous drawing

    // Background
    ctx.fillStyle = '#f0f0f0'; // Light grey background
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Text properties
    ctx.font = '28px "Comic Sans MS", cursive, sans-serif'; // Fun font
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    // Add some noise (random dots)
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.3})`;
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw characters with slight variations
    const charWidth = canvas.width / text.length;
    for (let i = 0; i < text.length; i++) {
      ctx.fillStyle = `rgb(${Math.floor(Math.random() * 150)}, ${Math.floor(Math.random() * 150)}, ${Math.floor(Math.random() * 150)})`; // Darker colors for text
      ctx.save();
      ctx.translate(i * charWidth + charWidth / 2, canvas.height / 2);
      ctx.rotate((Math.random() - 0.5) * 0.3); // Rotate each char slightly
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }

    // Add some lines
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(0,0,0,${Math.random() * 0.5})`;
      ctx.lineWidth = Math.random() * 2 + 1;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }
  };

  // Effect to generate and draw captcha on component mount and when captchaText changes
  useEffect(() => {
    const newCaptcha = generateCaptchaText();
    setCaptchaText(newCaptcha);
    drawCaptcha(captchaCanvasRef.current, newCaptcha);
  }, []); // Run once on mount

  // Redraw captcha when captchaText changes (e.g., on refresh)
  useEffect(() => {
    if (captchaCanvasRef.current && captchaText) {
      drawCaptcha(captchaCanvasRef.current, captchaText);
    }
  }, [captchaText]);

  const handleRefreshCaptcha = () => {
    const newCaptcha = generateCaptchaText();
    setCaptchaText(newCaptcha);
    setUserCaptchaInput(''); // Clear user input on refresh
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Basic client-side validation (for demonstration)
    if (userCaptchaInput.toLowerCase() === captchaText.toLowerCase()) {
      alert('Form submitted successfully! (Captcha matched)');
      // Here you would typically send form data to a backend
    } else {
      alert('Captcha mismatch! Please try again.');
      handleRefreshCaptcha(); // Refresh captcha on failure
    }
  };

  return (
    <Container fluid className={styles.contactPageContainer}>
      <Row className="g-0">
        {/* Left Column: Get In Touch */}
        <Col md={5} className={styles.leftCol}>
          <h2 className="text-center mb-5">Get In Touch With Us Now!</h2>
          <Row className="justify-content-center">
            {/* Phone Number Card */}
            <Col sm={10} md={10} lg={10} xl={6} className="mb-4">
              <Card className={styles.contactCard}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                  <FontAwesomeIcon icon={faPhone} className={styles.contactIcon} />
                  <h4 className="mb-3">Phone Number</h4>
                  <p className="m-0">+91 80004 36640</p>
                </Card.Body>
              </Card>
            </Col>
            {/* Email Card */}
            <Col sm={10} md={10} lg={10} xl={6} className="mb-4">
              <Card className={styles.contactCard}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                  <FontAwesomeIcon icon={faEnvelope} className={styles.contactIcon} />
                  <h4 className="mb-3">Email</h4>
                  <p className="m-0">info@expertwebdesigning.com</p>
                  <p className="m-0">sales@expertwebdesigning.com</p>
                </Card.Body>
              </Card>
            </Col>
            {/* Location Card */}
            <Col sm={10} md={10} lg={10} xl={6} className="mb-4">
              <Card className={styles.contactCard}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                  <FontAwesomeIcon icon={faMapMarkerAlt} className={styles.contactIcon} />
                  <h4 className="mb-3">Location</h4>
                  <p className="m-0">518, Rhythm Plaza, Amar Javan Circle,</p>
                  <p className="m-0">Nikol, Ahmedabad, Gujarat - 382350</p>
                </Card.Body>
              </Card>
            </Col>
            {/* Working Hours Card */}
            <Col sm={10} md={10} lg={10} xl={6} className="mb-4">
              <Card className={styles.contactCard}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                  <FontAwesomeIcon icon={faClock} className={styles.contactIcon} />
                  <h4 className="mb-3">Working Hours</h4>
                  <p className="m-0">Monday To Saturday</p>
                  <p className="m-0">09:00 AM To 06:00 PM</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Col>

        {/* Right Column: Contact Us Form */}
        <Col md={7} className={styles.rightCol}>
          <h2 className="mb-5">Contact Us</h2>
          <Form onSubmit={handleSubmit}> {/* Add onSubmit handler to form */}
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group className={styles.formGroup} controlId="formFirstName">
                  <Form.Label>First Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="text" placeholder="" className={styles.formControl} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className={styles.formGroup} controlId="formLastName">
                  <Form.Label>Last Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="text" placeholder="" className={styles.formControl} />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Group className={styles.formGroup} controlId="formMobileNo">
                  <Form.Label>Mobile No <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="text" placeholder="" className={styles.formControl} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className={styles.formGroup} controlId="formEmailID">
                  <Form.Label>Email ID <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="email" placeholder="" className={styles.formControl} />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3" controlId="formMessage">
              <Form.Label>Message</Form.Label>
              <Form.Control as="textarea" rows={3} className={styles.formControl} />
            </Form.Group>

            <Form.Group className="mb-4" controlId="formCaptcha">
              <Form.Label>Please type the characters <span className="text-danger">*</span></Form.Label>
              <div className={styles.captchaContainer}> {/* Container for canvas and refresh button */}
                <canvas ref={captchaCanvasRef} width="150" height="50" className={styles.captchaCanvas}></canvas>
                <Button variant="outline-secondary" className={styles.captchaRefreshButton} onClick={handleRefreshCaptcha}>
                  <FontAwesomeIcon icon={faSyncAlt} />
                </Button>
              </div>
              <Form.Control
                type="text"
                placeholder="Enter captcha"
                className={styles.formControl}
                value={userCaptchaInput}
                onChange={(e) => setUserCaptchaInput(e.target.value)}
              />
              <Form.Text className="text-muted mt-2">
                This helps us prevent spam, thank you.
              </Form.Text>
            </Form.Group>

            <Button variant="dark" type="submit" className={styles.submitButton}>
              Submit <FontAwesomeIcon icon={faArrowRight} className="ms-2" />
            </Button>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}

export default Contact;