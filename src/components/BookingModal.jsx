// frontend/src/components/BookingModal.jsx
import React, { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
// Import form components for each service
import AirportBookingForm from './booking/AirportBookingForm';
import CityTourBookingForm from './booking/CityTourBookingForm';
import OutstationBookingForm from './booking/OutstationBookingForm';
import HourlyRentingBookingForm from './booking/HourlyRentingBookingForm'; // <--- Ensure this line is exactly correct

function BookingModal({ show, handleClose, serviceType, onSubmit }) {
  const [formError, setFormError] = useState(null);

  const handleLocalSubmit = (formData) => {
    if (!formData.pickupDate || !formData.pickupTime) {
      setFormError("Please fill in all required date and time fields.");
      return;
    }
    setFormError(null);
    onSubmit(formData);
  };

  const renderForm = () => {
    switch (serviceType) {
      case 'airport-pickup':
        return <AirportBookingForm onSubmit={handleLocalSubmit} />;
      case 'city-tour':
        return <CityTourBookingForm onSubmit={handleLocalSubmit} />;
      case 'outstation-trip':
        return <OutstationBookingForm onSubmit={handleLocalSubmit} />;
      case 'hourly-renting':
        return <HourlyRentingBookingForm onSubmit={handleLocalSubmit} />;
      default:
        return <p>Select a service to book.</p>;
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Book Your {serviceType ? serviceType.replace('-', ' ').toUpperCase() : 'Service'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {formError && <Alert variant="danger">{formError}</Alert>}
        {renderForm()}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default BookingModal;