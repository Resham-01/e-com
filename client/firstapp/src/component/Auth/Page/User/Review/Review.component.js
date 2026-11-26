import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import httpClient from '../../../../utility/httpClient';
import { isAuthenticated } from '../../../../utility/isAuthenticated';
import { toast } from 'react-toastify';
import './Review.component.css';

export const Review = () => {
    const { productId } = useParams();
    const [reviews, setReviews] = useState([]);
    const [product, setProduct] = useState(null);
    const [reviewForm, setReviewForm] = useState({
        rating: 5,
        comment: ''
    });
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const user = isAuthenticated();

    useEffect(() => {
        fetchProduct();
        fetchReviews();
    }, [productId]);

    const fetchProduct = async () => {
        try {
            const response = await httpClient.GET(`/product/product_details/${productId}`);
            setProduct(response.data);
        } catch (error) {
            console.error('Error fetching product:', error);
        }
    };

    const fetchReviews = async () => {
        try {
            const response = await httpClient.GET(`/review/product/${productId}`);
            setReviews(response.data);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!user) {
            toast.error('Please login to submit a review');
            navigate('/login');
            return;
        }

        try {
            await httpClient.POST('/review/add', {
                productId,
                rating: reviewForm.rating,
                comment: reviewForm.comment
            }, true);
            
            toast.success('Review submitted successfully!');
            setReviewForm({ rating: 5, comment: '' });
            setShowForm(false);
            fetchReviews();
        } catch (error) {
            console.error('Error submitting review:', error);
            toast.error(error.response?.data?.err || 'Failed to submit review');
        }
    };

    const calculateAverageRating = () => {
        if (reviews.length === 0) return 0;
        const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
        return (sum / reviews.length).toFixed(1);
    };

    const getRatingStars = (rating) => {
        return '★'.repeat(rating) + '☆'.repeat(5 - rating);
    };

    if (loading) {
        return <div className="review-container"><div className="loader">Loading reviews...</div></div>;
    }

    return (
        <div className="review-container">
            <div className="review-header">
                <h1>Product Reviews</h1>
                {product && (
                    <div className="product-info">
                        <h2>{product.product_name}</h2>
                    </div>
                )}
            </div>

            <div className="review-summary">
                <div className="average-rating">
                    <div className="rating-display">
                        <span className="rating-number">{calculateAverageRating()}</span>
                        <span className="rating-stars">{getRatingStars(Math.round(calculateAverageRating()))}</span>
                    </div>
                    <p>Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
                </div>
                {user && (
                    <button 
                        onClick={() => setShowForm(!showForm)}
                        className="btn btn-primary"
                    >
                        {showForm ? 'Cancel' : 'Write a Review'}
                    </button>
                )}
            </div>

            {showForm && user && (
                <div className="review-form-section">
                    <h3>Write a Review</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Rating *</label>
                            <div className="rating-input">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={`star-btn ${star <= reviewForm.rating ? 'active' : ''}`}
                                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                    >
                                        ★
                                    </button>
                                ))}
                                <span className="rating-text">{reviewForm.rating} out of 5</span>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Your Review</label>
                            <textarea
                                value={reviewForm.comment}
                                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                rows="5"
                                placeholder="Share your experience with this product..."
                            />
                        </div>
                        <button type="submit" className="btn btn-primary">Submit Review</button>
                    </form>
                </div>
            )}

            <div className="reviews-list">
                <h3>Customer Reviews</h3>
                {reviews.length === 0 ? (
                    <p className="no-reviews">No reviews yet. Be the first to review this product!</p>
                ) : (
                    reviews.map((review) => (
                        <div key={review._id} className="review-item">
                            <div className="review-header-item">
                                <div className="reviewer-info">
                                    <div className="reviewer-avatar">
                                        {review.user?.userName?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <div>
                                        <strong>{review.user?.userName || 'Anonymous'}</strong>
                                        {review.isVerified && <span className="verified-badge">✓ Verified Purchase</span>}
                                        <p className="review-date">
                                            {new Date(review.createdAt).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </div>
                                <div className="review-rating">
                                    {getRatingStars(review.rating)}
                                </div>
                            </div>
                            {review.comment && (
                                <p className="review-comment">{review.comment}</p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

