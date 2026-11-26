import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import httpClient from '../../../../utility/httpClient';
import { isAuthenticated } from '../../../../utility/isAuthenticated';
import { toast } from 'react-toastify';
import './Checkout.component.css';

export const Checkout = () => {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
        paymentMethod: 'credit_card',
        notes: ''
    });
    const navigate = useNavigate();
    const user = isAuthenticated();

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const response = await httpClient.GET('/cart/', null, true);
            setCart(response.data);
            if (!response.data || !response.data.items || response.data.items.length === 0) {
                toast.error('Your cart is empty');
                navigate('/cart');
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
            toast.error('Failed to load cart');
            navigate('/cart');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.street || !formData.city || !formData.state || !formData.zipCode || !formData.country) {
            toast.error('Please fill in all address fields');
            return;
        }

        try {
            const shippingAddress = {
                street: formData.street,
                city: formData.city,
                state: formData.state,
                zipCode: formData.zipCode,
                country: formData.country
            };

            const response = await httpClient.POST('/order/create', {
                shippingAddress,
                paymentMethod: formData.paymentMethod,
                notes: formData.notes
            }, true);

            toast.success('Order created successfully!');
            
            if (formData.paymentMethod === 'cash_on_delivery') {
                navigate(`/order/${response.data._id}`);
            } else {
                navigate('/payment', { state: { orderId: response.data._id, order: response.data } });
            }
        } catch (error) {
            console.error('Error creating order:', error);
            toast.error(error.response?.data?.err || 'Failed to create order');
        }
    };

    if (loading) {
        return <div className="checkout-container"><div className="loader">Loading...</div></div>;
    }

    if (!cart || !cart.items || cart.items.length === 0) {
        return null;
    }

    const subtotal = cart.totalAmount;
    const tax = subtotal * 0.1;
    const shippingCost = subtotal > 100 ? 0 : 10;
    const total = subtotal + tax + shippingCost;

    return (
        <div className="checkout-container">
            <h1>Checkout</h1>
            
            <div className="checkout-content">
                <div className="checkout-form-section">
                    <form onSubmit={handleSubmit}>
                        <div className="form-section">
                            <h2>Shipping Address</h2>
                            <div className="form-group">
                                <label>Street Address *</label>
                                <input
                                    type="text"
                                    name="street"
                                    value={formData.street}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>City *</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>State *</label>
                                    <input
                                        type="text"
                                        name="state"
                                        value={formData.state}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Zip Code *</label>
                                    <input
                                        type="text"
                                        name="zipCode"
                                        value={formData.zipCode}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Country *</label>
                                    <input
                                        type="text"
                                        name="country"
                                        value={formData.country}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <h2>Payment Method</h2>
                            <div className="payment-methods">
                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="credit_card"
                                        checked={formData.paymentMethod === 'credit_card'}
                                        onChange={handleChange}
                                    />
                                    <span>Credit Card</span>
                                </label>
                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="debit_card"
                                        checked={formData.paymentMethod === 'debit_card'}
                                        onChange={handleChange}
                                    />
                                    <span>Debit Card</span>
                                </label>
                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="paypal"
                                        checked={formData.paymentMethod === 'paypal'}
                                        onChange={handleChange}
                                    />
                                    <span>PayPal</span>
                                </label>
                                <label className="payment-option">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="cash_on_delivery"
                                        checked={formData.paymentMethod === 'cash_on_delivery'}
                                        onChange={handleChange}
                                    />
                                    <span>Cash on Delivery</span>
                                </label>
                            </div>
                        </div>

                        <div className="form-section">
                            <h2>Additional Notes (Optional)</h2>
                            <textarea
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                rows="4"
                                placeholder="Any special instructions for delivery..."
                            />
                        </div>

                        <button type="submit" className="btn btn-primary btn-lg">
                            {formData.paymentMethod === 'cash_on_delivery' ? 'Place Order' : 'Proceed to Payment'}
                        </button>
                    </form>
                </div>

                <div className="order-summary-section">
                    <div className="summary-card">
                        <h2>Order Summary</h2>
                        <div className="summary-items">
                            {cart.items.map((item) => (
                                <div key={item._id} className="summary-item">
                                    <span>{item.product?.product_name} x {item.quantity}</span>
                                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="summary-totals">
                            <div className="summary-row">
                                <span>Subtotal:</span>
                                <span>${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Tax (10%):</span>
                                <span>${tax.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Shipping:</span>
                                <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
                            </div>
                            <div className="summary-row total">
                                <span>Total:</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

