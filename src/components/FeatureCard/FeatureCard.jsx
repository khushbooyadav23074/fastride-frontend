// frontend/src/components/FeatureCard/FeatureCard.jsx
import React from 'react';
import { Card } from 'react-bootstrap';
import styles from './FeatureCard.module.css';

function FeatureCard({ icon, title, description }) {
  return (
    <Card className={`text-center ${styles.featureCard}`}>
      <Card.Body>
        <div className={styles.icon}>{icon}</div>
        <Card.Title className="mt-3">{title}</Card.Title>
        <Card.Text>{description}</Card.Text>
      </Card.Body>
    </Card>
  );
}

export default FeatureCard;