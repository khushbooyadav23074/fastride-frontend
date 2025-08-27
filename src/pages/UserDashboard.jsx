import React from 'react';
import { Container } from 'react-bootstrap';

function UserDashboard() {
  return (
    <section className="py-5">
      <Container>
        <h2 className="text-center mb-4">User Dashboard</h2>
        <p>Welcome to your personal dashboard!</p>
      </Container>
    </section>
  );
}

export default UserDashboard;