import React from 'react';
import './ProductRating.component.css';

export const ProductRating = ({ value = 0, reviewCount, className = '' }) => {
    const rating = Number(value) || 0;
    const rounded = Math.round(rating);

    return (
        <div className={`product-rating d-flex align-items-center ${className}`}>
            <span className="product-rating-stars" aria-label={`${rating.toFixed(1)} out of 5`}>
                {[1, 2, 3, 4, 5].map(star => (
                    <i
                        key={star}
                        className={`bi ${star <= rounded ? 'bi-star-fill text-warning' : 'bi-star text-muted'}`}
                    />
                ))}
            </span>
            <small className="product-rating-score">{rating.toFixed(1)}</small>
            {typeof reviewCount === 'number' && (
                <small className="text-muted">({reviewCount})</small>
            )}
        </div>
    );
};
