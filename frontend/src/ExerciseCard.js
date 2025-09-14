import React from 'react';
import './ExerciseCard.css';

const ExerciseCard = ({ message }) => {
  // A simple way to parse the message for card content.
  // This can be made more robust.
  // TODO: This is a placeholder. The card content should be dynamic
  // and based on the exercise data received from the backend.
  // The GIF should also be dynamic.
  const parts = message.split(':');
  const title = parts[0];
  const description = parts.slice(1).join(':');

  return (
    <div className="exercise-card">
      <img src="https://media.giphy.com/media/3oKIPavRPgJb2qK1pu/giphy.gif" alt="Exercise GIF" />
      <h4>{title}</h4>
      <p>{description}</p>
      <button onClick={() => alert('Viewing stretch!')}>View Stretch</button>
    </div>
  );
};

export default ExerciseCard;
