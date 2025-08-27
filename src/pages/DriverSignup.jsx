// frontend/src/pages/DriverSignup.jsx
import React, { useState } from 'react';
import { Container, Form, Button, Row, Col, Alert, Spinner, InputGroup } from 'react-bootstrap';
import axios from 'axios';

// Import Font Awesome icons
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faEnvelope,
  faPhoneAlt, // Using faPhoneAlt for phone icon
  faVenusMars, // For gender
  faCalendarAlt, // For date of birth
  faCity, // For city
  faIdCard, // For license number
  faFileUpload, // For license proof upload
  faCar, // For vehicle type
  faTaxi, // Alternative for vehicle type
  faCarSide, // Another alternative for vehicle model/number
  faLock, // For password
  faCheckCircle, // For phone verified icon
} from '@fortawesome/free-solid-svg-icons';

// Import the CSS module for this page
import styles from './DriverSignup.module.css';

function DriverSignup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
    dob: '',
    city: '',
    licenseNumber: '',
    vehicleType: '',
    vehicleModel: '',
    vehicleNumber: '',
    password: '',
    confirmPassword: ''
  });

  const [licenseProof, setLicenseProof] = useState(null);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);

  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setLicenseProof(e.target.files[0]);
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };

  const sendOtp = async () => {
    setError(null);
    setSuccess(null);
    setOtpLoading(true);

    if (!formData.phone) {
      setError('Please enter your phone number to send OTP.');
      setOtpLoading(false);
      return;
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/otp/send`, {
        phone: formData.phone
      });
      setSuccess(response.data.message || 'OTP sent to your phone!');
      setOtpSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const verifyOtp = async () => {
    setError(null);
    setSuccess(null);
    setOtpLoading(true);

    if (!otp) {
      setError('Please enter the OTP to verify.');
      setOtpLoading(false);
      return;
     
    }

    try {// ...
const verifyOtp = async () => {
  setError(null);
  setSuccess(null);
  setOtpLoading(true);

  if (!otp) {
    setError('Please enter the OTP to verify.');
    setOtpLoading(false);
    return; // <--- MAKE SURE THERE IS NOTHING AFTER 'return;' ON THIS LINE
  }

  try {
    // --- IMPORTANT: This requires a backend API for verifying OTP ---
    // Replace with your actual backend endpoint for verifying OTP
    const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/otp/verify`, {
      phone: formData.phone,
      otp: otp
    });
    setSuccess(response.data.message || 'Phone number verified successfully!');
    setPhoneVerified(true);
    setOtpSent(false); // Hide OTP input after verification
  } catch (err) {
    setError(err.response?.data?.message || 'OTP verification failed. Please check the OTP.');
  } finally {
    setOtpLoading(false);
  }
};
// ...
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/otp/verify`, {
        phone: formData.phone,
        otp: otp
      });
      setSuccess(response.data.message || 'Phone number verified successfully!');
      setPhoneVerified(true);
      setOtpSent(false); // Hide OTP input after verification
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed. Please check the OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    if (!phoneVerified) {
      setError('Please verify your phone number with OTP before submitting.');
      setLoading(false);
      return;
    }
    
    // Check if licenseProof file is selected
    if (!licenseProof) {
        setError('Please upload your Driving License Proof.');
        setLoading(false);
        return;
    }


    const dataToSend = new FormData();
    for (const key in formData) {
      dataToSend.append(key, formData[key]);
    }
    dataToSend.append('licenseProof', licenseProof); // Append the file

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/drivers/register`, dataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setSuccess(response.data.message || 'Registration successful! We will review your application soon.');
      setFormData({
        name: '', email: '', phone: '', gender: '', dob: '', city: '',
        licenseNumber: '', vehicleType: '', vehicleModel: '', vehicleNumber: '',
        password: '', confirmPassword: ''
      });
      setLicenseProof(null);
      setOtp('');
      setOtpSent(false);
      setPhoneVerified(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Driver registration failed. Please try again. Ensure all fields are valid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="my-5">
      <Row className="justify-content-center">
        <Col md={8} lg={7}>
          {/* Apply a custom class for styling the card */}
          <div className={`p-4 shadow-sm bg-white rounded-3 ${styles.driverSignupCard}`}>
            <h1 className="text-center mb-4">Become a Driver</h1>
            <p className="text-center mb-4 text-muted">
              Join our growing network of professional drivers and earn with flexibility.
            </p>

            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faUser} /></InputGroup.Text>
                      <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. John Doe"
                        required
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email Address</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faEnvelope} /></InputGroup.Text>
                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="e.g. john.doe@example.com"
                        required
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone Number</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faPhoneAlt} /></InputGroup.Text>
                      <Form.Control
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="e.g. +1234567890"
                        required
                        disabled={phoneVerified}
                      />
                      <Button
                        variant={phoneVerified ? "success" : "outline-primary"}
                        onClick={phoneVerified ? null : sendOtp}
                        disabled={otpLoading || phoneVerified || !formData.phone}
                        className={styles.otpButton}
                      >
                        {phoneVerified ? 'Verified' : otpLoading ? <Spinner as="span" animation="border" size="sm" /> : 'Send OTP'}
                      </Button>
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  {otpSent && !phoneVerified && (
                    <Form.Group className="mb-3">
                      <Form.Label>Enter OTP</Form.Label>
                      <InputGroup>
                        <InputGroup.Text><FontAwesomeIcon icon={faLock} /></InputGroup.Text>
                        <Form.Control
                          type="text"
                          name="otp"
                          value={otp}
                          onChange={handleOtpChange}
                          placeholder="e.g. 123456"
                          required
                          disabled={phoneVerified}
                        />
                        <Button
                          variant="outline-success"
                          onClick={verifyOtp}
                          disabled={otpLoading || phoneVerified || !otp}
                          className={styles.otpButton}
                        >
                          {otpLoading ? <Spinner as="span" animation="border" size="sm" /> : 'Verify OTP'}
                        </Button>
                      </InputGroup>
                    </Form.Group>
                  )}
                  {phoneVerified && (
                    <Alert variant="success" className="mt-2 py-2 d-flex align-items-center">
                      <FontAwesomeIcon icon={faCheckCircle} className="me-2" /> Phone Verified!
                    </Alert>
                  )}
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Gender</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faVenusMars} /></InputGroup.Text>
                      <Form.Control as="select" name="gender" value={formData.gender} onChange={handleChange} required>
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </Form.Control>
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Date of Birth</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faCalendarAlt} /></InputGroup.Text>
                      <Form.Control type="date" name="dob" value={formData.dob} onChange={handleChange} required />
                    </InputGroup>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>City</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faCity} /></InputGroup.Text>
                      <Form.Control
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="e.g. New York"
                        required
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Driving License Number</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faIdCard} /></InputGroup.Text>
                      <Form.Control
                        type="text"
                        name="licenseNumber"
                        value={formData.licenseNumber}
                        onChange={handleChange}
                        placeholder="e.g. AB12345CD67"
                        required
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Driving License Proof (Image/PDF)</Form.Label>
                <InputGroup>
                  <InputGroup.Text><FontAwesomeIcon icon={faFileUpload} /></InputGroup.Text>
                  <Form.Control
                    type="file"
                    name="licenseProof"
                    onChange={handleFileChange}
                    accept="image/*,.pdf"
                    required
                  />
                </InputGroup>
                <Form.Text className="text-muted ms-5">
                  Upload a clear image or PDF of your driving license. Max file size: 5MB.
                </Form.Text>
              </Form.Group>

              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Vehicle Type</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faCar} /></InputGroup.Text>
                      <Form.Control as="select" name="vehicleType" value={formData.vehicleType} onChange={handleChange} required>
                        <option value="">Select Type</option>
                        <option value="Sedan">Sedan</option>
                        <option value="SUV">SUV</option>
                        <option value="Auto">Auto</option>
                        <option value="Luxury">Luxury</option>
                        <option value="Bike">Bike</option>
                        <option value="Electric">Electric</option>
                      </Form.Control>
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Vehicle Model</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faCarSide} /></InputGroup.Text>
                      <Form.Control
                        type="text"
                        name="vehicleModel"
                        value={formData.vehicleModel}
                        onChange={handleChange}
                        placeholder="e.g. Toyota Camry"
                        required
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Vehicle Number</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faTaxi} /></InputGroup.Text>
                      <Form.Control
                        type="text"
                        name="vehicleNumber"
                        value={formData.vehicleNumber}
                        onChange={handleChange}
                        placeholder="e.g. ABC 1234"
                        required
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faLock} /></InputGroup.Text>
                      <Form.Control
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter your password"
                        required
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Confirm Password</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><FontAwesomeIcon icon={faLock} /></InputGroup.Text>
                      <Form.Control
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm your password"
                        required
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-grid gap-2 mt-4">
                <Button variant="primary" type="submit" disabled={loading || !phoneVerified}>
                  {loading ? (
                    <>
                      <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                      <span className="ms-2">Submitting...</span>
                    </>
                  ) : 'Submit Application'}
                </Button>
              </div>
            </Form>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default DriverSignup;