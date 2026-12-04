import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import httpClient from '../../../../utility/httpClient';
import { Button } from '../../../../common/Button/Button.component';
import { Footer } from '../../../../common/Footer/Footer.component';
import { isAuthenticated } from '../../../../utility/isAuthenticated';
import { toast } from 'react-toastify';
import './UserProductDetails.component.css';


const IMG_URL = 'http://localhost:8000/file/images';

export const UserProductDetails = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [addingToCart, setAddingToCart] = useState(false);
    const navigate = useNavigate();
    const user = isAuthenticated();

    // Redirect admin to dashboard if they try to view this page
    useEffect(() => {
        if (user && user.role === 'admin') {
            navigate('/admin/dashboard');
        }
    }, [user, navigate]);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await httpClient.GET(`/product/product_details/${id}`);
                setProduct(response.data);
            } catch (error) {
                toast.error(error.response?.data?.msg || 'Failed to load product details');
            }
        };

        fetchProduct();
    }, [id]);

    const handleAddToCart = async () => {
        if (!user) {
            toast.error('Please login to add items to cart');
            navigate('/login');
            return;
        }

        setAddingToCart(true);
        try {
            await httpClient.POST('/cart/add', {
                productId: product._id,
                quantity: Number(quantity)
            }, true);
            window.dispatchEvent(new Event('cartChanged'));
            toast.success('Product added to cart!');
        } catch (error) {
            toast.error(error.response?.data?.msg || error.response?.data?.err || 'Failed to add to cart');
        } finally {
            setAddingToCart(false);
        }
    };

    const handleBuyNow = async () => {
        if (!user) {
            toast.error('Please login to buy items');
            navigate('/login');
            return;
        }

        try {
            await httpClient.POST('/cart/add', {
                productId: product._id,
                quantity: Number(quantity)
            }, true);
            window.dispatchEvent(new Event('cartChanged'));
            navigate('/checkout');
        } catch (error) {
            toast.error(error.response?.data?.msg || error.response?.data?.err || 'Failed to proceed');
        }
    };

    if (!product) {
        return <div className="text-center py-5"><div className="loader">Loading...</div></div>;
    }

    const firstImage = product.product_img?.[0];

    return (
        <div className="user-product-details furni-home fade-in">
            <div className="container py-5">
                <Link to="/product" className="btn btn-link furni-link-text mb-4 text-decoration-none">
                    <i className="bi bi-arrow-left me-2"></i>Back to Shop
                </Link>

                <div className="card furni-card border-0 shadow-lg p-0 overflow-hidden">
                    <div className="row g-0">
                        <div className="col-md-6 bg-light d-flex align-items-center justify-content-center">
                            <div className="card-img-wrapper p-4">
                                {firstImage ? (
                                    <img
                                        src={`${IMG_URL}/${firstImage}`}
                                        className="img-fluid rounded shadow-sm"
                                        alt={product.product_name || 'Product image'}
                                        style={{ maxHeight: '500px', objectFit: 'contain' }}
                                    />
                                ) : (
                                    <div className="p-5 text-center text-muted">No Image Available</div>
                                )}
                            </div>
                        </div>

                        <div className="col-md-6">
                            <div className="card-body p-4 p-md-5 d-flex flex-column h-100">
                                <h1 className="furni-title display-5 mb-2">{product.product_name}</h1>
                                <p className="text-muted mb-4">Category: <span className="badge bg-furni-accent text-dark">{product.product_category?.category_name || 'Product'}</span></p>

                                <div className="d-flex align-items-center mb-4">
                                    <h2 className="price-tag text-furni-primary mb-0 me-3 display-6 fw-bold">${product.product_price}</h2>
                                    <span className={`badge rounded-pill ${product.isAvailable === false ? 'bg-danger' : 'bg-success'}`}>
                                        {product.isAvailable === false ? 'Unavailable' : (product.stock > 0 ? `In Stock (${product.stock})` : 'Available')}
                                    </span>
                                </div>

                                <p className="lead border-bottom pb-4 mb-4 text-secondary">{product.product_description}</p>

                                <div className="mt-auto">
                                    <div className="row g-3 align-items-center mb-4">
                                        <div className="col-auto">
                                            <label htmlFor="quantity" className="col-form-label fw-bold">Quantity:</label>
                                        </div>
                                        <div className="col-auto">
                                            <input
                                                type="number"
                                                id="quantity"
                                                className="form-control furni-input"
                                                value={quantity}
                                                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                                                min="1"
                                                style={{ width: '80px' }}
                                            />
                                        </div>
                                    </div>

                                    <div className="d-flex gap-3 flex-column flex-md-row">
                                        <Button
                                            enabledLabel="Add to Cart"
                                            disabledLabel="Adding..."
                                            isSubmitting={addingToCart}
                                            isValidForm={true}
                                            className="btn furni-btn py-3 px-4 flex-grow-1"
                                            type="button"
                                            onClick={handleAddToCart}
                                            disabled={product.isAvailable === false}
                                        />
                                        <button
                                            type="button"
                                            className="btn furni-btn-outline py-3 px-4 flex-grow-1"
                                            onClick={handleBuyNow}
                                            disabled={product.isAvailable === false}
                                        >
                                            Buy Now
                                        </button>
                                    </div>
                                    {product.isAvailable === false && <p className="text-danger mt-3 small">This item is currently unavailable.</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};
