import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import httpClient from '../../../../utility/httpClient';
import { isAuthenticated } from '../../../../utility/isAuthenticated';
import { toast } from 'react-toastify';
import './Cart.component.css';

const IMG_URL = 'http://localhost:8000/file/images';

export const Cart = () => {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const user = isAuthenticated();
    const userName = user ? user.userName : null;

    const fetchCart = useCallback(async () => {
        try {
            const response = await httpClient.GET('/cart/', null, true);
            setCart(response.data);
        } catch (error) {
            toast.error(error.response?.data?.msg || 'Failed to load cart');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!userName) {
            navigate('/login');
            return;
        }
        fetchCart();
    }, [userName, navigate, fetchCart]);

    const updateQuantity = async (itemId, newQuantity) => {
        if (newQuantity < 1) return;
        
        try {
            const response = await httpClient.PUT('/cart/update', {
                itemId,
                quantity: newQuantity
            }, true);
            setCart(response.data);
            window.dispatchEvent(new Event('cartChanged'));
            toast.success('Cart updated');
        } catch (error) {
            toast.error(error.response?.data?.msg || 'Failed to update cart');
        }
    };

    const removeItem = async (itemId) => {
        try {
            const response = await httpClient.DELETE(`/cart/remove/${itemId}`, true);
            setCart(response.data);
            window.dispatchEvent(new Event('cartChanged'));
            toast.success('Item removed from cart');
        } catch (error) {
            toast.error(error.response?.data?.msg || 'Failed to remove item');
        }
    };

    const clearCart = async () => {
        if (!window.confirm('Are you sure you want to clear your cart?')) return;
        
        try {
            await httpClient.DELETE('/cart/clear', true);
            setCart({ items: [], totalAmount: 0 });
            window.dispatchEvent(new Event('cartChanged'));
            toast.success('Cart cleared');
        } catch (error) {
            toast.error(error.response?.data?.msg || 'Failed to clear cart');
        }
    };

    if (loading) {
        return <div className="cart-container"><div className="loader">Loading cart...</div></div>;
    }

    if (!cart || !cart.items || cart.items.length === 0) {
        return (
            <div className="cart-container">
                <div className="empty-cart">
                    <h2>Your cart is empty</h2>
                    <p>Start shopping to add items to your cart!</p>
                    <Link to="/product" className="btn btn-primary">Browse Products</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-container">
            <div className="cart-header">
                <h1>Shopping Cart</h1>
                <button onClick={clearCart} className="btn btn-danger btn-sm">Clear Cart</button>
            </div>

            <div className="cart-items">
                {cart.items.map((item) => {
                    const product = item.product;
                    const firstImage = product?.product_img?.[0];
                    
                    return (
                        <div key={item._id} className="cart-item">
                            <div className="item-image">
                                {firstImage ? (
                                    <img src={`${IMG_URL}/${firstImage}`} alt={product.product_name} />
                                ) : (
                                    <div className="placeholder-img">No Image</div>
                                )}
                            </div>
                            <div className="item-details">
                                <h3>{product?.product_name}</h3>
                                <p className="item-price">${item.price?.toFixed(2)}</p>
                                <p className="item-stock">{product?.stock > 0 ? `Stock: ${product.stock}` : 'Available'}</p>
                            </div>
                            <div className="item-quantity">
                                <button 
                                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                >
                                    -
                                </button>
                                <span>{item.quantity}</span>
                                <button 
                                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                    disabled={product?.isAvailable === false || (product?.stock > 0 && item.quantity >= product.stock)}
                                >
                                    +
                                </button>
                            </div>
                            <div className="item-total">
                                <p>${(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                            <div className="item-actions">
                                <button 
                                    onClick={() => removeItem(item._id)}
                                    className="btn btn-danger btn-sm"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="cart-summary">
                <div className="summary-card">
                    <h2>Order Summary</h2>
                    <div className="summary-row">
                        <span>Subtotal:</span>
                        <span>${cart.totalAmount?.toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                        <span>Tax (10%):</span>
                        <span>${(cart.totalAmount * 0.1).toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                        <span>Shipping:</span>
                        <span>{cart.totalAmount > 100 ? 'Free' : '$10.00'}</span>
                    </div>
                    <div className="summary-row total">
                        <span>Total:</span>
                        <span>${(cart.totalAmount * 1.1 + (cart.totalAmount > 100 ? 0 : 10)).toFixed(2)}</span>
                    </div>
                    <Link to="/checkout" className="btn btn-primary btn-lg btn-block">
                        Proceed to Checkout
                    </Link>
                </div>
            </div>
        </div>
    );
};

