// frontend/src/components/booking/OutstationBookingForm.jsx
import React, { useState } from 'react';
import { Form, Button, Row, Col, Spinner } from 'react-bootstrap';

function OutstationBookingForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    pickupLocation: '',
    dropLocation: '',
    startDate: '',
    returnDate: '', // Optional for one-way
    passengerCount: 1,
    vehicleType: '',
    tripType: 'one-way', // 'one-way' or 'round-trip'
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
    if (!formData.pickupLocation || !formData.dropLocation || !formData.startDate) {
      alert('Please fill in all required fields.');
      return;
    }
    onSubmit(formData);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Row className="mb-3">
        <Col md={6}>
          <Form.Group controlId="pickupLocation">
            <Form.Label>Pickup Location <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="pickupLocation"
              value={formData.pickupLocation}
              onChange={handleChange}
              placeholder="Enter pickup city or address"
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
              placeholder="Enter destination city or address"
              required
            />
          </Form.Group>
        </Col>
      </Row>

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
          <Form.Group controlId="returnDate">
            <Form.Label>Return Date (for Round Trip)</Form.Label>
            <Form.Control
              type="date"
              name="returnDate"
              value={formData.returnDate}
              onChange={handleChange}
              disabled={formData.tripType === 'one-way'} // Disable if one-way
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col md={6}>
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
        <Col md={6}>
          <Form.Group controlId="vehicleType">
            <Form.Label>Vehicle Type</Form.Label>
            <Form.Select name="vehicleType" value={formData.vehicleType} onChange={handleChange}>
              <option value="">Select Type</option>
              <option value="sedan">Sedan</option>
              <option value="suv">SUV</option>
              <option value="tempo-traveller">Tempo Traveller</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-3" controlId="tripType">
        <Form.Label>Trip Type</Form.Label>
        <div>
          <Form.Check
            inline
            type="radio"
            label="One Way"
            name="tripType"
            value="one-way"
            checked={formData.tripType === 'one-way'}
            onChange={handleChange}
            id="tripTypeOneWay"
          />
          <Form.Check
            inline
            type="radio"
            label="Round Trip"
            name="tripType"
            value="round-trip"
            checked={formData.tripType === 'round-trip'}
            onChange={handleChange}
            id="tripTypeRoundTrip"
          />
        </div>
      </Form.Group>

      {/* Estimated Fare display */}
      <div className="text-center my-4">
        <h5>Estimated Fare: ₹ ZZZ.ZZ</h5> {/* Placeholder */}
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

export default OutstationBookingForm;