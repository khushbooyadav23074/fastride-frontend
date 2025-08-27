// frontend/src/components/booking/HourlyRentingBookingForm.jsx
import React, { useState } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';

function HourlyRentingBookingForm({ onSubmit }) {
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [durationHours, setDurationHours] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!pickupDate || !pickupTime || !durationHours || !pickupLocation) {
      alert('Please fill in all required fields: Date, Time, Duration, and Pickup Location.');
      return;
    }

    onSubmit({
      pickupDate,
      pickupTime,
      durationHours: parseFloat(durationHours),
      pickupLocation,
      notes,
    });
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Row className="mb-3">
        <Form.Group as={Col} controlId="hourlyPickupDate">
          <Form.Label>Pickup Date <span className="text-danger">*</span></Form.Label>
          <Form.Control
            type="date"
            value={pickupDate}
            onChange={(e) => setPickupDate(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group as={Col} controlId="hourlyPickupTime">
          <Form.Label>Pickup Time <span className="text-danger">*</span></Form.Label>
          <Form.Control
            type="time"
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
            required
          />
        </Form.Group>
      </Row>

      <Form.Group className="mb-3" controlId="hourlyDuration">
        <Form.Label>Duration (Hours) <span className="text-danger">*</span></Form.Label>
        <Form.Control
          type="number"
          min="1"
          step="0.5"
          placeholder="e.g., 4.5"
          value={durationHours}
          onChange={(e) => setDurationHours(e.target.value)}
          required
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="hourlyPickupLocation">
        <Form.Label>Pickup Location <span className="text-danger">*</span></Form.Label>
        <Form.Control
          type="text"
          placeholder="Enter pickup location"
          value={pickupLocation}
          onChange={(e) => setPickupLocation(e.target.value)}
          required
        />
      </Form.Group>

      <Form.Group className="mb-4" controlId="hourlyNotes">
        <Form.Label>Special Instructions/Notes</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          placeholder="Any specific requests or details?"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Form.Group>

      <Button variant="primary" type="submit" className="w-100">
        Proceed with Hourly Renting
      </Button>
    </Form>
  );
}

export default HourlyRentingBookingForm; // <--- This line is critical for the default export!