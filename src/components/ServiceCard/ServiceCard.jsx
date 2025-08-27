// frontend/src/components/ServiceCard/ServiceCard.jsx
import React from 'react';
import { Card } from 'react-bootstrap';
import styles from './ServiceCard.module.css';

function ServiceCard({ title, description, image }) {
  return (
    <Card className={styles.serviceCard}>
      <Card.Img variant="top" src={image} className={styles.cardImage} alt={title} />
      <Card.Body>
        <Card.Title>{title}</Card.Title>
        <Card.Text>{description}</Card.Text>
        <Card.Link href="#" className={styles.learnMoreLink}>Learn More</Card.Link>
      </Card.Body>
    </Card>
  );
}

export default ServiceCard;