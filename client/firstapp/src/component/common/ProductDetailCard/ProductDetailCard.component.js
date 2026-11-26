import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import httpClient from '../../utility/httpClient';
import { ProductRating } from '../ProductRating/ProductRating.component';
import { isAuthenticated } from '../../utility/isAuthenticated';
import { toast } from 'react-toastify';
import './ProductDetailCard.component.css';

const IMG_URL = 'http://localhost:8000/file/images';

export const ProductDetailCard = ({ product, onClose }) => {
    const [details, setDetails] = useState(product);
    const [quantity, setQuantity] = useState(1);
    const [addingToCart, setAddingToCart] = useState(false);
    const navigate = useNavigate();
    const user = isAuthenticated();

    useEffect(() => {
        if (!product?._id) {
            return;
        }
        httpClient.GET(`/product/product_details/${product._id}`)
            .then(response => setDetails(response.data || product))
            .catch(() => setDetails(product));
    }, [product]);

    useEffect(() => {
        const handleKeyDown = event => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [onClose]);

    const maxQuantity = details?.stock > 0 ? details.stock : 99;
    const isUnavailable = details?.isAvailable === false;

    const changeQuantity = amount => {
        setQuantity(pre => Math.min(maxQuantity, Math.max(1, pre + amount)));
    };

    const handleAddToCart = async goToCheckout => {
        if (!user) {
            toast.error('Please login to add items to cart');
            navigate('/login');
            return;
        }

        setAddingToCart(true);
        try {
            await httpClient.POST('/cart/add', {
                productId: details._id,
                quantity: Number(quantity)
            }, true);
            window.dispatchEvent(new Event('cartChanged'));
            toast.success('Product added to cart!');
            onClose();
            if (goToCheckout) {
                navigate('/checkout');
            }
        } catch (error) {
            toast.error(error.response?.data?.msg || error.response?.data?.err || 'Failed to add to cart');
        } finally {
            setAddingToCart(false);
        }
    };

    if (!details) {
        return null;
    }

    const firstImage = details.product_img?.[0];
    const tags = Array.isArray(details.product_tag) ? details.product_tag : [];

    return (
        <div className="product-modal-backdrop" onClick={onClose}>
            <div
                className="product-modal-card"
                onClick={event => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={details.product_name}
            >
                <button type="button" className="product-modal-close" onClick={onClose} aria-label="Close">
                    &times;
                </button>
                <div className="row g-0">
                    <div className="col-md-5 product-modal-image">
                        {firstImage ? (
                            <img src={`${IMG_URL}/${firstImage}`} alt={details.product_name} />
                        ) : (
                            <div className="product-modal-placeholder">No Image Available</div>
                        )}
                    </div>
                    <div className="col-md-7 product-modal-body">
                        <span className="badge bg-furni-accent mb-2">
                            {details.product_category?.category_name || 'Furniture'}
                        </span>
                        <h2 className="furni-title mb-2">{details.product_name}</h2>
                        <div className="d-flex align-items-center gap-3 mb-2">
                            <span className="price-tag fs-4">${details.product_price?.toFixed(2)}</span>
                            <span className={isUnavailable ? 'text-danger small' : 'text-success small'}>
                                {isUnavailable ? 'Unavailable' : (details.stock > 0 ? `In Stock (${details.stock})` : 'Available')}
                            </span>
                        </div>
                        <ProductRating value={details.averageRating} className="mb-3" />
                        <p className="text-secondary mb-3">
                            {details.product_description || 'No description available.'}
                        </p>

                        <div className="product-modal-meta">
                            {details.product_model && <p><strong>Model:</strong> {details.product_model}</p>}
                            {details.productColor && <p><strong>Color:</strong> {details.productColor}</p>}
                            {details.warrentyStatus && <p><strong>Warranty:</strong> {details.warrentyPeriod || 'Yes'}</p>}
                            {tags.length > 0 && <p><strong>Tags:</strong> {tags.join(', ')}</p>}
                        </div>

                        <div className="product-modal-actions mt-auto">
                            <div className="product-modal-quantity">
                                <button type="button" onClick={() => changeQuantity(-1)} disabled={quantity <= 1}>-</button>
                                <span>{quantity}</span>
                                <button type="button" onClick={() => changeQuantity(1)} disabled={quantity >= maxQuantity}>+</button>
                            </div>
                            <button
                                type="button"
                                className="btn furni-btn flex-grow-1"
                                onClick={() => handleAddToCart(false)}
                                disabled={addingToCart || isUnavailable}
                            >
                                {addingToCart ? 'Adding...' : 'Add to Cart'}
                            </button>
                            <button
                                type="button"
                                className="btn furni-btn-outline"
                                onClick={() => handleAddToCart(true)}
                                disabled={isUnavailable}
                            >
                                Buy Now
                            </button>
                        </div>
                        <Link
                            to={`/product/details/${details._id}`}
                            className="product-modal-link"
                            onClick={onClose}
                        >
                            View full details page
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};
