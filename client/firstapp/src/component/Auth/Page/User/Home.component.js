import React, { useState, useEffect } from "react";
import "./Home.component.css";
import { Link, useNavigate } from "react-router-dom";
import httpClient from "../../../utility/httpClient";
import { isAuthenticated } from "../../../utility/isAuthenticated";
import { ProductDetailCard } from "../../../common/ProductDetailCard/ProductDetailCard.component";
import { ProductRating } from "../../../common/ProductRating/ProductRating.component";
import { toast } from "react-toastify";

const IMG_URL = 'http://localhost:8000/file/images';

export const Home = () => {
    const [products, setProducts] = useState([]);
    const [addingToCart, setAddingToCart] = useState({});
    const [selectedProduct, setSelectedProduct] = useState(null);
    const navigate = useNavigate();
    const user = isAuthenticated();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await httpClient.GET('/product/view_product');
                setProducts(Array.isArray(response.data) ? response.data.slice(0, 6) : []);
            } catch (error) {
                toast.error('Failed to load products');
            }
        };

        fetchProducts();
    }, []);

    const handleAddToCart = async (productId) => {
        if (!user) {
            toast.error('Please login to add items to cart');
            navigate('/login');
            return;
        }

        setAddingToCart(pre => ({ ...pre, [productId]: true }));
        try {
            await httpClient.POST('/cart/add', { productId, quantity: 1 }, true);
            window.dispatchEvent(new Event('cartChanged'));
            toast.success('Product added to cart!');
        } catch (error) {
            toast.error(error.response?.data?.msg || error.response?.data?.err || 'Failed to add to cart');
        } finally {
            setAddingToCart(pre => ({ ...pre, [productId]: false }));
        }
    };

    return (
        <div className="furni-home">
            <header className="furni-hero">
                <div className="hero-content">
                    <h1>e-shop</h1>
                    <p className="lead">Everything you need, all in one place.</p>
                    <p>Discover great value across electronics, fashion, home essentials, and more — carefully picked for every part of your day.</p>
                    <Link to="/product" className="btn furni-btn-lg mt-3">Shop Now</Link>
                </div>
            </header>

            <section className="container my-5">
                <h2 className="text-center section-title mb-5">Featured Products</h2>
                <div className="row g-4">
                    {products.length === 0 && (
                        <p className="text-center text-muted w-100">No products available yet.</p>
                    )}
                    {products.map((product) => (
                        <div key={product._id} className="col-12 col-md-6 col-lg-4">
                            <div className="card furni-card h-100 border-0 shadow-sm">
                                <div className="card-img-wrapper position-relative overflow-hidden">
                                    <img
                                        src={product.product_img?.[0] ? `${IMG_URL}/${product.product_img[0]}` : 'https://via.placeholder.com/300'}
                                        className="card-img-top transition-transform"
                                        alt={product.product_name}
                                        style={{ height: '250px', objectFit: 'cover' }}
                                    />
                                    <div className="card-overlay">
                                        <span className="badge bg-furni-accent">{product.product_category?.category_name || 'Product'}</span>
                                    </div>
                                </div>
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <span className="price-tag fs-5 text-furni-primary">${product.product_price?.toFixed(2)}</span>
                                    </div>
                                    <ProductRating value={product.averageRating} />
                                    <h5 className="card-title fw-bold mt-1">{product.product_name}</h5>
                                    <p className="card-text text-muted small">
                                        {product.product_description
                                            ? (product.product_description.length > 80 ? product.product_description.substring(0, 80) + '...' : product.product_description)
                                            : 'No description available'}
                                    </p>
                                    <div className="d-grid gap-2">
                                        <button
                                            type="button"
                                            className="btn furni-btn mt-3"
                                            onClick={() => handleAddToCart(product._id)}
                                            disabled={addingToCart[product._id] || product.isAvailable === false}
                                        >
                                            {addingToCart[product._id] ? 'Adding...' : 'Add to Cart'}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn furni-btn-outline"
                                            onClick={() => setSelectedProduct(product)}
                                        >
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="furni-features py-5">
                <div className="container">
                    <div className="row text-center">
                        <div className="col-md-4 mb-4 mb-md-0">
                            <i className="bi bi-truck fs-1 features-icon"></i>
                            <h4 className="mt-3">Fast Delivery</h4>
                            <p>Quick and safe delivery to your doorstep.</p>
                        </div>
                        <div className="col-md-4 mb-4 mb-md-0">
                            <i className="bi bi-shield-check fs-1 features-icon"></i>
                            <h4 className="mt-3">Quality Guaranteed</h4>
                            <p>Every product is checked so you can shop with confidence.</p>
                        </div>
                        <div className="col-md-4">
                            <i className="bi bi-headset fs-1 features-icon"></i>
                            <h4 className="mt-3">24/7 Support</h4>
                            <p>Our team is here to help you anytime.</p>
                        </div>
                    </div>
                </div>
            </section>
            {selectedProduct && (
                <ProductDetailCard
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                />
            )}
        </div>
    );
};
