import React from 'react';
import { Container } from 'react-bootstrap';

function NotFound() {
  return (
    <section className="py-5 text-center">
      <Container>
        <h1 className="display-1">404</h1>
        <h2>Page Not Found</h2>
        <p>The page you are looking for does not exist.</p>
      </Container>
    </section>
  );
}

export default NotFound;