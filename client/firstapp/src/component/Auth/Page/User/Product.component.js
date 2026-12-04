import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import httpClient from './../../../utility/httpClient';
import { Footer } from '../../../common/Footer/Footer.component';
import { ProductDetailCard } from '../../../common/ProductDetailCard/ProductDetailCard.component';
import { ProductRating } from '../../../common/ProductRating/ProductRating.component';
import { isAuthenticated } from '../../../utility/isAuthenticated';
import { toast } from 'react-toastify';
import './Product.component.css';

const IMG_URL = 'http://localhost:8000/file/images';

export const Product = () => {
    // const { productId } = useParams();
    const [products, setProducts] = useState([]);
    const [addingToCart, setAddingToCart] = useState({});
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const navigate = useNavigate();
    const user = isAuthenticated();

    useEffect(() => {
        setSearchTerm(searchParams.get('q') || '');
    }, [searchParams]);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await httpClient.GET(`/product/view_product`);
                setProducts(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error('There was an error fetching the product!', error);
                setLoadError('Unable to load products right now. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, []);

    const handleAddToCart = async (productId, goToCheckout = false) => {
        if (!user) {
            toast.error('Please login to add items to cart');
            navigate('/login');
            return;
        }

        setAddingToCart(pre => ({ ...pre, [productId]: true }));
        try {
            await httpClient.POST('/cart/add', {
                productId,
                quantity: 1
            }, true);
            window.dispatchEvent(new Event('cartChanged'));
            toast.success('Product added to cart!');
            if (goToCheckout) {
                navigate('/checkout');
            }
        } catch (error) {
            toast.error(error.response?.data?.msg || error.response?.data?.err || 'Failed to add to cart');
        } finally {
            setAddingToCart(pre => ({ ...pre, [productId]: false }));
        }
    };

    const handleSearchChange = (event) => {
        const value = event.target.value;
        setSearchTerm(value);
        setSearchParams(value.trim() ? { q: value } : {}, { replace: true });
    };

    const normalizedSearch = searchTerm.trim().toLowerCase();
    const filteredProducts = !normalizedSearch
        ? products
        : products.filter(product => {
            const values = [
                product.product_name,
                product.product_description,
                product.product_model,
                product.productColor,
                product.product_category?.category_name,
                ...(Array.isArray(product.product_tag) ? product.product_tag : [])
            ];
            return values.some(value => String(value || '').toLowerCase().includes(normalizedSearch));
        });

    return (
        <div className="product-page furni-home">
            <div className="container py-5">
                <h2 className="furni-title text-center mb-4">Shop All Products</h2>

                {/* Search Bar */}
                <div className="row justify-content-center mb-5">
                    <div className="col-md-6">
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0">
                                <i className="bi bi-search text-muted"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control furni-input border-start-0 ps-0"
                                placeholder="Search products, categories, and more..."
                                value={searchTerm}
                                onChange={handleSearchChange}
                            />
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-5 text-muted">Loading products...</div>
                ) : loadError ? (
                    <div className="text-center py-5">
                        <p className="lead text-danger">{loadError}</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-5">
                        <p className="lead">No products found matching "{searchTerm}".</p>
                        <button type="button" className="btn furni-btn-outline" onClick={() => {
                            setSearchTerm('');
                            setSearchParams({}, { replace: true });
                        }}>
                            Clear search
                        </button>
                    </div>
                ) : (
                    <>
                        <p className="text-muted small mb-3">
                            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
                        </p>
                        <div className="row g-4">
                        {filteredProducts.map((product) => {
                            // Get the first image from the product_img array
                            const firstImage = product.product_img?.[0];

                            return (
                                <div className="col-lg-4 col-md-6" key={product._id}>
                                    <div className="card furni-card h-100 shadow-sm border-0">
                                        {/* Render the first image if it exists */}
                                        <div className="card-img-wrapper position-relative overflow-hidden">
                                            {firstImage ? (
                                                <img
                                                    src={`${IMG_URL}/${firstImage}`}
                                                    className="card-img-top transition-transform"
                                                    alt={product.product_name}
                                                    style={{ height: '250px', objectFit: 'cover' }}
                                                />
                                            ) : (
                                                <img
                                                    src="https://via.placeholder.com/300" // Placeholder image if no product_img
                                                    className="card-img-top"
                                                    alt="Placeholder"
                                                    style={{ height: '250px', objectFit: 'cover' }}
                                                />
                                            )}
                                            <div className="card-overlay">
                                                <span className="badge bg-furni-accent">{product.product_category?.category_name || 'Product'}</span>
                                            </div>
                                        </div>

                                        <div className="card-body d-flex flex-column">
                                            <h5 className="card-title fw-bold text-dark">{product.product_name}</h5>
                                            <p className="card-text text-muted small flex-grow-1">
                                                {product.product_description
                                                    ? (product.product_description.length > 60 ? product.product_description.substring(0, 60) + '...' : product.product_description)
                                                    : 'No description available'}
                                            </p>

                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                <span className="price-tag fs-5 fw-bold text-furni-primary">${product.product_price?.toFixed(2)}</span>
                                                <small className={product.isAvailable === false ? "text-danger" : "text-success"}>
                                                    {product.isAvailable === false ? 'Unavailable' : (product.stock > 0 ? `In Stock (${product.stock})` : 'Available')}
                                                </small>
                                            </div>
                                            <ProductRating value={product.averageRating} />

                                            <div className="d-grid gap-2 mt-3">
                                                <button
                                                    className="btn furni-btn"
                                                    onClick={() => handleAddToCart(product._id)}
                                                    disabled={addingToCart[product._id] || product.isAvailable === false}
                                                >
                                                    {addingToCart[product._id] ? 'Adding...' : 'Add to Cart'}
                                                </button>
                                                <button
                                                    className="btn furni-btn-outline"
                                                    onClick={() => handleAddToCart(product._id, true)}
                                                    disabled={product.isAvailable === false}
                                                >
                                                    Buy Now
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-link furni-link-text"
                                                    onClick={() => setSelectedProduct(product)}
                                                >
                                                    View Details
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        </div>
                    </>
                )}
            </div>
            {selectedProduct && (
                <ProductDetailCard
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                />
            )}
            <Footer />
        </div>
    );
};
