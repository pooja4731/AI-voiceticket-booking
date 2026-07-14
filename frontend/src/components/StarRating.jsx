import React, { useState } from 'react';

const StarRating = ({ value = 0, onChange, readonly = false, size = 20 }) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1, 2, 3, 4, 5].map(star => (
        <span
          key={star}
          style={{
            fontSize: size,
            cursor: readonly ? 'default' : 'pointer',
            color: star <= (hovered || value) ? '#FFB703' : 'rgba(255,255,255,0.15)',
            transition: 'color 0.15s',
            userSelect: 'none',
          }}
          onClick={() => !readonly && onChange && onChange(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default StarRating;
