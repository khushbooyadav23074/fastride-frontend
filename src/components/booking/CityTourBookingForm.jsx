// frontend/src/components/booking/CityTourBookingForm.jsx
import React, { useState } from 'react';
import { Form, Button, Row, Col, Spinner } from 'react-bootstrap';

function CityTourBookingForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    tourPackageName: '', // e.g., "Patna City Tour", "Buddhist Circuit"
    startDate: '',
    endDate: '',
    passengerCount: 1,
    tourDuration: '', // "Half-day", "Full-day", "2-Days"
    multipleStops: '', // Text area for custom stops
    expectedHours: '',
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
    if (!formData.tourPackageName || !formData.startDate || !formData.passengerCount) {
      alert('Please fill in all required fields.');
      return;
    }
    onSubmit(formData);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Form.Group className="mb-3" controlId="tourPackageName">
        <Form.Label>Tour Package Name <span className="text-danger">*</span></Form.Label>
        <Form.Control
          type="text"
          name="tourPackageName"
          value={formData.tourPackageName}
          onChange={handleChange}
          placeholder="e.g., Patna City Highlights Tour"
          required
        />
      </Form.Group>

      <Row className="mb-3">
        <Col md={6}>
          <Form.Group controlId="startDate">
            <Form.Label>Start Date <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              required
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group controlId="endDate">
            <Form.Label>End Date</Form.Label>
            <Form.Control
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col md={6}>
          <Form.Group controlId="passengerCount">
            <Form.Label>Passenger Count <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="number"
              name="passengerCount"
              value={formData.passengerCount}
              onChange={handleChange}
              min="1"
              required
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group controlId="tourDuration">
            <Form.Label>Tour Duration</Form.Label>
            <Form.Select name="tourDuration" value={formData.tourDuration} onChange={handleChange}>
              <option value="">Select Duration</option>
              <option value="half-day">Half-day</option>
              <option value="full-day">Full-day</option>
              <option value="2-days">2 Days</option>
              <option value="custom">Custom</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-3" controlId="multipleStops">
        <Form.Label>Specific Stops / Itinerary (Optional)</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          name="multipleStops"
          value={formData.multipleStops}
          onChange={handleChange}
          placeholder="e.g., Gandhi Maidan, Patna Museum, Golghar"
        />
      </Form.Group>

      {/* Estimated Fare display */}
      <div className="text-center my-4">
        <h5>Estimated Fare: ₹ YYY.YY</h5> {/* Placeholder */}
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

export default CityTourBookingForm;