// frontend/src/components/booking/AirportBookingForm.jsx
import React, { useState } from 'react';
import { Form, Button, Row, Col, Spinner } from 'react-bootstrap';

function AirportBookingForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    airportName: '',
    dropLocation: '',
    pickupDate: '',
    pickupTime: '',
    passengerCount: 1,
    vehicleType: '',
    luggageCount: 0,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Basic client-side validation
    if (!formData.airportName || !formData.dropLocation || !formData.pickupDate || !formData.pickupTime) {
      alert('Please fill in all required fields.'); // Use a proper alert/modal in production
      return;
    }
    onSubmit(formData); // Pass data up to parent (BookingPage)
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Row className="mb-3">
        <Col md={6}>
          <Form.Group controlId="airportName">
            <Form.Label>Airport Name <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="airportName"
              value={formData.airportName}
              onChange={handleChange}
              placeholder="e.g., Jayaprakash Narayan Airport, Patna"
              required
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group controlId="dropLocation">
            <Form.Label>Drop Location <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="dropLocation"
              value={formData.dropLocation}
              onChange={handleChange}
              placeholder="Enter your destination"
              required
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col md={6}>
          <Form.Group controlId="pickupDate">
            <Form.Label>Pickup Date <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="date"
              name="pickupDate"
              value={formData.pickupDate}
              onChange={handleChange}
              required
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group controlId="pickupTime">
            <Form.Label>Pickup Time <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="time"
              name="pickupTime"
              value={formData.pickupTime}
              onChange={handleChange}
              required
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col md={4}>
          <Form.Group controlId="passengerCount">
            <Form.Label>Passenger Count</Form.Label>
            <Form.Control
              type="number"
              name="passengerCount"
              value={formData.passengerCount}
              onChange={handleChange}
              min="1"
            />
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group controlId="vehicleType">
            <Form.Label>Vehicle Type</Form.Label>
            <Form.Select name="vehicleType" value={formData.vehicleType} onChange={handleChange}>
              <option value="">Select Type</option>
              <option value="sedan">Sedan</option>
              <option value="suv">SUV</option>
              <option value="prime">Prime Sedan</option>
              {/* Add more options as needed */}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group controlId="luggageCount">
            <Form.Label>Luggage Count</Form.Label>
            <Form.Control
              type="number"
              name="luggageCount"
              value={formData.luggageCount}
              onChange={handleChange}
              min="0"
            />
          </Form.Group>
        </Col>
      </Row>

      {/* Estimated Fare display can be added here, perhaps dynamically */}
      <div className="text-center my-4">
        <h5>Estimated Fare: ₹ XXX.XX</h5> {/* Placeholder */}
      </div>

      <Button variant="primary" type="submit" disabled={isLoading}>
        {isLoading ? (
          <>
            <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
            <span className="ms-2">Booking...</span>
          </>
        ) : 'Confirm Booking'}
      </Button>
    </Form>
  );
}

export default AirportBookingForm;